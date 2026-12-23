import React, { useState, useEffect, useCallback } from 'react';
import { GridCell } from './GridCell';
import { TraitLabel } from './TraitLabel';
import { CharacterInput } from './CharacterInput';
import { ScoreDisplay, computeUniquenessScore } from './ScoreDisplay';
import { MAX_GUESSES } from '../utils/game';
import { Confetti } from './Confetti';
import { SubmitScoreModal } from './SubmitScoreModal';
import { Leaderboard } from './Leaderboard';
import { EraSettingsModal } from './EraSettingsModal';
import { 
  DisneyCharacter, 
  validateCharacter, 
  getUniquenessScore,
  findCharactersByTraits 
} from '../data/characterDatabase';
import { answersFor, charactersInPlay, generatePuzzle, PuzzleGrid, formatShareResults } from '../utils/puzzleGenerator';
import { dailySeed, dailySeedLabel } from '../utils/random';
import { getDailyResult, saveDailyResult } from '../utils/dailyPuzzle';
import { ALL_ERAS, getExcludedEras, saveExcludedEras } from '../utils/eraSettings';
import { getHardMode, saveHardMode } from '../utils/hardMode';
import { supabase } from '../lib/supabase';

interface CellState {
  character: DisneyCharacter | null;
  isCorrect: boolean | null;
  uniquenessScore: number | null;
}

interface DisneyGridProps {
  /** Opens How to Play, which the page owns so the footer link can open it too. */
  onShowHelp: () => void;
}

