const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches the start of a word, so "hat" finds Wears a Hat but not "that". */
export const wordStartMatcher = (query: string): ((text: string) => boolean) => {
  const q = query.trim();
  if (!q) return () => true;
  const wordStart = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(q)}`, 'iu');
  return (text) => wordStart.test(text);
};
