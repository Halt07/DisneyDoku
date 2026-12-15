// Every character, era by era, in the order the database has always listed them
import { DisneyCharacter } from '../traits';
import { obscureCharacters } from './obscure';
import { classicCharacters } from './classic';
import { renaissanceCharacters } from './renaissance';
import { afternoonCharacters } from './afternoon';
import { channelCharacters } from './channel';
import { modernChannelCharacters } from './modernChannel';
import { pixarCharacters } from './pixar';
import { modernCharacters } from './modern';

export const characters: DisneyCharacter[] = [
  ...obscureCharacters,
  ...classicCharacters,
  ...renaissanceCharacters,
  ...afternoonCharacters,
  ...channelCharacters,
  ...modernChannelCharacters,
  ...pixarCharacters,
  ...modernCharacters,
];

export {
  obscureCharacters,
  classicCharacters,
  renaissanceCharacters,
  afternoonCharacters,
  channelCharacters,
  modernChannelCharacters,
  pixarCharacters,
  modernCharacters,
};
