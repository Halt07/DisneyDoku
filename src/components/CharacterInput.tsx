import React, { useState, useRef, useEffect } from 'react';
import { searchCharactersWithAliases, DisneyCharacter, SearchResult } from '../data/characterDatabase';

interface CharacterInputProps {
  onSelect: (character: DisneyCharacter) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const CharacterInput: React.FC<CharacterInputProps> = ({
  onSelect,
  disabled = false,
  placeholder = 'Type a character name...'
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ready to type as soon as it appears (the grid remounts it for each cell it selects)
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (query.length >= 1) {
      const matches = searchCharactersWithAliases(query);
      setResults(matches);
      setIsOpen(matches.length > 0);
      setSelectedIndex(0);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex].character);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  const handleSelect = (character: DisneyCharacter) => {
    onSelect(character);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => query.length >= 1 && results.length > 0 && setIsOpen(true)}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full px-4 py-3 text-lg bg-white text-gray-900 border-2 border-purple-200 rounded-xl 
                   focus:border-purple-500 focus:ring-2 focus:ring-purple-200 
                   outline-none transition-all duration-200
                   disabled:bg-gray-100 disabled:cursor-not-allowed
                   placeholder:text-gray-400"
      />
      
      {isOpen && results.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 bg-white border-2 border-purple-200 
                     rounded-xl shadow-xl max-h-64 overflow-y-auto"
        >
          {results.map(({ character, alias }, index) => (
            <button
              key={`${character.name}|${character.movie}`}
              onClick={() => handleSelect(character)}
              className={`w-full px-4 py-3 text-left flex items-center gap-3
                         transition-colors duration-150
                         ${index === selectedIndex 
                           ? 'bg-purple-100 text-purple-900' 
                           : 'hover:bg-purple-50'
                         }
                         ${index === 0 ? 'rounded-t-lg' : ''}
                         ${index === results.length - 1 ? 'rounded-b-lg' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 
                              flex items-center justify-center text-white font-bold text-lg">
                {character.name.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-gray-800">
                  {character.name}
                  {alias && <span className="font-normal text-gray-500"> · {alias}</span>}
                </div>
                <div className="text-sm text-gray-500">{character.movie}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
