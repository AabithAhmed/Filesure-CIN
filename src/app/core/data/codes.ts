import type { ReferenceCodeEntry, ReferenceCodeMap } from '../models';

/**
 * Source audit: 2027-01-01. Verified means supported by the cited, inspected
 * government documentation or a published CIN with matching jurisdiction.
 * It does not imply current registration, universal allocation rules, or an
 * exhaustive MCA master table. Pending archive aliases remain accepted by default
 * for backwards compatibility. See docs/reference-verification.md.
 */
const ARCHIVE_SOURCE = 'docs/reference/codes.ts';
const MCA_METADATA = 'https://www.mcacdm.nic.in/docs/metadata.pdf';
const MCA_CHARITABLE = 'https://www.mca.gov.in/MCA21/dca/RegulatoryRep/pdf/Section25_Companies.pdf';
const MCA_EES = 'https://www.mca.gov.in/MCA21/dca/EES_Companies_List/List_of_companies_from_LTOQ.pdf';
const MCA_1988 = 'https://www.mca.gov.in/Ministry/pdf/llpreg_1988.pdf#page=175';
const MCA_TELANGANA = 'https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf#page=2';
const MCA_OPC = 'https://www.mca.gov.in/Ministry/pdf/STK5ListOfCOSearchable.pdf#page=79';
const FIU_MANUAL = 'https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70';
const FIU_MANUAL_ULT = 'https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=71';
const WRPC_DN = 'https://www.wrpc.gov.in/allfile/300120251453108581SUM5.pdf#page=28';
const IEPF_LIST = 'https://www.iepf.gov.in/IEPF/pdf/NodalOfficersList_22102021.pdf';
const NIDC = 'https://nidc.nagaland.gov.in/wp-content/uploads/2017/11/Residential-complex-Terms-Conditions.pdf';
const LADAKH_ORDER = 'https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2026/10/202610291816992114.pdf#page=1';

const LAKSHADWEEP_NOTICE = 'https://cdn.s3waas.gov.in/s358238e9ae2dd305d79c2ebc8c1883422/uploads/2020/06/2020060166.pdf#page=1';

function verified(
  code: string,
  label: string,
  source: string,
  note: string,
): ReferenceCodeEntry {
  return { code, label, source, note, verificationStatus: 'verified' };
}

function pending(code: string, label: string, note: string): ReferenceCodeEntry {
  return { code, label, source: ARCHIVE_SOURCE, note, verificationStatus: 'pending_verification' };
}

export const LISTING_STATUS_CODES: ReferenceCodeMap = {
  L: verified('L', 'Listed', MCA_METADATA, 'MCA metadata and FIU-IND reporting manual identify L as listed.'),
  U: verified('U', 'Unlisted', MCA_METADATA, 'MCA metadata and FIU-IND reporting manual identify U as unlisted.'),
};

