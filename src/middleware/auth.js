import { verify } from 'hono/jwt';

// TODO: load from env or secrets vault
export const DEFAULT_JWT_SECRET = 'qa-playground-jwt-super-secret-key-2026';

export function getJwtSecret(c) {
  // Cloudflare Workers provides env in c.env, Node.js in process.env
  const nodeSecret = typeof process !== 'undefined' ? process.env?.JWT_SECRET : undefined;
  return c?.env?.JWT_SECRET || nodeSecret || DEFAULT_JWT_SECRET;
}

/**
 * Authentication Middleware: Validates Bearer JWT
 */
export async function authenticate(c, next) {
  const authHeader = c.req.header('Authorization') || c.req.header('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(
      {
        error: 'Token otentikasi tidak disediakan',
        code: 'UNAUTHORIZED'
      },
      401
    );
  }

  const token = authHeader.slice(7).trim();
  const secret = getJwtSecret(c);

  try {
    const payload = await verify(token, secret, 'HS256');
    const store = c.get('store');

    // Verify user still exists and is not locked
    if (store && payload.username) {
      const user = store.getUserByUsername(payload.username);
      if (!user) {
        return c.json({ error: 'Pengguna tidak ditemukan', code: 'USER_NOT_FOUND' }, 401);
      }
      if (user.status === 'locked' || user.username === 'terkunci') {
        return c.json(
          {
            error: 'Akun Anda terkunci. Hubungi administrator.',
            code: 'ACCOUNT_LOCKED'
          },
          403
        );
      }
      // Attach updated user data
      c.set('user', {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        email: user.email,
        status: user.status
      });
    } else {
      c.set('user', payload);
    }

    await next();
  } catch (err) {
    return c.json(
      {
        error: 'Token tidak valid atau telah kedaluwarsa',
        code: 'INVALID_TOKEN'
      },
      401
    );
  }
}

/**
 * Optional Authentication: Attaches user if token is valid, doesn't reject if missing
 */
export async function optionalAuthenticate(c, next) {
  const authHeader = c.req.header('Authorization') || c.req.header('authorization');

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const secret = getJwtSecret(c);
    try {
      const payload = await verify(token, secret, 'HS256');
      const store = c.get('store');
      if (store && payload.username) {
        const user = store.getUserByUsername(payload.username);
        if (user && user.status !== 'locked') {
          c.set('user', {
            id: user.id,
            username: user.username,
            role: user.role,
            name: user.name,
            email: user.email,
            status: user.status
          });
        }
      } else {
        c.set('user', payload);
      }
    } catch {
      // Ignore invalid token for optional auth
    }
  }

  await next();
}

/**
 * RBAC Middleware: Checks if authenticated user has required role
 */
export function requireRole(allowedRoles) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return async function roleMiddleware(c, next) {
    const user = c.get('user');
    if (!user) {
      return c.json(
        {
          error: 'Autentikasi diperlukan',
          code: 'UNAUTHORIZED'
        },
        401
      );
    }

    if (!roles.includes(user.role)) {
      return c.json(
        {
          error: `Akses ditolak: role '${user.role}' tidak memiliki izin`,
          code: 'FORBIDDEN'
        },
        403
      );
    }

    await next();
  };
}

export const requireAdmin = requireRole(['admin']);
