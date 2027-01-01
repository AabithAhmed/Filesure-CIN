# CIN reference-data evidence audit

**Audit date:** 2027-01-01

This is a source audit of the supported code list, not a complete MCA master
table and not a registry lookup. A verified entry means the published government
material supports its code/label association. It does not establish that every
syntactically valid CIN is issued, active, or registered, nor that a code is
still allocated today. The industry segment is checked for five digits only.

The runtime map is in `src/app/core/data/codes.ts`. Each verified entry has
a stable source URL and an evidence note (including example CINs for jurisdiction
codes where appropriate). The archived reference files remain unchanged.

## Coverage

| Segment | Supported | Verified | Pending |
| --- | ---: | ---: | ---: |
| Listing status | 2 | 2 | 0 |
| State/RoC | 43 | 38 | 5 |
| Company type | 12 | 12 | 0 |
| Total | 57 | 52 | 5 |

## Evidence method

- MCA [metadata](https://www.mcacdm.nic.in/docs/metadata.pdf) documents the CIN
  structure. The FIU-IND [FINGate 2.0 reporting manual v1.4, printed pp. 70–71](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70)
  describes listing and company-type codes, including FLC (public financial lease
  company). These descriptions are government reporting conventions, not an
  exhaustive authoritative MCA allocation table.
- MCA [Section 25 company list](https://www.mca.gov.in/MCA21/dca/RegulatoryRep/pdf/Section25_Companies.pdf)
  and [EES company list](https://www.mca.gov.in/MCA21/dca/EES_Companies_List/List_of_companies_from_LTOQ.pdf)
  give actual CINs and corresponding jurisdictions, including PN (Pune),
  TZ (Coimbatore), OR (Odisha) and UR (Uttarakhand). The
  [June 2014 MCA newsletter](https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf#page=2)
  explicitly records AP-to-TG reassignment. No retirement date for OR, TG or UR
  was established, so the previous historical-only flags were removed.
- MCA [1988 registrations](https://www.mca.gov.in/Ministry/pdf/llpreg_1988.pdf#page=175)
  support AN; the [STK-5 company list](https://www.mca.gov.in/Ministry/pdf/STK5ListOfCOSearchable.pdf#page=79)
  supports OPC. Additional government undertaking and IEPF records supporting
  DD, DN and NL are linked in the runtime map.
- An official [Ladakh SIDCO order](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2026/10/202610291816992114.pdf#page=1)
  confirms LH (newly added), and the official
  [Lakshadweep Development Corporation notice](https://cdn.s3waas.gov.in/s358238e9ae2dd305d79c2ebc8c1883422/uploads/2020/06/2020060166.pdf#page=1)
  confirms LD.

## Outstanding codes

LA, OD, SK, TS and UT remain provisional archive mappings. Statistical or
postal abbreviations alone do not establish that a code occurs in a CIN.
Existing format acceptance is preserved for compatibility, but the result
explicitly reports pending reference verification. No additional unconfirmed
codes were introduced. Confirm with a published MCA master list or authoritative
CIN record before upgrading a pending mapping.

## Maintenance

Update the map entry, source and evidence note together, then update the
metadata tests in `src/app/core/tests/check.spec.ts` and run the test suite and
production build. Do not infer retirement or registry validity from a single
historical example. No network calls are added to the application.
