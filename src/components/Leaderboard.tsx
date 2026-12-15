import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Modal, ModalTitle } from './Modal';
import { dailySeedLabel, isDailySeed } from '../utils/random';

import { topScore, midScore, bottomScore } from './ScoreDisplay'

interface LeaderboardScore {
  id: string;
  player_name: string;
  uniqueness_score: number;
  puzzle_id: number;
  legendary_count: number;
  rare_count: number;
  custom_eras?: boolean; // the player left some eras out
  created_at: string;
}

type TimePeriod = 'today' | 'week' | 'all';
type GameType = 'all' | 'normal' | 'custom';

interface LeaderboardProps {
  isOpen: boolean;
  onClose: () => void;
  refreshTrigger?: number;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ isOpen, onClose, refreshTrigger }) => {
  const [scores, setScores] = useState<LeaderboardScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('all');
  const [gameType, setGameType] = useState<GameType>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchScores();
    }
  }, [isOpen, timePeriod, gameType, refreshTrigger]);

  const fetchScores = async () => {
    setLoading(true);
    setError(null);

    if (!supabase) {
      setError("The leaderboard isn't available right now");
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('leaderboard_scores')
        .select('*')
        .order('uniqueness_score', { ascending: false })
        .limit(10);

      // Apply time filter
      if (timePeriod === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        query = query.gte('created_at', today.toISOString());
      } else if (timePeriod === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte('created_at', weekAgo.toISOString());
      }

      if (gameType !== 'all') query = query.eq('custom_eras', gameType === 'custom');

      const { data, error: fetchError } = await query;

      if (fetchError) {
        throw fetchError;
      }

      setScores(data || []);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <span className="text-2xl">🥇</span>;
    if (rank === 2) return <span className="text-2xl">🥈</span>;
    if (rank === 3) return <span className="text-2xl">🥉</span>;
    return <span className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full text-gray-600 font-bold">{rank}</span>;
  };

  const getScoreColor = (score: number) => {
    if (score >= topScore) return 'text-purple-600';
    if (score >= midScore) return 'text-blue-600';
    if (score >= bottomScore) return 'text-green-600';
    return 'text-yellow-600';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <ModalTitle className="text-2xl font-bold">Leaderboard</ModalTitle>
              <p className="text-purple-200 text-sm">Top Disney Grid Players</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close"
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Time Period Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'all', label: 'All Time' }
        ].map((period) => (
          <button
            key={period.key}
            onClick={() => setTimePeriod(period.key as TimePeriod)}
            className={`flex-1 py-3 px-4 text-sm font-semibold transition-colors
              ${timePeriod === period.key 
                ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* Game Type Filter */}
      <div className="flex justify-center gap-2 py-2 border-b border-gray-200" role="group" aria-label="Game type">
        {[
          { key: 'all', label: 'All Games' },
          { key: 'normal', label: 'Normal' },
          { key: 'custom', label: 'Custom Eras' }
        ].map((type) => (
          <button
            key={type.key}
            onClick={() => setGameType(type.key as GameType)}
            aria-pressed={gameType === type.key}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors
              ${gameType === type.key
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <svg className="animate-spin h-10 w-10 text-purple-600 mb-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-gray-500">Loading leaderboard...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchScores}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : scores.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-gray-500 text-center">
              No scores yet for this period.<br />
              Be the first to submit your score!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {scores.map((score, index) => (
              <div
                key={score.id}
                className={`flex items-center gap-4 p-4 rounded-xl transition-all
                  ${index === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200' :
                    index === 1 ? 'bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200' :
                    index === 2 ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-200' :
                    'bg-gray-50 border border-gray-100'
                  }`}
              >
                {/* Rank */}
                <div className="flex-shrink-0">
                  {getRankBadge(index + 1)}
                </div>

                {/* Player Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-800 truncate">
                    {score.player_name}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{formatDate(score.created_at)}</span>
                    {score.custom_eras && (
                      <span className="px-1.5 py-0.5 bg-gray-200 text-gray-700 rounded" title="Played with some eras left out">
                        Custom
                      </span>
                    )}
                    {score.legendary_count > 0 && (
                      <span className="px-1.5 py-0.5 bg-purple-100 text-purple-600 rounded">
                        {score.legendary_count} Legendary
                      </span>
                    )}
                    {score.rare_count > 0 && (
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">
                        {score.rare_count} Rare
                      </span>
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="flex-shrink-0 text-right">
                  <div className={`flex items-center justify-end gap-1.5 text-2xl font-bold ${getScoreColor(score.uniqueness_score)}`}>
                    {isDailySeed(score.puzzle_id) && (
                      <span
                        className="text-pink-500"
                        role="img"
                        aria-label={`Daily puzzle, ${dailySeedLabel(score.puzzle_id)}`}
                        title={`Daily puzzle · ${dailySeedLabel(score.puzzle_id)}`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </span>
                    )}
                    {score.uniqueness_score}%
                  </div>
                  <div className="text-xs text-gray-400">uniqueness</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white 
                     font-bold rounded-xl hover:from-purple-700 hover:to-blue-700 
                     transition-all duration-200 shadow-lg"
        >
          Close
        </button>
      </div>
    </Modal>
  );
};
