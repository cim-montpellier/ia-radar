import { Check, Copy, Download, ExternalLink, Rss } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_LABELS, MODEL_COLORS, UI_COPY } from '../data/i18n';
import type {
  DirectoryMeta,
  DirectoryStats,
  Language,
  ModelName,
  ProjectCategory,
  ProjectItem,
  SourceHealthItem,
} from '../types/project';

interface PipelineViewProps {
  projects: ProjectItem[];
  meta: DirectoryMeta | null;
  stats: DirectoryStats | null;
  sourcesHealth: SourceHealthItem[];
  language: Language;
}

const CRON_6H = "cron: '17 1,7,13,19 * * *' # toutes les 6h (Europe/Paris)";

function BarChart({
  title,
  entries,
}: {
  title: string;
  entries: Array<{ label: string; value: number; color: string }>;
}) {
  const max = Math.max(1, ...entries.map((e) => e.value));
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5">
      <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)]">{title}</h4>
      <div className="mt-4 space-y-2.5">
        {entries.map((entry) => (
          <div key={entry.label}>
            <div className="flex items-center justify-between text-xs">
              <span className="truncate text-[var(--ink-secondary)]">{entry.label}</span>
              <span className="font-mono text-[var(--ink-primary)] tabular-nums">{entry.value}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${(entry.value / max) * 100}%`, backgroundColor: entry.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PipelineView({
  projects,
  meta,
  stats,
  sourcesHealth,
  language,
}: PipelineViewProps) {
  const [copied, setCopied] = useState(false);
  const copy = UI_COPY[language];

  const modelEntries = Object.entries(stats?.byModel ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      color: MODEL_COLORS[label as ModelName] ?? '#3B82F6',
    }));

  const categoryEntries = Object.entries(stats?.byCategory ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({
      label: CATEGORY_LABELS[language][key as ProjectCategory] ?? key,
      value,
      color: '#3B82F6',
    }));

  const directCount = stats?.directLinksCount ?? projects.filter((p) => p.urlType !== 'social-post').length;
  const socialCount = stats?.socialPostsCount ?? projects.filter((p) => p.urlType === 'social-post').length;
  const totalLinks = Math.max(1, directCount + socialCount);

  function handleDownloadJson() {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projects.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyCron() {
    try {
      await navigator.clipboard.writeText(CRON_6H);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            {copy.pipelineTitle}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            {copy.pipelineSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="https://github.com/cim-montpellier/ia-radar/issues/new?template=submit-project.yml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <span>{copy.pipelinePropose}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="./feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
          >
            <Rss className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>{copy.rssSubscribe}</span>
          </a>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.pipelineDownloadJson}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <BarChart title={language === 'fr' ? 'Par modèle IA' : 'By AI model'} entries={modelEntries} />
        <BarChart title={language === 'fr' ? 'Par catégorie' : 'By category'} entries={categoryEntries} />
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5">
          <div>
            <h4 className="font-display text-sm font-semibold text-[var(--ink-primary)]">
              {language === 'fr' ? 'Liens directs vs posts X' : 'Direct links vs X posts'}
            </h4>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-[var(--surface-elevated)]">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${(directCount / totalLinks) * 100}%` }}
              />
              <div
                className="h-full bg-sky-500"
                style={{ width: `${(socialCount / totalLinks) * 100}%` }}
              />
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">
                  {language === 'fr' ? 'Liens directs (Code/Démo/App)' : 'Direct links (Code/Demo/App)'}
                </dt>
                <dd className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                  {directCount} ({Math.round((directCount / totalLinks) * 100)}%)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Posts X / Awesome</dt>
                <dd className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                  {socialCount} ({Math.round((socialCount / totalLinks) * 100)}%)
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/60 p-3 text-xs">
            <p className="font-medium text-[var(--ink-primary)]">
              {meta?.nextRunCron ?? '17 4,16 * * *'} · {meta?.timezone ?? 'Europe/Paris'}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
              05h17 &amp; 17h17 (12h) · Branche orpheline data-store
            </p>
            <button
              type="button"
              onClick={handleCopyCron}
              className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
            >
              {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
              <span>{copied ? 'Copié (6h)' : 'Copier cron 6h'}</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
          {copy.pipelineHealthTitle}
        </h3>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                <th className="px-4 py-3 font-medium">Collecteur</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Items</th>
                <th className="px-4 py-3 font-medium text-right">Latence</th>
                <th className="px-4 py-3 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {sourcesHealth.map((src) => {
                const badgeClass =
                  src.status === 'ok'
                    ? 'text-emerald-500'
                    : src.status === 'degraded'
                      ? 'text-amber-500'
                      : 'text-sky-400';
                const label =
                  src.status === 'ok' ? 'OK' : src.status === 'degraded' ? 'Dégradé' : 'Cache';
                return (
                  <tr key={src.id}>
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-[var(--ink-primary)]">{src.name}</div>
                      <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {src.collectorFile}
                      </div>
                    </td>
                    <td className={`px-4 py-3 align-top text-xs font-semibold ${badgeClass}`}>
                      {label}
                    </td>
                    <td className="px-4 py-3 align-top text-right font-mono text-xs text-[var(--ink-primary)] tabular-nums">
                      {src.itemsCount}
                    </td>
                    <td className="px-4 py-3 align-top text-right font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                      {src.latencyMs} ms
                    </td>
                    <td className="px-4 py-3 align-top text-xs text-[var(--ink-secondary)]">
                      {language === 'fr' ? src.noteFr : src.noteEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
