import React, { useMemo, useState } from 'react';
import { InfoPage, InfoSection } from '@/components/InfoPage';
import { wordStartMatcher } from '@/utils/search';
import { TRAIT_GUIDE, GuideEntry } from '@/data/traitGuide';
import { getTraitGradient, getTraitIcon } from '@/utils/traitStyle';

const SECTION_ACCENT: Record<string, string> = {
  eras: 'text-purple-800 border-purple-500',
  roles: 'text-blue-800 border-blue-500',
  type: 'text-green-800 border-green-500',
  appearance: 'text-yellow-800 border-yellow-500',
  special: 'text-yellow-800 border-yellow-500',
};

const entryTitle = (entry: GuideEntry) => entry.title ?? entry.traits[0];

const matches = (entry: GuideEntry, query: string) => {
  const match = wordStartMatcher(query);
  return [entryTitle(entry), ...entry.traits, entry.meaning].some(match);
};

const GuideCard: React.FC<{ entry: GuideEntry }> = ({ entry }) => {
  const first = entry.traits[0];
  const several = entry.traits.length > 1;
  return (
    <article className="bg-white rounded-2xl p-5 shadow-md flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br ${getTraitGradient(first)} flex items-center justify-center text-xl shadow`}
          aria-hidden="true"
        >
          {several ? '🎨' : getTraitIcon(first)}
        </span>
        <h3 className="text-lg font-bold text-gray-800">{entryTitle(entry)}</h3>
      </div>
      {several && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Traits this covers">
          {entry.traits.map((trait) => (
            <li key={trait} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-700">
              <span aria-hidden="true">{getTraitIcon(trait)}</span>
              {trait.replace(/^Wears /, '')}
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-gray-600 leading-relaxed">{entry.meaning}</p>
      <p className="text-sm text-gray-500 mt-auto">
        <span className="font-semibold text-gray-700">Example: </span>
        {entry.examples.map((example) => example.label ?? example.name).join(', ')}
      </p>
    </article>
  );
};

const TraitGuide: React.FC = () => {
  const [query, setQuery] = useState('');

  const sections = useMemo(
    () =>
      TRAIT_GUIDE.map((section) => ({ ...section, entries: section.entries.filter((entry) => matches(entry, query)) })).filter(
        (section) => section.entries.length > 0,
      ),
    [query],
  );

  return (
    <InfoPage
      icon="📖"
      title="Trait Guide"
      subtitle="What each trait means, and the edge cases"
      jumpLabel="Trait categories"
      jumpLinks={TRAIT_GUIDE.map((section) => ({ id: section.id, label: section.title }))}
      searchLabel="Search the traits"
      searchPlaceholder="Search traits…"
      query={query}
      onQueryChange={setQuery}
    >
      {sections.length === 0 && <p className="text-center text-gray-500 py-12">No traits match “{query}”.</p>}
      {sections.map((section) => (
        <InfoSection key={section.id} id={section.id} heading={section.title} accent={SECTION_ACCENT[section.id]}>
          {section.intro && <p className="text-gray-600 mb-5 max-w-3xl">{section.intro}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
            {section.entries.map((entry) => (
              <GuideCard key={entryTitle(entry)} entry={entry} />
            ))}
          </div>
        </InfoSection>
      ))}
    </InfoPage>
  );
};

export default TraitGuide;
