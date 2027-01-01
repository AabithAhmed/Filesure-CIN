import type { ReferenceCodeEntry, ReferenceCodeMap } from '../models';

/**
 * Provenance note:
 * No official `mca.gov.in` master code table has been directly inspected yet.
 * Per project rules, no code below is marked `verified` without direct
 * authoritative evidence; all entries carried from `docs/reference/codes.ts`
 * remain `pending_verification`.
 *
 * Unconfirmed codes intentionally excluded per `docs/reference/HANDOFF.md`:
 * DC, MR, ME, UW, WR.
 *
 * Historical/alternate flags on OR, TG, and UR reflect notes from the
 * prototype archive and are NOT presented as confirmed official MCA rules.
 *
 * Adding a code = adding one line to the relevant map below.
 */
const ARCHIVE_SOURCE = 'docs/reference/codes.ts';
const PENDING_NOTE = 'Pending direct verification against official MCA documentation.';

function entry(
  code: string,
  label: string,
  extras: Partial<Pick<ReferenceCodeEntry, 'historical' | 'note' | 'source'>> = {},
): ReferenceCodeEntry {
  return {
    code,
    label,
    verificationStatus: 'pending_verification',
    source: extras.source ?? ARCHIVE_SOURCE,
    note: extras.note ?? PENDING_NOTE,
    ...(extras.historical !== undefined ? { historical: extras.historical } : {}),
  };
}

/**
 * CIN listing status codes (position 1).
 */
export const LISTING_STATUS_CODES: ReferenceCodeMap = {
  L: entry('L', 'Listed'),
  U: entry('U', 'Unlisted'),
};

/**
 * CIN state and RoC jurisdiction codes (positions 7–8).
 * Historical flags on OR, TG, and UR are provisional based on the archive
 * pending direct official MCA confirmation of historical vs. current usage.
 */
export const STATE_CODES: ReferenceCodeMap = {
  AN: entry('AN', 'Andaman and Nicobar Islands'),
  AP: entry('AP', 'Andhra Pradesh'),
  AR: entry('AR', 'Arunachal Pradesh'),
  AS: entry('AS', 'Assam'),
  BR: entry('BR', 'Bihar'),
  CH: entry('CH', 'Chandigarh'),
  CT: entry('CT', 'Chhattisgarh'),
  DL: entry('DL', 'Delhi'),
  DN: entry('DN', 'Dadra and Nagar Haveli'),
  DD: entry('DD', 'Daman and Diu'),
  GA: entry('GA', 'Goa'),
  GJ: entry('GJ', 'Gujarat'),
  HP: entry('HP', 'Himachal Pradesh'),
  HR: entry('HR', 'Haryana'),
  JH: entry('JH', 'Jharkhand'),
  JK: entry('JK', 'Jammu and Kashmir'),
  KA: entry('KA', 'Karnataka'),
  KL: entry('KL', 'Kerala'),
  LA: entry('LA', 'Ladakh'),
  LD: entry('LD', 'Lakshadweep'),
  MH: entry('MH', 'Maharashtra'),
  ML: entry('ML', 'Meghalaya'),
  MN: entry('MN', 'Manipur'),
  MP: entry('MP', 'Madhya Pradesh'),
  MZ: entry('MZ', 'Mizoram'),
  NL: entry('NL', 'Nagaland'),
  OD: entry('OD', 'Odisha'),
  OR: entry('OR', 'Odisha', {
    historical: true,
    note: 'Provisional alternate/legacy Odisha designation from archive. Historical vs. current usage requires direct official MCA confirmation.',
  }),
  PB: entry('PB', 'Punjab'),
  PY: entry('PY', 'Puducherry'),
  RJ: entry('RJ', 'Rajasthan'),
  SK: entry('SK', 'Sikkim'),
  TG: entry('TG', 'Telangana', {
    historical: true,
    note: 'Provisional alternate/legacy Telangana designation from archive. Historical vs. current usage requires direct official MCA confirmation.',
  }),
  TS: entry('TS', 'Telangana'),
  TN: entry('TN', 'Tamil Nadu'),
  TR: entry('TR', 'Tripura'),
  UP: entry('UP', 'Uttar Pradesh'),
  UR: entry('UR', 'Uttarakhand', {
    historical: true,
    note: 'Provisional alternate/legacy Uttarakhand designation from archive. Historical vs. current usage requires direct official MCA confirmation.',
  }),
  UT: entry('UT', 'Uttarakhand'),
  WB: entry('WB', 'West Bengal'),
  // Registrar of Companies (RoC) sub-codes seen in place of a state code
  PN: entry('PN', 'Maharashtra (RoC Pune)', {
    note: 'RoC jurisdiction code for Pune from archive. Pending direct verification against official MCA documentation.',
  }),
  TZ: entry('TZ', 'Tamil Nadu (RoC Coimbatore)', {
    note: 'RoC jurisdiction code for Coimbatore from archive. Pending direct verification against official MCA documentation.',
  }),
};

/**
 * CIN company type / ownership codes (positions 13–15).
 */
export const COMPANY_TYPE_CODES: ReferenceCodeMap = {
  PLC: entry('PLC', 'Public limited company'),
  PTC: entry('PTC', 'Private limited company'),
  OPC: entry('OPC', 'One person company'),
  GOI: entry('GOI', 'Government of India company'),
  SGC: entry('SGC', 'State government company'),
  NPL: entry('NPL', 'Not-for-profit (Section 8) company'),
  FTC: entry('FTC', 'Private subsidiary of a foreign company'),
  FLC: entry('FLC', 'Public financial lease company', {
    note: 'Pending direct MCA/FIU-IND document inspection; descriptions conflict across secondary sources ("Public financial lease company" vs. "Subsidiary of a foreign company (public)").',
  }),
  GAP: entry('GAP', 'Public general association'),
  GAT: entry('GAT', 'Private general association'),
  ULL: entry('ULL', 'Public company with unlimited liability'),
  ULT: entry('ULT', 'Private company with unlimited liability'),
};
