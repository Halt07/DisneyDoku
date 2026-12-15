// Checks on the character database and the rankings, run with `yarn test`.
// Most of these catch mistakes made while adding or editing characters, and name what's wrong.
import { describe, expect, it } from 'vitest';
import {
  ALL_TRAITS,
  characters,
  DisneyCharacter,
  findCharactersByTraits,
  findRepeatedRankings,
  findStaleRankings,
  getCharactersForTrait,
  getDuplicateNames,
  getUniquenessScore,
  Kind,
  Renown,
  searchCharacters,
  TRAIT_CATEGORIES,
  TRAIT_RANKINGS,
  validateCharacter,
  verifyAllCharacterRankings,
} from './characterDatabase';
import { FALLBACK_PUZZLE, generatePuzzle, hasDistinctAnswers, isPuzzleSolvable, SEEDED_MIN_ANSWERS } from '../utils/puzzleGenerator';
import { dailySeed, seededRandom, shuffle } from '../utils/random';

const ERAS: string[] = TRAIT_CATEGORIES.era;
const ROLES: string[] = TRAIT_CATEGORIES.role;
const KINDS: string[] = Object.values(Kind);
const KNOWN_TRAITS = new Set<string>(ALL_TRAITS);

// Each character whose traits break a rule, so a failure lists who to fix
const offenders = (breaksRule: (c: DisneyCharacter) => unknown) =>
  characters.filter(breaksRule).map((c) => `${c.name} (${c.movie})`);

describe('characters', () => {
  it('have unique names', () => {
    expect(getDuplicateNames()).toEqual({});
  });

  it('only use known traits', () => {
    expect(characters.flatMap((c) =>
      c.traits.filter((t) => !KNOWN_TRAITS.has(t)).map((t) => `${c.name}: ${t}`),
    )).toEqual([]);
  });

  it("don't list a trait twice", () => {
    expect(offenders((c) => new Set(c.traits).size !== c.traits.length)).toEqual([]);
  });

  it('each have an era, a role, a kind and a gender', () => {
    expect(offenders((c) => !c.traits.some((t) => ERAS.includes(t)))).toEqual([]);
    expect(offenders((c) => !c.traits.some((t) => ROLES.includes(t)))).toEqual([]);
    expect(offenders((c) => !c.traits.some((t) => KINDS.includes(t)))).toEqual([]);
    expect(offenders((c) => !c.traits.includes('Male') && !c.traits.includes('Female'))).toEqual([]);
  });

  it('each have a renown and a movie', () => {
    const renowns: string[] = Object.values(Renown);
    expect(offenders((c) => !renowns.includes(c.renown))).toEqual([]);
    expect(offenders((c) => !c.movie.trim())).toEqual([]);
  });

  it('cover every trait', () => {
    expect(ALL_TRAITS.filter((t) => getCharactersForTrait(t).length === 0)).toEqual([]);
  });
});

describe('trait rankings', () => {
  it('have a list for every trait, and only for traits', () => {
    expect(Object.keys(TRAIT_RANKINGS).sort()).toEqual([...ALL_TRAITS].sort());
  });

  it('rank every character under each of its traits', () => {
    expect(verifyAllCharacterRankings(false)).toEqual({});
  });

  it("only rank characters under traits they have", () => {
    expect(findStaleRankings(false)).toEqual({});
  });

  it('list each character once per trait', () => {
    expect(findRepeatedRankings(false)).toEqual({});
  });
});

describe('uniqueness scores', () => {
  it('are between 1 and 78 for every character and pair of its traits', () => {
    const outOfRange: string[] = [];
    for (const c of characters) {
      for (const t1 of c.traits) {
        for (const t2 of c.traits) {
          if (t1 === t2) continue;
          const score = getUniquenessScore(c.name, t1, t2);
          if (!Number.isInteger(score) || score < 1 || score > 78) {
            outOfRange.push(`${c.name}, ${t1} + ${t2}: ${score}`);
          }
        }
      }
    }
    expect(outOfRange).toEqual([]);
  });
});

