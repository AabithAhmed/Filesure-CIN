import { clean } from './cleaning';
import type { ValidationOptions, ValidationResult } from './models';
import {
  buildLlpinDetails,
  CIN_LENGTH,
  isLlpinFormat,
  looksLikeForeignCompany,
} from './parsing';
import {
  createEmptyInputError,
  createForeignCompanyError,
  createInvalidLengthError,
  createMultipleIdentifiersError,
  createUnexpectedSeparatorError,
  createUnexpectedCharacterError,
  createUnexpectedTextError,
  FOREIGN_COMPANY_NOTE,
  resolveValidationOptions,
  validateCinWithResolvedOptions,
} from './validators';
import type { ResolvedValidationOptions } from './validators';

const NON_DEDUPLICABLE_ERROR_CODES = new Set([
  'EMPTY_INPUT',
  'MULTIPLE_IDENTIFIERS_ON_LINE',
  'UNEXPECTED_TEXT_ON_LINE',
]);

function checkWithResolvedOptions(
  input: string,
  resolved: ResolvedValidationOptions,
): ValidationResult {
  const cleaned = clean(input);

  const base: ValidationResult = {
    originalInput: input,
    cleanedInput: cleaned.value,
    type: 'UNKNOWN',
    isFormatValid: false,
    fixes: cleaned.fixes,
    errors: [],
    segments: [],
    details: {},
    isDuplicate: false,
  };

  if (cleaned.lineIssue === 'empty' || cleaned.value.length === 0) {
    return {
      ...base,
      errors: [createEmptyInputError(input)],
    };
  }

  if (cleaned.lineIssue === 'multiple_identifiers') {
    return {
      ...base,
      errors: [createMultipleIdentifiersError(cleaned.detectedTokens)],
    };
  }

  if (cleaned.lineIssue === 'unexpected_text') {
    return {
      ...base,
      errors: [createUnexpectedTextError(cleaned.detectedTokens)],
    };
  }

  if (cleaned.lineIssue === 'unexpected_character') {
    return {
      ...base,
      errors: [
        createUnexpectedCharacterError(
          cleaned.unexpectedCharacter ?? '',
          cleaned.unexpectedCharacterPosition ?? 1,
        ),
      ],
    };
  }

  if (cleaned.lineIssue === 'unexpected_separator') {
    return {
      ...base,
      errors: [
        createUnexpectedSeparatorError(
          cleaned.value,
          cleaned.unexpectedSeparator ?? '',
          cleaned.unexpectedSeparatorPosition ?? 1,
        ),
      ],
    };
  }

  if (isLlpinFormat(cleaned.value)) {
    return {
      ...base,
      type: 'LLPIN',
      isFormatValid: true,
      details: buildLlpinDetails(),
    };
  }

  if (looksLikeForeignCompany(cleaned.value)) {
    return {
      ...base,
      type: 'FOREIGN_COMPANY',
      isFormatValid: false,
      note: FOREIGN_COMPANY_NOTE,
      errors: [createForeignCompanyError(cleaned.value)],
    };
  }

  if (cleaned.value.length !== CIN_LENGTH) {
    return {
      ...base,
      errors: [createInvalidLengthError(cleaned.value)],
    };
  }

  const cinResult = validateCinWithResolvedOptions(cleaned.value, resolved);

  return {
    ...base,
    type: 'CIN',
    isFormatValid: cinResult.errors.length === 0,
    errors: cinResult.errors,
    segments: cinResult.segments,
    details: cinResult.details,
  };
}

/**
 * Checks a single Indian CIN or LLPIN input line for format validity only.
 *
 * Does NOT verify whether the entity is actually registered with the MCA.
 */
export function check(
  input: string,
  options: ValidationOptions = {},
): ValidationResult {
  return checkWithResolvedOptions(input, resolveValidationOptions(options));
}

/**
 * Checks a multi-line string of identifiers, ignoring blank lines while
 * preserving original 1-based line numbers.
 *
 * Resolves and validates options once per batch.
 * Duplicate single identifiers (compared after cleaning) preserve their
 * `isFormatValid` status (invalid duplicates stay invalid) and are flagged
 * separately via `isDuplicate` and `duplicateOfLine`.
 */
export function checkList(
  text: string,
  options: ValidationOptions = {},
): ValidationResult[] {
  const resolved = resolveValidationOptions(options);
  const lines = text.split(/\r?\n/);
  const firstSeenLineByValue = new Map<string, number>();
  const results: ValidationResult[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\p{White_Space}*$/u.test(line)) {
      continue;
    }

    const lineNumber = index + 1;
    const result = checkWithResolvedOptions(line, resolved);
    result.lineNumber = lineNumber;

    const canDeduplicate =
      result.cleanedInput.length > 0 &&
      !result.errors.some((error) => NON_DEDUPLICABLE_ERROR_CODES.has(error.code));

    if (canDeduplicate) {
      const existingLine = firstSeenLineByValue.get(result.cleanedInput);
      if (existingLine !== undefined) {
        result.isDuplicate = true;
        result.duplicateOfLine = existingLine;
      } else {
        firstSeenLineByValue.set(result.cleanedInput, lineNumber);
      }
    }

    results.push(result);
  }

  return results;
}
