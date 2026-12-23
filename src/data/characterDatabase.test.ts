// Checks on the character database and the rankings, run with `yarn test`.
// Most of these catch mistakes made while adding or editing characters, and name what's wrong.
import { describe, expect, it } from 'vitest';
import {
  adjustForAnswerCount,
  ALIASES,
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
  searchCharacters,
  searchIn,
  TRAIT_CATEGORIES,
  TRAIT_RANKINGS,
  validateCharacter,
  verifyAllCharacterRankings,
} from './characterDatabase';
import {
  charactersInPlay,
  countAnswers,
  ERA_FREE_FALLBACK_PUZZLE,
  FALLBACK_PUZZLE,
  generatePuzzle,
  hasDistinctAnswers,
  isPuzzleSolvable,
  MIN_ANSWERS,
  TIME_ERAS,
} from '../utils/puzzleGenerator';
import { ALL_ERAS, canExclude, MIN_ERAS } from '../utils/eraSettings';
import { dailySeed, isDailySeed, seededRandom, shuffle } from '../utils/random';
import { TRAIT_GUIDE } from './traitGuide';
import { groupByTitle } from './characterList';
import { EXAMPLE_CELLS, EXAMPLE_COLS, EXAMPLE_GUESS, EXAMPLE_ROWS, EXAMPLE_SEED } from './howToPlay';
import { getTraitIcon } from '../utils/traitStyle';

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

  it('each have a time era, not just Popular or Obscure, which sit on top of one', () => {
    expect(offenders((c) => !c.traits.some((t) => TIME_ERAS.includes(t)))).toEqual([]);
  });

  it('each have a movie', () => {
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
  it('are between 1 and 89 for every character and pair of its traits', () => {
    const outOfRange: string[] = [];
    for (const c of characters) {
      for (const t1 of c.traits) {
        for (const t2 of c.traits) {
          if (t1 === t2) continue;
          const score = getUniquenessScore(c.name, t1, t2);
          if (!Number.isInteger(score) || score < 1 || score > 89) {
            outOfRange.push(`${c.name}, ${t1} + ${t2}: ${score}`);
          }
        }
      }
    }
    expect(outOfRange).toEqual([]);
  });

  it('are higher when fewer answers fit the cell, and barely change when many do', () => {
    expect([1, 3, 5, 25].map((count) => adjustForAnswerCount(10, count))).toEqual([55, 25, 19, 12]);
  });

  it('keep the same order whatever the number of answers', () => {
    for (const count of [1, 2, 5, 50]) {
      for (let score = 1; score < 78; score++) {
        expect(adjustForAnswerCount(score + 1, count)).toBeGreaterThanOrEqual(adjustForAnswerCount(score, count));
      }
    }
  });

  it('can count only the answers in play', () => {
    const score = (count: number) => getUniquenessScore('Mufasa', 'Dies', 'Parent', 1, count);
    expect(score(1)).toBeGreaterThan(score(20));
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
    expect(names).toContain('Dash Parr');
    expect(searchCharacters('a').length).toBeLessThanOrEqual(10);
  });

  it('can be searched without typing accents', () => {
    expect(searchCharacters('hector').map((c) => c.name)).toContain('Héctor');
    expect(searchCharacters('senor senior').map((c) => c.name)).toContain('Señor Senior Sr.');
  });
});

