// Looking up characters, scoring them, and development helpers for checking the data
import { foldText } from '../utils/search';
import { ALL_TRAITS, DisneyCharacter, Era, TRAIT_CATEGORIES, TraitsType } from './traits';
import { characters } from './eras';
import { TRAIT_RANKINGS } from './traitRankings';
import { ALIASES } from './aliases';
import { hashSeed, randomFor } from '../utils/random';

// Function to find characters matching specific traits
export function findCharactersByTraits(
  trait1: string,
  trait2: string,
): DisneyCharacter[] {
  return characters.filter(
    (char) => char.traits.includes(trait1) && char.traits.includes(trait2),
  );
}

// Function to validate if a character matches given traits.
// Pass the character itself when you have it. Characters who share a name are told apart by a
// hidden trailing space ('Red' and 'Red ', 'Francis' and 'Francis ', 'Thumper' and 'Thumper '),
// which players never notice since the dropdown shows each one's movie.
export function validateCharacter(
  characterOrName: DisneyCharacter | string,
  trait1: string,
  trait2: string,
): boolean {
  const character = typeof characterOrName === 'string'
    ? characters.find((c) => c.name.toLowerCase() === characterOrName.toLowerCase())
    : characterOrName;
  if (!character) return false;
  return character.traits.includes(trait1) && character.traits.includes(trait2);
}

// Function to get character by name
export function getCharacterByName(name: string): DisneyCharacter | undefined {
  return characters.find((c) => c.name.toLowerCase() === name.toLowerCase());
}

export interface SearchResult {
  character: DisneyCharacter;
  /** The other name that matched, when the search found the character by one of their aliases. */
  alias?: string;
}

/** Characters whose name, or one of their other names, contains the query: name matches first, at most `limit`. */
export function searchIn(
  list: DisneyCharacter[],
  aliases: Record<string, string[]>,
  query: string,
  limit = 10,
): SearchResult[] {
  const folded = foldText(query.trim());
  if (!folded) return [];
  const byName: SearchResult[] = list.filter((c) => foldText(c.name).includes(folded)).map((character) => ({ character }));
  const found = new Set(byName.map((r) => r.character));
  const byAlias: SearchResult[] = list.flatMap((character) => {
    if (found.has(character)) return [];
    const alias = (aliases[character.name] ?? []).find((a) => foldText(a).includes(folded));
    return alias ? [{ character, alias }] : [];
  });
  return [...byName, ...byAlias].slice(0, limit);
}

// What the guess box shows as you type
export function searchCharactersWithAliases(query: string): SearchResult[] {
  return searchIn(characters, ALIASES, query);
}

export function searchCharacters(query: string): DisneyCharacter[] {
  return searchCharactersWithAliases(query).map((r) => r.character);
}

// Development helpers: call them from the console or a test (see characterDatabase.test.ts).

// Names shared by more than one character, with each one's movie
export function getDuplicateNames(): Record<string, string[]> {
  const byName: Record<string, string[]> = {};
  for (const character of characters) {
    (byName[character.name] ??= []).push(character.movie);
  }
  return Object.fromEntries(Object.entries(byName).filter(([, movies]) => movies.length > 1));
}

export function getCharacterCount(): number {
  let total = 0;

  characters.forEach(() => total++);

  return total;
}

export function getStats(): void {
  type TraitStats = {
    total: number;
    byEra: Record<string, number>;
  };

  const traitReport: Record<string, TraitStats> = {};

  for (const trait of ALL_TRAITS) {
    traitReport[trait] = { total: 0, byEra: {} };
  }

  for (const character of characters) {
    const eras = character.traits.filter((t) =>
      TRAIT_CATEGORIES.era.includes(t as Era),
    );

    for (const trait of character.traits) {
      if (!traitReport[trait]) continue;

      traitReport[trait].total++;

      for (const era of eras) {
        traitReport[trait].byEra[era] =
          (traitReport[trait].byEra[era] || 0) + 1;
      }
    }
  }

  // Output
  console.table(
    Object.entries(traitReport).map(([trait, stats]) => ({
      trait,
      total: stats.total,
      ...stats.byEra,
    })),
  );
}

