import React, { useMemo, useState } from 'react';
import { InfoPage, InfoSection } from '@/components/InfoPage';
import { wordStartMatcher } from '@/utils/search';
import { ALIASES, characters } from '@/data/characterDatabase';
import { groupByTitle, TitleGroup } from '@/data/characterList';

const ALL_GROUPS = groupByTitle(characters);
const TOTAL_CHARACTERS = ALL_GROUPS.reduce((sum, group) => sum + group.names.length, 0);
const LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

// Other names by title and trimmed name, the way the cards list them
const aliasKey = (title: string, name: string) => `${title}|${name}`;
const ALIASES_BY_CARD = new Map(characters.map((c) => [aliasKey(c.movie, c.name.trim()), ALIASES[c.name] ?? []]));

const sectionId = (letter: string) => (letter === '#' ? 'numbers' : `letter-${letter}`);

interface ShownGroup extends TitleGroup {
  /** How many names the title has before the search narrows it. */
  total: number;
  /** For names the search found by another name, that name, shown beside them. */
  aliasHits: Record<string, string>;
}

// A search for a title shows its whole cast; a search for a character shows just the names that match
const filterGroups = (query: string): ShownGroup[] => {
  const match = wordStartMatcher(query);
  return ALL_GROUPS.map((group) => {
    if (match(group.title)) return { ...group, total: group.names.length, aliasHits: {} };
    const aliasHits: Record<string, string> = {};
    const names = group.names.filter((name) => {
      if (match(name)) return true;
      const alias = ALIASES_BY_CARD.get(aliasKey(group.title, name))?.find(match);
      if (alias) aliasHits[name] = alias;
      return alias !== undefined;
    });
    return { ...group, total: group.names.length, names, aliasHits };
  }).filter((group) => group.names.length > 0);
};

const TitleCard: React.FC<{ group: ShownGroup; searching: boolean }> = ({ group, searching }) => (
  <article className="bg-white rounded-2xl p-5 shadow-md">
    <div className="flex items-start justify-between gap-3 mb-3">
      <h3 className="text-lg font-bold text-gray-800 leading-snug">{group.title}</h3>
      <span
        className="shrink-0 px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold"
        title={`${group.total} characters`}
      >
        {searching && group.names.length < group.total ? `${group.names.length} of ${group.total}` : group.total}
      </span>
    </div>
    <ul className="flex flex-wrap gap-1.5">
      {group.names.map((name) => (
        <li key={name} className="px-2 py-0.5 rounded-full bg-gray-100 text-sm text-gray-700">
          {name}
          {group.aliasHits[name] && <span className="text-gray-500"> · {group.aliasHits[name]}</span>}
        </li>
      ))}
    </ul>
  </article>
);

const CharacterList: React.FC = () => {
  const [query, setQuery] = useState('');
  const searching = query.trim() !== '';

  const groups = useMemo(() => filterGroups(query), [query]);
  const byLetter = useMemo(() => {
    const sections = new Map<string, ShownGroup[]>();
    for (const group of groups) sections.set(group.letter, [...(sections.get(group.letter) ?? []), group]);
    return sections;
  }, [groups]);
  const shownCharacters = groups.reduce((sum, group) => sum + group.names.length, 0);

  return (
    <InfoPage
      icon="📜"
      title="Character List"
      subtitle="Every character in the game, by film and show"
      jumpLabel="Titles by letter"
      jumpLinks={LETTERS.map((letter) => ({ id: sectionId(letter), label: letter, disabled: !byLetter.has(letter) }))}
      compactJumps
      searchLabel="Search characters and titles"
      searchPlaceholder="Search characters or titles…"
      query={query}
      onQueryChange={setQuery}
    >
      <p className={`text-gray-600 ${groups.length === 0 ? 'sr-only' : ''}`} aria-live="polite">
        {searching
          ? `${shownCharacters.toLocaleString()} ${shownCharacters === 1 ? 'character' : 'characters'} in ${groups.length} ${groups.length === 1 ? 'title' : 'titles'} match “${query.trim()}”.`
          : `${TOTAL_CHARACTERS.toLocaleString()} characters from ${ALL_GROUPS.length} films and shows.`}
      </p>
      {groups.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          No characters or titles match “{query.trim()}”. If you think someone's missing, they may not be in the game yet.
        </p>
      )}
      {LETTERS.filter((letter) => byLetter.has(letter)).map((letter) => (
        <InfoSection key={letter} id={sectionId(letter)} heading={letter === '#' ? '0–9' : letter}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start gap-5 mt-4">
            {byLetter.get(letter)!.map((group) => (
              <TitleCard key={group.title} group={group} searching={searching} />
            ))}
          </div>
        </InfoSection>
      ))}
    </InfoPage>
  );
};

export default CharacterList;
