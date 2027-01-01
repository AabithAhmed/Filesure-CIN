const LONG_DASH_PATTERN = /[\u2010-\u2015\u2212]/g;
const LEADING_PUNCTUATION_PATTERN = /^[^a-z0-9]+/i;
const SURROUNDING_PUNCTUATION_PATTERN = /^[^a-z0-9]+|[^a-z0-9]+$/gi;
const EXPLICIT_DELIMITER_PATTERN = /[,;|/]+/;
const STANDALONE_IDENTIFIER_PATTERN = /^(?:[A-Z0-9]{21}|[A-Z]{3}-?\d{4}|F\d{4,})$/;
const LLPIN_WITHOUT_HYPHEN_PATTERN = /^([A-Z]{3})(\d{4})$/;

/**
 * Structural issue detected on a line before single-identifier normalization.
 */
export type CleanLineIssue =
  | 'none'
  | 'empty'
  | 'multiple_identifiers'
  | 'unexpected_text'
  | 'unexpected_separator';

/**
 * Result of classifying and cleaning a single raw input line.
 */
export interface CleanResult {
  /** Cleaned value (or trimmed original text on line-level structural issues). */
  value: string;

  /** Plain-language list of safe formatting fixes applied. */
  fixes: string[];

  /** Structural issue detected prior to whitespace stripping. */
  lineIssue: CleanLineIssue;

  /** True when `lineIssue === 'multiple_identifiers'`. */
  hasMultipleTokens: boolean;

  /** Detected tokens for `multiple_identifiers` or `unexpected_text`. */
  detectedTokens: string[];

  /** First unexpected internal separator character, when `lineIssue === 'unexpected_separator'`. */
  unexpectedSeparator?: string;

  /** One-based character position of `unexpectedSeparator` in the original input. */
  unexpectedSeparatorPosition?: number;
}

interface TokenInspection {
  lineIssue: CleanLineIssue;
  tokens: string[];
  unexpectedSeparator?: string;
  unexpectedSeparatorPosition?: number;
}

function normalizeToken(token: string): string {
  return token
    .replace(SURROUNDING_PUNCTUATION_PATTERN, '')
    .replace(LONG_DASH_PATTERN, '-')
    .toUpperCase();
}

function hasAlphanumeric(value: string): boolean {
  return /[a-z0-9]/i.test(value);
}

function classifyTokens(
  tokens: string[],
  isExplicitDelimiter: boolean,
  unexpectedSeparator?: string,
  unexpectedSeparatorPosition?: number,
): TokenInspection {
  const normalized = tokens.map(normalizeToken);
  const completeCount = normalized.filter((token) =>
    STANDALONE_IDENTIFIER_PATTERN.test(token),
  ).length;
  const compactLength = normalized.join('').length;
  const substantialCount = normalized.filter((token) => token.length >= 5).length;

  if (completeCount >= 2 || (compactLength > 21 && substantialCount >= 2)) {
    return { lineIssue: 'multiple_identifiers', tokens };
  }

  if (completeCount === 1) {
    return { lineIssue: 'unexpected_text', tokens };
  }

  if (isExplicitDelimiter) {
    return {
      lineIssue: 'unexpected_separator',
      tokens,
      unexpectedSeparator,
      unexpectedSeparatorPosition,
    };
  }

  // Accidental internal space inside a single identifier (e.g. "l17110 mh1973plc019786")
  return { lineIssue: 'none', tokens: [] };
}

