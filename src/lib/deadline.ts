/**
 * The deadline engine's data, shared by the comparison builds so the three of them differ in
 * art direction and in nothing else.
 *
 * Two files feed it. `statute-of-limitations-by-state.json` holds all fifty-one jurisdictions,
 * and for forty-five of them it carries the period, the section, a link to the state's own code
 * and a verbatim quote from it. The nine states that have a file of their own are better served
 * by that file, which knows the claim types the state actually recognises, where its clock
 * starts and what moves it, so the fifty-one state file defers to them and holds only a map of
 * labels. Reading the first alone leaves nothing to say about New York, where most of the firms
 * on this site are, and New York happens to be one of the few states where an injury claim runs
 * three years rather than two. Both are merged here, the state's own file winning.
 */
import byState from '../data/research/statute-of-limitations-by-state.json';
import solCA from '../data/research/statute-of-limitations-ca.json';
import solFL from '../data/research/statute-of-limitations-fl.json';
import solGA from '../data/research/statute-of-limitations-ga.json';
import solIN from '../data/research/statute-of-limitations-in.json';
import solMA from '../data/research/statute-of-limitations-ma.json';
import solMD from '../data/research/statute-of-limitations-md.json';
import solNY from '../data/research/statute-of-limitations-ny.json';
import solOR from '../data/research/statute-of-limitations-or.json';
import solTX from '../data/research/statute-of-limitations-tx.json';

export const CLAIMS = [
  ['personal_injury', 'injured', 'a personal injury claim', 'the day you were hurt'],
  ['wrongful_death', 'lost a family member', 'a wrongful death claim', 'the death'],
  ['medical_malpractice', 'harmed by medical care', 'a medical malpractice claim',
   'the day of the treatment'],
  ['property_damage', 'had property damaged', 'a property damage claim', 'the day of the damage'],
] as const;

export interface Rule {
  months: number;
  period: string;
  statute: string;
  url: string;
  quote: string | null;
  clock: string | null;
  detail: string | null;
  /** True when the period really is one number of years, and the single date below it is safe. */
  simple: boolean;
}

export interface StateEntry {
  code: string;
  state: string;
  via: string;
  /** Has a file of its own: the exceptions, the recent amendments, the other claim types. */
  deep: boolean;
  [claim: string]: any;
}

/**
 * Thirty-three of the hundred and eighty entries are not one number. Colorado's injury deadline
 * is two years and three for a motor vehicle crash; Connecticut's is two with a three year
 * outside limit; Louisiana's wrongful death is the longer of one year from the death and two
 * from the injury. Showing a single computed date for those without saying so would tell a
 * Colorado driver they have two years when they have three, which is the one mistake this may
 * not make. They still get a date, and they say in the answer that the rule is not a number.
 */
const SIMPLE = /^\d+\s+years?(\s+from\b.*)?$/i;

const DEEP: Record<string, any> = { CA: solCA, FL: solFL, GA: solGA, IN: solIN, MA: solMA,
                                    MD: solMD, NY: solNY, OR: solOR, TX: solTX };

/** Years arrive as strings from the per-state files, and "2.5" is a real one: NY malpractice. */
const monthsOf = (years: unknown) => Math.round(Number(years) * 12);

export function buildEngine(): StateEntry[] {
  const states = (byState as any).states as any[];
  return states.map(s => {
    const own = DEEP[s.code];
    const out: StateEntry = {
      code: s.code,
      state: s.state,
      via: own ? `${own.source.who}, ${own.source.what}` : s.via,
      deep: !!own,
    };
    for (const [key] of CLAIMS) {
      const label = s.from?.[key];
      const row = own && label ? (own.rows as any[]).find(r => r.claim === label) : null;
      const c = row ?? s[key];
      if (c && typeof c === 'object' && c.years) {
        out[key] = {
          months: monthsOf(c.years),
          period: c.period,
          statute: c.statute,
          url: c.url,
          quote: c.quote ?? null,
          clock: row ? row.clock : null,
          detail: row ? row.note : (c.detail ?? null),
          simple: SIMPLE.test(String(c.period || '').trim()),
        } satisfies Rule;
      }
    }
    return out;
  }).sort((a, b) => a.state.localeCompare(b.state));
}

export const EDITION = (byState as any).measured_at as string;

export const editionLabel = () =>
  new Date(EDITION + 'T00:00:00Z').toLocaleDateString('en-GB',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** 2.5 years reads as "2.5", not as "3". */
export const inYears = (months: number) =>
  Number.isInteger(months / 12) ? String(months / 12) : (months / 12).toFixed(1);

/**
 * A tile grid of the United States: one square per jurisdiction, placed in roughly the shape of
 * the country. It is the convention newsrooms reach for when every state has to be the same size
 * because every state carries the same weight, which is exactly true of a deadline: Wyoming's
 * two years matters as much as California's to the person it applies to. A real map would give
 * Montana forty times the pixels of Rhode Island and say something false about the data.
 *
 * Eleven columns by eight rows, all fifty states and the District.
 */
export const TILE: Record<string, [number, number]> = {
  AK: [0, 0], ME: [10, 0],
  VT: [9, 1], NH: [10, 1],
  WA: [0, 2], ID: [1, 2], MT: [2, 2], ND: [3, 2], MN: [4, 2], IL: [5, 2], WI: [6, 2],
  MI: [7, 2], NY: [8, 2], RI: [9, 2], MA: [10, 2],
  OR: [0, 3], NV: [1, 3], WY: [2, 3], SD: [3, 3], IA: [4, 3], IN: [5, 3], OH: [6, 3],
  PA: [7, 3], NJ: [8, 3], CT: [9, 3],
  CA: [0, 4], UT: [1, 4], CO: [2, 4], NE: [3, 4], MO: [4, 4], KY: [5, 4], WV: [6, 4],
  VA: [7, 4], MD: [8, 4], DE: [9, 4],
  AZ: [1, 5], NM: [2, 5], KS: [3, 5], AR: [4, 5], TN: [5, 5], NC: [6, 5], SC: [7, 5],
  DC: [8, 5],
  OK: [3, 6], LA: [4, 6], MS: [5, 6], AL: [6, 6], GA: [7, 6],
  HI: [0, 7], TX: [3, 7], FL: [8, 7],
};

export const TILE_COLS = 11;
export const TILE_ROWS = 8;
