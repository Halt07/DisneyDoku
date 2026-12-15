import React from 'react';
import { TRAIT_CATEGORIES, Trait } from '../data/characterDatabase';

interface TraitLabelProps {
  trait: string;
  orientation: 'horizontal' | 'vertical';
}

export const TraitLabel: React.FC<TraitLabelProps> = ({ trait, orientation }) => {
  // Determine category for color coding
  // The category lists are typed by their enums (Era[], Role[]...), so widen them to check a plain string
  const isIn = (list: readonly string[]) => list.includes(trait);
  const getTraitColor = () => {
    if (isIn(TRAIT_CATEGORIES.era)) {
      return 'from-purple-500 to-purple-600';
    }
    if (isIn(TRAIT_CATEGORIES.role)) {
      return 'from-blue-500 to-blue-600';
    }
    if (isIn(TRAIT_CATEGORIES.type)) {
      return 'from-green-500 to-green-600';
    }
    return 'from-yellow-500 to-yellow-600'; // special traits
  };

  const getTraitIcon = () => {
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
    if (trait === Trait.LoveInterest) return '💕';
    
    // Type icons.
    if (trait === Trait.Human) return '🧑';
    if (trait === Trait.Near) return '🧞‍♂️';
    if (trait === Trait.Animal) return '🐾';
    if (trait === Trait.Magical) return '🔮';
    if (trait === Trait.Toy) return '🧸';
    if (trait === Trait.Robot) return '🤖';
    if (trait === Trait.Monster) return '👹';
    
    // Special icons
    if (trait === Trait.Musical) return '🎵';
    if (trait === Trait.Silent) return '🔇';
    if (trait === Trait.Blue) return '🔵';
    if (trait === Trait.Red) return '🔴';
    if (trait === Trait.Purple) return '🟣';
    if (trait === Trait.White) return '⚪️';
    if (trait === Trait.Pink) return '🔴';
    if (trait === Trait.Orange) return '🟠';
    if (trait === Trait.Green) return '🟢';
    if (trait === Trait.Yellow) return '🟡';
    if (trait === Trait.Brown) return '🟤';
    if (trait === Trait.Black) return '⚫️';
    if (trait === Trait.Gray) return '🔘';
    if (trait === Trait.Armor) return '🛡️';
    if (trait === Trait.Hat) return '🎩';
    if (trait === Trait.FacialHair) return '🧔';
    if (trait === Trait.Weapon) return '⚔️';
    if (trait === Trait.Powers) return '⚡';
    if (trait === Trait.Tech) return '💻';
    if (trait === Trait.Fly) return '🦅';
    if (trait === Trait.Underwater) return '🌊';
    if (trait === Trait.Transforms) return '🥀';
    if (trait === Trait.Siblings) return '👯';

    if (trait === Trait.Male) return '🚹';
    if (trait === Trait.Female) return '🚺';
    
    return '⭐';
  };

  if (orientation === 'horizontal') {
    return (
      <div className={`
        flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3
        bg-gradient-to-r ${getTraitColor()}
        text-white font-semibold text-xs sm:text-sm
        rounded-lg shadow-md
        whitespace-nowrap
      `}>
        <span className="text-base sm:text-lg">{getTraitIcon()}</span>
        <span className="hidden sm:inline">{trait}</span>
        <span className="sm:hidden">{trait.split(' ').pop()}</span>
      </div>
    );
  }

  return (
    <div className={`
      flex flex-col items-center justify-center gap-1 px-2 sm:px-3 py-3 sm:py-4
      bg-gradient-to-b ${getTraitColor()}
      text-white font-semibold text-xs sm:text-sm
      rounded-lg shadow-md
      min-h-[80px] sm:min-h-[100px]
    `}>
      <span className="text-lg sm:text-xl">{getTraitIcon()}</span>
      <span className="text-center leading-tight text-[10px] sm:text-xs">
        {trait.split(' ').map((word, i) => (
          <span key={i} className="block">{word}</span>
        ))}
      </span>
    </div>
  );
};
