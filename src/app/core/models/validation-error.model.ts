export interface ValidationError {
  /** Unique identifier for the type of error. */
  code: string;

  /** Field that caused the error. */
  field: string;

  /** Human-readable explanation. */
  message: string;

  /** Actual value found in the input. */
  actual?: string;

  /** Expected value or format. */
  expected?: string;

  /** One-based character position, when applicable. */
  position?: number;
}