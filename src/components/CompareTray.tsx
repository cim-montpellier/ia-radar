import { Check, Copy, Scale, X } from 'lucide-react';
import { useState } from 'react';
import { MODEL_COLORS, UI_COPY } from '../data/i18n';
import { formatCompareMarkdown } from '../lib/export';
import { getActionCtaLabel, getCardMetaLabel, getScoreBreakdown } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';

interface CompareTrayProps {
  items: ProjectItem[];
  language: Language;
  open: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareTray({
  items,
  language,
  open,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClear,
}: CompareTrayProps) {
  const [mdCopied, setMdCopied] = useState(false);
  const copy = UI_COPY[language];
  if (items.length === 0) return null;

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(formatCompareMarkdown(items, language));
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 1800);
    } catch {
      setMdCopied(false);
    }
  }

  return (
    <>
      <div className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 sm:gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-panel)]/95 px-3 sm:px-4 py-2 sm:py-2.5 shadow-xl backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <Scale className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <span className="font-medium text-[var(--ink-primary)] whitespace-nowrap tabular-nums">
            {copy.compareOpen} ({items.length}/3)
          </span>
          <span className="hidden sm:inline max-w-[240px] truncate text-[var(--ink-muted)]">
            {items.map((i) => i.title).join(' · ')}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          disabled={items.length < 2}
          className="inline-flex h-8 items-center rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-medium text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-45 transition-colors whitespace-nowrap"
        >
          {copy.compareOpen}
        </button>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-8 items-center rounded-lg px-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap"
        >
          {copy.compareClear}
        </button>
      </div>

      {open && items.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          onClick={onCloseModal}
        >
          <div
            className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2
                  id="compare-modal-title"
                  className="font-display text-xl font-semibold text-[var(--ink-primary)]"
                >
                  {copy.compareTitle}
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.compareSubtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
                >
                  {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{mdCopied ? copy.copiedMarkdown : copy.copyMarkdown}</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseModal}
                  aria-label={copy.detailClose}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className={`mt-5 grid gap-4 ${items.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
              {items.map((item) => {
                const bars = getScoreBreakdown(item);
                const modelColor = MODEL_COLORS[item.primaryModel] ?? '#3B82F6';
                return (
                  <div
                    key={item.id}
                    className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--ink-muted)] truncate">
                          {getCardMetaLabel(item, language)}
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs border-y border-[var(--border-subtle)] py-2">
                      <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                        Tier {item.tier} · {item.score}/100
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: modelColor }}
                          aria-hidden="true"
                        />
                        {item.primaryModel}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {bars.map((bar) => (
                        <div key={bar.key}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[var(--ink-muted)]">
                              {language === 'fr' ? bar.labelFr : bar.labelEn}
                            </span>
                            <span className="font-mono text-[var(--ink-primary)] tabular-nums">
                              {bar.value}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${bar.value}%`, backgroundColor: modelColor }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <dl className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-muted)]">{copy.detailMetric}</dt>
                        <dd className="font-mono text-[var(--ink-primary)] text-right">{item.metric}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-muted)]">{copy.detailStack}</dt>
                        <dd className="text-[var(--ink-secondary)] text-right truncate max-w-[160px]">
                          {item.stack.join(', ')}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-muted)]">{copy.urlTypeSelectLabel}</dt>
                        <dd className="text-[var(--ink-primary)] text-right">
                          {getActionCtaLabel(item, language)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
