import {
  clearSessionCookie,
  ensureSchema,
  getDatabase,
  json,
  makeSessionCookie,
  methodNotAllowed,
  readJsonBody,
  requestIpHash,
  requireSameOrigin,
  safeSecretEqual,
} from './common.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!requireSameOrigin(event)) return json(403, { error: 'Manba tekshiruvidan o‘tmadi.' });
  const configuredPassword = process.env.APP_ADMIN_PASSWORD || '';
  if (configuredPassword.length < 14) {
    return json(503, { error: 'APP_ADMIN_PASSWORD kamida 14 belgidan iborat qilib sozlanishi kerak.' });
  }

  try {
    const sql = getDatabase();
    await ensureSchema(sql);
    const ipHash = requestIpHash(event);
    const rows = await sql`SELECT attempts, window_started, blocked_until FROM payroll_login_throttle WHERE ip_hash = ${ipHash} LIMIT 1`;
    const attempt = rows[0];
    if (attempt?.blocked_until && new Date(attempt.blocked_until).getTime() > Date.now()) {
      return json(429, { error: 'Ko‘p marta noto‘g‘ri urinish bo‘ldi. 15 daqiqadan keyin qayta urinib ko‘ring.' });
    }

    const body = await readJsonBody(event, 10_000);
    const supplied = String(body.password || '');
    if (!safeSecretEqual(supplied, configuredPassword)) {
      const withinWindow = attempt && (Date.now() - new Date(attempt.window_started).getTime()) < 15 * 60 * 1000;
      const attempts = withinWindow ? Number(attempt.attempts || 0) + 1 : 1;
      const blocked = attempts >= 8;
      await sql`
        INSERT INTO payroll_login_throttle (ip_hash, attempts, window_started, blocked_until)
        VALUES (${ipHash}, ${attempts}, ${withinWindow ? attempt.window_started : new Date().toISOString()}, ${blocked ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null})
        ON CONFLICT (ip_hash) DO UPDATE SET
          attempts = EXCLUDED.attempts,
          window_started = EXCLUDED.window_started,
          blocked_until = EXCLUDED.blocked_until
      `;
      return json(blocked ? 429 : 401, { error: blocked ? '8 ta noto‘g‘ri urinish. 15 daqiqaga vaqtincha bloklandi.' : 'Parol noto‘g‘ri.' });
    }

    await sql`DELETE FROM payroll_login_throttle WHERE ip_hash = ${ipHash}`;
    return json(200, { ok: true }, { 'Set-Cookie': makeSessionCookie(event) });
  } catch (error) {
    console.error('Login error:', error?.message || error);
    return json(500, { error: 'Kirish serverida xatolik. DATABASE_URL va maxfiy sozlamalarni tekshiring.' }, { 'Set-Cookie': clearSessionCookie(event) });
  }
};
