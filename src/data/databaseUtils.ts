// Looking up characters, scoring them, and development helpers for checking the data
import { ALL_TRAITS, DisneyCharacter, Era, Renown, TRAIT_CATEGORIES, TraitsType } from './traits';
import { characters } from './eras';
import { TRAIT_RANKINGS } from './traitRankings';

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
// Pass the character itself when you have it: some names belong to more than one character
// (Dash, Red, Chip, Francis, Miguel), and looking one up by name finds only the first.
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

// Function to search characters by partial name
export function searchCharacters(query: string): DisneyCharacter[] {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();
  return characters
    .filter((c) => c.name.toLowerCase().includes(lowerQuery))
    .slice(0, 10);
}

// Generate random uniqueness score (simulated)
export function generateUniquenessScore(character: DisneyCharacter): number {
  // Weighted towards lower percentages for more "rare" feeling
  const rand = Math.random();
  if (character.renown === Renown.Forgotten)
    return Math.floor(Math.random() * 15) + 1; // 1-15% (30% chance)
  if (character.renown === Renown.Rare)
    return Math.floor(Math.random() * 15) + 10; // 10-25% (30% chance)
  if (character.renown === Renown.Common)
    return Math.floor(Math.random() * 25) + 20; // 20-45% (25% chance)
  return Math.floor(Math.random() * 45) + 30; // 30-75% (popular)
}

// Names shared by more than one character, with each one's movie
function getDuplicateNames(): Record<string, string[]> {
  const byName: Record<string, string[]> = {};
  for (const character of characters) {
    (byName[character.name] ??= []).push(character.movie);
  }
  return Object.fromEntries(Object.entries(byName).filter(([, movies]) => movies.length > 1));
}

function getCharacterCount(): number {
  let total = 0;

  characters.forEach(() => total++);

  return total;
}

function getStats(): void {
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

function getCharactersForTrait(trait: TraitsType): string[] {
  const traitList = [];
  for (const character of characters) {
    const hasTrait = character.traits.some((t) => t === trait);
    if (hasTrait) {
      traitList.push(character.name);
    }
  }
  return traitList;
}

function getTraitListRange(startId = 0, endId = 5) {
  let idx = 0;

  for (const trait of ALL_TRAITS) {
    if (idx >= startId && idx < endId) {
      console.log(trait, getCharactersForTrait(trait));
    }
    idx++;
  }
}

function verifyTraitRankingsForCharacter(character: DisneyCharacter){
  const missingTraits = []
  for (const trait of character.traits){
    if(!TRAIT_RANKINGS[trait].characters.some((n) => n === character.name)){
      missingTraits.push(trait)
    }
  }
  if(missingTraits.length > 0)
    console.log(character.name, "is missing", missingTraits)
}

function verifyAllCharacterRankings(){
  for (const character of characters){
    verifyTraitRankingsForCharacter(character)
  }
  console.log("Finished verifying")
}

function getCharacterPercentileForTrait(list: string[], character: string, weight: number = 1){
  const lowRangeLength = Math.max(list.length, 5)
  return ((list.indexOf(character) + 1) / lowRangeLength) * weight
}

export function getUniquenessScore(characterName: string, trait1: string, trait2: string,): number{
  const one = getCharacterPercentileForTrait(TRAIT_RANKINGS[trait1].characters, characterName, TRAIT_RANKINGS[trait1].weight)
  const two = getCharacterPercentileForTrait(TRAIT_RANKINGS[trait2].characters, characterName, TRAIT_RANKINGS[trait2].weight)
  const base = Math.floor(Math.min(one, two) * 75) +1
  if(base < 3)
    return base + Math.floor(Math.random() * 5)
  return base + Math.floor(Math.random() * 5) - 2
  }
