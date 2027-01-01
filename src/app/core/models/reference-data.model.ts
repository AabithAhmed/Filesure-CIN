/**
 * Verification state of a reference code entry.
 *
 * - `verified`: confirmed directly against an official authoritative source.
 * - `pending_verification`: carried from reference archive, awaiting direct MCA confirmation.
 * - `unverified`: explicitly unconfirmed and not relied upon as authoritative.
 */
export type ReferenceVerificationStatus =
  | 'verified'
  | 'pending_verification'
  | 'unverified';

/**
 * Minimal metadata contract for a single reference code entry.
 */
export interface ReferenceCodeEntry {
  /** Exact reference code string. */
  code: string;

  /** Human-readable description of the code. */
  label: string;

  /** Whether this code has been verified directly against an authoritative source. */
  verificationStatus: ReferenceVerificationStatus;

  /** True when the code is historical or an alternate legacy designation. */
  historical?: boolean;

  /** Reference to the official government source or prototype archive. */
  source?: string;

  /** Optional note explaining caveats, RoC context, or verification status. */
  note?: string;
}

/**
 * Immutable lookup map keyed by reference code.
 */
export type ReferenceCodeMap = Readonly<Record<string, ReferenceCodeEntry>>;