describe('answers', () => {
  it('are checked against the character picked, not the first with that name', () => {
    const dash = characters.find((c) => c.name === 'Dash')!;
    expect(validateCharacter(dash, 'Modern Disney', 'Sidekick')).toBe(true);
    expect(validateCharacter(dash, 'Pixar', 'Hero')).toBe(false);
  });

  it('can be searched by part of a name', () => {
    const names = searchCharacters('dash').map((c) => c.name);
    expect(names).toContain('Dash');
    expect(names).toContain('Dashiell(Dash) Parr');
    expect(searchCharacters('a').length).toBeLessThanOrEqual(10);
  });
});

describe('puzzles', () => {
  it('can always be finished, with nine different characters', () => {
    const unfinishable: string[] = [];
    for (let i = 0; i < 500; i++) {
      const { rowTraits, colTraits } = generatePuzzle();
      if (!isPuzzleSolvable(rowTraits, colTraits)) {
        unfinishable.push(`rows ${rowTraits.join(', ')} | columns ${colTraits.join(', ')}`);
      }
    }
    expect(unfinishable).toEqual([]);
  });

  it('fall back to a puzzle that can be finished, even as a seeded puzzle', () => {
    expect(isPuzzleSolvable(FALLBACK_PUZZLE.rowTraits, FALLBACK_PUZZLE.colTraits, SEEDED_MIN_ANSWERS)).toBe(true);
  });

  it('only use known traits', () => {
    for (let i = 0; i < 50; i++) {
      const { rowTraits, colTraits } = generatePuzzle();
      expect([...rowTraits, ...colTraits].filter((t) => !KNOWN_TRAITS.has(t))).toEqual([]);
    }
  });
});

describe('seeded puzzles', () => {
  it('are the same every time for the same seed', () => {
    for (const seed of [1, 42, 20261214]) {
      expect(generatePuzzle(seed)).toEqual(generatePuzzle(seed));
    }
  });

  it('differ between seeds', () => {
    const grids = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => JSON.stringify(generatePuzzle(seed))));
    expect(grids.size).toBeGreaterThan(1);
  });

  it(`can be finished, with at least ${SEEDED_MIN_ANSWERS} answers in every cell`, () => {
    for (let seed = 20260101; seed < 20260101 + 200; seed++) {
      const { rowTraits, colTraits } = generatePuzzle(seed);
      expect(isPuzzleSolvable(rowTraits, colTraits, SEEDED_MIN_ANSWERS)).toBe(true);
    }
  });

  it('give the same uniqueness score for the same answer', () => {
    const score = () => getUniquenessScore('Mufasa', 'Dies', 'Parent', 20261214);
    expect(new Set([score(), score(), score()]).size).toBe(1);
  });

  it('use the local date for the daily seed', () => {
    expect(dailySeed(new Date(2026, 11, 14))).toBe(20261214);
  });

  it('shuffle into a reordering of the same items', () => {
    const items = [...Array(20).keys()];
    const shuffled = shuffle(items, seededRandom(7));
    expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
    expect(shuffled).toEqual(shuffle(items, seededRandom(7)));
  });
});

describe('the distinct answers check', () => {
  it('needs a different answer for each cell', () => {
    expect(hasDistinctAnswers([['Ariel'], ['Ariel']])).toBe(false);
    expect(hasDistinctAnswers([['Ariel', 'Belle'], ['Ariel']])).toBe(true);
    expect(hasDistinctAnswers([['Ariel', 'Belle'], ['Ariel', 'Belle'], ['Belle', 'Ariel']])).toBe(false);
    expect(hasDistinctAnswers([['Ariel'], []])).toBe(false);
  });

  it('moves an earlier answer aside when that frees one for a later cell', () => {
    // Cell 1 takes Ariel first, then has to switch to Belle so cell 2 can have Ariel
    expect(hasDistinctAnswers([['Ariel', 'Belle'], ['Ariel'], ['Belle', 'Mulan']])).toBe(true);
  });
});
