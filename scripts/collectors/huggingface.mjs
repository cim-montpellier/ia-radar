import { canonicalizeUrl, fetchWithRetry, slugify } from '../lib/utils.mjs';

export async function collectHuggingFace() {
  const collected = [];
  try {
    const spacesRes = await fetchWithRetry(
      'https://huggingface.co/api/spaces?sort=likes&direction=-1&limit=12',
      { timeoutMs: 10000 }
    );
    const spaces = await spacesRes.json();
    for (const s of Array.isArray(spaces) ? spaces : []) {
      const id = s.id || '';
      const [author = 'huggingface', name = id] = id.split('/');
      collected.push({
        id: slugify(`hf-${name}`),
        title: name,
        creator: author,
        description: `Hugging Face Space (${s.sdk || 'web'}) by ${author}.`,
        primaryUrl: canonicalizeUrl(`https://huggingface.co/spaces/${id}`),
        sourcePlatform: 'Hugging Face',
        urlType: 'live-demo',
        imageUrl: null,
        publishedAt: (s.createdAt || new Date().toISOString()).slice(0, 10),
        updatedAt: (s.lastModified || new Date().toISOString()).slice(0, 10),
        tags: ['playable', 'free'],
      });
    }
  } catch {
    // Graceful skip
  }

  try {
    const modelsRes = await fetchWithRetry(
      'https://huggingface.co/api/models?search=DeepSeek-V4.1&limit=5',
      { timeoutMs: 10000 }
    );
    const models = await modelsRes.json();
    for (const m of Array.isArray(models) ? models : []) {
      const id = m.id || '';
      collected.push({
        id: slugify(`hf-model-${id}`),
        title: id.split('/').pop() || id,
        creator: id.split('/')[0] || 'huggingface',
        description: `Open-weight model available on Hugging Face.`,
        primaryUrl: canonicalizeUrl(`https://huggingface.co/${id}`),
        sourcePlatform: 'Hugging Face',
        urlType: 'download',
        imageUrl: null,
        publishedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
        tags: ['open-source', 'local-model', 'free'],
      });
    }
  } catch {
    // Graceful skip
  }

  return collected;
}
