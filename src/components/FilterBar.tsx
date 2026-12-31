import { Check, ChevronDown, Link2, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MODEL_COLORS,
  MODEL_ORDER,
  TAG_LABELS,
  UI_COPY,
  URL_TYPE_FILTER_LABELS,
} from '../data/i18n';
import { hasActiveFilters } from '../lib/filters';
import type {
  BadgeFilter,
  FilterState,
  Language,
  ModelName,
  ProjectCategory,
  SortOption,
  UrlType,
} from '../types/project';

interface FilterBarProps {
  filters: FilterState;
  language: Language;
  categoryCounts: Record<string, number>;
  resultCount: number;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
}

const SELECT_CLASS =
  'h-9 appearance-none rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-3 pr-8 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer';

const URL_TYPES: Array<UrlType | 'all'> = [
  'all',
  'github',
  'live-demo',
  'social-post',
  'download',
  'app',
  'article',
];

const BADGE_OPTIONS: BadgeFilter[] = [
  'all',
  'open-source',
  'playable',
  'revenue-verified',
  'prompt-public',
  '3d-printable',
  'local-model',
  'free',
  'new-48h',
  'favorites',
];

export function FilterBar({
  filters,
  language,
  categoryCounts,
  resultCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const copy = UI_COPY[language];
  const isDirty = hasActiveFilters(filters);

  async function handleCopyFilteredLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      setLinkCopied(false);
    }
  }

  function getBadgeLabel(tag: BadgeFilter): string {
    if (tag === 'all') return copy.allTags;
    if (tag === 'favorites') return copy.badgeFavorites;
    return TAG_LABELS[language][tag];
  }

  return (
    <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4">
      <div className="flex items-center gap-3">
        <div
          role="tablist"
          aria-label={copy.detailCategory}
          className="flex min-w-0 flex-1 flex-nowrap items-center gap-0.5 overflow-x-auto no-scrollbar py-0.5"
        >
          {CATEGORY_ORDER.map((cat) => {
            const active = filters.category === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange({ category: cat as ProjectCategory | 'all' })}
                className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] ${
                  active
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-canvas)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{CATEGORY_LABELS[language][cat]}</span>
                <span className={`tabular-nums ${active ? 'opacity-80' : 'text-[var(--ink-muted)]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="hidden sm:block text-xs text-[var(--ink-muted)] tabular-nums shrink-0" aria-live="polite">
          {resultCount} {resultCount <= 1 ? copy.showingResult : copy.showingResults}
        </p>
      </div>

      <div
        role="group"
        aria-label={copy.modelSelectLabel}
        className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0"
      >
        {MODEL_ORDER.filter((m): m is ModelName => m !== 'all').map((model) => {
          const active = filters.model === model;
          const color = MODEL_COLORS[model];
          return (
            <button
              key={model}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ model: active ? 'all' : model })}
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--surface-canvas)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <span>{model}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
        <label className="relative flex-1 min-w-[200px]">
          <span className="sr-only">{copy.filterSearchPlaceholder}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={copy.filterSearchPlaceholder}
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </label>

        <div className="relative">
          <select
            aria-label={copy.urlTypeSelectLabel}
            value={filters.urlType}
            onChange={(e) => onChange({ urlType: e.target.value as UrlType | 'all' })}
            className={`${SELECT_CLASS} w-full md:w-auto`}
          >
            {URL_TYPES.map((t) => (
              <option key={t} value={t}>
                {URL_TYPE_FILTER_LABELS[language][t]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden="true" />
        </div>

        <div className="relative">
          <select
            aria-label={copy.tagSelectLabel}
            value={filters.tag}
            onChange={(e) => onChange({ tag: e.target.value as BadgeFilter })}
            className={`${SELECT_CLASS} w-full md:w-auto`}
          >
            {BADGE_OPTIONS.map((tag) => (
              <option key={tag} value={tag}>
                {getBadgeLabel(tag)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden="true" />
        </div>

        <div className="relative">
          <select
            aria-label={language === 'fr' ? 'Trier par' : 'Sort by'}
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortOption })}
            className={`${SELECT_CLASS} w-full md:w-auto`}
          >
            <option value="score">{copy.sortScore}</option>
            <option value="recent">{copy.sortRecent}</option>
            <option value="title">{copy.sortTitle}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={handleCopyFilteredLink}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
        >
          {linkCopied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          ) : (
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{linkCopied ? copy.linkCopied : copy.copyLink}</span>
        </button>

        {isDirty && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.resetFilters}</span>
          </button>
        )}
      </div>

      <p className="sm:hidden text-xs text-[var(--ink-muted)] tabular-nums" aria-live="polite">
        {resultCount} {resultCount <= 1 ? copy.showingResult : copy.showingResults}
      </p>
    </div>
  );
}
