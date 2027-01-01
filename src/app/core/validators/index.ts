export {
  DEFAULT_MIN_YEAR,
  resolveValidationOptions,
  validateCin,
  validateCinWithResolvedOptions,
} from './cin-validators';
export type { CinValidationOutput, ResolvedValidationOptions } from './cin-validators';
export {
  createEmptyInputError,
  createForeignCompanyError,
  createInvalidLengthError,
  createMultipleIdentifiersError,
  createUnexpectedSeparatorError,
  createUnexpectedCharacterError,
  createUnexpectedTextError,
  FOREIGN_COMPANY_NOTE,
} from './identifier-validators';
