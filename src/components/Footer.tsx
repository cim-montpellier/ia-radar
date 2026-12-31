import { Keyboard, Rss } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, RouteView } from '../types/project';

interface FooterProps {
  language: Language;
  onNavigate: (view: RouteView) => void;
  onOpenShortcuts: () => void;
}

export function Footer({ language, onNavigate, onOpenShortcuts }: FooterProps) {
  const copy = UI_COPY[language];

  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-lg">{copy.footerNote}</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
          >
            {copy.navExplore}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
          >
            {copy.navCollections}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pipeline')}
            className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
          >
            {copy.navPipeline}
          </button>
          <a
            href="./feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
          >
            <Rss className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>{copy.rssSubscribe}</span>
          </a>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.shortcutsTitle}</span>
          </button>
        </nav>
      </div>
    </footer>
  );
}