/** CIN state/RoC codes: positions 7–8. */
export const STATE_CODES: ReferenceCodeMap = {
  AN: verified('AN', 'Andaman and Nicobar Islands', MCA_1988, 'MCA 1988 registrations list, Andaman and Nicobar Islands Integrated Development Corporation. Example: U74999AN1988SGC000028'),
  AP: verified('AP', 'Andhra Pradesh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U74999AP2013NPL091493'),
  AR: verified('AR', 'Arunachal Pradesh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U65920AR2013NPL008383'),
  AS: verified('AS', 'Assam', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U92413AS2009NPL009113'),
  BR: verified('BR', 'Bihar', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85310BR2001NPL009644'),
  CH: verified('CH', 'Chandigarh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85110CH2008NPL031220'),
  CT: verified('CT', 'Chhattisgarh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U80211CT2003NPL015944'),
  DL: verified('DL', 'Delhi', MCA_EES, 'MCA FTE list: registered office in Delhi. Example: U93000DL2005PTC136771'),
  DN: verified('DN', 'Dadra and Nagar Haveli', WRPC_DN, 'Official WRPC filing: registered office in the merged Dadra and Nagar Haveli and Daman and Diu UT. Example: U40101DN2022GOI005707'),
  DD: verified('DD', 'Daman and Diu', IEPF_LIST, 'IEPF company list: registered office in Daman. Example: L74110DD1994PLC001678'),
  GA: verified('GA', 'Goa', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U91990GA2004NPL003538'),
  GJ: verified('GJ', 'Gujarat', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U99999GJ2000NPL037236'),
  HP: verified('HP', 'Himachal Pradesh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U72900HP2008NPL030981'),
  HR: verified('HR', 'Haryana', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U80101HR2006NPL036160'),
  JH: verified('JH', 'Jharkhand', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U91990JH2003NPL010469'),
  JK: verified('JK', 'Jammu and Kashmir', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85300JK2012NPL003637'),
  KA: verified('KA', 'Karnataka', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85110KA2001NPL029777'),
  KL: verified('KL', 'Kerala', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U01211KL2004NPL017424'),
  LA: pending('LA', 'Ladakh', 'Archive abbreviation only. Official Ladakh enterprise CIN uses LH; no direct LA CIN evidence was found.'),
  LH: verified('LH', 'Ladakh', LADAKH_ORDER, 'Official 2026 SIDCO executive order: registered office in Leh, Ladakh. Example: U74999LH2021GOI011282'),
  LD: verified('LD', 'Lakshadweep', LAKSHADWEEP_NOTICE, 'Official Lakshadweep Development Corporation notice dated 1 June 2020 identifies the undertaking with CIN U05004LD1987GOI004937.'),
  MH: verified('MH', 'Maharashtra', MCA_EES, 'MCA FTE list: registered office in Maharashtra. Example: U74900MH2012PTC231197'),
  ML: verified('ML', 'Meghalaya', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U75144ML2012NPL008509'),
  MN: verified('MN', 'Manipur', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U91990MN2000NPL006351'),
  MP: verified('MP', 'Madhya Pradesh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85320MP2002NPL015067'),
  MZ: verified('MZ', 'Mizoram', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U65929MZ2013NPL008275'),
  NL: verified('NL', 'Nagaland', NIDC, "Nagaland government undertaking's official terms document: registered office in Dimapur. Example: U75112NL1970SGC001312"),
  OD: pending('OD', 'Odisha', 'MCA statistics use OD as a map abbreviation; this does not establish use in CIN. OR is evidenced by MCA records.'),
  OR: verified('OR', 'Odisha', MCA_EES, 'MCA FTE list: registered office in Odisha (then labelled Orissa). Evidence of use, not retirement. Example: U67120OR2006PTC008800'),
  PB: verified('PB', 'Punjab', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U51225PB2000NPL023381'),
  PY: verified('PY', 'Puducherry', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U80302PY2005NPL001925'),
  RJ: verified('RJ', 'Rajasthan', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U91110RJ2002NPL017729'),
  SK: pending('SK', 'Sikkim', 'Archive mapping only; no authoritative CIN example located.'),
  TG: verified('TG', 'Telangana', MCA_TELANGANA, 'MCA June 2014 newsletter explicitly records the AP to TG CIN reassignment; FTE list also contains this example. Example: U65910TG2010PTC068604'),
  TS: pending('TS', 'Telangana', 'MCA statistics use TS as a map abbreviation; the MCA CIN reassignment notice specifies TG. No TS CIN example was verified.'),
  TN: verified('TN', 'Tamil Nadu', MCA_EES, 'MCA FTE list: registered office in Tamil Nadu. Example: U74999TN2013PTC091015'),
  TR: verified('TR', 'Tripura', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U65910TR2012NPL008351'),
  UP: verified('UP', 'Uttar Pradesh', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U80903UP2007NPL033261'),
  UR: verified('UR', 'Uttarakhand', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Historical usage is evidenced; retirement is not established. Example: U17291UR2005NPL030833'),
  UT: pending('UT', 'Uttarakhand', 'Archive mapping only; official MCA company list confirms UR, but not UT in a CIN.'),
  WB: verified('WB', 'West Bengal', MCA_CHARITABLE, 'MCA Section 25 company list: matching CIN and registered state. Example: U85300WB2012NPL171708'),
  PN: verified('PN', 'Maharashtra (RoC Pune)', MCA_EES, 'MCA FTE list: Maharashtra, Pune RoC. Example: U72200PN2008PTC132873'),
  TZ: verified('TZ', 'Tamil Nadu (RoC Coimbatore)', MCA_EES, 'MCA FTE list: Tamil Nadu, Coimbatore RoC. Example: U72200TZ2007PTC013890'),
};

/** CIN ownership/company-type codes: positions 13–15. */
export const COMPANY_TYPE_CODES: ReferenceCodeMap = {
  PLC: verified('PLC', 'Public limited company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  PTC: verified('PTC', 'Private limited company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  OPC: verified('OPC', 'One person company', MCA_OPC, 'MCA STK-5 company list contains U51909AP2014OPC095157, a one-person company.'),
  GOI: verified('GOI', 'Government of India company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  SGC: verified('SGC', 'State government company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  NPL: verified('NPL', 'Not-for-profit (Section 8) company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  FTC: verified('FTC', 'Private subsidiary of a foreign company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  FLC: verified('FLC', 'Public financial lease company', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed page 70, explicitly describes FLC as financial lease company organized as a public limited company. This is the documented reporting convention; conflicting secondary descriptions are not treated as verified.'),
  GAP: verified('GAP', 'Public general association', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  GAT: verified('GAT', 'Private general association', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  ULL: verified('ULL', 'Public company with unlimited liability', FIU_MANUAL, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
  ULT: verified('ULT', 'Private company with unlimited liability', FIU_MANUAL_ULT, 'FIU-IND FINGate 2.0 Reports manual v1.4, printed pages 70–71; official reporting convention, not a complete MCA allocation table.'),
};
