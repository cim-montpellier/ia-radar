import { Search } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { getRelativeUpdateLabel } from '../lib/meta';
import type { Language, RouteView } from '../types/project';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: RouteView;
  language: Language;
  favoriteCount: number;
  lastUpdatedAt: string | undefined;
  onNavigate: (view: RouteView) => void;
  onOpenSearch: () => void;
}

export function Header({
  activeView,
  language,
  favoriteCount,
  lastUpdatedAt,
  onNavigate,
  onOpenSearch,
}: HeaderProps) {
  const copy = UI_COPY[language];
  const updatedLabel = getRelativeUpdateLabel(lastUpdatedAt, language);
  const links: Array<{ id: RouteView; label: string }> = [
    { id: 'explore', label: copy.navExplore },
    { id: 'collections', label: copy.navCollections },
    {
      id: 'favorites',
      label: favoriteCount > 0 ? `${copy.navFavorites} (${favoriteCount})` : copy.navFavorites,
    },
    { id: 'pipeline', label: copy.navPipeline },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6">
        <a
          href="#/explore"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('explore');
          }}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-sm"
        >
          {copy.brand}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm">
          {links.map((link) => {
            const isActive = activeView === link.id;
            return (
              <a
                key={link.id}
                href={`#/${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-sm ${
                  isActive
                    ? 'font-medium text-[var(--ink-primary)] underline decoration-[var(--accent-primary)] decoration-2 underline-offset-8'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('pipeline')}
            className="hidden lg:inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-[11px] font-medium tracking-normal text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            title={copy.navPipeline}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
            <span className="tabular-nums tracking-normal">{updatedLabel}</span>
          </button>

          <PWAInstallButton language={language} />

          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-sm text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
            aria-label={`${copy.searchButton} (Ctrl+K)`}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.searchButton}</span>
            <kbd className="hidden sm:inline font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
              ⌘K
            </kbd>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-5 overflow-x-auto no-scrollbar border-t border-[var(--border-subtle)] px-4 py-2 text-xs"
      >
        {links.map((link) => {
          const isActive = activeView === link.id;
          return (
            <a
              key={link.id}
              href={`#/${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-0.5 ${
                isActive ? 'font-semibold text-[var(--ink-primary)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {link.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
