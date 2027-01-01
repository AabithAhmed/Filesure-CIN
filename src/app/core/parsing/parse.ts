import type { CinSegmentKey } from '../models';

/**
 * Expected character length of a standard Indian CIN.
 * Preserves the original 6-segment structure, including the 5-digit
 * industry-code segment (not substituted with 6-digit NIC-2025 codes).
 */
export const CIN_LENGTH = 21;

/**
 * Standard 7-character LLPIN format: 3 uppercase letters, hyphen, 4 digits.
 */
export const LLPIN_PATTERN = /^[A-Z]{3}-\d{4}$/;

/**
 * Detection pattern for foreign company registration identifiers (e.g. F01234).
 * Used ONLY for friendly detection — does NOT claim full FCRN format validation.
 */
export const FOREIGN_COMPANY_PATTERN = /^F\d{4,}$/;

/**
 * Position descriptor for a single CIN segment using 0-based slice indices.
 */
export interface CinSegmentSpec {
  key: CinSegmentKey;
  label: string;
  from: number;
  to: number;
}

/**
 * Standard 21-character CIN layout:
 * 1: listing status | 2–6: industry code (5 digits) | 7–8: state/RoC code |
 * 9–12: incorporation year | 13–15: company type | 16–21: registration number
 */
export const CIN_SEGMENT_SPECS: readonly CinSegmentSpec[] = [
  { key: 'listingStatus', label: 'Listing status', from: 0, to: 1 },
  { key: 'industryCode', label: 'Industry code', from: 1, to: 6 },
  { key: 'stateCode', label: 'State', from: 6, to: 8 },
  { key: 'incorporationYear', label: 'Year of incorporation', from: 8, to: 12 },
  { key: 'companyType', label: 'Company type', from: 12, to: 15 },
  { key: 'registrationNumber', label: 'Registration number', from: 15, to: 21 },
];

/**
 * Slices a 21-character cleaned CIN string into its six raw segments.
 */
export function sliceCinParts(value: string): Record<CinSegmentKey, string> {
  return {
    listingStatus: value.slice(0, 1),
    industryCode: value.slice(1, 6),
    stateCode: value.slice(6, 8),
    incorporationYear: value.slice(8, 12),
    companyType: value.slice(12, 15),
    registrationNumber: value.slice(15, 21),
  };
}

/**
 * Returns true when the cleaned identifier matches the standard LLPIN format.
 */
export function isLlpinFormat(value: string): boolean {
  return LLPIN_PATTERN.test(value);
}

/**
 * Returns true when the cleaned identifier resembles a foreign company number
 * such as `F01234`. Does not validate completeness of the FCRN format.
 */
export function looksLikeForeignCompany(value: string): boolean {
  return FOREIGN_COMPANY_PATTERN.test(value);
}

/**
 * Builds the human-readable detail map for a valid LLPIN, matching the
 * labels specified in `docs/reference/HANDOFF.md`.
 */
export function buildLlpinDetails(): Record<string, string> {
  return {
    'Listing status': 'Not applicable (LLP)',
    State: 'Not in an LLPIN',
    'Year of incorporation': 'Not in an LLPIN',
    'Company type': 'Limited liability partnership',
  };
}