function inspectUnwrappedLine(
  unwrapped: string,
  unwrappedOffsetInOriginal: number,
): TokenInspection {
  const delimiterMatch = EXPLICIT_DELIMITER_PATTERN.exec(unwrapped);

  if (delimiterMatch) {
    const delimited = unwrapped
      .split(EXPLICIT_DELIMITER_PATTERN)
      .map((part) => part.trim().replace(SURROUNDING_PUNCTUATION_PATTERN, ''))
      .filter(hasAlphanumeric);

    if (delimited.length > 1) {
      return classifyTokens(
        delimited,
        true,
        delimiterMatch[0][0],
        unwrappedOffsetInOriginal + delimiterMatch.index + 1,
      );
    }
  }

  const wsTokens = unwrapped
    .split(/\s+/)
    .map((part) => part.replace(SURROUNDING_PUNCTUATION_PATTERN, ''))
    .filter(hasAlphanumeric);

  if (wsTokens.length < 2) {
    return { lineIssue: 'none', tokens: [] };
  }

  return classifyTokens(wsTokens, false);
}

/**
 * Detects multiple complete identifiers on a single line BEFORE internal
 * whitespace is removed, preventing separate identifiers from merging.
 */
export function detectMultipleTokens(input: string): string[] {
  const trimmed = input.trim();
  const unwrapped = trimmed.replace(SURROUNDING_PUNCTUATION_PATTERN, '');

  if (!unwrapped || !hasAlphanumeric(unwrapped)) {
    return [];
  }

  const leadingWs = input.length - input.trimStart().length;
  const leadingPunct = LEADING_PUNCTUATION_PATTERN.exec(trimmed)?.[0].length ?? 0;
  const inspection = inspectUnwrappedLine(unwrapped, leadingWs + leadingPunct);

  return inspection.lineIssue === 'multiple_identifiers' ? inspection.tokens : [];
}

/**
 * Applies safe formatting fixes only — never guesses or replaces letters/digits
 * such as O vs 0 or I vs 1, and never silently removes internal separators or
 * labels. Leading/trailing whitespace trimming is silent per prototype
 * convention and project decision.
 */
export function clean(input: string): CleanResult {
  const leadingWs = input.length - input.trimStart().length;
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      value: '',
      fixes: [],
      lineIssue: 'empty',
      hasMultipleTokens: false,
      detectedTokens: [],
    };
  }

  const unwrapped = trimmed.replace(SURROUNDING_PUNCTUATION_PATTERN, '');

  if (!unwrapped || !hasAlphanumeric(unwrapped)) {
    return {
      value: '',
      fixes: [],
      lineIssue: 'empty',
      hasMultipleTokens: false,
      detectedTokens: [],
    };
  }

  const leadingPunct = LEADING_PUNCTUATION_PATTERN.exec(trimmed)?.[0].length ?? 0;
  const inspection = inspectUnwrappedLine(unwrapped, leadingWs + leadingPunct);

  if (inspection.lineIssue !== 'none') {
    return {
      value: trimmed,
      fixes: [],
      lineIssue: inspection.lineIssue,
      hasMultipleTokens: inspection.lineIssue === 'multiple_identifiers',
      detectedTokens: inspection.tokens,
      ...(inspection.unexpectedSeparator !== undefined
        ? { unexpectedSeparator: inspection.unexpectedSeparator }
        : {}),
      ...(inspection.unexpectedSeparatorPosition !== undefined
        ? { unexpectedSeparatorPosition: inspection.unexpectedSeparatorPosition }
        : {}),
    };
  }

  const fixes: string[] = [];
  let value = trimmed;

  const apply = (next: string, note: string): void => {
    if (next !== value) {
      fixes.push(note);
      value = next;
    }
  };

  apply(unwrapped, 'Removed punctuation around the number');
  apply(value.replace(/\s+/g, ''), 'Removed spaces');
  apply(value.toUpperCase(), 'Changed to capital letters');
  apply(
    value.replace(LONG_DASH_PATTERN, '-'),
    'Replaced a long dash with a hyphen',
  );
  apply(
    value.replace(LLPIN_WITHOUT_HYPHEN_PATTERN, '$1-$2'),
    'Added the missing hyphen in the LLPIN',
  );

  return {
    value,
    fixes,
    lineIssue: 'none',
    hasMultipleTokens: false,
    detectedTokens: [],
  };
}
