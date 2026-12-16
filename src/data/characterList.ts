import { DisneyCharacter } from './traits';

export interface TitleGroup {
  title: string;
  /** The section it's listed under: a letter, or # for titles starting with a number. */
  letter: string;
  /** Character names, trimmed and sorted A–Z. */
  names: string[];
}

// "The Lion King" sorts under L and "A Goofy Movie" under G, the way a library or streaming list would
const sortKey = (title: string) => title.replace(/^(the|a|an)\s+/i, '').toLowerCase();

const letterOf = (title: string) => {
  const first = sortKey(title).charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
};

/** Every film and show with its characters, sorted by title, for the Character List page. */
export const groupByTitle = (characters: DisneyCharacter[]): TitleGroup[] => {
  const byTitle = new Map<string, Set<string>>();
  for (const character of characters) {
    const names = byTitle.get(character.movie) ?? new Set<string>();
    names.add(character.name.trim());
    byTitle.set(character.movie, names);
  }
  return [...byTitle.entries()]
    .map(([title, names]) => ({
      title,
      letter: letterOf(title),
      names: [...names].sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));
};
