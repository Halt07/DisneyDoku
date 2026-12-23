import React from 'react';
import { Link } from 'react-router-dom';
import { Modal, ModalTitle } from './Modal';
import { HowToPlayExample } from './HowToPlayExample';
import { characters, TRAIT_CATEGORIES } from '../data/characterDatabase';
import { EXAMPLE_CELLS, EXAMPLE_COLS, EXAMPLE_GUESS, EXAMPLE_ROWS } from '../data/howToPlay';
import { MAX_GUESSES } from '../utils/game';
import { MIN_ANSWERS } from '../utils/puzzleGenerator';

const findCharacter = (name: string) => characters.find((c) => c.name === name);
const nameOf = (index: number) => {
  const cell = EXAMPLE_CELLS[index];
  return cell.kind === 'selected' ? '' : cell.name;
};
const selectedIndex = EXAMPLE_CELLS.findIndex((cell) => cell.kind === 'selected');
const selectedRow = EXAMPLE_ROWS[Math.floor(selectedIndex / EXAMPLE_COLS.length)];
const selectedCol = EXAMPLE_COLS[selectedIndex % EXAMPLE_COLS.length];
const guessMovie = findCharacter(EXAMPLE_GUESS)?.movie;
const commonPick = nameOf(0);
const rarePick = nameOf(2);
const wrongPick = nameOf(3);
const wrongEra = findCharacter(wrongPick)?.traits.find((trait) => (TRAIT_CATEGORIES.era as string[]).includes(trait));

// Built from the trait lists, so a new trait shows up here without editing this screen
const CATEGORY_BOXES: { title: string; traits: string[]; background: string; heading: string; note?: string }[] = [
  {
    title: 'Era',
    traits: TRAIT_CATEGORIES.era,
    background: 'bg-purple-50',
    heading: 'text-purple-800',
    note: "Use Customize Eras to leave out ones you don't know (random puzzles only; the daily always uses all characters).",
  },
  { title: 'Role', traits: TRAIT_CATEGORIES.role, background: 'bg-blue-50', heading: 'text-blue-800' },
  { title: 'Type', traits: TRAIT_CATEGORIES.type, background: 'bg-green-50', heading: 'text-green-800' },
  {
    title: 'Appearance',
    traits: TRAIT_CATEGORIES.appearance,
    background: 'bg-yellow-50',
    heading: 'text-yellow-800',
  },
  { title: 'Special', traits: TRAIT_CATEGORIES.special, background: 'bg-yellow-50', heading: 'text-yellow-800' },
];

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl max-h-[90vh] overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-t-2xl">
        <div className="flex items-center justify-between">
          <ModalTitle className="text-2xl font-bold flex items-center gap-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Play
          </ModalTitle>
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
      
      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Objective */}
        <section>
          <h3 className="text-lg font-bold text-purple-800 mb-2 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">1</span>
            Objective
          </h3>
          <p className="text-gray-700 leading-relaxed">
            Fill in the 3x3 grid with Disney characters that match <strong>both</strong> the row trait AND the column trait for each cell. 
            The goal is to pick the most <strong>unique</strong> characters - ones that fewer people would think of!
          </p>
        </section>

        {/* Worked example */}
        <section>
          <h3 className="text-lg font-bold text-purple-800 mb-3 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">2</span>
            How It Works
          </h3>
          <HowToPlayExample />
          <ol className="mt-5 space-y-2.5 text-gray-700">
            {[
              <>
                <strong>Pick an empty cell.</strong> It lights up so you know which one you're answering.
              </>,
              <>
                <strong>Its row and column are the two traits to match.</strong> Here that's{' '}
                <em>{selectedRow}</em> and <em>{selectedCol}</em>, so you need a character who is both.
              </>,
              <>
                <strong>Type a name in the box above the grid</strong>, then pick the character from the list.{' '}
                {EXAMPLE_GUESS} fits: he's from {guessMovie} and can fly.
              </>,
              <>
                <strong>Right answers turn green and show a uniqueness score.</strong> The lower the %, the rarer your
                pick: {rarePick} scores lower than {commonPick}, who most people think of first.
              </>,
              <>
                <strong>Wrong answers flash red and use up one of your {MAX_GUESSES} guesses.</strong> {wrongPick} can fly,
                but he's from {wrongEra}, not {EXAMPLE_ROWS[1]}.
              </>,
            ].map((text, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-pink-500 text-white text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed">{text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-gray-600">Each character can only be used once per grid.</p>
        </section>

        {/* Scoring */}
        <section>
          <h3 className="text-lg font-bold text-purple-800 mb-2 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">3</span>
            Uniqueness Scoring
          </h3>
          <p className="text-gray-700 mb-3">
            Each correct answer shows a percentage - the lower the percentage, the more unique your answer!
            Cells with only a few possible answers can't score as low, since there are fewer picks to go around.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 p-2 bg-purple-100 rounded-lg">
              <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs font-bold rounded">1-15%</span>
              <span className="text-sm font-medium text-purple-800">Legendary!</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-blue-100 rounded-lg">
              <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded">16-30%</span>
              <span className="text-sm font-medium text-blue-800">Rare</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-green-100 rounded-lg">
              <span className="px-2 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold rounded">31-45%</span>
              <span className="text-sm font-medium text-green-800">Uncommon</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-yellow-100 rounded-lg">
              <span className="px-2 py-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-bold rounded">46%+</span>
              <span className="text-sm font-medium text-yellow-800">Common</span>
            </div>
          </div>
        </section>

        {/* Hard Mode */}
        <section>
          <h3 className="text-lg font-bold text-purple-800 mb-2 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">4</span>
            Hard Mode
          </h3>
          <p className="text-gray-700">
            Normal puzzles have at least {MIN_ANSWERS} possible answers for every cell. Hard Mode picks random puzzles with
            far fewer, and a cell may have only one. The daily puzzle isn't affected.
          </p>
        </section>

        {/* Trait Categories */}
        <section>
          <h3 className="text-lg font-bold text-purple-800 mb-2 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">5</span>
            Trait Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORY_BOXES.map((box) => (
              <div key={box.title} className={`${box.background} p-3 rounded-lg`}>
                <h4 className={`font-semibold ${box.heading} mb-1`}>{box.title}</h4>
                <p className="text-sm text-gray-600">{box.traits.join(', ')}</p>
                {box.note && <p className="text-xs text-gray-500 mt-1">{box.note}</p>}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-gray-600">
            Not sure what a trait covers? The{' '}
            <Link to="/trait-guide" className="text-purple-700 font-semibold hover:underline">
              Trait Guide
            </Link>{' '}
            explains each one. Want to check a name or spelling? See the{' '}
            <Link to="/characters" className="text-purple-700 font-semibold hover:underline">
              Character List
            </Link>
            .
          </p>
        </section>
      </div>
      
      {/* Footer */}
      <div className="sticky bottom-0 z-20 bg-gray-50 p-4 rounded-b-2xl border-t">
        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white 
                     font-bold rounded-xl hover:from-purple-700 hover:to-blue-700 
                     transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Got it! Let's Play
        </button>
      </div>
    </Modal>
  );
};
