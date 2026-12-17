import { TRAIT_CATEGORIES, Trait } from '../data/characterDatabase';

// The category lists are typed by their enums (Era[], Role[]...), so widen them to check a plain string
const isIn = (list: readonly string[], trait: string) => list.includes(trait);

/** The tile gradient for a trait, by its category. */
export const getTraitGradient = (trait: string): string => {
  if (isIn(TRAIT_CATEGORIES.era, trait)) return 'from-purple-500 to-purple-600';
  if (isIn(TRAIT_CATEGORIES.role, trait)) return 'from-blue-500 to-blue-600';
  if (isIn(TRAIT_CATEGORIES.type, trait)) return 'from-green-500 to-green-600';
  return 'from-yellow-500 to-yellow-600'; // appearance and special traits
};

/** The emoji shown beside a trait. */
export const getTraitIcon = (trait: string): string => {
  // Era icons
  if (trait === Trait.Classic) return '🏰';
  if (trait === Trait.Obscure) return '😶‍🌫️';
  if (trait === Trait.Renaissance) return '✨';
  if (trait === Trait.Afternoon) return '🌞';
  if (trait === Trait.Channel) return '📺';
  if (trait === Trait.ModernChannel) return '📱';
  if (trait === Trait.Junior) return '🎈';
  if (trait === Trait.Popular) return '🏆';
  if (trait === Trait.Pixar) return '🎬';
  if (trait === Trait.Modern) return '🌟';
  
  // Role icons.
  if (trait === Trait.Hero) return '🦸';
  if (trait === Trait.Heroine) return '👸';
  if (trait === Trait.Villain) return '😈';
  if (trait === Trait.Sidekick) return '🤝';
  if (trait === Trait.Royalty) return '👑';
  if (trait === Trait.Parent) return '👨‍👩‍👧';
  if (trait === Trait.Rich) return '💲';
  if (trait === Trait.Mentor) return '🧙🏼‍♂️';
  
  // Type icons.
  if (trait === Trait.Human) return '🧑';
  if (trait === Trait.Near) return '🧞‍♂️';
  if (trait === Trait.Animal) return '🐾';
  if (trait === Trait.Magical) return '🔮';
  if (trait === Trait.Toy) return '🧸';
  if (trait === Trait.Robot) return '🤖';
  if (trait === Trait.Monster) return '👹';
  if (trait === Trait.Alien) return '👽';
  
  // Special icons
  if (trait === Trait.Musical) return '🎵';
  if (trait === Trait.Silent) return '🔇';
  if (trait === Trait.Blue) return '🔵';
  if (trait === Trait.Red) return '🔴';
  if (trait === Trait.Purple) return '🟣';
  if (trait === Trait.White) return '⚪️';
  if (trait === Trait.Pink) return '🩷';
  if (trait === Trait.Orange) return '🟠';
  if (trait === Trait.Green) return '🟢';
  if (trait === Trait.Yellow) return '🟡';
  if (trait === Trait.Brown) return '🟤';
  if (trait === Trait.Black) return '⚫️';
  if (trait === Trait.Gray) return '🔘';
  if (trait === Trait.Armor) return '🛡️';
  if (trait === Trait.Hat) return '🎩';
  if (trait === Trait.FacialHair) return '🧔';
  if (trait === Trait.Glasses) return '👓';
  if (trait === Trait.Scarred) return '🩹';
  if (trait === Trait.Weapon) return '⚔️';
  if (trait === Trait.Disguise) return '🥸';
  if (trait === Trait.Powers) return '⚡';
  if (trait === Trait.Tech) return '💻';
  if (trait === Trait.Fly) return '🦅';
  if (trait === Trait.Underwater) return '🌊';
  if (trait === Trait.Transforms) return '🥀';
  if (trait === Trait.Siblings) return '👯';
  if (trait === Trait.Sequel) return '📼';
  if (trait === Trait.Reformed) return '🕊️';
  if (trait === Trait.Dies) return '💀';

  if (trait === Trait.Male) return '🚹';
  if (trait === Trait.Female) return '🚺';
  
  return '⭐';
};
