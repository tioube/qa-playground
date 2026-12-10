import { getSessionStore } from '../data/store.js';

/**
 * Session Middleware: Isolates in-memory store per session.
 * Testers can pass header `x-session-id`, cookie `session_id`, or query param `session_id`.
 * Defaults to 'default'.
 */
export async function sessionMiddleware(c, next) {
  const sessionId =
    c.req.header('x-session-id') ||
    c.req.query('session_id') ||
    'default';

  c.set('sessionId', sessionId);
  c.set('store', getSessionStore(sessionId));

  await next();
}
