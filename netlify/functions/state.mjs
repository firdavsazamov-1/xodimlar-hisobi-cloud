import { ensureSchema, getDatabase, isAuthenticated, json, methodNotAllowed, readJsonBody, requireSameOrigin } from './common.mjs';

async function readState(sql) {
  const rows = await sql`SELECT revision, updated_at, payload FROM payroll_state WHERE id = 'main' LIMIT 1`;
  if (!rows.length) return { revision: 0, updatedAt: null, db: null };
  return {
    revision: Number(rows[0].revision) || 0,
    updatedAt: rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : null,
    db: rows[0].payload,
  };
}

export const handler = async (event) => {
  if (!isAuthenticated(event)) return json(401, { error: 'Sessiya tugagan. Qayta kiring.' });
  if (event.httpMethod === 'POST' && !requireSameOrigin(event)) return json(403, { error: 'Manba tekshiruvidan o‘tmadi.' });
  if (!['GET', 'POST'].includes(event.httpMethod)) return methodNotAllowed('GET, POST');

  try {
    const sql = getDatabase();
    await ensureSchema(sql);

    if (event.httpMethod === 'GET') return json(200, await readState(sql));

    const posted = await readJsonBody(event, 5_000_000);
    const payload = posted.db;
    if (!payload || !Array.isArray(payload.employees) || !Array.isArray(payload.transactions)) {
      return json(400, { error: 'Ma’lumotlar bazasi tuzilishi noto‘g‘ri.' });
    }
    if (payload.history !== undefined && !Array.isArray(payload.history)) {
      return json(400, { error: 'Tarix ma’lumotlari tuzilishi noto‘g‘ri.' });
    }
    if (payload.deletedEmployeeIds !== undefined && (!Array.isArray(payload.deletedEmployeeIds) || payload.deletedEmployeeIds.length > 50000)) {
      return json(400, { error: 'O‘chirilgan xodimlar ro‘yxati noto‘g‘ri.' });
    }
    if (payload.historyClearedAt !== undefined && payload.historyClearedAt !== null && typeof payload.historyClearedAt !== 'string') {
      return json(400, { error: 'Tarix tozalangan vaqti noto‘g‘ri.' });
    }
    if (payload.employees.length > 10000 || payload.transactions.length > 250000 || (payload.history || []).length > 250000) {
      return json(413, { error: 'Ma’lumotlar hajmi ruxsat etilgan chegaradan oshdi.' });
    }

    const baseRevision = Math.max(0, Number.parseInt(posted.baseRevision, 10) || 0);
    const jsonPayload = JSON.stringify({
      employees: payload.employees,
      transactions: payload.transactions,
      history: Array.isArray(payload.history) ? payload.history : [],
      deletedEmployeeIds: Array.isArray(payload.deletedEmployeeIds) ? [...new Set(payload.deletedEmployeeIds.map(String))] : [],
      historyClearedAt: typeof payload.historyClearedAt === 'string' ? payload.historyClearedAt : null,
    });

    if (baseRevision === 0) {
      const inserted = await sql`
        INSERT INTO payroll_state (id, revision, updated_at, payload)
        VALUES ('main', 1, NOW(), ${jsonPayload}::jsonb)
        ON CONFLICT (id) DO NOTHING
        RETURNING revision, updated_at, payload
      `;
      if (inserted.length) {
        return json(200, { revision: Number(inserted[0].revision), updatedAt: new Date(inserted[0].updated_at).toISOString(), db: inserted[0].payload });
      }
    } else {
      const updated = await sql`
        UPDATE payroll_state
        SET revision = revision + 1, updated_at = NOW(), payload = ${jsonPayload}::jsonb
        WHERE id = 'main' AND revision = ${baseRevision}
        RETURNING revision, updated_at, payload
      `;
      if (updated.length) {
        return json(200, { revision: Number(updated[0].revision), updatedAt: new Date(updated[0].updated_at).toISOString(), db: updated[0].payload });
      }
    }

    return json(409, await readState(sql));
  } catch (error) {
    console.error('State API error:', error?.message || error);
    return json(500, { error: 'Bulut bazaga murojaatda xatolik. DATABASE_URL sozlamasini tekshiring.' });
  }
};
