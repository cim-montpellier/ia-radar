import fs from 'node:fs/promises';
import path from 'node:path';
import { validateAntiRegression } from './lib/schema.mjs';
import { escapeXml } from './lib/utils.mjs';

const ROOT = process.cwd();
const DATA_DIR = path.resolve(ROOT, 'public/data');
const PUBLIC_DIR = path.resolve(ROOT, 'public');
const CONFIG_PATH = path.resolve(ROOT, 'scripts/config/sources.json');

export function buildStats(items) {
  const byModel = {};
  const byCategory = {};
  const byTier = { S: 0, A: 0, B: 0, C: 0 };
  let directLinksCount = 0;
  let socialPostsCount = 0;

  for (const item of items) {
    byModel[item.primaryModel] = (byModel[item.primaryModel] || 0) + 1;
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
    byTier[item.tier] = (byTier[item.tier] || 0) + 1;
    if (item.urlType === 'social-post') socialPostsCount += 1;
    else directLinksCount += 1;
  }

  return { total: items.length, byModel, byCategory, directLinksCount, socialPostsCount, byTier };
}

export function buildRssFeedXml(items, nowIso) {
  const sorted = [...items]
    .sort((a, b) => Date.parse(b.updatedAt || b.publishedAt) - Date.parse(a.updatedAt || a.publishedAt))
    .slice(0, 40);

  const pubDate = new Date(nowIso).toUTCString();
  const entries = sorted
    .map((item) => {
      const safeUrl = /^https?:\/\//i.test(item.url) ? item.url : 'https://github.com';
      const itemDate = new Date(item.publishedAt || item.updatedAt || nowIso);
      const rfcDate = Number.isNaN(itemDate.getTime()) ? pubDate : itemDate.toUTCString();
      const desc = `${item.shortDescription} — [${item.category} · ${item.primaryModel} · Tier ${item.tier} ${item.score}/100 · ${item.metric}]`;
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(safeUrl)}</link>
      <guid isPermaLink="false">${escapeXml(item.id)}</guid>
      <pubDate>${escapeXml(rfcDate)}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <category>${escapeXml(item.primaryModel)}</category>
      <description>${escapeXml(desc)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>AI Creations Radar</title>
    <link>./#/explore</link>
    <description>Les 40 dernières créations et business IA vérifiés (Claude Opus 5.6, Fable 5.2, GPT-6.3 Astra, Gemini 4, Kimi K3.2, DeepSeek-V4.1).</description>
    <language>fr</language>
    <lastBuildDate>${escapeXml(pubDate)}</lastBuildDate>
${entries}
  </channel>
</rss>
`;
}

export function buildSitemapXml(today) {
  const routes = ['explore', 'collections', 'favorites', 'pipeline'];
  const urls = routes
    .map(
      (r) =>
        `  <url><loc>./#/${escapeXml(r)}</loc><lastmod>${escapeXml(today)}</lastmod></url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildLlmsTxt(items, meta) {
  const topLines = [...items]
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map((p) => `- ${p.title} (${p.primaryModel}, ${p.score}/100, ${p.metric}): ${p.url}`)
    .join('\n');

  return `# AI Creations Radar

> ${items.length} créations et business IA vérifiés, actualisés toutes les 12h.
- Dernière mise à jour : ${meta.lastUpdatedAt}
- Mode d'enrichissement : ${meta.enrichmentMode}
- Planification : ${meta.nextRunCron} (${meta.timezone})
- Modèles suivis : ${meta.trackedModels}
- Données statiques : ./data/projects.json, ./data/stats.json, ./data/sources-health.json, ./data/meta.json
- Flux RSS 2.0 : ./feed.xml
- Plan du site : ./sitemap.xml

## Top 15 créations vérifiées
${topLines}
`;
}

export async function generateArtifacts({ enrichmentMode, nowIso } = {}) {
  const raw = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'projects.json'), 'utf8'));
  const validated = validateAntiRegression(raw, 0);
  const config = await fs
    .readFile(CONFIG_PATH, 'utf8')
    .then(JSON.parse)
    .catch(() => ({}));
  const prevMeta = await fs
    .readFile(path.join(DATA_DIR, 'meta.json'), 'utf8')
    .then(JSON.parse)
    .catch(() => ({}));

  const timestamp = nowIso || prevMeta.lastUpdatedAt || new Date().toISOString();
  const mode = enrichmentMode || prevMeta.enrichmentMode || 'deterministic';
  const stats = buildStats(validated);
  const meta = {
    siteTitle: 'AI Creations Radar',
    lastUpdatedAt: timestamp,
    nextRunCron: config.scheduleCron12h || '17 4,16 * * *',
    timezone: config.timezone || 'Europe/Paris',
    enrichmentMode: mode,
    totalProjects: validated.length,
    trackedModels: 9,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, 'stats.json'), JSON.stringify(stats, null, 2) + '\n');
  await fs.writeFile(path.join(DATA_DIR, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');
  await fs.writeFile(path.join(PUBLIC_DIR, 'feed.xml'), buildRssFeedXml(validated, timestamp));
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), buildSitemapXml(timestamp.slice(0, 10)));
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), buildLlmsTxt(validated, meta));

  return { count: validated.length, stats, meta };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  generateArtifacts()
    .then(({ count }) => {
      console.log(`[build-artifacts] Generated stats.json, meta.json, feed.xml, sitemap.xml, llms.txt for ${count} projects.`);
    })
    .catch((err) => {
      console.error('[build-artifacts] Failed:', err);
      process.exitCode = 1;
    });
}
