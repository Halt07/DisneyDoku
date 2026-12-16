import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export interface JumpLink {
  id: string;
  label: string;
  /** Shown greyed out and not clickable, e.g. a letter with no titles. */
  disabled?: boolean;
}

interface InfoPageProps {
  icon: string;
  title: string;
  subtitle: string;
  /** Names the jump links for screen readers, e.g. "Trait categories". */
  jumpLabel: string;
  jumpLinks: JumpLink[];
  /** Makes the jump links small square chips, for single letters. */
  compactJumps?: boolean;
  searchLabel: string;
  searchPlaceholder: string;
  query: string;
  onQueryChange: (query: string) => void;
  children: React.ReactNode;
}

const SEARCH_WIDTH = 'w-full sm:w-64';

/** The frame shared by the Trait Guide and Character List: header, sticky jump links and search, footer. */
export const InfoPage: React.FC<InfoPageProps> = ({
  icon,
  title,
  subtitle,
  jumpLabel,
  jumpLinks,
  compactJumps = false,
  searchLabel,
  searchPlaceholder,
  query,
  onQueryChange,
  children,
}) => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} · Disney Doku`;
    // Arriving from the footer would otherwise keep the old scroll position
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  const chip = compactJumps
    ? 'w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-sm font-semibold'
    : 'px-3 py-1.5 rounded-full text-sm font-medium';

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-blue-50 to-white">
      <header className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl" aria-hidden="true">{icon}</span>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
              <p className="text-purple-200 text-sm">{subtitle}</p>
            </div>
          </div>
          <Link
            to="/"
            className="self-start sm:self-auto px-4 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-sm font-semibold transition-colors"
          >
            ← Back to the game
          </Link>
        </div>
      </header>

      <nav className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-purple-100" aria-label={jumpLabel}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Letters stay on one swipeable row on phones, so the bar doesn't cover the page */}
          <ul
            className={`flex ${compactJumps ? 'gap-1 overflow-x-auto pb-1 -mb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 sm:mb-0' : 'flex-wrap gap-2'}`}
          >
            {jumpLinks.map((link) => (
              <li key={link.id}>
                {link.disabled ? (
                  <span className={`${chip} inline-flex bg-gray-100 text-gray-300`} aria-disabled="true">
                    {link.label}
                  </span>
                ) : (
                  <a
                    href={`#${link.id}`}
                    className={`${chip} inline-flex bg-purple-100 text-purple-800 hover:bg-purple-200 transition-colors`}
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <label className="sm:ml-auto">
            <span className="sr-only">{searchLabel}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={searchPlaceholder}
              className={`${SEARCH_WIDTH} px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400`}
            />
          </label>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">{children}</main>

      <footer className="text-center text-sm text-gray-500 pb-10">
        <Link to="/" className="text-purple-700 hover:underline font-semibold">
          Back to the game
        </Link>
      </footer>
    </div>
  );
};

/** A page section the jump links scroll to, leaving room for the sticky bar. */
export const InfoSection: React.FC<{ id: string; heading: string; accent?: string; children: React.ReactNode }> = ({
  id,
  heading,
  accent = 'text-purple-800 border-purple-500',
  children,
}) => (
  <section id={id} className="scroll-mt-36 sm:scroll-mt-20">
    <h2 className={`text-2xl font-bold mb-2 pl-3 border-l-4 ${accent}`}>{heading}</h2>
    {children}
  </section>
);
