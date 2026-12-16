/** Lowercases and drops accents, so "hector" matches Héctor and "senor" matches Señor. */
export const foldText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches the start of a word, so "hat" finds Wears a Hat but not "that". */
export const wordStartMatcher = (query: string): ((text: string) => boolean) => {
  const q = foldText(query.trim());
  if (!q) return () => true;
  const wordStart = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(q)}`, 'iu');
  return (text) => wordStart.test(foldText(text));
};
