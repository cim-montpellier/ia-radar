import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { matchesQuery } from '../lib/filters';
import { getCardMetaLabel } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';

interface CommandPaletteProps {
  open: boolean;
  projects: ProjectItem[];
  language: Language;
  onClose: () => void;
  onSelect: (project: ProjectItem) => void;
}

export function CommandPalette({
  open,
  projects,
  language,
  onClose,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const copy = UI_COPY[language];

  const results = useMemo(
    () => projects.filter((item) => matchesQuery(item, query)).slice(0, 8),
    [projects, query]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
      );
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      onSelect(results[activeIndex]);
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={copy.searchButton}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.commandPlaceholder}
            aria-label={copy.commandPlaceholder}
            className="h-12 w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.detailClose}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
          {results.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-[var(--ink-muted)]">
              {copy.commandEmpty}
            </li>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--surface-elevated)] text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)]/60'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[var(--ink-primary)] truncate">
                        {item.title}
                      </span>
                      <span className="block text-xs text-[var(--ink-muted)] truncate">
                        {getCardMetaLabel(item, language)} · {item.tier} {item.score}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="border-t border-[var(--border-subtle)] px-4 py-2 text-[11px] text-[var(--ink-muted)]">
          {copy.commandHint}
        </div>
      </div>
    </div>
  );
}
