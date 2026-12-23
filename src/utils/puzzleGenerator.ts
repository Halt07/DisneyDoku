import { characters, DisneyCharacter, Era, findCharactersByTraits, TRAIT_CATEGORIES } from '../data/characterDatabase';
import { dailySeedLabel, Random, randomFor, shuffle } from './random';

// The eras that are periods of time, rather than Popular or Obscure, which sit on top of them
export const TIME_ERAS: readonly string[] = TRAIT_CATEGORIES.era.filter((era) => era !== Era.Popular && era !== Era.Obscure);

export interface PuzzleGrid {
  rowTraits: string[];
  colTraits: string[];
  puzzleId: number;
  seed?: number; // set when the puzzle came from a seed, which also seeds its uniqueness scores
  excludedEras?: string[]; // set when the player left some eras out (random puzzles only)
  hard?: boolean; // set when it was made in hard mode (random puzzles only)
}

// Get traits from different categories to ensure variety
function getTraitsFromDifferentCategories(count: number, random: Random, excludedEras: readonly string[]): string[] {
  const categories: string[][] = Object.entries(TRAIT_CATEGORIES).map(([name, traits]) =>
    name === 'era' ? traits.filter((era) => !excludedEras.includes(era)) : traits,
  );
  const selectedTraits: string[] = [];
  const usedCategories = new Set<number>();
  
  // First, try to get one trait from each category
  const shuffledCategoryIndices = shuffle([...Array(categories.length).keys()], random);
  
  for (const catIndex of shuffledCategoryIndices) {
    if (selectedTraits.length >= count) break;
    
    const category = categories[catIndex];
    const shuffledTraits = shuffle<string>(category, random);
    
    for (const trait of shuffledTraits) {
      if (!selectedTraits.includes(trait)) {
        selectedTraits.push(trait);
        usedCategories.add(catIndex);
        break;
      }
    }
  }
  
  // If we still need more traits, add from any category
  while (selectedTraits.length < count) {
    const randomCatIndex = Math.floor(random() * categories.length);
    const category = categories[randomCatIndex];
    const shuffledTraits = shuffle<string>(category, random);
    
    for (const trait of shuffledTraits) {
      if (!selectedTraits.includes(trait)) {
        selectedTraits.push(trait);
        break;
      }
    }
  }
  
  return selectedTraits;
}

// Whether each cell can get its own answer, no answer used twice, given each cell's possible
// answers. It's a bipartite matching (Kuhn's algorithm): each cell takes a free answer, or one
// another cell can give up for a different answer of its own.
export function hasDistinctAnswers(options: string[][]): boolean {
  const cellFor = new Map<string, number>(); // answer -> the cell using it
  const assign = (cell: number, tried: Set<string>): boolean => {
    for (const answer of options[cell]) {
      if (tried.has(answer)) continue;
      tried.add(answer);
      const holder = cellFor.get(answer);
      if (holder === undefined || assign(holder, tried)) {
        cellFor.set(answer, cell);
        return true;
      }
    }
    return false;
  };
  return options.every((_, cell) => assign(cell, new Set()));
}

// The characters a player who left out these eras is expected to know: those with one of their
// time eras still included (Mickey is Classic and Disney Channel, so he stays without Disney
// Channel). Popular and Obscure sit on top of a time era, so leaving them out only keeps them off
// the grid.
export function charactersInPlay(excludedEras: readonly string[] = []): DisneyCharacter[] {
  if (excludedEras.length === 0) return characters;
  return characters.filter((c) => c.traits.some((t) => TIME_ERAS.includes(t) && !excludedEras.includes(t)));
}

// The characters that fit a cell. Pass a pool to only count those characters.
export function answersFor(rowTrait: string, colTrait: string, pool?: readonly DisneyCharacter[]): DisneyCharacter[] {
  return pool
    ? pool.filter((c) => c.traits.includes(rowTrait) && c.traits.includes(colTrait))
    : findCharactersByTraits(rowTrait, colTrait);
}

// How many answers a grid's cells have, added up
export function countAnswers(rowTraits: string[], colTraits: string[], pool?: readonly DisneyCharacter[]): number {
  return rowTraits.reduce(
    (sum, row) => sum + colTraits.reduce((rowSum, col) => rowSum + answersFor(row, col, pool).length, 0),
    0,
  );
}

// Check if a puzzle is solvable: every cell has at least minAnswers answers, and the cells can be
// filled with nine different characters. Pass a pool to only count those characters.
export function isPuzzleSolvable(
  rowTraits: string[],
  colTraits: string[],
  minAnswers = 1,
  pool?: readonly DisneyCharacter[],
): boolean {
  const options = rowTraits.flatMap((rowTrait) =>
    colTraits.map((colTrait) => answersFor(rowTrait, colTrait, pool).map((c) => c.name)),
  );
  return options.every((answers) => answers.length >= minAnswers) && hasDistinctAnswers(options);
}

