import React, { useEffect, useState } from 'react';
import { Era } from '../data/characterDatabase';
import { ALL_ERAS, canExclude, MIN_ERAS } from '../utils/eraSettings';
import { Modal, ModalTitle } from './Modal';

// Lets a player leave out eras they don't know, for random puzzles. The daily puzzle always uses them all.

// In order of time, then the two that sit on top of the others
const ERA_ORDER: { era: string; note?: string }[] = [
  { era: Era.Classic },
  { era: Era.Renaissance },
  { era: Era.Afternoon },
  { era: Era.Channel },
  { era: Era.ModernChannel },
  { era: Era.Junior },
  { era: Era.Pixar },
  { era: Era.Modern },
  { era: Era.Popular, note: 'Leaving it out only stops it appearing as a row or column' },
  { era: Era.Obscure, note: 'Leaving it out only stops it appearing as a row or column' },
];

interface EraSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  excludedEras: readonly string[];
  onSave: (excludedEras: string[]) => void;
}

export const EraSettingsModal: React.FC<EraSettingsModalProps> = ({ isOpen, onClose, excludedEras, onSave }) => {
  const [draft, setDraft] = useState<string[]>([...excludedEras]);

  // Start from the saved choice each time it opens
  useEffect(() => {
    if (isOpen) setDraft([...excludedEras]);
  }, [isOpen, excludedEras]);

  const includedCount = ALL_ERAS.length - draft.length;
  const valid = canExclude(draft);
  const toggle = (era: string) =>
    setDraft((prev) => (prev.includes(era) ? prev.filter((e) => e !== era) : [...prev, era]));

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-md max-h-[90vh] overflow-hidden flex flex-col">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
        <ModalTitle className="text-2xl font-bold">Customize Eras</ModalTitle>
        <p className="text-purple-200 text-sm mt-1">
          Leave out eras you don't know. This only changes random puzzles; the daily puzzle always uses every era.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {ERA_ORDER.map(({ era, note }) => {
          const checked = !draft.includes(era);
          return (
            <label
              key={era}
              className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors
                ${checked ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-white'}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(era)}
                className="mt-1 w-4 h-4 accent-purple-600"
              />
              <span>
                <span className={`font-semibold ${checked ? 'text-purple-800' : 'text-gray-500'}`}>{era}</span>
                {note && <span className="block text-xs text-gray-500">{note}</span>}
              </span>
            </label>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-3">
        <p role="status" className={`text-sm text-center ${valid ? 'text-gray-600' : 'text-red-600 font-medium'}`}>
          {includedCount} of {ALL_ERAS.length} eras included
          {!valid && ` · keep at least ${MIN_ERAS}`}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDraft([])}
            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-white transition-colors"
          >
            Include All
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={() => onSave(draft)}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl
                       hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save &amp; New Puzzle
          </button>
        </div>
      </div>
    </Modal>
  );
};
