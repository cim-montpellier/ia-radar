import { canonicalizeUrl, fetchWithRetry, slugify } from '../lib/utils.mjs';

export async function collectGithubSearch() {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const q = encodeURIComponent(
    '("opus 5.6" OR "fable 5.2" OR "gpt-6.3" OR "gemini 4" OR "kimi k3.2" OR "deepseek-v4.1") (threejs OR game OR 3d OR agent)'
  );
  const url = `https://api.github.com/search/repositories?q=${q}&sort=updated&order=desc&per_page=15`;
  const res = await fetchWithRetry(url, { timeoutMs: 10000, headers });
  const data = await res.json();

  return (data.items || []).map((repo) => ({
    id: slugify(repo.full_name),
    title: repo.name,
    creator: repo.owner?.login || 'github',
    description: repo.description || repo.full_name,
    primaryUrl: canonicalizeUrl(repo.html_url),
    sourcePlatform: 'GitHub',
    urlType: 'github',
    imageUrl: `https://opengraph.githubassets.com/1/${repo.full_name}`,
    publishedAt: (repo.created_at || new Date().toISOString()).slice(0, 10),
    updatedAt: (repo.pushed_at || repo.updated_at || new Date().toISOString()).slice(0, 10),
    tags: ['open-source'],
    stack: (repo.topics || []).slice(0, 3),
  }));
}
