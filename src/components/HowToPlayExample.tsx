import React, { useEffect, useRef } from 'react';
import { characters, findCharactersByTraits, getUniquenessScore } from '../data/characterDatabase';
import {
  EXAMPLE_CELLS,
  EXAMPLE_COLS,
  EXAMPLE_GUESS,
  EXAMPLE_ROWS,
  EXAMPLE_SEED,
  EXAMPLE_TYPED,
} from '../data/howToPlay';
import { GridCell } from './GridCell';
import { TraitLabel } from './TraitLabel';

/** A numbered marker that ties part of the picture to a step in the list below it. */
const Callout: React.FC<{ step: number; className?: string }> = ({ step, className = '' }) => (
  <span
    className={`absolute z-10 w-6 h-6 rounded-full bg-pink-500 text-white text-xs font-bold
                flex items-center justify-center ring-2 ring-white shadow ${className}`}
  >
    {step}
  </span>
);

const findCharacter = (name: string) => characters.find((c) => c.name === name) ?? null;

const selectedIndex = EXAMPLE_CELLS.findIndex((cell) => cell.kind === 'selected');
const selectedRow = EXAMPLE_ROWS[Math.floor(selectedIndex / EXAMPLE_COLS.length)];
const selectedCol = EXAMPLE_COLS[selectedIndex % EXAMPLE_COLS.length];
const guess = findCharacter(EXAMPLE_GUESS);

/**
 * A small, still picture of the game built from the real grid pieces, so it stays in step with how the game looks.
 * It's a picture only: nothing in it can be clicked or tabbed to.
 */
export const HowToPlayExample: React.FC = () => {
  const pictureRef = useRef<HTMLDivElement>(null);

  // React 18 doesn't pass `inert` through, so set it directly: it keeps the picture's buttons out of tab order
  useEffect(() => {
    pictureRef.current?.setAttribute('inert', '');
  }, []);

  return (
    <div ref={pictureRef} aria-hidden="true" className="max-w-md mx-auto select-none">
      {/* The guess box, as it looks once a cell is picked */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-600 mb-2">
        <span>Finding character for:</span>
        <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-medium">{selectedRow}</span>
        <span>+</span>
        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">{selectedCol}</span>
        <span className="text-gray-400">({findCharactersByTraits(selectedRow, selectedCol).length} possible)</span>
      </div>
      <div className="relative">
        <Callout step={3} className="-top-2 -right-2" />
        <div className="w-full px-3 py-2 bg-white text-gray-900 border-2 border-purple-500 rounded-xl ring-2 ring-purple-200">
          {EXAMPLE_TYPED}
          <span className="inline-block w-px h-4 bg-gray-800 align-middle ml-px animate-pulse" />
        </div>
        {guess && (
          <div className="mt-1 bg-white border-2 border-purple-200 rounded-xl shadow-lg">
            <div className="px-3 py-2 flex items-center gap-2 bg-purple-100 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold">
                {guess.name.charAt(0)}
              </div>
              <div className="leading-tight">
                <div className="font-semibold text-gray-800 text-sm">{guess.name}</div>
                <div className="text-xs text-gray-500">{guess.movie}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* The grid */}
      <div className="mt-4 bg-gradient-to-br from-purple-100 via-blue-50 to-purple-100 rounded-2xl p-4 shadow">
        <div className="grid gap-2" style={{ gridTemplateColumns: `auto repeat(${EXAMPLE_COLS.length}, 1fr)` }}>
          <div className="w-14 sm:w-20" />
          {EXAMPLE_COLS.map((trait) => (
            <div key={trait} className="relative">
              {trait === selectedCol && <Callout step={2} className="-top-2 -right-2" />}
              <TraitLabel trait={trait} orientation="horizontal" />
            </div>
          ))}
          {EXAMPLE_ROWS.map((rowTrait, row) => (
            <React.Fragment key={rowTrait}>
              <div className="relative">
                {rowTrait === selectedRow && <Callout step={2} className="-top-2 -left-2" />}
                <TraitLabel trait={rowTrait} orientation="vertical" />
              </div>
              {EXAMPLE_COLS.map((colTrait, col) => {
                const cell = EXAMPLE_CELLS[row * EXAMPLE_COLS.length + col];
                const character = cell.kind === 'selected' ? null : findCharacter(cell.name);
                return (
                  <div key={colTrait} className="relative">
                    {cell.step !== undefined && (
                      <Callout step={cell.step} className={cell.kind === 'wrong' ? '-bottom-2 -left-2' : '-top-2 -left-2'} />
                    )}
                    <GridCell
                      character={character}
                      isCorrect={cell.kind === 'selected' ? null : cell.kind === 'correct'}
                      uniquenessScore={
                        cell.kind === 'correct' ? getUniquenessScore(cell.name, rowTrait, colTrait, EXAMPLE_SEED) : null
                      }
                      isSelected={cell.kind === 'selected'}
                      onClick={() => {}}
                      rowTrait={rowTrait}
                      colTrait={colTrait}
                    />
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
