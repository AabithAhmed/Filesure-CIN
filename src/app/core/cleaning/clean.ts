const LONG_DASH_PATTERN = /[\u2010-\u2015\u2212]/g;
// Explicitly supported wrapping punctuation, not every non-ASCII character.
// Unicode White_Space excludes invisible format controls such as BOM and zero-width space.
const WRAPPER_CHARS = String.raw`\p{White_Space}.,;:!?'"()\[\]{}|/\-\u2010-\u2015\u2212\u2018\u2019\u201c\u201d`;
const LEADING_PUNCTUATION_PATTERN = new RegExp(`^[${WRAPPER_CHARS}]+`, 'u');
const SURROUNDING_PUNCTUATION_PATTERN = new RegExp(
  `^[${WRAPPER_CHARS}]+|[${WRAPPER_CHARS}]+$`, 'gu',
);
const UNEXPECTED_CHARACTER_PATTERN = new RegExp(`[^A-Za-z0-9${WRAPPER_CHARS}]`, 'u');
const OUTER_WHITESPACE_PATTERN = /^\p{White_Space}+|\p{White_Space}+$/gu;
const asciiUppercase = (value: string): string =>
  value.replace(/[a-z]/g, (letter) => letter.toUpperCase());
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
  | 'unexpected_separator'
  | 'unexpected_character';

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

  /** Unsupported character and its one-based UTF-16 position in original input. */
  unexpectedCharacter?: string;
  unexpectedCharacterPosition?: number;
}

interface TokenInspection {
  lineIssue: CleanLineIssue;
  tokens: string[];
  unexpectedSeparator?: string;
  unexpectedSeparatorPosition?: number;
}

function normalizeToken(token: string): string {
  return asciiUppercase(
    token.replace(SURROUNDING_PUNCTUATION_PATTERN, '').replace(LONG_DASH_PATTERN, '-'),
  );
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
  const trimmed = input.replace(OUTER_WHITESPACE_PATTERN, '');
  const unwrapped = trimmed.replace(SURROUNDING_PUNCTUATION_PATTERN, '');

  if (!unwrapped) {
    return [];
  }

  const leadingWs = /^\p{White_Space}+/u.exec(input)?.[0].length ?? 0;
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
  const leadingWs = /^\p{White_Space}+/u.exec(input)?.[0].length ?? 0;
  const trimmed = input.replace(OUTER_WHITESPACE_PATTERN, '');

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

  if (!unwrapped) {
    return {
      value: '',
      fixes: [],
      lineIssue: 'empty',
      hasMultipleTokens: false,
      detectedTokens: [],
    };
  }

  const leadingPunct = LEADING_PUNCTUATION_PATTERN.exec(trimmed)?.[0].length ?? 0;
  // Reject unsupported Unicode letters, digits, combining marks, symbols and controls
  // before normalizing case or deleting any characters. Preserve the original line.
  const unexpected = UNEXPECTED_CHARACTER_PATTERN.exec(unwrapped);
  if (unexpected) {
    return {
      value: input,
      fixes: [],
      lineIssue: 'unexpected_character',
      hasMultipleTokens: false,
      detectedTokens: [],
      unexpectedCharacter: unexpected[0],
      unexpectedCharacterPosition: leadingWs + leadingPunct + unexpected.index + 1,
    };
  }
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
  apply(value.replace(/\p{White_Space}+/gu, ''), 'Removed spaces');
  apply(asciiUppercase(value), 'Changed to capital letters');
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
