// Whether random puzzles are hard ones, chosen by the player and remembered in this browser.
// The daily puzzle ignores this: it's the same puzzle for everyone.
const STORAGE_KEY = 'disneydoku-hard-mode';

export function getHardMode(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false; // storage blocked: play normal puzzles
  }
}

export function saveHardMode(hard: boolean): void {
  try {
    if (hard) localStorage.setItem(STORAGE_KEY, 'true');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked (e.g. some private modes): the choice lasts until the page is closed
  }
}
