import { MODEL_COLORS } from '../data/i18n';
import type { ModelName, ProjectCategory, ProjectItem } from '../types/project';

export interface CoverVisualSpec {
  accent: string;
  bgStart: string;
  bgEnd: string;
  category: ProjectCategory;
  variant: 0 | 1 | 2 | 3;
  shiftX: number;
  shiftY: number;
  tilt: number;
  gridStep: number;
  gridAngle: number;
  nodeDensity: number;
  seed: number;
}

const CATEGORY_BASES: Record<ProjectCategory, { bgStart: string; bgEnd: string }> = {
  'games-action': { bgStart: '#0e1017', bgEnd: '#191426' },
  'racing-flight': { bgStart: '#0c121b', bgEnd: '#122031' },
  'worlds-3d': { bgStart: '#0b141a', bgEnd: '#13242e' },
  'science-physics': { bgStart: '#0e111b', bgEnd: '#161c30' },
  'cad-hardware': { bgStart: '#101417', bgEnd: '#192226' },
  'business-saas': { bgStart: '#0d1514', bgEnd: '#132624' },
  'cinema-audio': { bgStart: '#14101a', bgEnd: '#23172d' },
  'dev-agents-cyber': { bgStart: '#0b1318', bgEnd: '#11212c' },
};

export function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) ^ input.charCodeAt(i);
    hash = hash >>> 0;
  }
  return hash >>> 0;
}

