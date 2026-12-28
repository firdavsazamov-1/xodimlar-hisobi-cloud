import { isAuthenticated, json, methodNotAllowed } from './common.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'GET') return methodNotAllowed('GET');
  return json(200, { authenticated: isAuthenticated(event) });
};
