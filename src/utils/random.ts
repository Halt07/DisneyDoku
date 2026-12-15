// Seedable randomness, so the same seed always gives the same puzzle (e.g. a daily puzzle)

// A random number generator: returns numbers in [0, 1) like Math.random
export type Random = () => number;

// Mulberry32: a small, fast generator; the same seed always gives the same sequence
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A seeded generator when there's a seed, otherwise Math.random
export function randomFor(seed?: number): Random {
  return seed === undefined ? Math.random : seededRandom(seed);
}

// Turns text into a seed (FNV-1a hash), e.g. to give each answer of a seeded puzzle its own seed
export function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// A copy of the list in random order (Fisher-Yates, so every order is equally likely)
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// The seed for a day's puzzle, from the local date: 14 Dec 2026 -> 20261214
export function dailySeed(date: Date = new Date()): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

// Whether a puzzle id is a daily seed (a date like 20261214) rather than a random puzzle's
// timestamp (like 1765700000000), e.g. for a score on the leaderboard
export function isDailySeed(puzzleId: number): boolean {
  return Number.isInteger(puzzleId) && puzzleId >= 20000101 && puzzleId <= 99991231;
}

// The date a daily seed stands for, e.g. 20261214 -> "Dec 14, 2026"
export function dailySeedLabel(seed: number): string {
  const date = new Date(Math.floor(seed / 10000), Math.floor(seed / 100) % 100 - 1, seed % 100);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
