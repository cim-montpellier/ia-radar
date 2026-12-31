import { canonicalizeUrl, slugify } from './lib/utils.mjs';

function titleFingerprint(title) {
  return slugify(title).replace(/-/g, '');
}

export function dedupeProjects(items) {
  const seenUrls = new Set();
  const seenTitles = new Map();
  const result = [];

  for (const item of items) {
    const cleanUrl = canonicalizeUrl(item.primaryUrl);
    if (!cleanUrl || seenUrls.has(cleanUrl)) continue;

    const fingerprint = titleFingerprint(item.title);
    if (fingerprint && seenTitles.has(fingerprint)) {
      const existing = seenTitles.get(fingerprint);
      if ((item.stars || 0) > (existing.stars || 0)) {
        existing.stars = item.stars;
      }
      if (!existing.secondaryUrl && cleanUrl !== canonicalizeUrl(existing.primaryUrl)) {
        existing.secondaryUrl = cleanUrl;
        existing.secondaryActionType = item.actionType || 'post';
      }
      continue;
    }

    const normalized = { ...item, primaryUrl: cleanUrl };
    seenUrls.add(cleanUrl);
    if (fingerprint) seenTitles.set(fingerprint, normalized);
    result.push(normalized);
  }

  return result;
}