function hexMix(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getCoverVisualSpec(
  project: Pick<ProjectItem, 'id' | 'title' | 'category' | 'primaryModel'>
): CoverVisualSpec {
  const seed = hashString(`${project.id}::${project.title}::${project.primaryModel}`);
  const base = CATEGORY_BASES[project.category] ?? CATEGORY_BASES['dev-agents-cyber'];
  const accent = MODEL_COLORS[project.primaryModel as ModelName] ?? '#3B82F6';

  return {
    accent,
    bgStart: base.bgStart,
    bgEnd: base.bgEnd,
    category: project.category,
    variant: (seed % 4) as 0 | 1 | 2 | 3,
    shiftX: ((seed >>> 3) % 64) - 32,
    shiftY: ((seed >>> 9) % 34) - 17,
    tilt: ((seed >>> 15) % 28) - 14,
    gridStep: 32 + ((seed >>> 5) % 3) * 14,
    gridAngle: ((seed >>> 19) % 3) * 12 - 12,
    nodeDensity: 3 + ((seed >>> 22) % 4),
    seed,
  };
}

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const safeExternalUrl = sanitizeExternalUrl;

export function buildCategoryGeometry(spec: CoverVisualSpec): string {
  const a = spec.accent;
  const soft = hexMix(a, 0.28);
  const mid = hexMix(a, 0.58);
  const fill = hexMix(a, 0.14);
  const cx = 165 + spec.shiftX;
  const cy = 96 + spec.shiftY;

  switch (spec.category) {
    case 'cad-hardware':
      return spec.variant % 2 === 0
        ? `<g transform="translate(${cx},${cy}) rotate(${spec.tilt})" stroke="${mid}" fill="none" stroke-width="1.2">
            <circle r="54" stroke-dasharray="6 4" stroke="${soft}" />
            <circle r="${28 + (spec.seed % 14)}" />
            <path d="M-76,0 H-42 M42,0 H76 M0,-66 V-40 M0,40 V66" stroke="${a}" />
            <rect x="-18" y="-18" width="36" height="36" rx="4" fill="${fill}" />
          </g>`
        : `<g transform="translate(${cx - 48},${cy - 34}) rotate(${spec.tilt * 0.5})" stroke="${mid}" fill="${fill}" stroke-width="1.2">
            <rect x="0" y="0" width="96" height="68" rx="6" />
            <rect x="16" y="14" width="24" height="24" stroke="${a}" />
            <path d="M40,26 H76 M58,14 V54 M16,52 H76" stroke="${soft}" fill="none" />
            <circle cx="76" cy="26" r="4" fill="${a}" stroke="none" />
          </g>`;
    case 'science-physics':
      return spec.variant % 2 === 0
        ? `<g transform="translate(${cx},${cy}) rotate(${spec.tilt})" stroke="${mid}" fill="none" stroke-width="1.2">
            <ellipse rx="72" ry="26" transform="rotate(-18)" />
            <ellipse rx="72" ry="26" transform="rotate(34)" stroke="${soft}" />
            <ellipse rx="46" ry="18" transform="rotate(82)" stroke="${a}" />
            <circle r="7" fill="${a}" stroke="none" />
          </g>`
        : `<g fill="none">
            <path d="M18,${cy} Q90,${cy - 44 - spec.tilt} 160,${cy} T302,${cy}" stroke="${a}" stroke-width="1.8" />
            <path d="M18,${cy + 14} Q95,${cy - 22} 165,${cy + 14} T302,${cy + 14}" stroke="${soft}" stroke-width="1.1" stroke-dasharray="4 4" />
            <circle cx="${cx}" cy="${cy - 8}" r="5" fill="${a}" />
          </g>`;
    case 'worlds-3d': {
      if (spec.variant === 1 || spec.variant === 3) {
        const rings = Array.from({ length: Math.min(4, spec.nodeDensity) }, (_, idx) => {
          const r = 22 + idx * 20;
          return `<ellipse cx="${cx}" cy="${cy + 10}" rx="${r + (spec.seed % 8)}" ry="${Math.round(r * 0.4)}" fill="none" stroke="${idx === 1 ? a : mid}" stroke-dasharray="${idx % 2 === 0 ? '' : '5 4'}" />`;
        }).join('');
        const pins = Array.from({ length: spec.nodeDensity }, (_, i) => {
          const px = cx - 44 + i * 28 + ((spec.seed >>> i) % 9);
          const py = cy + ((i % 2 === 0 ? -1 : 1) * 14);
          const h = 16 + ((spec.seed >>> (i + 3)) % 24);
          return `<line x1="${px}" y1="${py}" x2="${px}" y2="${py - h}" stroke="${a}" stroke-width="1.4" /><circle cx="${px}" cy="${py - h}" r="3.5" fill="${a}" />`;
        }).join('');
        return `<g>${rings}${pins}</g>`;
      }
      const cols = 4 + (spec.seed % 2);
      const bars = Array.from({ length: cols }, (_, i) => {
        const h = 28 + ((spec.seed >>> (i * 3)) % 68);
        const w = 22 + ((spec.seed >>> (i + 4)) % 12);
        const x = i * 40;
        return `<rect x="${x}" y="-${h}" width="${w}" height="${h}" /><rect x="${x + w}" y="-${h}" width="12" height="${h}" fill="${soft}" />`;
      }).join('');
      return `<g transform="translate(${cx - 96},${cy + 62})" stroke="${mid}" fill="${fill}" stroke-width="1.15">${bars}<line x1="-18" y1="0" x2="210" y2="0" stroke="${a}" /></g>`;
    }
    case 'racing-flight':
      return spec.variant % 2 === 1
        ? `<g transform="translate(${cx},${cy})" fill="none">
            <circle r="56" stroke="${soft}" stroke-dasharray="8 6" />
            <circle r="34" stroke="${mid}" />
            <line x1="-74" y1="0" x2="-22" y2="0" stroke="${a}" stroke-width="1.6" />
            <line x1="22" y1="0" x2="74" y2="0" stroke="${a}" stroke-width="1.6" />
            <polygon points="0,-11 9,9 0,4 -9,9" fill="${a}" />
          </g>`
        : `<g transform="translate(0,${spec.shiftY})" fill="none">
            <path d="M-20,165 Q120,${95 - spec.tilt} 340,34" stroke="${a}" stroke-width="2" />
            <path d="M-20,182 Q135,${118 - spec.tilt} 340,66" stroke="${mid}" stroke-width="1.2" />
            <path d="M-20,198 Q155,${142 - spec.tilt} 340,98" stroke="${soft}" stroke-width="1" />
          </g>`;
    case 'business-saas': {
      const pts = Array.from({ length: 7 }, (_, i) => {
        const x = i * 45;
        const jitter = ((spec.seed >>> (i * 2)) % 22) - 10;
        const y = Math.max(12, Math.min(126, 124 - i * 16 + jitter));
        return [x, y];
      });
      const poly = pts.map(([x, y]) => `${x},${y}`).join(' ');
      const last = pts[pts.length - 1];
      return `<g transform="translate(24,26)" fill="none">
        <path d="M0,134 L${poly.replace(/ /g, ' L')} L${last[0]},134 Z" fill="${fill}" stroke="none" />
        <polyline points="${poly}" stroke="${a}" stroke-width="2.2" />
        <circle cx="${last[0]}" cy="${last[1]}" r="5" fill="${a}" />
      </g>`;
    }
    case 'cinema-audio': {
      const count = 14 + (spec.seed % 6);
      const bars = Array.from({ length: count }, (_, i) => {
        const h = 14 + (((spec.seed >>> (i % 16)) + i * 21) % 70);
        const x = 42 + i * Math.floor(236 / count);
        return `<rect x="${x}" y="${cy - h / 2}" width="6" height="${h}" rx="3" fill="${i % 3 === 0 ? a : mid}" opacity="${0.4 + ((i * 7) % 6) * 0.1}" />`;
      }).join('');
      return `<g>${bars}</g>`;
    }
    case 'dev-agents-cyber': {
      const nodes = Array.from({ length: spec.nodeDensity + 2 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / (spec.nodeDensity + 2) + spec.tilt * 0.04;
        const r = i % 2 === 0 ? 58 : 34;
        return [Math.round(Math.cos(angle) * r), Math.round(Math.sin(angle) * r)];
      });
      const edges = nodes.map(([x, y]) => `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="${mid}" />`).join('');
      const dots = nodes
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 9 : 6}" stroke="${a}" fill="${fill}" />`)
        .join('');
      return `<g transform="translate(${cx},${cy})" stroke-width="1.2">${edges}${dots}<circle r="13" stroke="${a}" fill="${fill}" /></g>`;
    }
    case 'games-action':
    default:
      return spec.variant % 2 === 1
        ? `<g transform="translate(${cx},${cy}) rotate(${spec.tilt})" fill="none" stroke="${mid}" stroke-width="1.25">
            <polygon points="0,-52 45,-26 45,26 0,52 -45,26 -45,-26" fill="${fill}" />
            <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" stroke="${a}" />
            <circle cx="0" cy="0" r="6" fill="${a}" stroke="none" />
          </g>`
        : `<g transform="translate(${cx},${cy}) rotate(${spec.tilt})" fill="none" stroke="${mid}" stroke-width="1.3">
            <polygon points="0,-54 46,0 0,54 -46,0" fill="${fill}" />
            <polygon points="0,-30 26,0 0,30 -26,0" stroke="${a}" />
            <line x1="-76" y1="0" x2="-50" y2="0" stroke="${a}" />
            <line x1="50" y1="0" x2="76" y2="0" stroke="${a}" />
            <circle r="5" fill="${a}" stroke="none" />
          </g>`;
  }
}

