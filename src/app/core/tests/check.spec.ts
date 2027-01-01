import { check, checkList } from '../check';
import { clean } from '../cleaning';
import { COMPANY_TYPE_CODES, LISTING_STATUS_CODES, STATE_CODES } from '../data/codes';
import { DEFAULT_MIN_YEAR, resolveValidationOptions } from '../validators';

describe('core validation — original reference cases', () => {
  it('accepts a valid CIN and decodes state', () => {
    const result = check('L17110MH1973PLC019786', { referenceYear: 2026 });

    expect(result.isFormatValid).toBe(true);
    expect(result.type).toBe('CIN');
    expect(result.details['State']).toBe('Maharashtra');
    expect(result.errors).toHaveLength(0);
    expect(result.segments).toHaveLength(6);
  });

  it('applies and reports safe formatting fixes while keeping outer trim silent', () => {
    const raw = '  l17110 mh1973plc019786, ';
    const result = check(raw, { referenceYear: 2026 });

    expect(result.originalInput).toBe(raw);
    expect(result.cleanedInput).toBe('L17110MH1973PLC019786');
    expect(result.isFormatValid).toBe(true);
    expect(result.fixes).toHaveLength(3);
    expect(result.fixes).toEqual([
      'Removed punctuation around the number',
      'Removed spaces',
      'Changed to capital letters',
    ]);
  });

  it('adds missing hyphen in a valid LLPIN', () => {
    const result = check('aaa1234');

    expect(result.isFormatValid).toBe(true);
    expect(result.type).toBe('LLPIN');
    expect(result.cleanedInput).toBe('AAA-1234');
    expect(result.fixes).toContain('Added the missing hyphen in the LLPIN');
  });

  it('reports all CIN segment errors together', () => {
    const result = check('X17110ZZ2099PLC019786', { referenceYear: 2026 });

    expect(result.isFormatValid).toBe(false);
    expect(result.type).toBe('CIN');
    expect(result.errors).toHaveLength(3);
    expect(result.errors.map((error) => error.code)).toEqual([
      'CIN_INVALID_LISTING_STATUS',
      'CIN_UNKNOWN_STATE_CODE',
      'CIN_INVALID_YEAR',
    ]);
    expect(result.errors[0].position).toBe(1);
    expect(result.errors[1].position).toBe(7);
    expect(result.errors[2].position).toBe(9);
  });

  it('does not silently replace letter O with digit 0', () => {
    const result = check('L1711OMH1973PLC019786', { referenceYear: 2026 });

    expect(result.isFormatValid).toBe(false);
    expect(result.cleanedInput).toBe('L1711OMH1973PLC019786');
    expect(result.errors[0].code).toBe('CIN_INVALID_INDUSTRY_CODE');
    expect(result.errors[0].actual).toBe('1711O');
  });

  it('ignores blank lines in checkList', () => {
    expect(checkList('\n\n  \n')).toHaveLength(0);
  });
});

