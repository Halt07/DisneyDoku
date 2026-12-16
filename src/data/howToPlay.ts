import { Era, Role, Special, TraitsType } from './traits';

// The worked example in the How to Play screen. Tests check each answer really is right (or wrong) for its cell, so
// the example can't drift from the data.

/** Fixed so the example's uniqueness scores don't change every time it's opened. */
export const EXAMPLE_SEED = 1;

export const EXAMPLE_ROWS: TraitsType[] = [Era.Renaissance, Era.Pixar];
export const EXAMPLE_COLS: TraitsType[] = [Role.Sidekick, Special.Fly];

export type ExampleCell =
  | { kind: 'correct'; name: string; step?: number }
  | { kind: 'wrong'; name: string; step?: number }
  | { kind: 'selected'; step?: number };

/** Row by row, matching EXAMPLE_ROWS × EXAMPLE_COLS. */
export const EXAMPLE_CELLS: ExampleCell[] = [
  { kind: 'correct', name: 'Sebastian' },
  { kind: 'selected', step: 1 },
  { kind: 'correct', name: 'Edna Mode', step: 4 },
  { kind: 'wrong', name: 'Dumbo', step: 5 },
];

/** What's being typed into the selected cell, and the character it finds. */
export const EXAMPLE_TYPED = 'Iag';
export const EXAMPLE_GUESS = 'Iago';
