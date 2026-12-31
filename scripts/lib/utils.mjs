import { setTimeout as delay } from 'node:timers/promises';

export async function fetchWithRetry(url, options = {}) {
  const { timeoutMs = 10000, retries = 2, headers = {} } = options;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'User-Agent': 'index-ia-static-pipeline/1.0',
          ...headers,
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        const jitter = Math.floor(Math.random() * 400);
        await delay(500 * Math.pow(2, attempt) + jitter);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}

export function canonicalizeUrl(raw) {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    parsed.hash = '';
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref']) {
      parsed.searchParams.delete(key);
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin.toLowerCase()}${cleanPath}${parsed.search}`;
  } catch {
    return '';
  }
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function decodeXmlEntities(text) {
  return String(text || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function parseFeedItems(xml, source = 'rss') {
  const entries = [];
  const blockRegex = /<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;

  while ((match = blockRegex.exec(xml)) !== null) {
    const block = match[2];
    const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(block);
    const linkHrefMatch = /<link\b[^>]*href=["']([^"']+)["']/i.exec(block);
    const linkTextMatch = /<link\b[^>]*>([\s\S]*?)<\/link>/i.exec(block);
    const descMatch = /<(description|summary)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(block);
    const dateMatch = /<(pubDate|updated|published)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(block);

    const title = decodeXmlEntities(titleMatch?.[1] || '');
    const rawLink = decodeXmlEntities(linkHrefMatch?.[1] || linkTextMatch?.[1] || '');
    const primaryUrl = canonicalizeUrl(rawLink);
    if (!title || !primaryUrl) continue;

    const description = decodeXmlEntities(descMatch?.[2] || '').slice(0, 240);
    const publishedRaw = decodeXmlEntities(dateMatch?.[2] || '');
    const parsedDate = publishedRaw ? new Date(publishedRaw) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString().slice(0, 10)
      : parsedDate.toISOString().slice(0, 10);

    entries.push({
      title,
      author: source === 'rss' ? new URL(primaryUrl).hostname.replace(/^www\./, '') : 'community',
      description,
      primaryUrl,
      source,
      actionType: primaryUrl.includes('github.com/') ? 'code' : 'post',
      publishedAt: isoDate,
      updatedAt: isoDate,
      tags: ['feed'],
    });
  }

  return entries;
}

export function classifyDeterministic(rawItem) {
  const text = `${rawItem.title} ${rawItem.description || ''} ${(rawItem.tags || []).join(' ')}`.toLowerCase();

  let category = 'evaluation';
  if (/agent|workflow|crew|browser|mcp|tool-call|orchestr/.test(text)) category = 'agents';
  else if (/code|ide|vscode|terminal|cli|git|dev|editor|programming/.test(text)) category = 'coding';
  else if (/infer|gguf|ollama|vllm|llama\.cpp|serving|quantiz/.test(text)) category = 'inference';
  else if (/image|video|audio|voice|tts|whisper|diffusion|comfy|speech/.test(text)) category = 'multimodal';
  else if (/rag|vector|embedding|pdf|markdown|document|ocr|search/.test(text)) category = 'rag';

  let model = 'multi-model';
  if (/gemini/.test(text)) model = 'gemini';
  else if (/deepseek/.test(text)) model = 'deepseek';
  else if (/qwen/.test(text)) model = 'qwen';
  else if (/llama|gguf|ollama/.test(text)) model = 'llama';
  else if (/flux|diffusion|stable-diffusion|comfy/.test(text)) model = 'flux-sd';
  else if (/whisper|kokoro|tts|audio|speech/.test(text)) model = 'whisper';

  const summary = (rawItem.description || rawItem.title).trim().slice(0, 180);
  const id = slugify(rawItem.id || rawItem.title);
  const url = canonicalizeUrl(rawItem.primaryUrl);
  const actionType =
    rawItem.actionType ||
    (url.includes('github.com/')
      ? 'code'
      : url.includes('huggingface.co/spaces/')
        ? 'demo'
        : 'post');

  return {
    id: id || slugify(url),
    title: rawItem.title.trim(),
    slug: id || slugify(url),
    author: rawItem.author || 'community',
    summaryFr: rawItem.summaryFr || summary,
    summaryEn: rawItem.summaryEn || summary,
    category: rawItem.category || category,
    model: rawItem.model || model,
    source: rawItem.source || 'github',
    actionType,
    primaryUrl: url,
    secondaryUrl: rawItem.secondaryUrl ? canonicalizeUrl(rawItem.secondaryUrl) : undefined,
    secondaryActionType: rawItem.secondaryActionType,
    language: rawItem.language,
    license: rawItem.license,
    stars: typeof rawItem.stars === 'number' ? rawItem.stars : undefined,
    tags: Array.isArray(rawItem.tags) ? rawItem.tags.slice(0, 4) : [],
    publishedAt: rawItem.publishedAt || new Date().toISOString().slice(0, 10),
    updatedAt: rawItem.updatedAt || rawItem.publishedAt || new Date().toISOString().slice(0, 10),
  };
}
