import { fetchWithRetry, parseFeedItems } from '../lib/utils.mjs';

export async function collectItchRss(config) {
  const collected = [];
  for (const tag of config.itchTags || ['ai', 'claude', 'threejs', 'procedural']) {
    try {
      const url = `https://itch.io/games/tag-${encodeURIComponent(tag)}.xml`;
      const res = await fetchWithRetry(url, { timeoutMs: 10000 });
      const xml = await res.text();
      for (const item of parseFeedItems(xml, 'rss').slice(0, 6)) {
        collected.push({
          ...item,
          sourcePlatform: 'itch.io',
          urlType: 'live-demo',
          imageUrl: null,
          tags: ['playable'],
        });
      }
    } catch {
      // Skip failing tag feeds gracefully
    }
  }
  return collected;
}
