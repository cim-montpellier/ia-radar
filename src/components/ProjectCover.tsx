import { useMemo, useState } from 'react';
import { MODEL_COLORS, TAG_LABELS } from '../data/i18n';
import { generateCoverSvg, sanitizeExternalUrl } from '../lib/coverGenerator';
import { getPrimaryBadge } from '../lib/meta';
import type { Language, ProjectItem } from '../types/project';

interface ProjectCoverProps {
  project: ProjectItem;
  language: Language;
  compact?: boolean;
  showOverlays?: boolean;
}

export function ProjectCover({
  project,
  language,
  compact = false,
  showOverlays = true,
}: ProjectCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeRemote = !imgFailed ? sanitizeExternalUrl(project.imageUrl) : null;
  const fallbackSrc = useMemo(() => {
    const svg = generateCoverSvg(project, `${project.id}-${compact ? 'c' : 'f'}`);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [project, compact]);

  const modelColor = MODEL_COLORS[project.primaryModel] ?? '#3B82F6';
  const badgeTag = getPrimaryBadge(project);

  return (
    <div
      className={`relative overflow-hidden ${
        safeRemote ? 'bg-white dark:bg-[#0d1117]' : 'bg-[#0c0e13]'
      } ${
        compact ? 'h-14 w-24 rounded-md shrink-0' : 'aspect-[16/10] w-full'
      }`}
    >
      <img
        src={safeRemote ?? fallbackSrc}
        alt={project.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full ${safeRemote ? 'object-contain object-top p-1' : 'object-cover'}`}
      />

      {!compact && showOverlays && (
        <>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/15 to-black/40"
            aria-hidden="true"
          />

          <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-xs tabular-nums">
              <span className="text-amber-300">{project.tier}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span>{project.score}</span>
            </span>

            {badgeTag && (
              <span className="rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-slate-100 backdrop-blur-xs truncate max-w-[140px]">
                {TAG_LABELS[language][badgeTag]}
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: modelColor }}
                aria-hidden="true"
              />
              <span className="truncate">{project.primaryModel}</span>
            </span>

            <span className="rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10.5px] text-slate-100 backdrop-blur-xs tabular-nums truncate max-w-[165px]">
              {project.metric}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
