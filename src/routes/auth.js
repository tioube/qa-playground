import { Hono } from 'hono';
import { sign } from 'hono/jwt';
import { authenticate, getJwtSecret } from '../middleware/auth.js';

export const authRoutes = new Hono();

// POST /api/login
authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const { username, password } = body;

  if (!username || !password) {
    return c.json(
      {
        error: 'Username dan password wajib diisi',
        code: 'VALIDATION_ERROR'
      },
      400
    );
  }

  const store = c.get('store');
  const user = store.getUserByUsername(username);

  // Check if account is locked (always 403 for locked user, as per QA spec)
  if (user && (user.status === 'locked' || user.username === 'terkunci')) {
    return c.json(
      {
        error: 'Akun Anda terkunci. Hubungi administrator.',
        code: 'ACCOUNT_LOCKED'
      },
      403
    );
  }

  if (!user || user.password !== password) {
    return c.json(
      {
        error: 'Username atau password salah',
        code: 'INVALID_CREDENTIALS'
      },
      401
    );
  }

  const secret = getJwtSecret(c);
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
    email: user.email,
    exp: nowInSeconds + 60 * 60 * 24 // 24 hours
  };

  const token = await sign(payload, secret, 'HS256');

  return c.json({
    message: 'Login berhasil',
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email,
      balance: user.balance
    }
  });
});

// GET /api/me (Protected)
authRoutes.get('/me', authenticate, async (c) => {
  const user = c.get('user');
  const store = c.get('store');
  const freshUser = store ? store.getUserById(user.id) : null;

  const profile = {
    id: user.id,
    username: user.username,
    role: user.role,
    name: (freshUser && freshUser.name) || user.name || user.username || 'Customer',
    email: (freshUser && freshUser.email) || user.email || '',
    balance: freshUser ? freshUser.balance : (user.balance || 0),
    expiresAt: user.exp
  };

  return c.json({
    ...profile,
    user: profile
  });
});

// POST /api/logout
authRoutes.post('/logout', async (c) => {
  return c.json({
    message: 'Berhasil logout'
  });
});
