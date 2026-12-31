import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCoverSvg, getCoverVisualSpec, sanitizeExternalUrl } from './coverGenerator';

test('generateCoverSvg produces distinct artwork per category and model color', () => {
  const gameSvg = generateCoverSvg({
    id: '01-world',
    title: 'Oldcraft',
    category: 'games-action',
    primaryModel: 'Multi-modèles',
  });
  const cadSvg = generateCoverSvg({
    id: '20-stick',
    title: 'Flight Stick',
    category: 'cad-hardware',
    primaryModel: 'Claude Opus 5.6',
  });
  const saasSvg = generateCoverSvg({
    id: '03-mrr',
    title: 'TrustMRR',
    category: 'business-saas',
    primaryModel: 'GPT-6.3 Astra',
  });

  assert.notEqual(gameSvg, cadSvg);
  assert.notEqual(cadSvg, saasSvg);
  assert.ok(gameSvg.includes('#EC4899'));
  assert.ok(cadSvg.includes('#F59E0B'));
  assert.ok(saasSvg.includes('#10B981'));
});

test('getCoverVisualSpec is deterministic and differentiates neighboring ids', () => {
  const a1 = getCoverVisualSpec({
    id: '05-driving',
    title: 'Driving',
    category: 'racing-flight',
    primaryModel: 'Claude Opus 5.6',
  });
  const a2 = getCoverVisualSpec({
    id: '05-driving',
    title: 'Driving',
    category: 'racing-flight',
    primaryModel: 'Claude Opus 5.6',
  });
  const b = getCoverVisualSpec({
    id: '12-fall-up',
    title: 'Fall Up',
    category: 'racing-flight',
    primaryModel: 'Claude Opus 5.6',
  });

  assert.deepEqual(a1, a2);
  assert.notEqual(a1.seed, b.seed);
});

test('sanitizeExternalUrl rejects javascript and data URIs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,hi'), null);
  assert.equal(sanitizeExternalUrl('https://trustmrr.com'), 'https://trustmrr.com/');
});

test('escapeXml protects SVG strings and Manhattan differs from Ruhrside', async () => {
  const { escapeXml } = await import('./coverGenerator');
  assert.equal(escapeXml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');

  const manhattan = generateCoverSvg({
    id: '02-exploring-manhattan-3d',
    title: 'Exploring Manhattan in 3D',
    category: 'worlds-3d',
    primaryModel: 'Claude Opus 5.6',
  });
  const ruhrside = generateCoverSvg({
    id: '04-ruhrside-3d',
    title: 'Ruhrside — Ville natale 3D',
    category: 'worlds-3d',
    primaryModel: 'Claude Opus 5.6',
  });
  assert.notEqual(manhattan, ruhrside);
});

