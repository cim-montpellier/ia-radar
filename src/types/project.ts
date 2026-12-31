export type Language = 'fr' | 'en';
export type ThemeMode = 'dark' | 'light';
export type ViewMode = 'grid' | 'list';
export type RouteView = 'explore' | 'collections' | 'favorites' | 'pipeline';
export type SortOption = 'score' | 'recent' | 'title';

export type ProjectCategory =
  | 'games-action'
  | 'racing-flight'
  | 'worlds-3d'
  | 'science-physics'
  | 'cad-hardware'
  | 'business-saas'
  | 'cinema-audio'
  | 'dev-agents-cyber';

export type ModelName =
  | 'Claude Opus 5.6'
  | 'Claude Fable 5.2'
  | 'GPT-6.3 Astra'
  | 'Gemini 4 Neon'
  | 'Gemini 4 Carbon'
  | 'Kimi K3.2 Flash'
  | 'Kimi K3.1 Pro'
  | 'DeepSeek-V4.1-Flash'
  | 'Multi-modèles';

export type UrlType = 'github' | 'live-demo' | 'social-post' | 'download' | 'app' | 'article';

export type ProjectTag =
  | 'open-source'
  | 'playable'
  | 'prompt-public'
  | 'revenue-verified'
  | 'free'
  | 'local-model'
  | '3d-printable'
  | 'new-48h';

export type ProjectTier = 'S' | 'A' | 'B' | 'C';

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  creator: string;
  category: ProjectCategory;
  primaryModel: ModelName;
  stack: string[];
  url: string;
  urlType: UrlType;
  sourcePlatform: string;
  imageUrl: string | null;
  shortDescription: string;
  shortDescriptionEn: string;
  tags: ProjectTag[];
  metric: string;
  score: number;
  tier: ProjectTier;
  publishedAt: string;
  updatedAt: string;
  featured?: boolean;
  metrics?: {
    revenueNote?: string;
  };
}

export interface DirectoryMeta {
  siteTitle: string;
  lastUpdatedAt: string;
  nextRunCron: string;
  timezone: string;
  enrichmentMode: 'gemini' | 'deterministic';
  totalProjects: number;
  trackedModels: number;
}

export interface DirectoryStats {
  total: number;
  byModel: Record<string, number>;
  byCategory: Record<string, number>;
  directLinksCount: number;
  socialPostsCount: number;
  byTier: Record<ProjectTier, number>;
}

export interface SourceHealthItem {
  id: string;
  name: string;
  collectorFile: string;
  endpoint: string;
  status: 'ok' | 'degraded' | 'cache';
  itemsCount: number;
  latencyMs: number;
  lastCheckedAt: string;
  noteFr: string;
  noteEn: string;
}

export type BadgeFilter = ProjectTag | 'favorites' | 'all';

export interface FilterState {
  query: string;
  category: ProjectCategory | 'all';
  model: ModelName | 'all';
  urlType: UrlType | 'all';
  tag: BadgeFilter;
  sort: SortOption;
}

export interface CuratedCollection {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  filterPatch: Partial<FilterState>;
  featuredIds: string[];
}

export interface MegaHubItem {
  id: string;
  title: string;
  url: string;
  countLabel: string;
  descriptionFr: string;
  descriptionEn: string;
}

export interface SpotlightNote {
  id: string;
  model: ModelName;
  titleFr: string;
  titleEn: string;
  detailFr: string;
  detailEn: string;
}
