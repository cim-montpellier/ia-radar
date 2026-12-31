import type { FilterState, Language, ProjectItem } from '../types/project';
import { isNew48h } from './meta';

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: 'all',
  model: 'all',
  urlType: 'all',
  tag: 'all',
  sort: 'score',
};

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesQuery(item: ProjectItem, rawQuery: string): boolean {
  const query = normalizeText(rawQuery);
  if (!query) return true;

  const haystack = normalizeText(
    [
      item.title,
      item.creator,
      item.shortDescription,
      item.shortDescriptionEn,
      item.category,
      item.primaryModel,
      item.sourcePlatform,
      item.metric,
      ...item.stack,
      ...item.tags,
    ].join(' ')
  );

  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function filterAndSortProjects(
  items: ProjectItem[],
  filters: FilterState,
  options?: { favoritesOnly?: boolean; favoriteIds?: Set<string>; nowMs?: number }
): ProjectItem[] {
  const nowMs = options?.nowMs ?? Date.now();
  const filtered = items.filter((item) => {
    if (options?.favoritesOnly && !options.favoriteIds?.has(item.id)) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.model !== 'all' && item.primaryModel !== filters.model) return false;
    if (filters.urlType !== 'all' && item.urlType !== filters.urlType) return false;
    if (filters.tag === 'favorites') {
      if (!options?.favoriteIds?.has(item.id)) return false;
    } else if (filters.tag === 'new-48h') {
      if (!isNew48h(item, nowMs)) return false;
    } else if (filters.tag !== 'all' && !item.tags.includes(filters.tag)) {
      return false;
    }
    return matchesQuery(item, filters.query);
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'title') return a.title.localeCompare(b.title);
    if (filters.sort === 'recent') {
      const diff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
      if (!Number.isNaN(diff) && diff !== 0) return diff;
    }
    const scoreDiff = b.score - a.score;
    if (scoreDiff !== 0) return scoreDiff;
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });
}

export function countByCategory(items: ProjectItem[]): Record<string, number> {
  const counts: Record<string, number> = { all: items.length };
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.model !== 'all' ||
    filters.urlType !== 'all' ||
    filters.tag !== 'all'
  );
}

export function getTopBentoProjects(items: ProjectItem[]): ProjectItem[] {
  const featured = items.filter((i) => i.featured);
  const pool = featured.length >= 4 ? featured : items;
  return [...pool].sort((a, b) => b.score - a.score).slice(0, 4);
}

export function getRelatedProjects(
  target: ProjectItem,
  allItems: ProjectItem[],
  limit = 3
): ProjectItem[] {
  return allItems
    .filter((item) => item.id !== target.id)
    .map((item) => {
      let score = 0;
      if (item.category === target.category) score += 3;
      if (item.primaryModel === target.primaryModel) score += 2;
      for (const tag of item.tags) {
        if (target.tags.includes(tag)) score += 1;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || b.item.score - a.item.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function formatShortDate(isoDate: string, lang: Language): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
