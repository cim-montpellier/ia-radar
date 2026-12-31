import { CATEGORY_LABELS, UI_COPY, URL_TYPE_CTA } from '../data/i18n';
import type { Language, ProjectItem, ProjectTag } from '../types/project';

const NEW_48H_WINDOW_MS = 48 * 3600 * 1000;

export function isNew48h(
  project: Pick<ProjectItem, 'publishedAt'>,
  nowMs: number = Date.now()
): boolean {
  const ts = Date.parse(project.publishedAt);
  if (Number.isNaN(ts)) return false;
  const ageMs = nowMs - ts;
  return ageMs >= 0 && ageMs <= NEW_48H_WINDOW_MS;
}

export function getEffectiveTags(
  project: Pick<ProjectItem, 'tags' | 'publishedAt'>,
  nowMs: number = Date.now()
): ProjectTag[] {
  const base = project.tags.filter((tag) => tag !== 'new-48h');
  if (isNew48h(project, nowMs)) {
    return ['new-48h', ...base];
  }
  return base;
}

export function getCardMetaLabel(project: ProjectItem, language: Language): string {
  const categoryLabel = CATEGORY_LABELS[language][project.category] ?? project.category;
  const modelLabel = project.primaryModel;
  if (categoryLabel.trim().toLowerCase() === modelLabel.trim().toLowerCase()) {
    return categoryLabel;
  }
  return `${categoryLabel} · ${modelLabel}`;
}

export function getPrimaryBadge(
  project: Pick<ProjectItem, 'tags' | 'publishedAt'>,
  nowMs: number = Date.now()
): ProjectTag | null {
  const effective = getEffectiveTags(project, nowMs);
  const priority: ProjectTag[] = [
    'new-48h',
    'revenue-verified',
    'open-source',
    'playable',
    '3d-printable',
    'local-model',
    'prompt-public',
    'free',
  ];
  for (const tag of priority) {
    if (effective.includes(tag)) return tag;
  }
  return null;
}

export function getActionCtaLabel(
  project: Pick<ProjectItem, 'url' | 'urlType'>,
  language: Language
): string {
  const normalizedUrl = (project.url || '').toLowerCase();
  if (normalizedUrl.includes('trustmrr.com')) {
    return language === 'fr' ? 'Annuaire' : 'Directory';
  }
  if (normalizedUrl.includes('producthunt.com')) {
    return language === 'fr' ? 'Explorer' : 'Explore';
  }
  return URL_TYPE_CTA[language][project.urlType];
}

export function getRelativeUpdateLabel(isoDate: string | undefined, language: Language): string {
  const copy = UI_COPY[language];
  if (!isoDate) return copy.updatedJustNow;
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return copy.updatedJustNow;
  const diffHours = Math.max(0, Math.floor((Date.now() - ts) / 3600000));
  if (diffHours < 1) return copy.updatedJustNow;
  if (diffHours < 48) {
    return language === 'fr'
      ? `${copy.updatedAgoPrefix} ${diffHours} h`
      : `${copy.updatedAgoPrefix} ${diffHours}h ago`;
  }
  const days = Math.floor(diffHours / 24);
  return language === 'fr'
    ? `${copy.updatedAgoPrefix} ${days} j`
    : `${copy.updatedAgoPrefix} ${days}d ago`;
}

export interface ScoreBar {
  key: string;
  labelFr: string;
  labelEn: string;
  value: number;
}

export function getScoreBreakdown(project: ProjectItem): ScoreBar[] {
  const base = Math.max(60, Math.min(99, project.score));
  const hasOpen = project.tags.includes('open-source') || project.urlType === 'github';
  const hasPlayable = project.tags.includes('playable') || project.urlType === 'live-demo';
  const hasRevenue =
    project.tags.includes('revenue-verified') || project.category === 'business-saas';
  const hasPrompt = project.tags.includes('prompt-public');

  const clamp = (v: number) => Math.max(45, Math.min(99, Math.round(v)));

  return [
    {
      key: 'craft',
      labelFr: 'Exécution',
      labelEn: 'Execution',
      value: clamp(base + (hasPlayable ? 2 : -1)),
    },
    {
      key: 'novelty',
      labelFr: 'Originalité',
      labelEn: 'Originality',
      value: clamp(
        base +
          (project.category === 'science-physics' || project.category === 'cad-hardware' ? 3 : 0)
      ),
    },
    {
      key: 'access',
      labelFr: 'Accès / Démo',
      labelEn: 'Access / Demo',
      value: clamp(base - (project.urlType === 'social-post' ? 8 : -2)),
    },
    {
      key: 'repro',
      labelFr: 'Reproductibilité',
      labelEn: 'Reproducibility',
      value: clamp(base - (hasOpen || hasPrompt ? 1 : 9)),
    },
    {
      key: 'impact',
      labelFr: 'Impact',
      labelEn: 'Impact',
      value: clamp(base + (hasRevenue ? 3 : -2)),
    },
  ];
}
