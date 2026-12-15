import React from 'react';

export const topScore = 80;
export const midScore = 70;
export const bottomScore = 55;

export function computeUniquenessScore(validScores: (number | null)[], avgScore: number){
  // Count by rarity
  const legendaryCount = validScores.filter(s => s <= 15).length;
  const rareCount = validScores.filter(s => s > 15 && s <= 30).length;
  const uncommonCount = validScores.filter(s => s > 30 && s <= 45).length;
  const commonCount = validScores.filter(s => s > 45).length;

  // 100 - the average, plus small bonuses for having no common or uncommon picks. Capped at 100,
  // which the bonuses could otherwise pass now that the rarest picks score as low as 1
  const uniquenessScore = validScores.length > 0
    ? Math.min(100, (100 - avgScore) + (commonCount === 0 ? 3 : 0) + (uncommonCount === 0 ? 1 : 0) - 1)
    : 0;

  return {uniquenessScore, legendaryCount, rareCount, uncommonCount, commonCount}
}

interface ScoreDisplayProps {
  scores: (number | null)[];
  completedCount: number;
  totalCells: number;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  scores,
  completedCount,
  totalCells
}) => {
  const validScores = scores.filter((s): s is number => s !== null);
  const totalScore = validScores.reduce((sum, s) => sum + s, 0);
  const avgScore = validScores.length > 0 ? Math.round(totalScore / validScores.length) : 0;

  const {uniquenessScore, legendaryCount, rareCount, uncommonCount, commonCount} = computeUniquenessScore(validScores, avgScore)
  
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 space-y-4">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-gray-600 font-medium">Progress</span>
        <span className="text-2xl font-bold text-purple-600">
          {completedCount}/{totalCells}
        </span>
      </div>
      
      {/* Progress Bar */}
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500 ease-out"
          style={{ width: `${(completedCount / totalCells) * 100}%` }}
        />
      </div>

      {/* Uniqueness Score */}
      {validScores.length > 0 && (
        <div className="pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600 font-medium">Uniqueness Score</span>
            <div className="flex items-center gap-2">
              <span className={`text-3xl font-bold ${
                uniquenessScore >= topScore ? 'text-purple-600' :
                uniquenessScore >= midScore ? 'text-blue-600' :
                uniquenessScore >= bottomScore ? 'text-green-600' :
                'text-yellow-600'
              }`}>
                {uniquenessScore}%
              </span>
              {completedCount === totalCells && (
                <span className="text-2xl">
                  {uniquenessScore >= topScore ? '🏆' : uniquenessScore >= midScore ? '🥈' : uniquenessScore >= bottomScore ? '🥉' : '⭐'}
                </span>
              )}
            </div>
          </div>
          
          {/* Uniqueness Bar */}
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ease-out ${
                uniquenessScore >= topScore ? 'bg-gradient-to-r from-purple-500 to-purple-600' :
                uniquenessScore >= midScore ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                uniquenessScore >= bottomScore ? 'bg-gradient-to-r from-green-500 to-green-600' :
                'bg-gradient-to-r from-yellow-500 to-yellow-600'
              }`}
              style={{ width: `${uniquenessScore}%` }}
            />
          </div>
        </div>
      )}

      {/* Rarity Breakdown */}
      {validScores.length > 0 && (
        <div className="pt-4 border-t border-gray-100">
          <span className="text-gray-600 font-medium text-sm mb-3 block">Rarity Breakdown</span>
          <div className="grid grid-cols-4 gap-2">
            <div className="text-center p-2 bg-purple-50 rounded-lg">
              <div className="text-lg font-bold text-purple-600">{legendaryCount}</div>
              <div className="text-xs text-purple-500">Legendary</div>
            </div>
            <div className="text-center p-2 bg-blue-50 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{rareCount}</div>
              <div className="text-xs text-blue-500">Rare</div>
            </div>
            <div className="text-center p-2 bg-green-50 rounded-lg">
              <div className="text-lg font-bold text-green-600">{uncommonCount}</div>
              <div className="text-xs text-green-500">Uncommon</div>
            </div>
            <div className="text-center p-2 bg-yellow-50 rounded-lg">
              <div className="text-lg font-bold text-yellow-600">{commonCount}</div>
              <div className="text-xs text-yellow-500">Common</div>
            </div>
          </div>
        </div>
      )}

      {/* Completion Message */}
      {completedCount === totalCells && (
        <div className="pt-4 border-t border-gray-100">
          <div className={`text-center p-4 rounded-xl ${
            uniquenessScore >= topScore ? 'bg-purple-100' :
            uniquenessScore >= midScore ? 'bg-blue-100' :
            uniquenessScore >= bottomScore ? 'bg-green-100' :
            'bg-yellow-100'
          }`}>
            <div className="text-2xl mb-1">
              {uniquenessScore >= topScore ? '🎉 Amazing!' :
               uniquenessScore >= midScore ? '🌟 Great Job!' :
               uniquenessScore >= bottomScore ? '👏 Well Done!' :
               '✨ Nice Try!'}
            </div>
            <p className={`text-sm ${
              uniquenessScore >= topScore ? 'text-purple-700' :
              uniquenessScore >= midScore ? 'text-blue-700' :
              uniquenessScore >= bottomScore ? 'text-green-700' :
              'text-yellow-700'
            }`}>
              {uniquenessScore >= topScore ? 'You found some truly legendary picks!' :
               uniquenessScore >= midScore ? 'Your Disney knowledge is impressive!' :
               uniquenessScore >= bottomScore ? 'You know your Disney characters!' :
               'Try again for more unique answers!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
