import { canonicalizeUrl, fetchWithRetry, slugify } from '../lib/utils.mjs';

function extractRepoPairs(markdown, repoSlug) {
  const lines = markdown.split('\n');
  const items = [];
  const linkRegex = /\[([^\]]{3,80})\]\((https?:\/\/[^\s)]+)\)/g;

  for (const line of lines) {
    let match;
    while ((match = linkRegex.exec(line)) !== null) {
      const title = match[1].trim();
      const url = canonicalizeUrl(match[2]);
      if (!url || url.includes('shields.io') || url.includes('#')) continue;
      if (title.length < 4) continue;
      const isX = /^https?:\/\/(x\.com|twitter\.com)\//i.test(url);
      const isGh = /^https?:\/\/github\.com\/[^/]+\/[^/]+$/i.test(url);
      items.push({
        id: slugify(`${repoSlug.split('/')[1]}-${title}`).slice(0, 48),
        title,
        creator: repoSlug.split('/')[0],
        description: `Discovered in ${repoSlug}.`,
        primaryUrl: url,
        sourcePlatform: isX ? 'X / Awesome' : 'GitHub',
        urlType: isGh ? 'github' : isX ? 'social-post' : 'live-demo',
        imageUrl: isGh
          ? `https://opengraph.githubassets.com/1/${url.replace(/^https?:\/\/github\.com\//i, '')}`
          : null,
        publishedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
        tags: isGh ? ['open-source'] : ['playable'],
      });
      if (items.length >= 25) return items;
    }
  }
  return items;
}

export async function resolveXTitleOembed(postUrl) {
  try {
    const endpoint = `https://publish.twitter.com/oembed?omit_script=true&url=${encodeURIComponent(postUrl)}`;
    const res = await fetchWithRetry(endpoint, { timeoutMs: 8000, retries: 1 });
    const data = await res.json();
    return data?.author_name ? `@${data.author_name}` : null;
  } catch {
    return null;
  }
}

export async function collectGithubAwesome(config) {
  const results = [];
  for (const repo of config.awesomeLists || []) {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${repo}/main/README.md`;
      const res = await fetchWithRetry(rawUrl, { timeoutMs: 10000, retries: 1 });
      const md = await res.text();
      results.push(...extractRepoPairs(md, repo));
    } catch {
      // Gracefully skip missing branches or unavailable repos
    }
  }
  return results;
}
