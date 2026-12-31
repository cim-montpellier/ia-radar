import { z } from 'zod';

export const ProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  creator: z.string().min(1),
  category: z.enum([
    'games-action',
    'racing-flight',
    'worlds-3d',
    'science-physics',
    'cad-hardware',
    'business-saas',
    'cinema-audio',
    'dev-agents-cyber',
  ]),
  primaryModel: z.enum([
    'Claude Opus 5.6',
    'Claude Fable 5.2',
    'GPT-6.3 Astra',
    'Gemini 4 Neon',
    'Gemini 4 Carbon',
    'Kimi K3.2 Flash',
    'Kimi K3.1 Pro',
    'DeepSeek-V4.1-Flash',
    'Multi-modèles',
  ]),
  stack: z.array(z.string()).max(6),
  url: z.string().url(),
  urlType: z.enum(['github', 'live-demo', 'social-post', 'download', 'app', 'article']),
  sourcePlatform: z.string().min(1),
  imageUrl: z.string().url().nullable(),
  shortDescription: z.string().min(1),
  shortDescriptionEn: z.string().min(1),
  tags: z.array(
    z.enum([
      'open-source',
      'playable',
      'prompt-public',
      'revenue-verified',
      'free',
      'local-model',
      '3d-printable',
      'new-48h',
    ])
  ),
  metric: z.string().min(1),
  score: z.number().int().min(0).max(100),
  tier: z.enum(['S', 'A', 'B', 'C']),
  publishedAt: z.string().min(8),
  updatedAt: z.string().min(8),
  featured: z.boolean().optional(),
  metrics: z
    .object({
      revenueNote: z.string().optional(),
    })
    .optional(),
});

export const ProjectsArraySchema = z.array(ProjectSchema).min(1);

export function validateAntiRegression(nextItems, previousCount) {
  const parsed = ProjectsArraySchema.parse(nextItems);
  if (previousCount > 0 && parsed.length < Math.floor(previousCount * 0.5)) {
    throw new Error(
      `Anti-regression guard blocked write: ${parsed.length} items < 50% of previous (${previousCount}).`
    );
  }
  return parsed;
}
