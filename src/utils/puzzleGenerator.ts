import { findCharactersByTraits, TRAIT_CATEGORIES } from '../data/characterDatabase';

export interface PuzzleGrid {
  rowTraits: string[];
  colTraits: string[];
  puzzleId: number;
}

// Get traits from different categories to ensure variety
function getTraitsFromDifferentCategories(count: number): string[] {
  const categories = Object.values(TRAIT_CATEGORIES);
  const selectedTraits: string[] = [];
  const usedCategories = new Set<number>();
  
  // First, try to get one trait from each category
  const shuffledCategoryIndices = [...Array(categories.length).keys()].sort(() => Math.random() - 0.5);
  
  for (const catIndex of shuffledCategoryIndices) {
    if (selectedTraits.length >= count) break;
    
    const category = categories[catIndex];
    const shuffledTraits = [...category].sort(() => Math.random() - 0.5);
    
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
    const randomCatIndex = Math.floor(Math.random() * categories.length);
    const category = categories[randomCatIndex];
    const shuffledTraits = [...category].sort(() => Math.random() - 0.5);
    
    for (const trait of shuffledTraits) {
      if (!selectedTraits.includes(trait)) {
        selectedTraits.push(trait);
        break;
      }
    }
  }
  
  return selectedTraits;
}

// Check if a puzzle is solvable (all intersections have at least one valid character)
function isPuzzleSolvable(rowTraits: string[], colTraits: string[]): boolean {
  for (const rowTrait of rowTraits) {
    for (const colTrait of colTraits) {
      const matches = findCharactersByTraits(rowTrait, colTrait);
      if (matches.length === 0) {
        return false;
      }
    }
  }
  return true;
}

// Generate a valid puzzle
export function generatePuzzle(): PuzzleGrid {
  let attempts = 0;
  const maxAttempts = 100;
  
  while (attempts < maxAttempts) {
    attempts++;
    
    // Get 6 traits (3 for rows, 3 for columns)
    const allTraits = getTraitsFromDifferentCategories(6);
    const rowTraits = allTraits.slice(0, 3);
    const colTraits = allTraits.slice(3, 6);
    
    // Check if puzzle is solvable
    if (isPuzzleSolvable(rowTraits, colTraits)) {
      return {
        rowTraits,
        colTraits,
        puzzleId: Date.now()
      };
    }
  }
  
  // Fallback to a known good puzzle if generation fails
  return {
    rowTraits: ['Disney Renaissance', 'Pixar', 'Modern Disney'],
    colTraits: ['Hero', 'Sidekick', 'Animal'],
    puzzleId: Date.now()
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
  
  let result = `🏰 Disney Doku #${grid.puzzleId % 10000}\n\n`;
  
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
  result += '\n\nPlay at disney-puzzle-unique.deploypad.app';
  
  return result;
}
