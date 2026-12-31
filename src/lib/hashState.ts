import { CATEGORY_ORDER, MODEL_ORDER } from '../data/i18n';
import type {
  BadgeFilter,
  FilterState,
  ModelName,
  ProjectCategory,
  RouteView,
  SortOption,
  UrlType,
} from '../types/project';
import { DEFAULT_FILTERS } from './filters';

const VALID_VIEWS = new Set<RouteView>(['explore', 'collections', 'favorites', 'pipeline']);
const VALID_CATEGORIES = new Set<string>(CATEGORY_ORDER);
const VALID_MODELS = new Set<string>(MODEL_ORDER);
const VALID_URL_TYPES = new Set<string>([
  'all',
  'github',
  'live-demo',
  'social-post',
  'download',
  'app',
  'article',
]);
const VALID_TAGS = new Set<string>([
  'all',
  'open-source',
  'playable',
  'prompt-public',
  'revenue-verified',
  'free',
  'local-model',
  '3d-printable',
  'new-48h',
  'favorites',
]);
const VALID_SORTS = new Set<SortOption>(['score', 'recent', 'title']);

export interface ParsedHashState {
  view: RouteView;
  filters: FilterState;
  projectSlug: string | null;
}

export function parseHashState(hash: string): ParsedHashState {
  const cleaned = hash.replace(/^#\/?/, '');
  const [rawPath, rawQuery = ''] = cleaned.split('?');
  const pathCandidate = (rawPath || 'explore') as RouteView;
  const view: RouteView = VALID_VIEWS.has(pathCandidate) ? pathCandidate : 'explore';
  const params = new URLSearchParams(rawQuery);

  const category = params.get('cat') || 'all';
  const model = params.get('model') || 'all';
  const urlType = params.get('type') || 'all';
  const tag = params.get('tag') || 'all';
  const sort = (params.get('sort') || 'score') as SortOption;

  return {
    view,
    filters: {
      query: params.get('q') ?? '',
      category: (VALID_CATEGORIES.has(category) ? category : 'all') as ProjectCategory | 'all',
      model: (VALID_MODELS.has(model) ? model : 'all') as ModelName | 'all',
      urlType: (VALID_URL_TYPES.has(urlType) ? urlType : 'all') as UrlType | 'all',
      tag: (VALID_TAGS.has(tag) ? tag : 'all') as BadgeFilter,
      sort: VALID_SORTS.has(sort) ? sort : 'score',
    },
    projectSlug: params.get('item'),
  };
}

export function serializeHashState(
  view: RouteView,
  filters: FilterState,
  projectSlug: string | null
): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.category !== DEFAULT_FILTERS.category) params.set('cat', filters.category);
  if (filters.model !== DEFAULT_FILTERS.model) params.set('model', filters.model);
  if (filters.urlType !== DEFAULT_FILTERS.urlType) params.set('type', filters.urlType);
  if (filters.tag !== DEFAULT_FILTERS.tag) params.set('tag', filters.tag);
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort);
  if (projectSlug) params.set('item', projectSlug);

  const qs = params.toString();
  return `#/${view}${qs ? `?${qs}` : ''}`;
}
