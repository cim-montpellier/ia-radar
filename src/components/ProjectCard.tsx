import { ArrowUpRight, Bookmark, Check, Plus } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { safeExternalUrl } from '../lib/coverGenerator';
import { getActionCtaLabel, getCardMetaLabel } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';
import { ProjectCover } from './ProjectCover';

interface ProjectCardProps {
  project: ProjectItem;
  language: Language;
  isBookmarked: boolean;
  isCompared: boolean;
  compareDisabled: boolean;
  onSelect: (project: ProjectItem) => void;
  onToggleBookmark: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

export function ProjectCard({
  project,
  language,
  isBookmarked,
  isCompared,
  compareDisabled,
  onSelect,
  onToggleBookmark,
  onToggleCompare,
}: ProjectCardProps) {
  const copy = UI_COPY[language];
  const summary = language === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  const safeUrl = safeExternalUrl(project.url);
  const metaLabel = getCardMetaLabel(project, language);

  return (
    <article className="card-hover flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]">
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] focus-visible:-outline-offset-2"
        aria-label={`${project.title} — ${language === 'fr' ? 'ouvrir les détails' : 'open details'}`}
      >
        <ProjectCover project={project} language={language} />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-[var(--ink-muted)] truncate">{metaLabel}</p>

        <h3 className="mt-1.5 font-display text-[17px] font-semibold leading-snug text-[var(--ink-primary)]">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-left hover:text-[var(--accent-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-sm"
          >
            {project.title}
          </button>
        </h3>

        <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
          {summary}
        </p>

        {project.stack.length > 0 && (
          <p className="mt-3 text-[11.5px] text-[var(--ink-muted)] truncate">
            {project.stack.slice(0, 3).join(' · ')}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <div className="flex items-center gap-1 shrink-0">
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
              <Bookmark
                className="h-3.5 w-3.5"
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled={!isCompared && compareDisabled}
              onClick={() => onToggleCompare(project.id)}
              aria-pressed={isCompared}
              aria-label={`${isCompared ? copy.compareAdded : copy.compareAdd}: ${project.title}`}
              className={`inline-flex h-8 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium transition-colors disabled:opacity-40 whitespace-nowrap ${
                isCompared
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isCompared ? (
                <Check className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Plus className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{isCompared ? copy.compareAdded : copy.compareAdd}</span>
            </button>
          </div>

          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--surface-elevated)] px-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{getActionCtaLabel(project, language)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
