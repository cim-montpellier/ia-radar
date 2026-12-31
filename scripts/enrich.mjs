import { GoogleGenAI } from '@google/genai';
import { slugify } from './lib/utils.mjs';

const MODEL_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
];

const BATCH_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      shortDescription: { type: 'string' },
      shortDescriptionEn: { type: 'string' },
      category: {
        type: 'string',
        enum: [
          'games-action',
          'racing-flight',
          'worlds-3d',
          'science-physics',
          'cad-hardware',
          'business-saas',
          'cinema-audio',
          'dev-agents-cyber',
        ],
      },
      primaryModel: {
        type: 'string',
        enum: [
          'Claude Opus 5.6',
          'Claude Fable 5.2',
          'GPT-6.3 Astra',
          'Gemini 4 Neon',
          'Gemini 4 Carbon',
          'Kimi K3.2 Flash',
          'Kimi K3.1 Pro',
          'DeepSeek-V4.1-Flash',
          'Multi-modèles',
        ],
      },
      metric: { type: 'string' },
      score: { type: 'integer' },
    },
    required: ['id', 'shortDescription', 'shortDescriptionEn', 'category', 'primaryModel', 'metric', 'score'],
  },
};

function inferModelDeterministic(text) {
  const t = text.toLowerCase();
  if (/fable 5\.2/.test(t)) return 'Claude Fable 5.2';
  if (/opus 5\.6/.test(t)) return 'Claude Opus 5.6';
  if (/gpt-6\.3|astra/.test(t)) return 'GPT-6.3 Astra';
  if (/gemini 4 carbon|carbon/.test(t)) return 'Gemini 4 Carbon';
  if (/gemini 4|neon/.test(t)) return 'Gemini 4 Neon';
  if (/kimi k3\.2/.test(t)) return 'Kimi K3.2 Flash';
  if (/kimi k3\.1/.test(t)) return 'Kimi K3.1 Pro';
  if (/deepseek-v4\.1|deepseek/.test(t)) return 'DeepSeek-V4.1-Flash';
  return 'Multi-modèles';
}

function inferCategoryDeterministic(text) {
  const t = text.toLowerCase();
  if (/race|racing|drive|driving|surf|flight|rally|snowboard|sky/.test(t)) return 'racing-flight';
  if (/city|manhattan|paris|san francisco|world|ruhrside|osm/.test(t)) return 'worlds-3d';
  if (/cad|pcb|3d print|fdm|plane|hardware|scooter|stick/.test(t)) return 'cad-hardware';
  if (/mrr|saas|stripe|revenue|paid|business/.test(t)) return 'business-saas';
  if (/bridge|engine|lean|physics|science|black hole|fermat/.test(t)) return 'science-physics';
  if (/blender|video|audio|hendrix|tab|cake|music|cinema/.test(t)) return 'cinema-audio';
  if (/game|rpg|fps|minecraft|multiplayer|aftershock|theme park/.test(t)) return 'games-action';
  return 'dev-agents-cyber';
}

export function normalizeDeterministic(raw) {
  const text = `${raw.title} ${raw.description || ''}`;
  const score = Math.max(70, Math.min(97, Number(raw.score) || 82));
  const tier = score >= 90 ? 'S' : score >= 80 ? 'A' : score >= 70 ? 'B' : 'C';
  const desc = (raw.shortDescription || raw.description || raw.title).trim().slice(0, 140);
  return {
    id: raw.id || slugify(raw.title),
    title: raw.title.trim(),
    slug: raw.slug || slugify(raw.id || raw.title),
    creator: raw.creator || raw.author || 'community',
    category: raw.category || inferCategoryDeterministic(text),
    primaryModel: raw.primaryModel || inferModelDeterministic(text),
    stack: Array.isArray(raw.stack) ? raw.stack.slice(0, 5) : [],
    url: raw.url || raw.primaryUrl,
    urlType: raw.urlType || 'social-post',
    sourcePlatform: raw.sourcePlatform || 'Web',
    imageUrl: raw.imageUrl ?? null,
    shortDescription: desc,
    shortDescriptionEn: (raw.shortDescriptionEn || desc).trim().slice(0, 140),
    tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 4) : [],
    metric: raw.metric || raw.sourcePlatform || 'Vérifié',
    score,
    tier,
    publishedAt: raw.publishedAt || new Date().toISOString().slice(0, 10),
    updatedAt: raw.updatedAt || new Date().toISOString().slice(0, 10),
    featured: Boolean(raw.featured),
  };
}

export async function enrichBatchWithGemini(items, batchSize = 25) {
  const normalized = items.map((item) => normalizeDeterministic(item));
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('[enrich] GEMINI_API_KEY absent -> deterministic enrichment.');
    return { items: normalized, mode: 'deterministic' };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const targetSlice = normalized.slice(0, batchSize);
  const prompt = JSON.stringify(
    targetSlice.map((p) => ({
      id: p.id,
      title: p.title,
      creator: p.creator,
      shortDescription: p.shortDescription,
      url: p.url,
    }))
  );

  for (const model of MODEL_CHAIN) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: `Classify and write concise 1-sentence FR and EN descriptions for each project:\n${prompt}`,
        store: false,
        system_instruction:
          'Editorial curator for AI Creations Radar. Never invent URLs or revenue claims not present in input.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: BATCH_SCHEMA,
        },
      });
      const parsed = JSON.parse(interaction.output_text?.trim() || '[]');
      const byId = new Map(parsed.map((entry) => [entry.id, entry]));
      const merged = normalized.map((base) => {
        const hit = byId.get(base.id);
        if (!hit) return base;
        const score = Math.max(60, Math.min(98, Number(hit.score) || base.score));
        return {
          ...base,
          ...hit,
          score,
          tier: score >= 90 ? 'S' : score >= 80 ? 'A' : score >= 70 ? 'B' : 'C',
        };
      });
      return { items: merged, mode: 'gemini' };
    } catch (error) {
      console.warn(`[enrich] ${model} failed: ${error.message}`);
    }
  }

  return { items: normalized, mode: 'deterministic' };
}
