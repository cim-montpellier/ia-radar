import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalizeUrl,
  classifyDeterministic,
  decodeXmlEntities,
  parseFeedItems,
  slugify,
} from './utils.mjs';
import { dedupeProjects } from '../dedupe.mjs';

test('canonicalizeUrl strips tracking parameters and trailing slashes', () => {
  assert.equal(
    canonicalizeUrl('https://github.com/ollama/ollama/?utm_source=hn&ref=top#readme'),
    'https://github.com/ollama/ollama'
  );
  assert.equal(canonicalizeUrl('javascript:alert(1)'), '');
});

test('decodeXmlEntities strips CDATA and HTML tags safely', () => {
  assert.equal(
    decodeXmlEntities('<![CDATA[Hello <b>World</b> &amp; friends]]>'),
    'Hello World & friends'
  );
});

test('parseFeedItems extracts RSS items safely', () => {
  const xml = `
    <rss><channel>
      <item>
        <title>New Local Agent</title>
        <link>https://example.com/agent?utm_campaign=launch</link>
        <description><![CDATA[Build <em>fast</em> agents locally.]]></description>
        <pubDate>Tue, 22 Dec 2026 10:00:00 GMT</pubDate>
      </item>
    </channel></rss>
  `;
  const items = parseFeedItems(xml, 'rss');
  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'New Local Agent');
  assert.equal(items[0].primaryUrl, 'https://example.com/agent');
  assert.equal(items[0].publishedAt, '2026-12-22');
});

test('classifyDeterministic and dedupeProjects work deterministically', () => {
  const a = classifyDeterministic({
    title: 'Fast Local RAG PDF Tool',
    description: 'Markdown converter for vector embeddings',
    primaryUrl: 'https://github.com/org/rag-tool/',
    stars: 500,
  });
  assert.equal(a.category, 'rag');
  assert.equal(a.actionType, 'code');

  const deduped = dedupeProjects([
    a,
    { ...a, primaryUrl: 'https://github.com/org/rag-tool?utm_source=feed', stars: 600 },
    { ...a, primaryUrl: 'https://demo.example.com/rag', actionType: 'demo', stars: 900 },
  ]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].stars, 900);
  assert.equal(deduped[0].secondaryUrl, 'https://demo.example.com/rag');
  assert.equal(slugify('Café IA 2026!'), 'cafe-ia-2026');
});