export function generateCoverSvg(
  project: Pick<ProjectItem, 'id' | 'title' | 'category' | 'primaryModel'>,
  uniqueId = project.id
): string {
  const spec = getCoverVisualSpec(project);
  const safeUid = escapeXml(String(uniqueId).replace(/[^a-zA-Z0-9_-]/g, ''));
  const geometry = buildCategoryGeometry(spec);
  const gridLines: string[] = [];
  for (let y = 0; y <= 240; y += spec.gridStep) {
    gridLines.push(`<line x1="-40" y1="${y}" x2="360" y2="${y}" />`);
  }
  for (let x = 0; x <= 360; x += spec.gridStep) {
    gridLines.push(`<line x1="${x}" y1="-40" x2="${x}" y2="240" />`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bg-${safeUid}" x1="${spec.variant === 0 ? '0%' : '100%'}" y1="0%" x2="${spec.variant === 0 ? '100%' : '0%'}" y2="100%">
        <stop offset="0%" stop-color="${spec.bgStart}" />
        <stop offset="100%" stop-color="${spec.bgEnd}" />
      </linearGradient>
      <radialGradient id="gl-${safeUid}" cx="${52 + spec.shiftX * 0.45}%" cy="${40 + spec.shiftY * 0.45}%" r="${52 + (spec.seed % 18)}%">
        <stop offset="0%" stop-color="${hexMix(spec.accent, 0.27)}" />
        <stop offset="100%" stop-color="${hexMix(spec.accent, 0)}" />
      </radialGradient>
    </defs>
    <rect width="320" height="200" fill="url(#bg-${safeUid})" />
    <rect width="320" height="200" fill="url(#gl-${safeUid})" />
    <g transform="rotate(${spec.gridAngle} 160 100)" stroke="${hexMix(spec.accent, 0.085)}" stroke-width="0.75">
      ${gridLines.join('')}
    </g>
    ${geometry}
  </svg>`;
}
