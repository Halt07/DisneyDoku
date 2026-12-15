import { findCharactersByTraits, TRAIT_CATEGORIES } from '../data/characterDatabase';
import { dailySeedLabel, Random, randomFor, shuffle } from './random';

export interface PuzzleGrid {
  rowTraits: string[];
  colTraits: string[];
  puzzleId: number;
  seed?: number; // set when the puzzle came from a seed, which also seeds its uniqueness scores
}

// Get traits from different categories to ensure variety
function getTraitsFromDifferentCategories(count: number, random: Random): string[] {
  const categories = Object.values(TRAIT_CATEGORIES);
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

// Check if a puzzle is solvable: every cell has at least minAnswers answers, and the cells can be
// filled with nine different characters
export function isPuzzleSolvable(rowTraits: string[], colTraits: string[], minAnswers = 1): boolean {
  const options = rowTraits.flatMap((rowTrait) =>
    colTraits.map((colTrait) => findCharactersByTraits(rowTrait, colTrait).map((c) => c.name)),
  );
  return options.every((answers) => answers.length >= minAnswers) && hasDistinctAnswers(options);
}

// Seeded (daily) puzzles are shared by everyone and played once, so none of their cells is that narrow
export const SEEDED_MIN_ANSWERS = 5;

// Used if no try finds a solvable puzzle
export const FALLBACK_PUZZLE = {
  rowTraits: ['Disney Renaissance', 'Pixar', 'Modern Disney'],
  colTraits: ['Hero', 'Sidekick', 'Animal'],
};

// Generate a valid puzzle. The same seed always gives the same puzzle (for the same character data);
// without one it's random. For a daily puzzle: generatePuzzle(dailySeed())
export function generatePuzzle(seed?: number): PuzzleGrid {
  const random = randomFor(seed);
  const minAnswers = seed === undefined ? 1 : SEEDED_MIN_ANSWERS;
  let attempts = 0;
  const maxAttempts = seed === undefined ? 100 : 500; // the stricter seeded check rejects more grids
  
  while (attempts < maxAttempts) {
    attempts++;
    
    // Get 6 traits (3 for rows, 3 for columns)
    const allTraits = getTraitsFromDifferentCategories(6, random);
    const rowTraits = allTraits.slice(0, 3);
    const colTraits = allTraits.slice(3, 6);
    
    // Check if puzzle is solvable
    if (isPuzzleSolvable(rowTraits, colTraits, minAnswers)) {
      return {
        rowTraits,
        colTraits,
        puzzleId: seed ?? Date.now(),
        seed,
      };
    }
  }
  
  // Fallback to a known good puzzle if generation fails
  return {
    rowTraits: FALLBACK_PUZZLE.rowTraits,
    colTraits: FALLBACK_PUZZLE.colTraits,
    puzzleId: seed ?? Date.now(),
    seed,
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
  result += '\n\nPlay at halt07.github.io/DisneyDoku';
  
  return result;
}
