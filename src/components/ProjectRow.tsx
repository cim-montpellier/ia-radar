import { ArrowUpRight, Bookmark, Check, Plus } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { safeExternalUrl } from '../lib/coverGenerator';
import { getActionCtaLabel, getCardMetaLabel } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';
import { ProjectCover } from './ProjectCover';

interface ProjectRowProps {
  project: ProjectItem;
  language: Language;
  isBookmarked: boolean;
  isCompared: boolean;
  compareDisabled: boolean;
  onSelect: (project: ProjectItem) => void;
  onToggleBookmark: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

export function ProjectRow({
  project,
  language,
  isBookmarked,
  isCompared,
  compareDisabled,
  onSelect,
  onToggleBookmark,
  onToggleCompare,
}: ProjectRowProps) {
  const copy = UI_COPY[language];
  const summary = language === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  const safeUrl = safeExternalUrl(project.url);

  return (
    <article className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--surface-elevated)]/50 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onSelect(project)}
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-md"
          aria-label={project.title}
        >
          <ProjectCover project={project} language={language} compact showOverlays={false} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
              {project.tier} · {project.score}
            </span>
            <h3 className="font-display text-base font-semibold text-[var(--ink-primary)] truncate">
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="hover:text-[var(--accent-primary)] transition-colors"
              >
                {project.title}
              </button>
            </h3>
            <span className="text-xs text-[var(--ink-muted)] truncate">
              {getCardMetaLabel(project, language)}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[var(--ink-secondary)] line-clamp-1">{summary}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end shrink-0 text-xs">
        <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums hidden lg:inline">
          {project.metric}
        </span>

        <button
          type="button"
          disabled={!isCompared && compareDisabled}
          onClick={() => onToggleCompare(project.id)}
          aria-pressed={isCompared}
          aria-label={`${isCompared ? copy.compareAdded : copy.compareAdd}: ${project.title}`}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
            isCompared
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
              : 'text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]'
          }`}
        >
          {isCompared ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(project.id)}
          aria-label={
            isBookmarked
              ? `${copy.removeFavorite}: ${project.title}`
              : `${copy.addFavorite}: ${project.title}`
          }
          aria-pressed={isBookmarked}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            isBookmarked
              ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
              : 'text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--surface-elevated)] px-2.5 font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>{getActionCtaLabel(project, language)}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
