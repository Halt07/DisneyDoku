import React from 'react';
import { getTraitGradient, getTraitIcon } from '../utils/traitStyle';

interface TraitLabelProps {
  trait: string;
  orientation: 'horizontal' | 'vertical';
}

export const TraitLabel: React.FC<TraitLabelProps> = ({ trait, orientation }) => {
  const getTraitColor = () => getTraitGradient(trait);
  const icon = getTraitIcon(trait);

  if (orientation === 'horizontal') {
    return (
      <div className={`
        flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3
        bg-gradient-to-r ${getTraitColor()}
        text-white font-semibold text-xs sm:text-sm
        rounded-lg shadow-md
        whitespace-nowrap
      `}>
        <span className="text-base sm:text-lg">{icon}</span>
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
      <span className="text-lg sm:text-xl">{icon}</span>
      <span className="text-center leading-tight text-[10px] sm:text-xs">
        {trait.split(' ').map((word, i) => (
          <span key={i} className="block">{word}</span>
        ))}
      </span>
    </div>
  );
};