export const DisneyGrid: React.FC<DisneyGridProps> = ({ onShowHelp }) => {
  // Eras the player left out of random puzzles (saved in this browser)
  const [excludedEras, setExcludedEras] = useState<string[]>(getExcludedEras);
  // Whether random puzzles are hard ones (saved in this browser)
  const [hardMode, setHardMode] = useState<boolean>(getHardMode);
  const [puzzle, setPuzzle] = useState<PuzzleGrid>(() => generatePuzzle(undefined, excludedEras, hardMode));
  const [cells, setCells] = useState<CellState[]>(() => 
    Array(9).fill(null).map(() => ({ character: null, isCorrect: null, uniquenessScore: null }))
  );
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showSubmitScore, setShowSubmitScore] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [hasSubmittedScore, setHasSubmittedScore] = useState(false);
  const [leaderboardRefresh, setLeaderboardRefresh] = useState(0);
  const [usedCharacters, setUsedCharacters] = useState<Set<string>>(new Set());
  const [incorrectGuesses, setIncorrectGuesses] = useState(0);
  const [showAlreadyPlayed, setShowAlreadyPlayed] = useState(false);
  const [showEraSettings, setShowEraSettings] = useState(false);
  const maxIncorrect = MAX_GUESSES;
  const isDaily = puzzle.seed !== undefined;
  const isCustom = (puzzle.excludedEras?.length ?? 0) > 0;

  const completedCount = cells.filter(c => c.isCorrect === true).length;
  const scores = cells.map(c => c.uniquenessScore);
  const isGameComplete = completedCount === 9;
  const isGameOver = incorrectGuesses >= maxIncorrect;

  // Calculate uniqueness score
  const validScores = scores.filter((s): s is number => s !== null);
  const totalScore = validScores.reduce((sum, s) => sum + s, 0);
  const avgScore = validScores.length > 0 ? Math.round(totalScore / validScores.length) : 0;
  const {uniquenessScore, legendaryCount, rareCount, uncommonCount, commonCount} = computeUniquenessScore(validScores, avgScore)

  // Lock today's daily puzzle in this browser once it's won or lost
  useEffect(() => {
    if (puzzle.seed !== undefined && (isGameComplete || isGameOver)) {
      saveDailyResult(puzzle.seed, isGameComplete ? 'won' : 'failed');
    }
  }, [puzzle.seed, isGameComplete, isGameOver]);

  // Trigger confetti and show submit modal on completion
  useEffect(() => {
    if (isGameComplete && !showConfetti) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
      
      // Show submit score modal after a short delay (unless there's no leaderboard to submit to)
      if (!hasSubmittedScore && supabase) {
        setTimeout(() => setShowSubmitScore(true), 1000);
      }
    }
  }, [isGameComplete, showConfetti, hasSubmittedScore]);

  const handleCellClick = (index: number) => {
    if (cells[index].isCorrect === true || isGameOver) return;
    setSelectedCell(selectedCell === index ? null : index);
  };

  const handleCharacterSelect = useCallback((character: DisneyCharacter) => {
    if (selectedCell === null || isGameOver) return;

    // Check if character already used
    if (usedCharacters.has(character.name.toLowerCase())) {
      alert(`${character.name} has already been used! Try a different character.`);
      return;
    }

    const row = Math.floor(selectedCell / 3);
    const col = selectedCell % 3;
    const rowTrait = puzzle.rowTraits[row];
    const colTrait = puzzle.colTraits[col];

    const isValid = validateCharacter(character, rowTrait, colTrait);

    const answerCount = answersFor(rowTrait, colTrait, charactersInPlay(puzzle.excludedEras)).length;

    const newCells = [...cells];
    newCells[selectedCell] = {
      character,
      isCorrect: isValid,
      uniquenessScore: isValid ? getUniquenessScore(character.name, rowTrait, colTrait, puzzle.seed, answerCount) : null
    };
    setCells(newCells);

    if (isValid) {
      setUsedCharacters(prev => new Set([...prev, character.name.toLowerCase()]));
    } else {
      setIncorrectGuesses(prev => prev + 1);
      // Clear incorrect answer after a delay
      setTimeout(() => {
        setCells(prev => {
          const updated = [...prev];
          if (updated[selectedCell].isCorrect === false) {
            updated[selectedCell] = { character: null, isCorrect: null, uniquenessScore: null };
          }
          return updated;
        });
      }, 2000);
    }

    setSelectedCell(null);
  }, [selectedCell, puzzle, cells, usedCharacters, isGameOver]);

  const startPuzzle = (next: PuzzleGrid) => {
    setPuzzle(next);
    setShowAlreadyPlayed(false);
    setCells(Array(9).fill(null).map(() => ({ character: null, isCorrect: null, uniquenessScore: null })));
    setSelectedCell(null);
    setUsedCharacters(new Set());
    setIncorrectGuesses(0);
    setShowConfetti(false);
    setHasSubmittedScore(false);
  };

  const handleNewPuzzle = () => startPuzzle(generatePuzzle(undefined, excludedEras, hardMode));

  const handleSaveEras = (next: string[]) => {
    saveExcludedEras(next);
    setExcludedEras(next);
    setShowEraSettings(false);
    startPuzzle(generatePuzzle(undefined, next, hardMode));
  };

  const handleToggleHardMode = () => {
    const next = !hardMode;
    saveHardMode(next);
    setHardMode(next);
    startPuzzle(generatePuzzle(undefined, excludedEras, next));
  };

  // Today's puzzle, the same for everyone; only once a day per browser
  const handleDailyPuzzle = () => {
    const seed = dailySeed();
    if (getDailyResult(seed) !== null) {
      setShowAlreadyPlayed(true);
      return;
    }
    if (puzzle.seed !== seed) startPuzzle(generatePuzzle(seed));
  };

  const handleShare = async () => {
    const shareText = formatShareResults(
      puzzle,
      cells.map(c => c.character?.name || null),
      scores
    );
    
    try {
      await navigator.clipboard.writeText(shareText);
      alert('Results copied to clipboard!');
    } catch {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = shareText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Results copied to clipboard!');
    }
  };

  const handleScoreSubmitSuccess = () => {
    setHasSubmittedScore(true);
    setLeaderboardRefresh(prev => prev + 1);
  };

  const getSelectedCellHint = () => {
    if (selectedCell === null) return null;
    const row = Math.floor(selectedCell / 3);
    const col = selectedCell % 3;
    const rowTrait = puzzle.rowTraits[row];
    const colTrait = puzzle.colTraits[col];
    const matches = findCharactersByTraits(rowTrait, colTrait);
    return {
      rowTrait,
      colTrait,
      possibleCount: matches.length
    };
  };

  const hint = getSelectedCellHint();

  return (
    <div className="w-full max-w-6xl mx-auto px-4">
      <Confetti isActive={showConfetti} />
      <SubmitScoreModal
        isOpen={showSubmitScore}
        onClose={() => setShowSubmitScore(false)}
        uniquenessScore={uniquenessScore}
        puzzleId={puzzle.puzzleId}
        legendaryCount={legendaryCount}
        rareCount={rareCount}
        isCustom={isCustom}
        onSubmitSuccess={handleScoreSubmitSuccess}
      />
      <EraSettingsModal
        isOpen={showEraSettings}
        onClose={() => setShowEraSettings(false)}
        excludedEras={excludedEras}
        onSave={handleSaveEras}
      />
      <Leaderboard
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        refreshTrigger={leaderboardRefresh}
      />

      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleNewPuzzle}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 
                       rounded-xl font-semibold text-purple-700 hover:bg-purple-50 
                       hover:border-purple-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            New Puzzle
          </button>
          <button
            onClick={() => setShowEraSettings(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-purple-200 
                       rounded-xl font-semibold text-purple-700 hover:bg-purple-50 
                       hover:border-purple-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            Customize Eras
            {excludedEras.length > 0 && (
              <span className="px-2 py-0.5 bg-purple-100 rounded-full text-xs">
                {ALL_ERAS.length - excludedEras.length}/{ALL_ERAS.length}
              </span>
            )}
          </button>
          <button
            onClick={handleToggleHardMode}
            aria-pressed={hardMode}
            title="Random puzzles with fewer possible answers. Switching starts a new puzzle."
            className={`flex items-center gap-2 px-4 py-2 border-2 rounded-xl font-semibold
                       transition-all duration-200 shadow-sm ${
                         hardMode
                           ? 'bg-red-600 border-red-600 text-white hover:bg-red-700 hover:border-red-700'
                           : 'bg-white border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300'
                       }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Hard Mode: {hardMode ? 'On' : 'Off'}
          </button>
          <button
            onClick={handleDailyPuzzle}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-pink-200 
                       rounded-xl font-semibold text-pink-700 hover:bg-pink-50 
                       hover:border-pink-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Daily Puzzle
          </button>
          <button
            onClick={onShowHelp}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-blue-200 
                       rounded-xl font-semibold text-blue-700 hover:bg-blue-50 
                       hover:border-blue-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Play
          </button>
          <button
            onClick={() => setShowLeaderboard(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-yellow-200 
                       rounded-xl font-semibold text-yellow-700 hover:bg-yellow-50 
                       hover:border-yellow-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
            Leaderboard
          </button>
        </div>
        
        {/* Incorrect Guesses Counter */}
        <div className="flex items-center gap-2">
          <span className="text-gray-600 font-medium">Guesses Left:</span>
          <div className="flex gap-1">
            {Array.from({ length: maxIncorrect }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  i < maxIncorrect - incorrectGuesses
                    ? 'bg-gradient-to-br from-purple-400 to-blue-500'
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Shown instead of reopening a daily puzzle that's already been finished */}
      {showAlreadyPlayed && (
        <div role="status" className="mb-6 flex items-center justify-between gap-4 p-4 bg-pink-50 border-2 border-pink-200 rounded-2xl">
          <p className="text-pink-800 font-medium">
            You already played today's game. Come back tomorrow for the next one.
          </p>
          <button
            onClick={() => setShowAlreadyPlayed(false)}
            aria-label="Dismiss"
            className="shrink-0 p-1 rounded-lg text-pink-600 hover:bg-pink-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {isCustom && (
        <div className="mb-4 flex justify-center">
          <span className="px-4 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
            Custom eras · {ALL_ERAS.length - puzzle.excludedEras!.length} of {ALL_ERAS.length} included
          </span>
        </div>
      )}

      {puzzle.hard && (
        <div className="mb-4 flex justify-center">
          <span className="px-4 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
            Hard puzzle · fewer answers, some cells may have only one
          </span>
        </div>
      )}

      {isDaily && (
        <div className="mb-4 flex justify-center">
          <span className="px-4 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-semibold">
            Daily Puzzle · {dailySeedLabel(puzzle.seed!)}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Grid Section */}
        <div className="lg:col-span-2">
          {/* Character Input */}
          <div className="mb-6">
            {selectedCell !== null ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Finding character for:</span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg font-medium">
                    {hint?.rowTrait}
                  </span>
                  <span>+</span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg font-medium">
                    {hint?.colTrait}
                  </span>
                  <span className="text-gray-400">({hint?.possibleCount} possible)</span>
                </div>
                <CharacterInput
                  key={selectedCell}
                  onSelect={handleCharacterSelect}
                  disabled={isGameOver}
                  placeholder="Start typing a Disney character name..."
                />
              </div>
            ) : (
              <div className="h-[72px] flex items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <span className="text-gray-400">
                  {isGameOver ? 'Game Over! Start a new puzzle to play again.' : 'Click a cell to select it'}
                </span>
              </div>
            )}
          </div>

          {/* The Grid */}
          <div className="bg-gradient-to-br from-purple-100 via-blue-50 to-purple-100 rounded-2xl p-3 sm:p-6 shadow-xl">
            <div className="grid gap-2 sm:gap-3" style={{ gridTemplateColumns: 'auto repeat(3, 1fr)' }}>
              {/* Empty corner cell */}
              <div className="w-16 sm:w-24" />
              
              {/* Column trait labels */}
              {puzzle.colTraits.map((trait, i) => (
                <TraitLabel key={`col-${i}`} trait={trait} orientation="horizontal" />
              ))}

              {/* Grid rows */}
              {puzzle.rowTraits.map((rowTrait, rowIndex) => (
                <React.Fragment key={`row-${rowIndex}`}>
                  {/* Row trait label */}
                  <TraitLabel trait={rowTrait} orientation="vertical" />
                  
                  {/* Grid cells */}
                  {puzzle.colTraits.map((colTrait, colIndex) => {
                    const cellIndex = rowIndex * 3 + colIndex;
                    const cell = cells[cellIndex];
                    return (
                      <GridCell
                        key={`cell-${cellIndex}`}
                        character={cell.character}
                        isCorrect={cell.isCorrect}
                        uniquenessScore={cell.uniquenessScore}
                        isSelected={selectedCell === cellIndex}
                        onClick={() => handleCellClick(cellIndex)}
                        rowTrait={rowTrait}
                        colTrait={colTrait}
                        disabled={isGameOver}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Game Over Message */}
          {isGameOver && !isGameComplete && (
            <div className="mt-6 p-6 bg-red-50 border-2 border-red-200 rounded-2xl text-center">
              <div className="text-3xl mb-2">😢</div>
              <h3 className="text-xl font-bold text-red-800 mb-2">Game Over!</h3>
              <p className="text-red-600 mb-4">
                {isDaily
                  ? "You've used all your guesses. Come back tomorrow for the next daily puzzle!"
                  : "You've used all your guesses. Better luck next time!"}
              </p>
              <button
                onClick={handleNewPuzzle}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white 
                           font-bold rounded-xl hover:from-red-600 hover:to-red-700 
                           transition-all duration-200 shadow-lg"
              >
                {isDaily ? 'Play a Random Puzzle' : 'Try Again'}
              </button>
            </div>
          )}

          {/* Action Buttons (visible when complete) */}
          {isGameComplete && isDaily && (
            <p className="mt-6 text-center text-pink-700 font-medium">
              That's today's daily puzzle done. Come back tomorrow for the next one!
            </p>
          )}
          {isGameComplete && (
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              {!hasSubmittedScore && supabase && (
                <button
                  onClick={() => setShowSubmitScore(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 
                             text-white font-bold rounded-xl hover:from-yellow-600 hover:to-orange-600 
                             transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                  </svg>
                  Submit Score
                </button>
              )}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 
                           text-white font-bold rounded-xl hover:from-purple-700 hover:to-blue-700 
                           transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share Results
              </button>
              <button
                onClick={() => setShowLeaderboard(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 
                           text-white font-bold rounded-xl hover:from-green-600 hover:to-teal-600 
                           transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                View Leaderboard
              </button>
            </div>
          )}
        </div>

        {/* Score Panel */}
        <div className="lg:col-span-1">
          <ScoreDisplay
            scores={scores}
            completedCount={completedCount}
            totalCells={9}
          />

          {/* Used Characters */}
          {usedCharacters.size > 0 && (
            <div className="mt-6 bg-white rounded-2xl shadow-lg p-4">
              <h3 className="font-semibold text-gray-700 mb-3">Used Characters</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(usedCharacters).map(name => (
                  <span
                    key={name}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium capitalize"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="mt-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 border border-yellow-200">
            <h3 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Pro Tips
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Think of lesser-known characters for higher uniqueness</li>
              <li>• Sidekicks from older movies are often rare picks</li>
              <li>• Each character can only be used once per puzzle</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
