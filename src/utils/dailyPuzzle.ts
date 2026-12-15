// Remembers, in this browser, whether today's daily puzzle was finished (won or failed),
// so it can only be played once a day
const STORAGE_KEY = 'disneydoku-daily';

export type DailyResult = 'won' | 'failed';

interface StoredDaily {
  seed: number;
  result: DailyResult;
}

// The result saved for this daily puzzle, or null if it hasn't been finished in this browser
export function getDailyResult(seed: number): DailyResult | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as StoredDaily | null;
    return saved?.seed === seed ? saved.result : null;
  } catch {
    return null; // storage blocked or the saved value is unreadable: treat it as not played
  }
}

// Only the latest day is kept, so this never grows
export function saveDailyResult(seed: number, result: DailyResult): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ seed, result } satisfies StoredDaily));
  } catch {
    // storage blocked (e.g. some private modes): the puzzle just can't be locked
  }
}
