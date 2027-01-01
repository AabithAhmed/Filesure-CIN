import type { ValidationError } from '../models';
import { CIN_LENGTH } from '../parsing';

/**
 * Informational message returned when an identifier resembles a foreign company
 * registration number (e.g. `F01234`). Intentionally avoids claiming complete
 * FCRN format validation without authoritative evidence.
 */
export const FOREIGN_COMPANY_NOTE =
  'This looks like a foreign company registration number (e.g. F01234). FileSure checks standard Indian CIN and LLPIN formats only and does not validate complete foreign company identifier formats.';

/**
 * Builds a structured error for empty, whitespace-only, or punctuation-only input.
 */
export function createEmptyInputError(originalInput: string): ValidationError {
  return {
    code: 'EMPTY_INPUT',
    field: 'identifier',
    message: 'No identifier found. Paste a 21-character CIN or an LLPIN (AAA-1234).',
    actual: originalInput,
    expected: `a ${CIN_LENGTH}-character CIN or an LLPIN (AAA-1234)`,
    position: 1,
  };
}

/**
 * Builds a structured error when multiple identifiers appear on a single line.
 */
export function createMultipleIdentifiersError(tokens: string[]): ValidationError {
  return {
    code: 'MULTIPLE_IDENTIFIERS_ON_LINE',
    field: 'line',
    message: `Found ${tokens.length} identifiers on one line (${tokens.join(', ')}). Paste one identifier per line.`,
    actual: tokens.join(', '),
    expected: 'one CIN or LLPIN per line',
    position: 1,
  };
}

/**
 * Builds a structured error when a single identifier appears alongside labels
 * or extra text on the same line.
 */
export function createUnexpectedTextError(tokens: string[]): ValidationError {
  return {
    code: 'UNEXPECTED_TEXT_ON_LINE',
    field: 'line',
    message: `Found an identifier alongside extra text on one line (${tokens.join(' ')}). Paste only one CIN or LLPIN per line.`,
    actual: tokens.join(' '),
    expected: 'one CIN or LLPIN without labels or extra text',
    position: 1,
  };
}

/**
 * Builds a structured error when unexpected internal separator punctuation
 * (such as `,`, `;`, `|`, `/`, or internal hyphens in a CIN-like string) is found.
 */
export function createUnexpectedSeparatorError(
  actual: string,
  separator: string,
  position: number,
  expected = 'no internal separator punctuation',
  message?: string,
): ValidationError {
  return {
    code: 'UNEXPECTED_SEPARATOR',
    field: 'identifier',
    message:
      message ??
      `Unexpected separator “${separator}” at character ${position}. Internal punctuation is not removed automatically; check the identifier and try again.`,
    actual,
    expected,
    position,
  };
}

/**
 * Builds a structured notice/error for foreign company identifiers that
 * FileSure detects gently but does not validate completely.
 */
export function createForeignCompanyError(cleanedValue: string): ValidationError {
  return {
    code: 'FOREIGN_COMPANY_NOT_VALIDATED',
    field: 'identifier',
    message: FOREIGN_COMPANY_NOTE,
    actual: cleanedValue,
    expected: `a ${CIN_LENGTH}-character CIN or an LLPIN (AAA-1234)`,
    position: 1,
  };
}

/**
 * Builds a structured error for identifiers that are neither a valid LLPIN nor
 * 21 characters long. Avoids giving misleading LLPIN guidance for hyphenated
 * CIN-like strings.
 */
export function createInvalidLengthError(cleanedValue: string): ValidationError {
  if (cleanedValue.includes('-')) {
    const compactLength = cleanedValue.replace(/-/g, '').length;
    if (compactLength > 10) {
      const hyphenPosition = cleanedValue.indexOf('-') + 1;
      return createUnexpectedSeparatorError(
        cleanedValue,
        '-',
        hyphenPosition,
        `a ${CIN_LENGTH}-character CIN without hyphens`,
        `Unexpected hyphen at character ${hyphenPosition}. Standard CINs do not contain hyphens and were not auto-corrected; remove internal hyphens and check again.`,
      );
    }

    return {
      code: 'INVALID_LLPIN_FORMAT',
      field: 'identifier',
      message:
        'Looks like an LLPIN, but it must be 3 letters, a hyphen and 4 digits (AAA-1234)',
      actual: cleanedValue,
      expected: 'AAA-1234 (3 letters, hyphen, 4 digits)',
      position: 1,
    };
  }

  return {
    code: 'INVALID_LENGTH',
    field: 'identifier',
    message: `A CIN has ${CIN_LENGTH} characters, this has ${cleanedValue.length}. An LLPIN looks like AAA-1234`,
    actual: cleanedValue,
    expected: `${CIN_LENGTH} characters (CIN) or AAA-1234 (LLPIN)`,
    position: 1,
  };
}

/** Unsupported characters are never removed or transliterated. */
export function createUnexpectedCharacterError(character: string, position: number): ValidationError {
  const codePoint = character.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0') ?? '';
  return {
    code: 'UNEXPECTED_CHARACTER',
    field: 'identifier',
    message: `Unexpected character “${character}” (U+${codePoint}) at position ${position}. Use ASCII letters and digits with the appropriate identifier format. No replacement was made.`,
    actual: character,
    expected: 'ASCII letters and digits, with a hyphen for LLPIN',
    position,
  };
}
