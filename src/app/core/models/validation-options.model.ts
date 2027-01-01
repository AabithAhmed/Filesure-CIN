/**
 * Configurable options for format checking.
 */
export interface ValidationOptions {
  /**
   * Whether historical/legacy alternate reference codes (e.g. OR, TG, UR)
   * should be accepted. Defaults to `true` to support existing identifiers.
   */
  allowHistoricalCodes?: boolean;

  /**
   * Upper-bound year used when validating CIN incorporation year.
   * Defaults to the current calendar year (`new Date().getFullYear()`).
   */
  referenceYear?: number;

  /**
   * Lower-bound year used when validating CIN incorporation year.
   * Defaults to `1850`, an assignment validation rule from
   * `docs/reference/HANDOFF.md` and `docs/reference/check.ts`
   * (not presented as a universal legal cutoff).
   */
  minYear?: number;
}
