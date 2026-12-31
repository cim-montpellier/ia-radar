import { canonicalizeUrl, fetchWithRetry, slugify } from '../lib/utils.mjs';

export async function collectHackerNews() {
  const url =
    'https://hn.algolia.com/api/v1/search_by_date?query=("Opus+5.6"+OR+"Fable+5.2"+OR+"GPT-6.3"+OR+"Gemini+4"+OR+"Kimi+K3.2"+OR+"DeepSeek-V4.1")&tags=(show_hn,story)&hitsPerPage=15';
  const res = await fetchWithRetry(url, { timeoutMs: 10000 });
  const data = await res.json();

  return (data.hits || [])
    .filter((hit) => hit.url && canonicalizeUrl(hit.url))
    .map((hit) => {
      const target = canonicalizeUrl(hit.url);
      const isGh = /^https?:\/\/github\.com\/[^/]+\/[^/]+$/i.test(target);
      return {
        id: slugify(hit.title),
        title: hit.title.replace(/^Show HN:\s*/i, '').trim(),
        creator: hit.author || 'hn-community',
        description: `Hacker News (${hit.points ?? 0} pts).`,
        primaryUrl: target,
        sourcePlatform: 'Hacker News',
        urlType: isGh ? 'github' : 'live-demo',
        imageUrl: isGh
          ? `https://opengraph.githubassets.com/1/${target.replace(/^https?:\/\/github\.com\//i, '')}`
          : null,
        publishedAt: (hit.created_at || new Date().toISOString()).slice(0, 10),
        updatedAt: (hit.created_at || new Date().toISOString()).slice(0, 10),
        tags: isGh ? ['open-source'] : ['free'],
      };
    });
}
