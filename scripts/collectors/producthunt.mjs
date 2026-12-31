import { fetchWithRetry, parseFeedItems } from '../lib/utils.mjs';

export async function collectProductHunt() {
  const res = await fetchWithRetry('https://www.producthunt.com/feed', { timeoutMs: 10000 });
  const xml = await res.text();
  return parseFeedItems(xml, 'rss')
    .slice(0, 12)
    .map((item) => ({
      ...item,
      sourcePlatform: 'Product Hunt',
      urlType: 'app',
      imageUrl: null,
    }));
}
