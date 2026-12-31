import test from 'node:test';
import assert from 'node:assert/strict';
import type { ProjectItem } from '../types/project';
import {
  DEFAULT_FILTERS,
  countByCategory,
  filterAndSortProjects,
  getTopBentoProjects,
  hasActiveFilters,
} from './filters';
import { parseHashState, serializeHashState } from './hashState';
import { getCardMetaLabel, getScoreBreakdown } from './meta';

const SAMPLE: ProjectItem[] = [
  {
    id: '01-world-of-oldcraft',
    title: 'World of Oldcraft: The Broken Sky',
    slug: 'world-of-oldcraft',
    creator: 'witnesstodark',
    category: 'games-action',
    primaryModel: 'Multi-modèles',
    stack: ['UE 5.9', 'Blender'],
    url: 'https://github.com/witnesstodark/broken-sky',
    urlType: 'github',
    sourcePlatform: 'GitHub',
    imageUrl: 'https://opengraph.githubassets.com/1/witnesstodark/broken-sky',
    shortDescription: 'MMORPG complet sous UE 5.9.',
    shortDescriptionEn: 'Full MMORPG on UE 5.9.',
    tags: ['open-source', 'playable'],
    metric: '49,5 Mrd tok',
    score: 96,
    tier: 'S',
    publishedAt: '2026-12-28',
    updatedAt: '2026-12-31',
    featured: true,
  },
  {
    id: '03-trustmrr',
    title: 'TrustMRR',
    slug: 'trustmrr',
    creator: 'Marc Lou',
    category: 'business-saas',
    primaryModel: 'Multi-modèles',
    stack: ['Next.js', 'Stripe API'],
    url: 'https://trustmrr.com',
    urlType: 'app',
    sourcePlatform: 'TrustMRR / Web',
    imageUrl: null,
    shortDescription: 'Revenus SaaS vérifiés via Stripe.',
    shortDescriptionEn: 'Verified SaaS revenues via Stripe.',
    tags: ['revenue-verified'],
    metric: '330 K$ en 9 mois',
    score: 97,
    tier: 'S',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-30',
    featured: true,
  },
  {
    id: '13-deepseek',
    title: 'DeepSeek-V4.1-Flash-1214',
    slug: 'deepseek',
    creator: 'DeepSeek AI',
    category: 'dev-agents-cyber',
    primaryModel: 'DeepSeek-V4.1-Flash',
    stack: ['MoE', 'MIT'],
    url: 'https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214',
    urlType: 'download',
    sourcePlatform: 'Hugging Face',
    imageUrl: null,
    shortDescription: 'Modèle ouvert 763B MIT.',
    shortDescriptionEn: 'MIT open-weight 763B model.',
    tags: ['open-source', 'local-model'],
    metric: 'OSWorld 83,3 %',
    score: 90,
    tier: 'S',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-28',
  },
];

test('getCardMetaLabel formats strictly category · primaryModel without duplicates', () => {
  assert.equal(getCardMetaLabel(SAMPLE[0], 'fr'), 'Jeux & Action · Multi-modèles');
  assert.equal(getCardMetaLabel(SAMPLE[2], 'en'), 'Agents, Dev & Cyber · DeepSeek-V4.1-Flash');
  assert.ok(!getCardMetaLabel(SAMPLE[0], 'fr').includes('Audio · Audio'));
});

test('filterAndSortProjects filters by model, urlType, tag, and sorts by score/recent', () => {
  assert.equal(
    filterAndSortProjects(SAMPLE, { ...DEFAULT_FILTERS, model: 'DeepSeek-V4.1-Flash' }).length,
    1
  );
  assert.equal(
    filterAndSortProjects(SAMPLE, { ...DEFAULT_FILTERS, urlType: 'app' })[0].id,
    '03-trustmrr'
  );
  assert.equal(
    filterAndSortProjects(SAMPLE, { ...DEFAULT_FILTERS, tag: 'open-source' }).length,
    2
  );
  assert.equal(
    filterAndSortProjects(SAMPLE, { ...DEFAULT_FILTERS, sort: 'score' })[0].id,
    '03-trustmrr'
  );
  assert.equal(
    filterAndSortProjects(SAMPLE, { ...DEFAULT_FILTERS, sort: 'recent' })[0].id,
    '01-world-of-oldcraft'
  );
});

test('countByCategory, hasActiveFilters, getTopBentoProjects, and getScoreBreakdown work', () => {
  assert.equal(countByCategory(SAMPLE).all, 3);
  assert.equal(hasActiveFilters(DEFAULT_FILTERS), false);
  assert.equal(hasActiveFilters({ ...DEFAULT_FILTERS, tag: 'playable' }), true);
  assert.equal(getTopBentoProjects(SAMPLE)[0].id, '03-trustmrr');
  assert.equal(getScoreBreakdown(SAMPLE[0]).length, 5);
});

test('hashState round-trips new filters cleanly', () => {
  const hash = serializeHashState(
    'explore',
    {
      query: 'stripe',
      category: 'business-saas',
      model: 'Multi-modèles',
      urlType: 'app',
      tag: 'revenue-verified',
      sort: 'score',
    },
    'trustmrr'
  );
  const parsed = parseHashState(hash);
  assert.equal(parsed.filters.category, 'business-saas');
  assert.equal(parsed.filters.model, 'Multi-modèles');
  assert.equal(parsed.filters.urlType, 'app');
  assert.equal(parsed.filters.tag, 'revenue-verified');
  assert.equal(parsed.projectSlug, 'trustmrr');
});

test('isNew48h, getPrimaryBadge, getActionCtaLabel, and export helpers behave strictly', async () => {
  const { getActionCtaLabel, getPrimaryBadge, isNew48h } = await import('./meta');
  const { formatProjectsCsv, parseImportedFavoritesJson } = await import('./export');
  const nowMs = Date.parse('2026-12-31T12:00:00Z');

  assert.equal(isNew48h(SAMPLE[1], nowMs), false);
  assert.equal(getPrimaryBadge(SAMPLE[1], nowMs), 'revenue-verified');
  assert.equal(getActionCtaLabel(SAMPLE[1], 'fr'), 'Annuaire');
  assert.equal(getActionCtaLabel(SAMPLE[0], 'fr'), 'Code');

  const csv = formatProjectsCsv(SAMPLE, 'fr');
  assert.ok(csv.includes('"TrustMRR"'));
  assert.deepEqual(
    parseImportedFavoritesJson('["03-trustmrr","bad-id","03-trustmrr"]', new Set(['03-trustmrr'])),
    ['03-trustmrr']
  );
});

