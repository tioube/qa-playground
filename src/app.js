import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { sessionMiddleware } from './middleware/session.js';
import { resetSessionStore } from './data/store.js';

import { authRoutes } from './routes/auth.js';
import { productRoutes } from './routes/products.js';
import { cartRoutes } from './routes/cart.js';
import { addressRoutes } from './routes/addresses.js';
import { couponRoutes } from './routes/coupons.js';
import { orderRoutes } from './routes/orders.js';
import { adminRoutes } from './routes/admin.js';
import { utilRoutes } from './routes/utils.js';

export const app = new Hono();

// Global CORS Middleware: allows frontend requests from any origin in dev/testing
app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-session-id', 'x-user-id'],
    exposeHeaders: ['Content-Disposition', 'x-session-id']
  })
);

// Session isolation middleware for stateful endpoints
app.use('*', sessionMiddleware);

// Session Reset Endpoint for QA Automation
app.post('/api/session/reset', async (c) => {
  const sessionId = c.get('sessionId') || 'default';
  resetSessionStore(sessionId);
  return c.json({
    message: `State session '${sessionId}' berhasil di-reset ke kondisi awal`,
    sessionId
  });
});

// Mount Routes
app.route('/api', authRoutes);
app.route('/api/products', productRoutes);
app.route('/api/cart', cartRoutes);
app.route('/api/addresses', addressRoutes);
app.route('/api/coupons', couponRoutes);
app.route('/api/orders', orderRoutes);
app.route('/api/admin', adminRoutes);
app.route('/', utilRoutes);

// Helpers: detect playwright.tiyurlab.com & playground.tiyurlab.com subdomains
function getHost(c) {
  return (c.req.header('host') || '').toLowerCase().split(':')[0];
}
function isPlaywrightHost(c) {
  return getHost(c).startsWith('playwright.');
}
function isPlaygroundHost(c) {
  return getHost(c).startsWith('playground.');
}

async function serveAssetOrRedirect(c, assetPath, fallbackRedirect) {
  if (c.env?.ASSETS) {
    return c.env.ASSETS.fetch(new Request(new URL(assetPath, c.req.url)));
  }
  return c.redirect(fallbackRedirect);
}

// Host-based root routing:
// - playwright.tiyurlab.com/  -> Playwright Academy (/academy/index.html)
// - playground.tiyurlab.com/  -> Dedicated QA Playground Hub (/playground.html)
// - tiyurlab.com/ & localhost -> Main SDET Portfolio + Hub (/index.html)
app.get('/', async (c, next) => {
  if (isPlaywrightHost(c)) {
    return serveAssetOrRedirect(c, '/academy/index.html', '/academy/');
  }
  if (isPlaygroundHost(c)) {
    return serveAssetOrRedirect(c, '/playground.html', '/playground.html');
  }
  if (c.env?.ASSETS) {
    return c.env.ASSETS.fetch(new Request(new URL('/index.html', c.req.url)));
  }
  return next();
});

// Playground & Playwright Academy route aliases (work on all hosts & localhost)
app.get('/playground', (c) => serveAssetOrRedirect(c, '/playground.html', '/playground.html'));
app.get('/playwright', (c) => c.redirect('/academy/'));
app.get('/academy', (c) => c.redirect('/academy/'));
app.get('/cheatsheet', (c) => serveAssetOrRedirect(c, '/academy/cheatsheet.html', '/academy/cheatsheet.html'));
app.get('/academy/cheatsheet', (c) => serveAssetOrRedirect(c, '/academy/cheatsheet.html', '/academy/cheatsheet.html'));
app.get('/m/:id', (c) => {
  const id = (c.req.param('id') || 'm01').replace(/[^a-zA-Z0-9_-]/g, '');
  return serveAssetOrRedirect(c, '/academy/module.html', `/academy/module.html?id=${id}`);
});

// Navigation Aliases for Playwright Starter & Persiapan (lives inside /academy/mulai.html)
app.get('/mulai', (c) => serveAssetOrRedirect(c, '/academy/mulai.html', '/academy/mulai.html'));
app.get('/mulai.html', (c) => c.redirect('/academy/mulai.html'));
app.get('/persiapan', (c) => serveAssetOrRedirect(c, '/academy/mulai.html', '/academy/mulai.html'));

// Root greeting & API status
app.get('/api', (c) => {
  return c.json({
    app: 'QA Playground API',
    description: 'Interactive QA Training Platform Backend',
    version: '1.0.0',
    documentation: '/api/health',
    endpoints: {
      auth: ['POST /api/login', 'GET /api/me', 'POST /api/logout'],
      products: ['GET /api/products', 'GET /api/products/:id', 'GET /api/products/:id/reviews', 'POST /api/products/:id/reviews'],
      cart: ['GET /api/cart', 'POST /api/cart/items', 'PUT /api/cart/items/:productId', 'DELETE /api/cart/items/:productId', 'DELETE /api/cart'],
      addresses: ['GET /api/addresses', 'POST /api/addresses', 'PUT /api/addresses/:id', 'DELETE /api/addresses/:id'],
      coupons: ['GET /api/coupons', 'POST /api/coupons/apply', 'POST /api/coupons/validate'],
      orders: ['GET /api/orders', 'GET /api/orders/:id', 'POST /api/orders', 'POST /api/orders/:id/pay', 'POST /api/orders/:id/cancel'],
      admin: ['GET /api/admin/summary', 'GET /api/admin/orders', 'POST /api/admin/orders/:id/status', 'POST /api/admin/products/:id/restock', 'GET /api/admin/coupons'],
      utils: ['GET /api/health', 'GET /api/slow', 'GET /download/laporan.csv', 'POST /api/session/reset']
    }
  });
});

// 404 Handler (serve custom 404.html for browser routes on Workers, JSON for /api/*)
app.notFound(async (c) => {
  if (!c.req.path.startsWith('/api/') && c.env?.ASSETS) {
    const res = await c.env.ASSETS.fetch(new Request(new URL('/404.html', c.req.url)));
    if (res.ok) {
      return new Response(res.body, { status: 404, headers: res.headers });
    }
  }
  return c.json(
    {
      error: 'Endpoint tidak ditemukan',
      code: 'NOT_FOUND',
      path: c.req.path
    },
    404
  );
});

// Global Error Handler
app.onError((err, c) => {
  console.error('Unhandled API Error:', err);
  return c.json(
    {
      error: err.message || 'Terjadi kesalahan pada server internal',
      code: 'INTERNAL_SERVER_ERROR'
    },
    500
  );
});

export default app;
