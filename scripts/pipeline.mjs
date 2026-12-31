import fs from 'node:fs/promises';
import path from 'node:path';
import { generateArtifacts } from './build-artifacts.mjs';
import { collectBluesky } from './collectors/bluesky.mjs';
import { collectGithubAwesome } from './collectors/github-awesome.mjs';
import { collectGithubSearch } from './collectors/github-search.mjs';
import { collectGoogleNewsRss } from './collectors/google-news-rss.mjs';
import { collectHackerNews } from './collectors/hackernews.mjs';
import { collectHuggingFace } from './collectors/huggingface.mjs';
import { collectItchRss } from './collectors/itch-rss.mjs';
import { collectProductHunt } from './collectors/producthunt.mjs';
import { collectYoutubeRss } from './collectors/youtube-rss.mjs';
import { dedupeProjects } from './dedupe.mjs';
import { enrichBatchWithGemini } from './enrich.mjs';
import { validateAntiRegression } from './lib/schema.mjs';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const CONFIG_PATH = path.resolve(process.cwd(), 'scripts/config/sources.json');
const MANUAL_SEEDS_PATH = path.resolve(process.cwd(), 'scripts/config/manual-seeds.json');

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function run() {
  const config = await readJson(CONFIG_PATH, {});
  const manualSeeds = await readJson(MANUAL_SEEDS_PATH, { items: [] });
  const previousProjects = await readJson(path.join(DATA_DIR, 'projects.json'), []);
  const previousHealth = await readJson(path.join(DATA_DIR, 'sources-health.json'), []);
  const nowIso = new Date().toISOString();

  const collectors = [
    ['github-awesome', 'GitHub Awesome Lists', 'scripts/collectors/github-awesome.mjs', () => collectGithubAwesome(config)],
    ['github-search', 'GitHub Search API', 'scripts/collectors/github-search.mjs', () => collectGithubSearch()],
    ['hackernews', 'Hacker News Algolia', 'scripts/collectors/hackernews.mjs', () => collectHackerNews()],
    ['producthunt', 'Product Hunt RSS', 'scripts/collectors/producthunt.mjs', () => collectProductHunt()],
    ['youtube-rss', 'YouTube Channels Atom', 'scripts/collectors/youtube-rss.mjs', () => collectYoutubeRss(config)],
    ['itch-rss', 'itch.io Game Feeds', 'scripts/collectors/itch-rss.mjs', () => collectItchRss(config)],
    ['bluesky', 'Bluesky Author Feeds', 'scripts/collectors/bluesky.mjs', () => collectBluesky(config)],
    ['huggingface', 'Hugging Face Spaces & Models', 'scripts/collectors/huggingface.mjs', () => collectHuggingFace()],
    ['google-news-rss', 'Google News + Lobste.rs + Simon W.', 'scripts/collectors/google-news-rss.mjs', () => collectGoogleNewsRss(config)],
  ];

  const collected = [];
  const health = [];

  for (const [id, name, collectorFile, fn] of collectors) {
    const start = Date.now();
    try {
      const items = await fn();
      collected.push(...items);
      health.push({
        id,
        name,
        collectorFile,
        endpoint: id,
        status: items.length > 0 ? 'ok' : 'cache',
        itemsCount: items.length,
        latencyMs: Date.now() - start,
        lastCheckedAt: nowIso,
        noteFr: items.length > 0 ? 'Collecte réussie.' : 'Repli cache (0 nouvel item).',
        noteEn: items.length > 0 ? 'Fetched successfully.' : 'Cache fallback (0 new items).',
      });
    } catch (error) {
      const prev = previousHealth.find((h) => h.id === id);
      health.push({
        id,
        name,
        collectorFile,
        endpoint: id,
        status: 'degraded',
        itemsCount: prev?.itemsCount ?? 0,
        latencyMs: Date.now() - start,
        lastCheckedAt: nowIso,
        noteFr: `Erreur amont : ${error.message}`.slice(0, 90),
        noteEn: `Upstream error: ${error.message}`.slice(0, 90),
      });
    }
  }

  const manualItems = Array.isArray(manualSeeds?.items) ? manualSeeds.items : [];
  const merged = dedupeProjects([
    ...previousProjects.map((p) => ({ ...p, primaryUrl: p.url })),
    ...manualItems.map((p) => ({ ...p, primaryUrl: p.url })),
    ...collected,
  ]).map(({ primaryUrl, ...rest }) => ({ ...rest, url: rest.url || primaryUrl }));

  const { items: enriched, mode } = await enrichBatchWithGemini(merged.slice(0, 100), 25);
  const validated = validateAntiRegression(enriched, previousProjects.length);

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, 'projects.json'), JSON.stringify(validated, null, 2) + '\n');
  await fs.writeFile(path.join(DATA_DIR, 'sources-health.json'), JSON.stringify(health, null, 2) + '\n');
  await generateArtifacts({ enrichmentMode: mode, nowIso });
  console.log(`[pipeline] Wrote ${validated.length} validated creations (${mode}).`);
}

run().catch((err) => {
  console.error('[pipeline] Guarded failure:', err);
  process.exitCode = 1;
});
