import { canonicalizeUrl, fetchWithRetry, parseFeedItems, slugify } from '../lib/utils.mjs';

export async function collectGoogleNewsRss(config) {
  const collected = [];

  for (const query of config.googleNewsQueries || []) {
    try {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
      const res = await fetchWithRetry(url, { timeoutMs: 10000 });
      const xml = await res.text();
      for (const item of parseFeedItems(xml, 'rss').slice(0, 8)) {
        collected.push({
          ...item,
          sourcePlatform: 'Google News',
          urlType: 'article',
          imageUrl: null,
        });
      }
    } catch {
      // Skip failing query gracefully
    }
  }

  try {
    const lobRes = await fetchWithRetry('https://lobste.rs/t/ai.json', { timeoutMs: 10000 });
    const stories = await lobRes.json();
    for (const st of (Array.isArray(stories) ? stories : []).slice(0, 8)) {
      const url = canonicalizeUrl(st.url || st.comments_url || '');
      if (!url) continue;
      collected.push({
        id: slugify(`lob-${st.title}`),
        title: st.title,
        creator: st.submitter_user?.username || 'lobsters',
        description: st.description_plain || 'Lobste.rs AI link.',
        primaryUrl: url,
        sourcePlatform: 'Lobste.rs',
        urlType: url.includes('github.com/') ? 'github' : 'article',
        imageUrl: null,
        publishedAt: (st.created_at || new Date().toISOString()).slice(0, 10),
        updatedAt: (st.created_at || new Date().toISOString()).slice(0, 10),
        tags: ['free'],
      });
    }
  } catch {
    // Graceful skip
  }

  try {
    const swRes = await fetchWithRetry('https://simonwillison.net/atom/everything/', { timeoutMs: 10000 });
    const xml = await swRes.text();
    for (const item of parseFeedItems(xml, 'rss').slice(0, 5)) {
      collected.push({
        ...item,
        creator: 'Simon Willison',
        sourcePlatform: 'Simon Willison',
        urlType: 'article',
        imageUrl: null,
      });
    }
  } catch {
    // Graceful skip
  }

  return collected;
}
