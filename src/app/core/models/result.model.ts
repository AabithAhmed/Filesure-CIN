import type { ReferenceVerificationStatus } from './reference-data.model';
import type { ValidationError } from './validation-error.model';

/**
 * Identifier types recognized by FileSure.
 * Extend this union when introducing new identifier types.
 */
export type IdentifierType = 'CIN' | 'LLPIN' | 'FOREIGN_COMPANY' | 'UNKNOWN';

/**
 * Identifier keys for the six standard CIN segments.
 */
export type CinSegmentKey =
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyType'
  | 'registrationNumber';

/**
 * Single parsed segment of a 21-character CIN, using 1-based positions
 * for human-readable display.
 */
export interface ParsedSegment {
  /** Machine-friendly segment identifier. */
  key: CinSegmentKey;

  /** Human-readable segment label. */
  label: string;

  /** Exact raw characters extracted from the cleaned identifier. */
  raw: string;

  /** Decoded meaning when valid; undefined when the segment failed validation. */
  value?: string;

  /** Whether this individual segment passed validation. */
  valid: boolean;

  /** One-based starting character index (inclusive). */
  from: number;

  /** One-based ending character index (inclusive). */
  to: number;

  /** Verification status of the matched reference-code entry, when applicable. */
  verificationStatus?: ReferenceVerificationStatus;

  /** Whether the matched reference code is flagged as historical/alternate. */
  historical?: boolean;

  /** Provenance source of the matched reference-code entry, when applicable. */
  referenceSource?: string;

  /** Informational note or caveat for the matched reference-code entry. */
  referenceNote?: string;
}

/**
 * Format-check result for a single input line.
 *
 * Note: `isFormatValid` reflects syntactic/format validity only and does
 * NOT indicate actual MCA registry registration.
 */
export interface ValidationResult {
  /** Exact user input line preserved without silent modification. */
  originalInput: string;

  /** Normalized input after safe formatting fixes (or raw trimmed text on line-level errors). */
  cleanedInput: string;

  /** Detected identifier classification. */
  type: IdentifierType;

  /** Whether the identifier passes format validation (not registry verification). */
  isFormatValid: boolean;

  /** Plain-language list of safe formatting fixes applied. */
  fixes: string[];

  /** Structured validation errors explaining every detected issue. */
  errors: ValidationError[];

  /** Parsed segments for CIN display (six entries when `type === 'CIN'`). */
  segments: ParsedSegment[];

  /** Human-readable field breakdown for CIN and LLPIN results. */
  details: Record<string, string>;

  /** Whether this cleaned identifier repeats an earlier line in the same list. */
  isDuplicate: boolean;

  /** One-based line number of the first occurrence when `isDuplicate` is true. */
  duplicateOfLine?: number;

  /** One-based source line number when produced by `checkList`. */
  lineNumber?: number;

  /** Optional informational note (e.g. for foreign company identifiers). */
  note?: string;
}