export function getCharactersForTrait(trait: TraitsType): string[] {
  const traitList = [];
  for (const character of characters) {
    const hasTrait = character.traits.some((t) => t === trait);
    if (hasTrait) {
      traitList.push(character.name);
    }
  }
  return traitList;
}

export function getTraitListRange(startId = 0, endId = 5) {
  let idx = 0;

  for (const trait of ALL_TRAITS) {
    if (idx >= startId && idx < endId) {
      console.log(trait, getCharactersForTrait(trait));
    }
    idx++;
  }
}

// The traits whose ranking list leaves this character out
export function verifyTraitRankingsForCharacter(character: DisneyCharacter, log = true): string[] {
  const missingTraits = []
  for (const trait of character.traits){
    if(!TRAIT_RANKINGS[trait]?.characters.some((n) => n === character.name)){
      missingTraits.push(trait)
    }
  }
  if(log && missingTraits.length > 0)
    console.log(character.name, "is missing", missingTraits)
  return missingTraits
}

// Every character a ranking list leaves out, with the traits it's missing from
export function verifyAllCharacterRankings(log = true): Record<string, string[]> {
  const missing: Record<string, string[]> = {}
  for (const character of characters){
    const traits = verifyTraitRankingsForCharacter(character, log)
    if (traits.length > 0) missing[character.name] = traits
  }
  if (log) console.log("Finished verifying")
  return missing
}

// Ranking entries that shouldn't be there: names with no character, or whose character
// doesn't have that trait
export function findStaleRankings(log = true): Record<string, string[]> {
  const stale: Record<string, string[]> = {}
  for (const [trait, { characters: names }] of Object.entries(TRAIT_RANKINGS)){
    const expected = new Set(getCharactersForTrait(trait as TraitsType))
    const extra = names.filter((n) => !expected.has(n))
    if (extra.length > 0) stale[trait] = extra
  }
  if (log && Object.keys(stale).length > 0) console.log("Stale ranking entries", stale)
  return stale
}

// Names listed more than once in the same ranking list
export function findRepeatedRankings(log = true): Record<string, string[]> {
  const repeated: Record<string, string[]> = {}
  for (const [trait, { characters: names }] of Object.entries(TRAIT_RANKINGS)){
    const twice = names.filter((n, i) => names.indexOf(n) !== i)
    if (twice.length > 0) repeated[trait] = twice
  }
  if (log && Object.keys(repeated).length > 0) console.log("Repeated ranking entries", repeated)
  return repeated
}

function getCharacterPercentileForTrait(list: string[], character: string, weight: number = 1){
  const lowRangeLength = Math.max(list.length, 5)
  return ((list.indexOf(character) + 1) / lowRangeLength) * weight
}

// Raises a score when few answers fit the cell, since players can't spread out over answers that don't exist.
// The lowest possible score is 50 / answerCount (so 50 for an only answer), and the rest squeeze in above it in
// the same order. Cells with many answers barely change.
export function adjustForAnswerCount(score: number, answerCount: number): number {
  const floor = 40 / Math.max(1, answerCount)
  return Math.round(floor + score * (1 - floor / 100))
}

// With a seed (a seeded puzzle's), the small random spread is the same for everyone who gives this answer.
// answerCount is how many answers the cell has; pass it when only some characters are in play.
export function getUniquenessScore(
  characterName: string,
  trait1: string,
  trait2: string,
  seed?: number,
  answerCount = findCharactersByTraits(trait1, trait2).length,
): number{
  const random = randomFor(seed === undefined ? undefined : hashSeed(`${seed}|${characterName}|${trait1}|${trait2}`))
  const one = getCharacterPercentileForTrait(TRAIT_RANKINGS[trait1].characters, characterName, TRAIT_RANKINGS[trait1].weight)
  const two = getCharacterPercentileForTrait(TRAIT_RANKINGS[trait2].characters, characterName, TRAIT_RANKINGS[trait2].weight)
  const base = Math.floor(Math.min(one, two) * 75) +1
  const spread = Math.floor(random() * 5) - (base < 3 ? 0 : 2)
  return adjustForAnswerCount(base + spread, answerCount)
}
