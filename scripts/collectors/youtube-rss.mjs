import { fetchWithRetry, parseFeedItems } from '../lib/utils.mjs';

function extractYoutubeId(url) {
  const m = /[?&]v=([a-zA-Z0-9_-]{11})/.exec(url);
  return m ? m[1] : null;
}

export async function collectYoutubeRss(config) {
  const collected = [];
  for (const channelId of config.youtubeChannels || []) {
    try {
      const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
      const res = await fetchWithRetry(url, { timeoutMs: 10000 });
      const xml = await res.text();
      for (const item of parseFeedItems(xml, 'rss').slice(0, 6)) {
        const videoId = extractYoutubeId(item.primaryUrl);
        collected.push({
          ...item,
          sourcePlatform: 'YouTube',
          urlType: 'article',
          imageUrl: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null,
        });
      }
    } catch {
      // Skip failing channel feeds gracefully
    }
  }
  return collected;
}
