import { isAuthenticated, json, methodNotAllowed, readJsonBody, requireSameOrigin } from './common.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!isAuthenticated(event)) return json(401, { error: 'Sessiya tugagan. Qayta kiring.' });
  if (!requireSameOrigin(event)) return json(403, { error: 'Manba tekshiruvidan o‘tmadi.' });

  const token = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || '';
  if (!token || !chatId) {
    return json(503, { error: 'Telegram bot sozlanmagan. TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID ni kiriting.' });
  }

  try {
    const body = await readJsonBody(event, 20_000);
    const text = String(body.text || '').trim();
    if (!text) return json(400, { error: 'Yuboriladigan hisobot matni bo‘sh.' });
    if (text.length > 3900) return json(400, { error: 'Telegram hisoboti juda uzun. Hisobotni qisqartiring.' });

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) {
      console.error('Telegram API rejected the message:', result.description || response.status);
      return json(502, { error: 'Telegram xabarni yubormadi. Bot kanal/guruhga qo‘shilganini va chat ID ni tekshiring.' });
    }
    return json(200, { ok: true, messageId: result.result?.message_id || null });
  } catch (error) {
    console.error('Telegram send error:', error?.message || error);
    return json(502, { error: 'Telegram bilan aloqa uzildi. Internet va bot sozlamalarini tekshiring.' });
  }
};
