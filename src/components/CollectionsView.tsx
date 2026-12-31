import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  BONUS_GAMES,
  COLLECTIONS,
  MEGA_HUBS,
  SPOTLIGHT_NOTES,
} from '../data/collections';
import { MODEL_COLORS, UI_COPY } from '../data/i18n';
import { getCardMetaLabel } from '../lib/meta';
import type { FilterState, Language, ProjectItem } from '../types/project';

interface CollectionsViewProps {
  projects: ProjectItem[];
  language: Language;
  onApplyCollection: (filterPatch: Partial<FilterState>) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function CollectionsView({
  projects,
  language,
  onApplyCollection,
  onSelectProject,
}: CollectionsViewProps) {
  const copy = UI_COPY[language];
  const byId = new Map(projects.map((p) => [p.id, p]));

  return (
    <section className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          {copy.collectionsTitle}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          {copy.collectionsSubtitle}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {COLLECTIONS.map((col, idx) => {
          const title = language === 'fr' ? col.titleFr : col.titleEn;
          const desc = language === 'fr' ? col.descriptionFr : col.descriptionEn;
          const featured = col.featuredIds
            .map((id) => byId.get(id))
            .filter((item): item is ProjectItem => Boolean(item));

          return (
            <article
              key={col.id}
              className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5"
            >
              <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                {String(idx + 1).padStart(2, '0')}.
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[var(--ink-primary)]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{desc}</p>

              <ul className="mt-4 flex-1 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
                {featured.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(item)}
                      className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition-colors"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)]">
                          {item.title}
                        </span>
                        <span className="block truncate text-[11px] text-[var(--ink-muted)]">
                          {getCardMetaLabel(item, language)}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-amber-500 shrink-0 tabular-nums">
                        {item.tier}·{item.score}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onApplyCollection(col.filterPatch)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] whitespace-nowrap self-start"
              >
                <span>{copy.openCollection}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>

      <div>
        <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
          {copy.hubsTitle}
        </h3>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{copy.hubsSubtitle}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MEGA_HUBS.map((hub) => (
            <a
              key={hub.id}
              href={hub.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card-hover flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                  <span>{hub.countLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </div>
                <h4 className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {hub.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {language === 'fr' ? hub.descriptionFr : hub.descriptionEn}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            {copy.spotlightTitle}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SPOTLIGHT_NOTES.map((note) => (
              <div
                key={note.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-4"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: MODEL_COLORS[note.model] }}
                    aria-hidden="true"
                  />
                  <span>{note.model}</span>
                </div>
                <h4 className="mt-1.5 font-display text-sm font-semibold text-[var(--ink-primary)]">
                  {language === 'fr' ? note.titleFr : note.titleEn}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {language === 'fr' ? note.detailFr : note.detailEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            {copy.bonusGamesTitle}
          </h3>
          <div className="mt-4 space-y-3">
            {BONUS_GAMES.map((game) => (
              <a
                key={game.url}
                href={game.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-hover block rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                    {game.title}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {language === 'fr' ? game.descFr : game.descEn}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
