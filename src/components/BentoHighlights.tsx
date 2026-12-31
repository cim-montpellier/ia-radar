import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../data/i18n';
import { safeExternalUrl } from '../lib/coverGenerator';
import { getActionCtaLabel, getCardMetaLabel } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';
import { ProjectCover } from './ProjectCover';

interface BentoHighlightsProps {
  items: ProjectItem[];
  language: Language;
  onSelect: (project: ProjectItem) => void;
}

export function BentoHighlights({ items, language, onSelect }: BentoHighlightsProps) {
  const [expanded, setExpanded] = useState(true);
  if (items.length < 4) return null;

  const copy = UI_COPY[language];
  const [lead, ...rest] = items;
  const leadUrl = safeExternalUrl(lead.url);

  return (
    <section className="mb-6" aria-label={copy.bentoTitle}>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-display text-base font-semibold text-[var(--ink-primary)]">
          {copy.bentoTitle}
        </h2>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
        >
          <span>{expanded ? copy.bentoHide : copy.bentoShow}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <article className="card-hover flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] lg:col-span-6">
            <button
              type="button"
              onClick={() => onSelect(lead)}
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
              aria-label={lead.title}
            >
              <ProjectCover project={lead} language={language} />
            </button>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p className="text-xs text-[var(--ink-muted)] truncate">
                  {getCardMetaLabel(lead, language)}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-[var(--ink-primary)] line-clamp-2">
                  <button
                    type="button"
                    onClick={() => onSelect(lead)}
                    className="text-left hover:text-[var(--accent-primary)] transition-colors"
                  >
                    {lead.title}
                  </button>
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                  {language === 'fr' ? lead.shortDescription : lead.shortDescriptionEn}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="text-[var(--ink-muted)] truncate">{lead.creator}</span>
                {leadUrl && (
                  <a
                    href={leadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--accent-primary)] px-3 text-xs font-medium text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{getActionCtaLabel(lead, language)}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>

          <div className="flex min-w-0 flex-col gap-3 lg:col-span-6">
            {rest.slice(0, 3).map((item) => {
              const url = safeExternalUrl(item.url);
              return (
                <article
                  key={item.id}
                  className="card-hover flex min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="w-24 sm:w-28 shrink-0 overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
                    aria-label={item.title}
                  >
                    <ProjectCover project={item} language={language} showOverlays={false} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                      <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                        {item.tier} · {item.score}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{getCardMetaLabel(item, language)}</span>
                    </div>
                    <h3 className="mt-0.5 font-display text-sm sm:text-[15px] font-semibold leading-snug text-[var(--ink-primary)] line-clamp-2">
                      <button
                        type="button"
                        onClick={() => onSelect(item)}
                        className="text-left hover:text-[var(--accent-primary)] transition-colors"
                      >
                        {item.title}
                      </button>
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)] line-clamp-1">
                      {item.metric}
                    </p>
                  </div>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
                    >
                      <span>{getActionCtaLabel(item, language)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
