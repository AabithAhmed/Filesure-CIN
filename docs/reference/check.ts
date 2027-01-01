import { STATES, COMPANY_TYPES } from './codes.ts';

export interface Result {
  input: string;
  value: string;            // cleaned number
  kind: 'company' | 'llp' | 'unknown';
  valid: boolean;
  fixes: string[];          // what we changed, in plain words
  errors: string[];         // why it is invalid
  details: Record<string, string>;
}

/** Only safe fixes: formatting, never a guess about which letter or digit was meant. */
export function clean(input: string) {
  const fixes: string[] = [];
  let v = input;
  const apply = (next: string, note: string) => { if (next !== v) { fixes.push(note); v = next; } };
  v = v.trim();
  apply(v.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, ''), 'Removed punctuation around the number');
  apply(v.replace(/\s+/g, ''), 'Removed spaces');
  apply(v.toUpperCase(), 'Changed to capital letters');
  apply(v.replace(/[\u2010-\u2015\u2212]/g, '-'), 'Replaced a long dash with a hyphen');
  apply(v.replace(/^([A-Z]{3})(\d{4})$/, '$1-$2'), 'Added the missing hyphen in the LLPIN');
  return { value: v, fixes };
}

/** One entry per part of a CIN. A new rule = a new entry. */
const PARTS = [
  { name: 'Listing status', from: 0, to: 1,
    read: (s: string) => ({ L: 'Listed', U: 'Unlisted' } as Record<string, string>)[s],
    expect: 'L (listed) or U (unlisted)' },
  { name: 'Industry code', from: 1, to: 6,
    read: (s: string) => (/^\d{5}$/.test(s) ? s : undefined), expect: '5 digits' },
  { name: 'State', from: 6, to: 8,
    read: (s: string) => STATES[s], expect: 'a known state code' },
  { name: 'Year of incorporation', from: 8, to: 12,
    read: (s: string, year: number) => (/^\d{4}$/.test(s) && +s >= 1850 && +s <= year ? s : undefined),
    expect: 'a year from 1850 to this year' },
  { name: 'Company type', from: 12, to: 15,
    read: (s: string) => COMPANY_TYPES[s], expect: 'a known company type code' },
  { name: 'Registration number', from: 15, to: 21,
    read: (s: string) => (/^\d{6}$/.test(s) ? s : undefined), expect: '6 digits' },
];

export function check(input: string, year = new Date().getFullYear()): Result {
  const { value, fixes } = clean(input);
  const r: Result = { input, value, fixes, kind: 'unknown', valid: false, errors: [], details: {} };

  if (/^[A-Z]{3}-\d{4}$/.test(value)) {
    return { ...r, kind: 'llp', valid: true, details: { Note: 'An LLPIN does not show state, year or type' } };
  }
  if (value.length !== 21) {
    r.errors.push(value.includes('-')
      ? 'Looks like an LLPIN, but it must be 3 letters, a hyphen and 4 digits (AAA-1234)'
      : `A CIN has 21 characters, this has ${value.length}. An LLPIN looks like AAA-1234`);
    return r;
  }
  r.kind = 'company';
  for (const p of PARTS) {
    const raw = value.slice(p.from, p.to);
    const meaning = p.read(raw, year);
    if (meaning) r.details[p.name] = meaning;
    else {
      const at = p.to - p.from === 1 ? `Character ${p.to}` : `Characters ${p.from + 1}–${p.to}`;
      r.errors.push(`${at} (${p.name.toLowerCase()}): found “${raw}”, expected ${p.expect}`);
    }
  }
  r.valid = r.errors.length === 0;
  return r;
}

export const checkList = (text: string) =>
  text.split(/\r?\n/).filter(line => line.trim()).map(line => check(line));
