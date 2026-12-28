import { ensureSchema, getDatabase, isAuthenticated, json, methodNotAllowed } from './common.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'GET') return methodNotAllowed('GET');
  if (!isAuthenticated(event)) return json(401, { ok: false, error: 'Sessiya tugagan.' });
  try {
    const sql = getDatabase();
    await ensureSchema(sql);
    const rows = await sql`SELECT revision, updated_at FROM payroll_state WHERE id = 'main' LIMIT 1`;
    return json(200, {
      ok: true,
      storage: 'neon-postgresql',
      revision: rows.length ? Number(rows[0].revision) || 0 : 0,
      updatedAt: rows.length && rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : null,
    });
  } catch (error) {
    console.error('Status API error:', error?.message || error);
    return json(503, { ok: false, error: 'Ma’lumotlar bazasiga ulanish yo‘q.' });
  }
};
