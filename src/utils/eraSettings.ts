// Which eras random puzzles leave out, chosen by the player and remembered in this browser.
// The daily puzzle ignores this: it's the same full puzzle for everyone.
import { TRAIT_CATEGORIES } from '../data/characterDatabase';

const STORAGE_KEY = 'disneydoku-excluded-eras';

export const ALL_ERAS: readonly string[] = TRAIT_CATEGORIES.era;

// A puzzle needs enough eras left to find good grids, and enough characters in play
export const MIN_ERAS = 6;

// Whether this many eras can be left out
export const canExclude = (excluded: readonly string[]) => ALL_ERAS.length - excluded.length >= MIN_ERAS;

// The saved choice, or none excluded if nothing usable is saved. The exclusions are saved rather
// than the inclusions, so an era added to the game later starts out included.
export function getExcludedEras(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    const excluded = [...new Set(saved.filter((era): era is string => ALL_ERAS.includes(era)))];
    return canExclude(excluded) ? excluded : [];
  } catch {
    return []; // storage blocked or the saved value is unreadable: play with every era
  }
}

export function saveExcludedEras(excluded: readonly string[]): void {
  try {
    if (excluded.length === 0) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(excluded));
  } catch {
    // storage blocked (e.g. some private modes): the choice lasts until the page is closed
  }
}
