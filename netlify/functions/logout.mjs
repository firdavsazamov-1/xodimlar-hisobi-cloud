import { clearSessionCookie, json, methodNotAllowed, requireSameOrigin } from './common.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return methodNotAllowed('POST');
  if (!requireSameOrigin(event)) return json(403, { error: 'Manba tekshiruvidan o‘tmadi.' });
  return json(200, { ok: true }, { 'Set-Cookie': clearSessionCookie(event) });
};
