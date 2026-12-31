import { ArrowUpRight, Bookmark, Check, Copy, Flag, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { TAG_LABELS, UI_COPY } from '../data/i18n';
import { safeExternalUrl } from '../lib/coverGenerator';
import { formatProjectMarkdown } from '../lib/export';
import { formatShortDate, getRelatedProjects } from '../lib/filters';
import { getActionCtaLabel, getCardMetaLabel, getEffectiveTags } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';
import { ProjectCover } from './ProjectCover';

interface ProjectDetailDrawerProps {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  language: Language;
  isBookmarked: boolean;
  isCompared: boolean;
  compareDisabled: boolean;
  onClose: () => void;
  onSelect: (project: ProjectItem) => void;
  onToggleBookmark: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

export function ProjectDetailDrawer({
  project,
  allProjects,
  language,
  isBookmarked,
  isCompared,
  compareDisabled,
  onClose,
  onSelect,
  onToggleBookmark,
  onToggleCompare,
}: ProjectDetailDrawerProps) {
  const [mdCopied, setMdCopied] = useState(false);
  if (!project) return null;

  const copy = UI_COPY[language];
  const summary = language === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  const safeUrl = safeExternalUrl(project.url);
  const related = getRelatedProjects(project, allProjects, 3);
  const effectiveTags = getEffectiveTags(project);

  const metaRows = [
    { label: copy.detailCreator, value: project.creator },
    { label: copy.detailModel, value: project.primaryModel },
    { label: copy.detailMetric, value: project.metric },
    ...(project.metrics?.revenueNote
      ? [{ label: copy.revenueSourceLabel, value: project.metrics.revenueNote }]
      : []),
    { label: copy.detailScore, value: `Tier ${project.tier} · ${project.score}/100` },
    { label: copy.detailSource, value: project.sourcePlatform },
    { label: copy.detailStack, value: project.stack.join(' · ') },
    { label: copy.detailUpdated, value: formatShortDate(project.updatedAt, language) },
  ];

  async function handleCopyMarkdown() {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(formatProjectMarkdown(project, language));
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 1800);
    } catch {
      setMdCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
      onClick={onClose}
    >
      <div
        className="h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4">
          <p className="text-xs text-[var(--ink-muted)] truncate">
            {getCardMetaLabel(project, language)}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.detailClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] shrink-0">
          <ProjectCover project={project} language={language} />
        </div>

        <h2
          id="detail-drawer-title"
          className="mt-5 font-display text-2xl font-semibold tracking-tight text-[var(--ink-primary)]"
        >
          {project.title}
        </h2>

        <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">{summary}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
            >
              <span>{getActionCtaLabel(project, language)}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(project.id)}
            aria-pressed={isBookmarked}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              isBookmarked
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isBookmarked ? copy.removeFavorite : copy.addFavorite}</span>
          </button>

          <button
            type="button"
            disabled={!isCompared && compareDisabled}
            onClick={() => onToggleCompare(project.id)}
            aria-pressed={isCompared}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors disabled:opacity-40 whitespace-nowrap ${
              isCompared
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {isCompared ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{isCompared ? copy.compareAdded : copy.compareAdd}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
          >
            {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{mdCopied ? copy.copiedMarkdown : copy.copyMarkdown}</span>
          </button>
        </div>

        <dl className="mt-7 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
          {metaRows.map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)] shrink-0">{row.label}</dt>
              <dd className="text-right font-medium text-[var(--ink-primary)] tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>
            {effectiveTags.map((tag) => TAG_LABELS[language][tag]).join(' · ')}
          </span>
          <a
            href={`https://github.com/cim-montpellier/ia-radar/issues/new?template=broken-link.yml&title=${encodeURIComponent(`Lien mort : ${project.title}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)] whitespace-nowrap"
          >
            <Flag className="h-3 w-3" aria-hidden="true" />
            <span>{copy.reportBrokenLink}</span>
          </a>
        </div>

        {related.length > 0 && (
          <section className="mt-8">
            <h3 className="font-display text-sm font-semibold text-[var(--ink-primary)]">
              {copy.detailRelated}
            </h3>
            <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {related.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[var(--ink-primary)] truncate">
                        {item.title}
                      </span>
                      <span className="block text-xs text-[var(--ink-muted)] truncate">
                        {getCardMetaLabel(item, language)}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
