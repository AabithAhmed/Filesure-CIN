import { COMPANY_TYPE_CODES, LISTING_STATUS_CODES, STATE_CODES } from '../data/codes';
import type {
  CinSegmentKey,
  ParsedSegment,
  ReferenceCodeEntry,
  ReferenceVerificationStatus,
  ValidationError,
  ValidationOptions,
} from '../models';
import { CIN_SEGMENT_SPECS, sliceCinParts } from '../parsing';

/**
 * Minimum incorporation year enforced as a FileSure assignment validation rule
 * (sourced from `docs/reference/HANDOFF.md` and `docs/reference/check.ts`).
 *
 * This is an assignment heuristic rather than a universal legal cutoff.
 */
export const DEFAULT_MIN_YEAR = 1850;

/**
 * Fully resolved and validated option values used across a single check or batch.
 */
export interface ResolvedValidationOptions {
  allowHistoricalCodes: boolean;
  minYear: number;
  referenceYear: number;
}

interface ReferenceMeta {
  verificationStatus: ReferenceVerificationStatus;
  historical?: boolean;
  referenceSource?: string;
  referenceNote?: string;
}

interface CinRuleOutcome {
  value?: string;
  meta?: ReferenceMeta;
  error?: {
    code: string;
    expected: string;
    reason?: string;
  };
}

interface CinSegmentRule {
  key: CinSegmentKey;
  evaluate: (raw: string, options: ResolvedValidationOptions) => CinRuleOutcome;
}

/**
 * Resolves defaults and validates configuration options independently of user input.
 * Throws a descriptive `RangeError` when year bounds are invalid.
 */
export function resolveValidationOptions(
  options: ValidationOptions = {},
): ResolvedValidationOptions {
  const minYear = options.minYear ?? DEFAULT_MIN_YEAR;
  const referenceYear = options.referenceYear ?? new Date().getFullYear();

  if (!Number.isInteger(minYear)) {
    throw new RangeError(
      `Invalid validation options: minYear (${minYear}) must be an integer.`,
    );
  }

  if (!Number.isInteger(referenceYear)) {
    throw new RangeError(
      `Invalid validation options: referenceYear (${referenceYear}) must be an integer.`,
    );
  }

  if (minYear > referenceYear) {
    throw new RangeError(
      `Invalid validation options: minYear (${minYear}) cannot exceed referenceYear (${referenceYear}).`,
    );
  }

  return {
    allowHistoricalCodes: options.allowHistoricalCodes ?? true,
    minYear,
    referenceYear,
  };
}

function formatPositionLabel(from: number, to: number): string {
  return to - from === 1 ? `Character ${to}` : `Characters ${from + 1}–${to}`;
}

function extractMeta(entry: ReferenceCodeEntry): ReferenceMeta {
  return {
    verificationStatus: entry.verificationStatus,
    ...(entry.historical !== undefined ? { historical: entry.historical } : {}),
    ...(entry.source !== undefined ? { referenceSource: entry.source } : {}),
    ...(entry.note !== undefined ? { referenceNote: entry.note } : {}),
  };
}

function lookupReferenceEntry(
  entry: ReferenceCodeEntry | undefined,
  raw: string,
  unknownErrorCode: string,
  datasetLabel: string,
  allowHistoricalCodes: boolean,
  historicalErrorCode: string,
): CinRuleOutcome {
  if (!entry) {
    return {
      error: {
        code: unknownErrorCode,
        expected: `a ${datasetLabel} recognized by FileSure’s reference dataset`,
        reason: `found “${raw}”, which is not recognized in FileSure’s reference dataset (this does not prove the company does not exist)`,
      },
    };
  }

  const meta = extractMeta(entry);

  if (entry.historical && !allowHistoricalCodes) {
    return {
      meta,
      error: {
        code: historicalErrorCode,
        expected: `an active ${datasetLabel}`,
        reason: `historical/alternate code “${entry.code}” is disabled by current options`,
      },
    };
  }

  return { value: entry.label, meta };
}

/**
 * Modular validation rules — one entry per CIN segment.
 * Adding or updating a rule requires editing only the corresponding entry.
 */
