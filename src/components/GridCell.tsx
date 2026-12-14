import React from 'react';
import { DisneyCharacter } from '../data/characterDatabase';

interface GridCellProps {
  character: DisneyCharacter | null;
  isCorrect: boolean | null;
  uniquenessScore: number | null;
  isSelected: boolean;
  onClick: () => void;
  rowTrait: string;
  colTrait: string;
  disabled?: boolean;
}

export const GridCell: React.FC<GridCellProps> = ({
  character,
  isCorrect,
  uniquenessScore,
  isSelected,
  onClick,
  rowTrait,
  colTrait,
  disabled = false
}) => {
  const getScoreColor = (score: number) => {
    if (score <= 15) return 'from-purple-500 to-purple-600'; // Very rare - purple
    if (score <= 30) return 'from-blue-500 to-blue-600'; // Rare - blue
    if (score <= 45) return 'from-green-500 to-green-600'; // Uncommon - green
    return 'from-yellow-500 to-yellow-600'; // Common - yellow
  };

  const getScoreLabel = (score: number) => {
    if (score <= 15) return 'Legendary';
    if (score <= 30) return 'Rare';
    if (score <= 40) return 'Uncommon';
    return 'Common';
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || isCorrect === true}
      className={`
        relative w-full aspect-square rounded-xl transition-all duration-300
        flex flex-col items-center justify-center p-2 overflow-hidden
        ${isSelected 
          ? 'ring-4 ring-purple-500 ring-offset-2 scale-105 shadow-xl' 
          : 'hover:scale-102 hover:shadow-lg'
        }
        ${isCorrect === true 
          ? 'bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-400' 
          : isCorrect === false 
            ? 'bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-400' 
            : 'bg-white border-2 border-gray-200 hover:border-purple-300'
        }
        ${disabled && !character ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
      `}
      title={`${rowTrait} + ${colTrait}`}
    >
      {character ? (
        <>
          {/* Character Avatar */}
          <div className={`
            w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center
            text-white font-bold text-xl sm:text-2xl mb-1 sm:mb-2
            ${isCorrect 
              ? 'bg-gradient-to-br from-green-400 to-green-600' 
              : 'bg-gradient-to-br from-purple-400 to-blue-500'
            }
          `}>
            {character.name.charAt(0)}
          </div>
          
          {/* Character Name */}
          <span className={`
            text-xs sm:text-sm font-semibold text-center leading-tight
            ${isCorrect ? 'text-green-800' : 'text-gray-800'}
          `}>
            {character.name}
          </span>
          
          {/* Uniqueness Score Badge */}
          {isCorrect && uniquenessScore !== null && (
            <div className={`
              absolute top-1 right-1 sm:top-2 sm:right-2 px-2 py-0.5 rounded-full
              bg-gradient-to-r ${getScoreColor(uniquenessScore)}
              text-white text-xs font-bold shadow-lg
            `}>
              {uniquenessScore}%
            </div>
          )}
          
          {/* Correct/Incorrect Icon */}
          {isCorrect === true && (
            <div className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          
          {isCorrect === false && (
            <div className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Empty State */}
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-gray-300 
                          flex items-center justify-center mb-1 sm:mb-2">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <span className="text-xs text-gray-400 text-center">Click to add</span>
        </>
      )}
    </button>
  );
};
