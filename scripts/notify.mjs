import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const STATE_PATH = path.join(DATA_DIR, 'notified-tier-s.json');

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function sendDiscord(webhookUrl, message) {
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: message }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Discord HTTP ${res.status}`);
}

async function sendTelegram(botToken, chatId, message) {
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Telegram HTTP ${res.status}`);
}

async function run() {
  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const hasDiscord = Boolean(discordUrl);
  const hasTelegram = Boolean(telegramToken && telegramChatId);

  if (!hasDiscord && !hasTelegram) {
    process.exit(0);
  }

  const projects = await readJson(path.join(DATA_DIR, 'projects.json'), []);
  const notifiedIds = new Set(await readJson(STATE_PATH, []));

  const freshTierS = projects
    .filter((p) => p.tier === 'S' && !notifiedIds.has(p.id))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (freshTierS.length === 0) {
    console.log('[notify] No new Tier S projects to alert.');
    return;
  }

  const lines = [
    `AI Creations Radar — ${freshTierS.length} nouveau(x) projet(s) Tier S :`,
    ...freshTierS.map(
      (p) => `• ${p.title} (${p.primaryModel} · ${p.score}/100 · ${p.metric}) — ${p.url}`
    ),
  ];
  const message = lines.join('\n').slice(0, 1900);

  if (hasDiscord) await sendDiscord(discordUrl, message);
  if (hasTelegram) await sendTelegram(telegramToken, telegramChatId, message);

  for (const p of freshTierS) notifiedIds.add(p.id);
  await fs.writeFile(STATE_PATH, JSON.stringify([...notifiedIds], null, 2) + '\n');
  console.log(`[notify] Sent ${freshTierS.length} Tier S alert(s).`);
}

run().catch((err) => {
  console.error('[notify] Non-blocking warning:', err.message);
  process.exitCode = 0;
});