const CIN_RULES: readonly CinSegmentRule[] = [
  {
    key: 'listingStatus',
    evaluate: (raw) => {
      const entry = LISTING_STATUS_CODES[raw];
      return entry
        ? { value: entry.label, meta: extractMeta(entry) }
        : {
            error: {
              code: 'CIN_INVALID_LISTING_STATUS',
              expected: 'L (listed) or U (unlisted)',
            },
          };
    },
  },
  {
    key: 'industryCode',
    evaluate: (raw) =>
      /^\d{5}$/.test(raw)
        ? { value: raw }
        : {
            error: {
              code: 'CIN_INVALID_INDUSTRY_CODE',
              expected: '5 digits',
            },
          },
  },
  {
    key: 'stateCode',
    evaluate: (raw, options) =>
      lookupReferenceEntry(
        STATE_CODES[raw],
        raw,
        'CIN_UNKNOWN_STATE_CODE',
        'state or RoC code',
        options.allowHistoricalCodes,
        'CIN_HISTORICAL_STATE_CODE',
      ),
  },
  {
    key: 'incorporationYear',
    evaluate: (raw, options) => {
      const numericYear = Number(raw);
      const isValidYear =
        /^\d{4}$/.test(raw) &&
        numericYear >= options.minYear &&
        numericYear <= options.referenceYear;

      return isValidYear
        ? { value: raw }
        : {
            error: {
              code: 'CIN_INVALID_YEAR',
              expected: `a year from ${options.minYear} to ${options.referenceYear}`,
            },
          };
    },
  },
  {
    key: 'companyType',
    evaluate: (raw, options) =>
      lookupReferenceEntry(
        COMPANY_TYPE_CODES[raw],
        raw,
        'CIN_UNKNOWN_COMPANY_TYPE',
        'company type code',
        options.allowHistoricalCodes,
        'CIN_HISTORICAL_COMPANY_TYPE',
      ),
  },
  {
    key: 'registrationNumber',
    evaluate: (raw) =>
      /^\d{6}$/.test(raw)
        ? { value: raw }
        : {
            error: {
              code: 'CIN_INVALID_REGISTRATION_NUMBER',
              expected: '6 digits',
            },
          },
  },
];

// Hoisted to module scope to avoid rebuilding the lookup Map on every identifier.
const CIN_RULE_MAP = new Map<CinSegmentKey, CinSegmentRule>(
  CIN_RULES.map((rule) => [rule.key, rule]),
);

export interface CinValidationOutput {
  segments: ParsedSegment[];
  details: Record<string, string>;
  errors: ValidationError[];
}

/**
 * Validates all six segments of a 21-character cleaned CIN string using
 * already-resolved options. Collects every segment error together.
 */
export function validateCinWithResolvedOptions(
  cleanedValue: string,
  resolved: ResolvedValidationOptions,
): CinValidationOutput {
  const parts = sliceCinParts(cleanedValue);
  const segments: ParsedSegment[] = [];
  const details: Record<string, string> = {};
  const errors: ValidationError[] = [];

  for (const spec of CIN_SEGMENT_SPECS) {
    const raw = parts[spec.key];
    const rule = CIN_RULE_MAP.get(spec.key);
    const outcome = rule ? rule.evaluate(raw, resolved) : {};
    const metaFields = outcome.meta ?? {};

    if (outcome.value !== undefined) {
      details[spec.label] = outcome.value;
      segments.push({
        key: spec.key,
        label: spec.label,
        raw,
        value: outcome.value,
        valid: true,
        from: spec.from + 1,
        to: spec.to,
        ...metaFields,
      });
      continue;
    }

    const positionLabel = formatPositionLabel(spec.from, spec.to);
    const expected = outcome.error?.expected ?? 'a valid value';
    const message = outcome.error?.reason
      ? `${positionLabel} (${spec.label.toLowerCase()}): ${outcome.error.reason}`
      : `${positionLabel} (${spec.label.toLowerCase()}): found “${raw}”, expected ${expected}`;

    errors.push({
      code: outcome.error?.code ?? 'CIN_INVALID_SEGMENT',
      field: spec.key,
      message,
      actual: raw,
      expected,
      position: spec.from + 1,
    });

    segments.push({
      key: spec.key,
      label: spec.label,
      raw,
      valid: false,
      from: spec.from + 1,
      to: spec.to,
      ...metaFields,
    });
  }

  return { segments, details, errors };
}

/**
 * Validates all six segments of a 21-character cleaned CIN string and collects
 * every segment error together rather than stopping at the first failure.
 */
export function validateCin(
  cleanedValue: string,
  options: ValidationOptions = {},
): CinValidationOutput {
  return validateCinWithResolvedOptions(cleanedValue, resolveValidationOptions(options));
}
