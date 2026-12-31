import { canonicalizeUrl, fetchWithRetry, slugify } from '../lib/utils.mjs';

export async function collectBluesky(config) {
  const items = [];
  for (const actor of config.blueskyAuthors || ['simonwillison.net', 'huggingface.co']) {
    try {
      const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(actor)}&limit=10`;
      const res = await fetchWithRetry(url, { timeoutMs: 10000 });
      const data = await res.json();
      for (const entry of data.feed || []) {
        const post = entry.post;
        const text = String(post?.record?.text || '').trim();
        const extUri = post?.embed?.external?.uri || '';
        const cleanUrl = canonicalizeUrl(extUri);
        if (!cleanUrl || !text) continue;
        items.push({
          id: slugify(`${actor}-${text.slice(0, 42)}`),
          title: text.slice(0, 72),
          creator: `@${actor}`,
          description: text.slice(0, 180),
          primaryUrl: cleanUrl,
          sourcePlatform: 'Bluesky',
          urlType: cleanUrl.includes('github.com/') ? 'github' : 'article',
          imageUrl: null,
          publishedAt: (post.record?.createdAt || new Date().toISOString()).slice(0, 10),
          updatedAt: (post.record?.createdAt || new Date().toISOString()).slice(0, 10),
          tags: ['free'],
        });
      }
    } catch {
      // Never fall back to blocked searchPosts endpoint
    }
  }
  return items;
}
