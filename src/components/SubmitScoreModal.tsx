import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

import { topScore, midScore, bottomScore } from './ScoreDisplay'

interface SubmitScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  uniquenessScore: number;
  puzzleId: number;
  legendaryCount: number;
  rareCount: number;
  onSubmitSuccess: () => void;
}

export const SubmitScoreModal: React.FC<SubmitScoreModalProps> = ({
  isOpen,
  onClose,
  uniquenessScore,
  puzzleId,
  legendaryCount,
  rareCount,
  onSubmitSuccess
}) => {
  const [playerName, setPlayerName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (playerName.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }

    if (playerName.trim().length > 50) {
      setError('Name must be less than 50 characters');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('leaderboard_scores')
        .insert({
          player_name: playerName.trim(),
          uniqueness_score: uniquenessScore,
          puzzle_id: puzzleId,
          completed_cells: 9,
          legendary_count: legendaryCount,
          rare_count: rareCount
        });

      if (insertError) {
        throw insertError;
      }

      setSuccess(true);
      setTimeout(() => {
        onSubmitSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Error submitting score:', err);
      setError('Failed to submit score. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreRating = () => {
    if (uniquenessScore >= topScore) return { emoji: '🏆', text: 'Legendary!', color: 'text-purple-600' };
    if (uniquenessScore >= midScore) return { emoji: '🥈', text: 'Amazing!', color: 'text-blue-600' };
    if (uniquenessScore >= bottomScore) return { emoji: '🥉', text: 'Great Job!', color: 'text-green-600' };
    return { emoji: '⭐', text: 'Nice Try!', color: 'text-yellow-600' };
  };

  const rating = getScoreRating();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 text-center">
          <div className="text-4xl mb-2">{rating.emoji}</div>
          <h2 className="text-2xl font-bold mb-1">Puzzle Complete!</h2>
          <p className="text-purple-200">{rating.text}</p>
        </div>
        
        {/* Score Display */}
        <div className="p-6 bg-gradient-to-b from-purple-50 to-white">
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-purple-600 mb-1">
              {uniquenessScore}%
            </div>
            <div className="text-gray-500">Uniqueness Score</div>
          </div>

          <div className="flex justify-center gap-4 mb-6">
            <div className="text-center px-4 py-2 bg-purple-100 rounded-lg">
              <div className="text-lg font-bold text-purple-600">{legendaryCount}</div>
              <div className="text-xs text-purple-500">Legendary</div>
            </div>
            <div className="text-center px-4 py-2 bg-blue-100 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{rareCount}</div>
              <div className="text-xs text-blue-500">Rare</div>
            </div>
          </div>

          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-green-600 font-semibold">Score submitted successfully!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your name for the leaderboard
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Your name..."
                maxLength={50}
                className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl 
                         focus:border-purple-500 focus:ring-2 focus:ring-purple-200 
                         outline-none transition-all duration-200 mb-4"
                autoFocus
              />

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl 
                           font-semibold text-gray-600 hover:bg-gray-50 
                           transition-all duration-200"
                >
                  Skip
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 
                           text-white font-bold rounded-xl hover:from-purple-700 hover:to-blue-700 
                           transition-all duration-200 shadow-lg disabled:opacity-50 
                           disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    'Submit Score'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