describe('core validation — edge cases and assignment rules', () => {
  it('returns EMPTY_INPUT for empty, whitespace-only, and punctuation-only input without false fixes', () => {
    for (const raw of ['', '   ', '---', ',,,', '  ...  ']) {
      const result = check(raw);

      expect(result.isFormatValid).toBe(false);
      expect(result.cleanedInput).toBe('');
      expect(result.originalInput).toBe(raw);
      expect(result.fixes).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe('EMPTY_INPUT');
    }
  });

  it('does not silently replace letter I with digit 1', () => {
    const result = check('L17110MH1973PLC0I9786', { referenceYear: 2026 });

    expect(result.isFormatValid).toBe(false);
    expect(result.errors[0].code).toBe('CIN_INVALID_REGISTRATION_NUMBER');
    expect(result.errors[0].actual).toBe('0I9786');
  });

  it('reports all six CIN segment error categories with exact 1-based positions', () => {
    const result = check('X1711AXX1849ZZZ01978A', { referenceYear: 2026 });

    expect(result.isFormatValid).toBe(false);
    expect(result.type).toBe('CIN');
    expect(result.errors).toHaveLength(6);

    expect(result.errors.map((e) => [e.code, e.field, e.position, e.actual])).toEqual([
      ['CIN_INVALID_LISTING_STATUS', 'listingStatus', 1, 'X'],
      ['CIN_INVALID_INDUSTRY_CODE', 'industryCode', 2, '1711A'],
      ['CIN_UNKNOWN_STATE_CODE', 'stateCode', 7, 'XX'],
      ['CIN_INVALID_YEAR', 'incorporationYear', 9, '1849'],
      ['CIN_UNKNOWN_COMPANY_TYPE', 'companyType', 13, 'ZZZ'],
      ['CIN_INVALID_REGISTRATION_NUMBER', 'registrationNumber', 16, '01978A'],
    ]);

    expect(result.segments.map((s) => [s.from, s.to, s.valid])).toEqual([
      [1, 1, false],
      [2, 6, false],
      [7, 8, false],
      [9, 12, false],
      [13, 15, false],
      [16, 21, false],
    ]);
  });

  it('describes unknown codes as unrecognized by FileSure’s dataset, not non-existent companies', () => {
    const result = check('L17110ZZ1973QQQ019786', { referenceYear: 2026 });

    expect(result.errors[0].message).toContain('not recognized in FileSure’s reference dataset');
    expect(result.errors[0].message).toContain('does not prove the company does not exist');
    expect(result.errors[1].message).toContain('not recognized in FileSure’s reference dataset');
    expect(result.errors[1].message).toContain('does not prove the company does not exist');
  });

  it('replaces long dashes with a hyphen and reports the fix', () => {
    for (const dash of ['\u2010', '\u2013', '\u2014', '\u2212']) {
      const result = check(`aaa${dash}1234`);

      expect(result.isFormatValid).toBe(true);
      expect(result.cleanedInput).toBe('AAA-1234');
      expect(result.fixes).toContain('Replaced a long dash with a hyphen');
    }
  });

  it('populates LLPIN details per HANDOFF.md specification', () => {
    const result = check('AAA-1234');

    expect(result.isFormatValid).toBe(true);
    expect(result.type).toBe('LLPIN');
    expect(result.details).toEqual({
      'Listing status': 'Not applicable (LLP)',
      State: 'Not in an LLPIN',
      'Year of incorporation': 'Not in an LLPIN',
      'Company type': 'Limited liability partnership',
    });
  });

  it('rejects malformed LLPINs containing a hyphen', () => {
    for (const sample of ['AA-1234', 'AAA-12345', '12A-1234', 'AAA-12B4']) {
      const result = check(sample);

      expect(result.isFormatValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LLPIN_FORMAT');
    }
  });

  it('detects foreign company identifiers gently without claiming full validation', () => {
    const result = check('F01234');

    expect(result.type).toBe('FOREIGN_COMPANY');
    expect(result.isFormatValid).toBe(false);
    expect(result.note).toBeTruthy();
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe('FOREIGN_COMPANY_NOT_VALIDATED');
  });

  it('reports UNEXPECTED_SEPARATOR for internal punctuation and hyphenated CIN-like strings', () => {
    const commaInCin = check(',L17110,MH1973PLC019786,', { referenceYear: 2026 });
    expect(commaInCin.isFormatValid).toBe(false);
    expect(commaInCin.originalInput).toBe(',L17110,MH1973PLC019786,');
    expect(commaInCin.errors[0].code).toBe('UNEXPECTED_SEPARATOR');
    expect(commaInCin.errors[0].actual).toBe(',L17110,MH1973PLC019786,');
    expect(commaInCin.errors[0].message).toContain('“,”');
    expect(commaInCin.errors[0].position).toBe(8);

    const semicolonInCin = check('L17110;MH1973PLC019786', { referenceYear: 2026 });
    expect(semicolonInCin.isFormatValid).toBe(false);
    expect(semicolonInCin.errors[0].code).toBe('UNEXPECTED_SEPARATOR');
    expect(semicolonInCin.errors[0].actual).toBe('L17110;MH1973PLC019786');
    expect(semicolonInCin.errors[0].message).toContain('“;”');
    expect(semicolonInCin.errors[0].position).toBe(7);

    const hyphenatedCin = check('L17110-MH1973-PLC019786', { referenceYear: 2026 });
    expect(hyphenatedCin.isFormatValid).toBe(false);
    expect(hyphenatedCin.errors[0].code).toBe('UNEXPECTED_SEPARATOR');
    expect(hyphenatedCin.errors[0].position).toBe(7);
    expect(hyphenatedCin.errors[0].message).not.toContain('LLPIN');

    const enDashCin = check('L17110\u2013MH1973PLC019786', { referenceYear: 2026 });
    expect(enDashCin.isFormatValid).toBe(false);
    expect(enDashCin.fixes).toContain('Replaced a long dash with a hyphen');
    expect(enDashCin.errors[0].code).toBe('UNEXPECTED_SEPARATOR');
    expect(enDashCin.errors[0].message).not.toContain('LLPIN');
  });

  it('distinguishes label-prefixed input from multiple complete identifiers', () => {
    const labeledLines = [
      'CIN: L17110MH1973PLC019786',
      '1) L17110MH1973PLC019786',
      'Note: AAA-1234',
      'CIN, L17110MH1973PLC019786',
    ];

    for (const line of labeledLines) {
      const cleaned = clean(line);
      expect(cleaned.lineIssue).toBe('unexpected_text');
      expect(cleaned.hasMultipleTokens).toBe(false);

      const result = check(line);
      expect(result.isFormatValid).toBe(false);
      expect(result.errors[0].code).toBe('UNEXPECTED_TEXT_ON_LINE');
    }
  });

  it('detects multiple complete identifiers on one line before stripping whitespace', () => {
    const multiLines = [
      'L17110MH1973PLC019786 U74999DL2019PTC123456',
      'L17110MH1973PLC019786, U74999DL2019PTC123456',
      'L17110MH1973PLC019786; U74999DL2019PTC123456',
      'L17110MH1973PLC019786\tU74999DL2019PTC123456',
      'AAA-1234 BBB-5678',
      'aaa1234 bbb5678',
      'L17110MH1973PLC019786, F01234',
      'F01234 F05678',
    ];

    for (const line of multiLines) {
      const cleaned = clean(line);
      expect(cleaned.lineIssue).toBe('multiple_identifiers');
      expect(cleaned.hasMultipleTokens).toBe(true);

      const result = check(line);
      expect(result.isFormatValid).toBe(false);
      expect(result.type).toBe('UNKNOWN');
      expect(result.errors[0].code).toBe('MULTIPLE_IDENTIFIERS_ON_LINE');
    }
  });

  it('still repairs accidental spaces inside a single CIN or LLPIN', () => {
    const spacedCin = check('l17110 mh1973 plc 019786', { referenceYear: 2026 });
    expect(spacedCin.isFormatValid).toBe(true);
    expect(spacedCin.cleanedInput).toBe('L17110MH1973PLC019786');

    const spacedLlpin = check('aaa – 1234');
    expect(spacedLlpin.isFormatValid).toBe(true);
    expect(spacedLlpin.cleanedInput).toBe('AAA-1234');
  });

  it('flags duplicate valid and invalid identifiers without overriding format validity', () => {
    const input = [
      'L17110MH1973PLC019786',
      '',
      '  l17110 mh1973plc019786, ',
      'X17110ZZ2099PLC019786',
      'x17110zz2099plc019786',
      'F01234',
      'f01234',
      'aaa1234',
      'AAA-1234',
    ].join('\r\n');

    const results = checkList(input, { referenceYear: 2026 });

    expect(results).toHaveLength(8);

    // Valid CIN duplicate (CRLF preserved line numbers across blank line 2)
    expect(results[0].lineNumber).toBe(1);
    expect(results[0].isDuplicate).toBe(false);
    expect(results[1].lineNumber).toBe(3);
    expect(results[1].isFormatValid).toBe(true);
    expect(results[1].isDuplicate).toBe(true);
    expect(results[1].duplicateOfLine).toBe(1);

    // Invalid CIN duplicate stays invalid with all 3 errors intact
    expect(results[2].lineNumber).toBe(4);
    expect(results[2].isFormatValid).toBe(false);
    expect(results[2].errors).toHaveLength(3);
    expect(results[3].lineNumber).toBe(5);
    expect(results[3].isFormatValid).toBe(false);
    expect(results[3].errors).toHaveLength(3);
    expect(results[3].isDuplicate).toBe(true);
    expect(results[3].duplicateOfLine).toBe(4);

    // Foreign company duplicate stays invalid
    expect(results[4].lineNumber).toBe(6);
    expect(results[4].isFormatValid).toBe(false);
    expect(results[5].lineNumber).toBe(7);
    expect(results[5].isFormatValid).toBe(false);
    expect(results[5].isDuplicate).toBe(true);
    expect(results[5].duplicateOfLine).toBe(6);

    // Valid LLPIN duplicate
    expect(results[6].lineNumber).toBe(8);
    expect(results[7].lineNumber).toBe(9);
    expect(results[7].isFormatValid).toBe(true);
    expect(results[7].isDuplicate).toBe(true);
    expect(results[7].duplicateOfLine).toBe(8);
  });

  it('does not deduplicate multi-identifier, labeled, or empty lines', () => {
    const input = [
      'L17110MH1973PLC019786 U74999DL2019PTC123456',
      'L17110MH1973PLC019786 U74999DL2019PTC123456',
      'CIN: L17110MH1973PLC019786',
      'CIN: L17110MH1973PLC019786',
      '---',
      '---',
    ].join('\n');

    const results = checkList(input, { referenceYear: 2026 });
    expect(results).toHaveLength(6);
    for (const result of results) {
      expect(result.isDuplicate).toBe(false);
    }
  });

  it('enforces the 1850 minimum incorporation year as an assignment rule', () => {
    // 1850 is sourced from docs/reference/HANDOFF.md and docs/reference/check.ts
    expect(DEFAULT_MIN_YEAR).toBe(1850);

    expect(check('L17110MH1849PLC019786', { referenceYear: 2026 }).isFormatValid).toBe(false);
    expect(check('L17110MH1850PLC019786', { referenceYear: 2026 }).isFormatValid).toBe(true);
    expect(check('L17110MH2026PLC019786', { referenceYear: 2026 }).isFormatValid).toBe(true);
    expect(check('L17110MH2027PLC019786', { referenceYear: 2026 }).isFormatValid).toBe(false);
  });

  it('throws RangeError for invalid configuration options even on empty batch input', () => {
    expect(() => resolveValidationOptions({ minYear: 2027, referenceYear: 2026 })).toThrow(
      RangeError,
    );
    expect(() => check('L17110MH1973PLC019786', { minYear: 2027, referenceYear: 2026 })).toThrow(
      RangeError,
    );
    expect(() => checkList('', { minYear: 2027, referenceYear: 2026 })).toThrow(RangeError);
    expect(() => resolveValidationOptions({ minYear: 1850.5 })).toThrow(RangeError);
    expect(() => resolveValidationOptions({ referenceYear: Number.NaN })).toThrow(RangeError);
  });

  it('supports documented state/RoC codes without inferring retirement from older records', () => {
    for (const code of ['OR', 'TG', 'UR', 'PN', 'TZ', 'LH', 'LD']) {
      const result = check(`L17110${code}2026PLC019786`, {
        referenceYear: 2026,
        allowHistoricalCodes: false,
      });
      expect(result.isFormatValid).toBe(true);
      expect(result.segments[2].verificationStatus).toBe('verified');
      expect(result.segments[2].historical).toBeUndefined();
    }
    for (const code of ['OD', 'TS', 'UT', 'LA', 'SK']) {
      const result = check(`L17110${code}1973PLC019786`, { referenceYear: 2026 });
      expect(result.isFormatValid).toBe(true);
      expect(result.segments[2].verificationStatus).toBe('pending_verification');
    }
    const ladakh = check('U74999LH2021GOI011282', { referenceYear: 2026 });
    expect(ladakh.details['State']).toBe('Ladakh');
  });

  it('accepts all 12 supported company-type codes in valid CIN format', () => {
    const codes = Object.keys(COMPANY_TYPE_CODES);
    expect(codes).toHaveLength(12);

    for (const code of codes) {
      const result = check(`U74999MH2020${code}123456`, { referenceYear: 2026 });
      expect(result.isFormatValid).toBe(true);
      expect(result.details['Company type']).toBe(COMPANY_TYPE_CODES[code].label);
    }
  });

  it('propagates both verified and provisional reference metadata onto ParsedSegment results', () => {
    const result = check('L17110OR1973FLC019786', { referenceYear: 2026 });
    expect(result.segments[0].verificationStatus).toBe('verified');
    expect(result.segments[0].referenceSource).toContain('mcacdm.nic.in');
    expect(result.segments[1].verificationStatus).toBeUndefined();
    expect(result.segments[2].verificationStatus).toBe('verified');
    expect(result.segments[2].referenceSource).toContain('mca.gov.in');
    expect(result.segments[4].verificationStatus).toBe('verified');
    expect(result.segments[4].referenceSource).toContain('fiuindia.gov.in');
    expect(result.segments[4].referenceNote).toContain('financial lease');

    const pending = check('L17110OD1973FLC019786', { referenceYear: 2026 });
    expect(pending.segments[2].verificationStatus).toBe('pending_verification');
    expect(pending.segments[2].referenceSource).toBe('docs/reference/codes.ts');
    expect(pending.segments[2].referenceNote).toContain('does not establish');
  });

  it('keeps the 5-digit industry-code segment and rejects 6-digit NIC-style input', () => {
    const valid = check('L17110MH1973PLC019786', { referenceYear: 2026 });
    expect(valid.segments[1]).toEqual({
      key: 'industryCode',
      label: 'Industry code',
      raw: '17110',
      value: '17110',
      valid: true,
      from: 2,
      to: 6,
    });

    const sixDigitNic = check('L171101MH1973PLC019786', { referenceYear: 2026 });
    expect(sixDigitNic.isFormatValid).toBe(false);
    expect(sixDigitNic.errors[0].code).toBe('INVALID_LENGTH');
  });

  it('excludes unconfirmed codes (DC, MR, ME, UW, WR)', () => {
    for (const unconfirmed of ['DC', 'MR', 'ME', 'UW', 'WR']) {
      expect(STATE_CODES[unconfirmed]).toBeUndefined();
      const result = check(`L17110${unconfirmed}1973PLC019786`, { referenceYear: 2026 });
      expect(result.isFormatValid).toBe(false);
      expect(result.errors[0].code).toBe('CIN_UNKNOWN_STATE_CODE');
    }
  });

  it('retains source evidence and explicitly marks five outstanding reference mappings', () => {
    const allEntries = [
      ...Object.values(LISTING_STATUS_CODES),
      ...Object.values(STATE_CODES),
      ...Object.values(COMPANY_TYPE_CODES),
    ];
    expect(allEntries.length).toBe(2 + 43 + 12);
    expect(allEntries.filter((entry) => entry.verificationStatus === 'verified')).toHaveLength(52);
    expect(allEntries.filter((entry) => entry.verificationStatus === 'pending_verification')
      .map((entry) => entry.code).sort()).toEqual(['LA', 'OD', 'SK', 'TS', 'UT']);
    for (const entry of allEntries) {
      expect(entry.note).toBeTruthy();
      expect(entry.note).not.toContain('vertexaisearch');
      if (entry.verificationStatus === 'verified') {
        expect(entry.source?.startsWith('https://')).toBe(true);
      } else {
        expect(entry.source).toBe('docs/reference/codes.ts');
      }
    }
  });

  it('rejects extra Unicode letters, symbols, invisible controls and non-ASCII digits without alteration', () => {
    const cin = 'L17110MH1973PLC019786';
    const cases = [
      [`é${cin}`, 'é', 1],
      [`${cin}é`, 'é', 22],
      [`${cin}😀`, '😀', 22],
      [`  "${cin}é"`, 'é', 25],
      [`﻿${cin}`, '﻿', 1],
      [`${cin}​`, '​', 22],
      ['L１７１１０MH1973PLC019786', '１', 2],
      ['L17110MH1973PıC019786', 'ı', 14],
      ['L17110MH1973PſC019786', 'ſ', 14],
      ['ÁAA-1234', '́', 2],
      [`$${cin}`, '$', 1],
      ['é', 'é', 1],
    ] as const;
    for (const [input, character, position] of cases) {
      const result = check(input);
      expect(result.isFormatValid).toBe(false);
      expect(result.originalInput).toBe(input);
      expect(result.cleanedInput).toBe(input);
      expect(result.fixes).toHaveLength(0);
      expect(result.errors[0].code).toBe('UNEXPECTED_CHARACTER');
      expect(result.errors[0].actual).toBe(character);
      expect(result.errors[0].position).toBe(position);
      expect(result.errors[0].message).toContain('U+');
    }
  });

  it('still accepts explicitly supported wrapping punctuation, whitespace and LLPIN dashes', () => {
    const wrapped = check('  “l17110 mh1973plc019786,”  ');
    expect(wrapped.isFormatValid).toBe(true);
    expect(wrapped.cleanedInput).toBe('L17110MH1973PLC019786');
    expect(wrapped.fixes).toHaveLength(3);
    expect(check('aaa–1234').cleanedInput).toBe('AAA-1234');
    expect(checkList('\uFEFF').length).toBe(1);
  });

  it('processes a 5,000-line batch accurately and logs elapsed time', () => {
    const lines = Array.from({ length: 5000 }, (_, i) =>
      i % 2 === 0 ? 'L17110MH1973PLC019786' : 'AAA-1234',
    ).join('\n');

    const start = performance.now();
    const results = checkList(lines, { referenceYear: 2026 });
    const elapsedMs = performance.now() - start;

    console.info(`[FileSure benchmark] 5,000-line batch processed in ${elapsedMs.toFixed(2)} ms`);

    expect(results).toHaveLength(5000);
    expect(results.filter((r) => r.isFormatValid)).toHaveLength(5000);
    expect(results.filter((r) => r.isDuplicate)).toHaveLength(4998);
  });
});