// The fewest answers a cell can have, except in hard mode, where one is enough
export const MIN_ANSWERS = 5;

// Used if no try finds a solvable puzzle
export const FALLBACK_PUZZLE = {
  rowTraits: ['Disney Renaissance', 'Pixar', 'Modern Disney'],
  colTraits: ['Hero', 'Sidekick', 'Animal'],
};

// The fallback when some eras are left out: it has no eras in it, so it can't show one of them
export const ERA_FREE_FALLBACK_PUZZLE = {
  rowTraits: ['Hero', 'Villain', 'Sidekick'],
  colTraits: ['Human', 'Animal', 'Male'],
};

// How many solvable grids hard mode compares before keeping the one with the fewest answers
const HARD_CANDIDATES = 30;

const MAX_ATTEMPTS = 500;

// Generate a valid puzzle. The same seed always gives the same puzzle (for the same character data);
// without one it's random. For a daily puzzle: generatePuzzle(dailySeed()).
// excludedEras leaves those eras out of the grid, and only counts characters still in play
// (see charactersInPlay) when checking each cell has answers.
// hard looks for a grid with few answers in total, where a cell may have as few as one.
export function generatePuzzle(seed?: number, excludedEras: readonly string[] = [], hard = false): PuzzleGrid {
  const random = randomFor(seed);
  const custom = excludedEras.length > 0;
  const pool = custom ? charactersInPlay(excludedEras) : undefined;
  const minAnswers = hard ? 1 : MIN_ANSWERS;
  const candidatesWanted = hard ? HARD_CANDIDATES : 1;
  let best: { rowTraits: string[]; colTraits: string[] } | undefined;
  let fewestAnswers = Infinity;
  let candidates = 0;

  for (let attempt = 0; attempt < MAX_ATTEMPTS && candidates < candidatesWanted; attempt++) {
    // Get 6 traits (3 for rows, 3 for columns)
    const allTraits = getTraitsFromDifferentCategories(6, random, excludedEras);
    const rowTraits = allTraits.slice(0, 3);
    const colTraits = allTraits.slice(3, 6);
    if (!isPuzzleSolvable(rowTraits, colTraits, minAnswers, pool)) continue;

    candidates++;
    const total = hard ? countAnswers(rowTraits, colTraits, pool) : 0;
    if (total < fewestAnswers) {
      best = { rowTraits, colTraits };
      fewestAnswers = total;
    }
  }

  // Fallback to a known good puzzle if generation fails
  const { rowTraits, colTraits } = best ?? (custom ? ERA_FREE_FALLBACK_PUZZLE : FALLBACK_PUZZLE);
  return {
    rowTraits,
    colTraits,
    puzzleId: seed ?? Date.now(),
    seed,
    ...(custom ? { excludedEras: [...excludedEras] } : {}),
    ...(hard ? { hard } : {}),
  };
}

// Get difficulty rating based on number of possible answers
export function getDifficulty(rowTrait: string, colTrait: string): 'easy' | 'medium' | 'hard' {
  const matches = findCharactersByTraits(rowTrait, colTrait);
  if (matches.length >= 20) return 'easy';
  if (matches.length >= 10) return 'medium';
  return 'hard';
}

// Format results for sharing
export function formatShareResults(
  grid: PuzzleGrid,
  answers: (string | null)[],
  scores: (number | null)[]
): string {
  const totalScore = scores.reduce((sum, s) => sum + (s || 0), 0);
  const avgScore = Math.round(totalScore / 9);
  
  const title = grid.seed !== undefined ? `Daily ${dailySeedLabel(grid.seed)}` : `#${grid.puzzleId % 10000}`;
  let result = `🏰 Disney Doku ${title}\n\n`;
  
  for (let row = 0; row < 3; row++) {
    let rowEmojis = '';
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      const score = scores[idx];
      if (score === null) {
        rowEmojis += '⬜';
      } else if (score <= 15) {
        rowEmojis += '🟣'; // Very rare
      } else if (score <= 30) {
        rowEmojis += '🔵'; // Rare
      } else if (score <= 40) {
        rowEmojis += '🟢'; // Uncommon
      } else {
        rowEmojis += '🟡'; // Common
      }
    }
    result += rowEmojis + '\n';
  }
  
  result += `\nUniqueness: ${100 - avgScore}%`;
  if (grid.excludedEras?.length) result += ' (custom eras)';
  if (grid.hard) result += ' (hard mode)';
  result += '\n\nPlay at halt07.github.io/DisneyDoku';
  
  return result;
}