describe('puzzles', () => {
  it(`can always be finished, with at least ${MIN_ANSWERS} answers in every cell`, () => {
    const unfinishable: string[] = [];
    for (let i = 0; i < 500; i++) {
      const { rowTraits, colTraits } = generatePuzzle();
      if (!isPuzzleSolvable(rowTraits, colTraits, MIN_ANSWERS)) {
        unfinishable.push(`rows ${rowTraits.join(', ')} | columns ${colTraits.join(', ')}`);
      }
    }
    expect(unfinishable).toEqual([]);
  });

  it('fall back to a puzzle that can be finished, even as a seeded puzzle', () => {
    expect(isPuzzleSolvable(FALLBACK_PUZZLE.rowTraits, FALLBACK_PUZZLE.colTraits, MIN_ANSWERS)).toBe(true);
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

  it(`can be finished, with at least ${MIN_ANSWERS} answers in every cell`, () => {
    for (let seed = 20260101; seed < 20260101 + 200; seed++) {
      const { rowTraits, colTraits } = generatePuzzle(seed);
      expect(isPuzzleSolvable(rowTraits, colTraits, MIN_ANSWERS)).toBe(true);
    }
  });

  it('give the same uniqueness score for the same answer', () => {
    const score = () => getUniquenessScore('Mufasa', 'Dies', 'Parent', 20261214);
    expect(new Set([score(), score(), score()]).size).toBe(1);
  });

  it('use the local date for the daily seed', () => {
    expect(dailySeed(new Date(2026, 11, 14))).toBe(20261214);
  });

  it("can be told apart from a random puzzle's id", () => {
    expect(isDailySeed(20261214)).toBe(true);
    expect(isDailySeed(generatePuzzle().puzzleId)).toBe(false); // a timestamp
  });

  it('shuffle into a reordering of the same items', () => {
    const items = [...Array(20).keys()];
    const shuffled = shuffle(items, seededRandom(7));
    expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
    expect(shuffled).toEqual(shuffle(items, seededRandom(7)));
  });
});

describe('puzzles with eras left out', () => {
  // Every choice a player can make: any set of eras left out, keeping at least MIN_ERAS
  const choices: string[][] = [];
  const collect = (from: number, excluded: string[]) => {
    if (!canExclude(excluded)) return;
    choices.push(excluded);
    for (let i = from; i < ALL_ERAS.length; i++) collect(i + 1, [...excluded, ALL_ERAS[i]]);
  };
  collect(0, []);

  it(`allow every choice that keeps at least ${MIN_ERAS} eras`, () => {
    expect(choices.length).toBe(386); // C(10,0) + C(10,1) + ... + C(10,4), with 10 eras
  });

  it('never show a left-out era, and can be finished with characters still in play', () => {
    const problems: string[] = [];
    for (const excluded of choices) {
      const pool = charactersInPlay(excluded);
      for (let i = 0; i < 3; i++) {
        const { rowTraits, colTraits, excludedEras } = generatePuzzle(undefined, excluded);
        const traits = [...rowTraits, ...colTraits];
        if (traits.some((t) => excluded.includes(t))) problems.push(`shows a left-out era: ${traits.join(', ')}`);
        if (!isPuzzleSolvable(rowTraits, colTraits, MIN_ANSWERS, pool)) problems.push(`unfinishable without ${excluded.join(', ')}`);
        if (excluded.length > 0 && excludedEras?.length !== excluded.length) problems.push('not marked as custom');
      }
    }
    expect(problems).toEqual([]);
  });

  it('fall back to a puzzle with no eras, which works for every choice', () => {
    expect([...ERA_FREE_FALLBACK_PUZZLE.rowTraits, ...ERA_FREE_FALLBACK_PUZZLE.colTraits].filter((t) => ALL_ERAS.includes(t))).toEqual([]);
    const unfinishable = choices.filter((excluded) =>
      !isPuzzleSolvable(ERA_FREE_FALLBACK_PUZZLE.rowTraits, ERA_FREE_FALLBACK_PUZZLE.colTraits, MIN_ANSWERS, charactersInPlay(excluded)));
    expect(unfinishable).toEqual([]);
  });

  it('keep characters who still have an era in play', () => {
    const names = charactersInPlay(['Disney Channel Original', 'Modern Disney Channel']).map((c) => c.name);
    expect(names).toContain('Mickey Mouse'); // also Classic
    expect(names).not.toContain('Phineas Flynn'); // Popular too, but that doesn't keep him in play
    expect(names).not.toContain('Penny Proud');
  });

  it('keep Obscure characters in play with their own eras, even without Obscure', () => {
    expect(charactersInPlay(['Obscure Disney'])).toHaveLength(characters.length);
    expect(charactersInPlay(['Popular Disney'])).toHaveLength(characters.length);
  });

  it("don't change the daily puzzle or an ordinary random one", () => {
    expect(generatePuzzle(20261214)).toEqual(generatePuzzle(20261214, []));
    expect(generatePuzzle(20261214).excludedEras).toBeUndefined();
    expect(generatePuzzle().excludedEras).toBeUndefined();
  });
});

describe('hard puzzles', () => {
  const excluded = ['Disney Junior', 'Pixar'];

  it('can always be finished, with or without eras left out', () => {
    for (const eras of [[], excluded]) {
      const pool = charactersInPlay(eras);
      for (let i = 0; i < 40; i++) {
        const { rowTraits, colTraits, hard } = generatePuzzle(undefined, eras, true);
        expect(isPuzzleSolvable(rowTraits, colTraits, 1, pool)).toBe(true);
        expect([...rowTraits, ...colTraits].filter((t) => eras.includes(t))).toEqual([]);
        expect(hard).toBe(true);
      }
    }
  });

  it('have far fewer answers than normal ones', () => {
    const average = (hard: boolean) => {
      let total = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const { rowTraits, colTraits } = generatePuzzle(seed, [], hard);
        total += countAnswers(rowTraits, colTraits);
      }
      return total / 40;
    };
    expect(average(true)).toBeLessThan(average(false) / 2);
  });

  it('are only marked hard in hard mode', () => {
    expect(generatePuzzle().hard).toBeUndefined();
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

describe('the trait guide', () => {
  const entries = TRAIT_GUIDE.flatMap((section) => section.entries);
  const explained = entries.flatMap((entry) => entry.traits);

  it('explains every trait exactly once', () => {
    const missing = ALL_TRAITS.filter((trait) => !explained.includes(trait));
    const repeated = explained.filter((trait, i) => explained.indexOf(trait) !== i);
    expect({ missing, repeated }).toEqual({ missing: [], repeated: [] });
  });

  it('gives examples that really have the trait', () => {
    const wrong = entries
      .flatMap((entry) => entry.examples)
      .filter((example) => !characters.find((c) => c.name === example.name)?.traits.includes(example.trait))
      .map((example) => `${example.name}: ${example.trait}`);
    expect(wrong).toEqual([]);
  });

  it('gives every trait its own icon', () => {
    expect(ALL_TRAITS.filter((trait) => getTraitIcon(trait) === '⭐')).toEqual([]);
  });
});

describe('the character list', () => {
  const groups = groupByTitle(characters);

  it('lists every character once, under their film or show', () => {
    const listed = groups.flatMap((group) => group.names.map((name) => `${name} (${group.title})`)).sort();
    const expected = [...new Set(characters.map((c) => `${c.name.trim()} (${c.movie})`))].sort();
    expect(listed).toEqual(expected);
  });

  it('sorts titles A to Z, ignoring a leading The or A', () => {
    const titles = groups.map((group) => group.title);
    expect(titles.indexOf('Aladdin')).toBeLessThan(titles.indexOf('A Goofy Movie'));
    expect(titles.indexOf('A Goofy Movie')).toBeLessThan(titles.indexOf('The Lion King'));
    expect(groups.find((group) => group.title === 'The Lion King')?.letter).toBe('L');
    expect(groups.find((group) => group.title === '101 Dalmatians')?.letter).toBe('#');
  });
});

describe('the How to Play example', () => {
  const cellTraits = (i: number) => [EXAMPLE_ROWS[Math.floor(i / EXAMPLE_COLS.length)], EXAMPLE_COLS[i % EXAMPLE_COLS.length]];
  const find = (name: string) => characters.find((c) => c.name === name)!;

  it('fills every cell, with exactly one selected', () => {
    expect(EXAMPLE_CELLS).toHaveLength(EXAMPLE_ROWS.length * EXAMPLE_COLS.length);
    expect(EXAMPLE_CELLS.filter((cell) => cell.kind === 'selected')).toHaveLength(1);
  });

  it('marks right answers right and wrong answers wrong', () => {
    const mistakes = EXAMPLE_CELLS.flatMap((cell, i) => {
      if (cell.kind === 'selected') return [];
      const [row, col] = cellTraits(i);
      const fits = validateCharacter(find(cell.name), row, col);
      return fits === (cell.kind === 'correct') ? [] : [`${cell.name} (${row} + ${col})`];
    });
    expect(mistakes).toEqual([]);
  });

  it('types a guess that fits the selected cell', () => {
    const [row, col] = cellTraits(EXAMPLE_CELLS.findIndex((cell) => cell.kind === 'selected'));
    expect(validateCharacter(find(EXAMPLE_GUESS), row, col)).toBe(true);
  });

  it('shows the rare pick scoring lower than the common one, as its text says', () => {
    const [common, rare] = [0, 2].map((i) => {
      const cell = EXAMPLE_CELLS[i];
      const [row, col] = cellTraits(i);
      return cell.kind === 'correct' ? getUniquenessScore(cell.name, row, col, EXAMPLE_SEED) : NaN;
    });
    expect(rare).toBeLessThan(common);
  });
});

describe('alternate names', () => {
  const names = new Set(characters.map((c) => c.name));
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

  it('belong to real characters, spelled as the era files spell them', () => {
    expect(Object.keys(ALIASES).filter((name) => !names.has(name))).toEqual([]);
  });

  it("aren't another character's name", () => {
    const mainNames = new Set(characters.map((c) => fold(c.name)));
    const clashes = Object.entries(ALIASES).flatMap(([name, aliases]) =>
      aliases.filter((a) => mainNames.has(fold(a))).map((a) => `${name}: ${a}`),
    );
    expect(clashes).toEqual([]);
  });

  it("aren't already part of the main name, which search finds anyway", () => {
    const redundant = Object.entries(ALIASES).flatMap(([name, aliases]) =>
      aliases.filter((a) => fold(name).includes(fold(a))).map((a) => `${name}: ${a}`),
    );
    expect(redundant).toEqual([]);
  });

  it('let the guess box find Phil by typing Philoctetes', () => {
    expect(searchCharacters('philoctetes').map((c) => c.name)).toContain('Phil');
  });

  it('find a character by another name, listing name matches first', () => {
    const list: DisneyCharacter[] = [
      { name: 'Prof. Callaghan', traits: [], movie: 'Big Hero 6' },
      { name: 'Yokai Fan', traits: [], movie: 'Test' },
    ];
    const results = searchIn(list, { 'Prof. Callaghan': ['Yokai'] }, 'yokai');
    expect(results.map((r) => [r.character.name, r.alias])).toEqual([['Yokai Fan', undefined], ['Prof. Callaghan', 'Yokai']]);
  });
});
