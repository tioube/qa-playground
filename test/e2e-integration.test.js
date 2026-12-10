import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';
import app from '../src/app.js';
import { getSessionStore } from '../src/data/store.js';

// Compose an end-to-end Hono application mounting both the API and static file handler
const e2eApp = new Hono();
e2eApp.route('/', app);
e2eApp.use('/*', serveStatic({ root: './public' }));

test('TASK-VAL-02: End-to-End Integration & Edge Cases Verification Suite', async (t) => {
  const sessionId = 'test-e2e-val-session';
  const store = getSessionStore(sessionId);
  store.reset();

  let customerToken = null;
  let adminToken = null;
  let createdOrderId = null;
  let productInitialStock = 0;

  // -------------------------------------------------------------
  // SECTION 1: Frontend Static Routes & Navigation Integrity
  // -------------------------------------------------------------
  await t.test('1. Static Routes Verification - all 13 key pages & assets return 200 OK', async () => {
    const staticEndpoints = [
      { path: '/', contentType: 'text/html' },
      { path: '/arena.html', contentType: 'text/html' },
      { path: '/academy/mulai.html', contentType: 'text/html' },
      { path: '/shop.html', contentType: 'text/html' },
      { path: '/product.html', contentType: 'text/html' },
      { path: '/cart.html', contentType: 'text/html' },
      { path: '/checkout.html', contentType: 'text/html' },
      { path: '/orders.html', contentType: 'text/html' },
      { path: '/admin.html', contentType: 'text/html' },
      { path: '/api.html', contentType: 'text/html' },
      { path: '/spec.html', contentType: 'text/html' },
      { path: '/pg.css', contentType: 'text/css' },
      { path: '/spec/tokoqa.json', contentType: 'application/json' }
    ];

    for (const ep of staticEndpoints) {
      const res = await e2eApp.request(ep.path);
      assert.strictEqual(res.status, 200, `Expected 200 OK for ${ep.path}, received ${res.status}`);
      const cType = res.headers.get('content-type') || '';
      assert.ok(
        cType.includes(ep.contentType),
        `Expected content-type containing ${ep.contentType} for ${ep.path}, received ${cType}`
      );
    }

    // Verify /mulai, /mulai.html, and /persiapan route aliases redirect to /academy/mulai.html
    for (const alias of ['/mulai', '/mulai.html', '/persiapan']) {
      const r = await e2eApp.request(alias);
      assert.strictEqual(r.status, 302, `Expected ${alias} to redirect (302) to /academy/mulai.html`);
      assert.strictEqual(r.headers.get('location'), '/academy/mulai.html');
    }

    // Verify /academy/mulai.html contains essential Playwright starter sections inside Academy shell
    const mulaiRes = await e2eApp.request('/academy/mulai.html');
    const mulaiHtml = await mulaiRes.text();
    assert.ok(mulaiHtml.includes('Persiapan & Playwright Starter'));
    assert.ok(mulaiHtml.includes('playwright.config.ts'));
    assert.ok(mulaiHtml.includes('pytest.ini'));
    assert.ok(mulaiHtml.includes('example.spec.ts'));
    assert.ok(mulaiHtml.includes('id="ac-sidebar"'));
  });

  await t.test('2. Arena Verification - 14 jurus stations with brief, task, and test areas present', async () => {
    const res = await e2eApp.request('/arena.html');
    assert.strictEqual(res.status, 200);
    const html = await res.text();

    const stationSlugs = [
      'tombol',
      'formulir',
      'hover',
      'dialog',
      'dinamis',
      'tabel',
      'upload',
      'download',
      'dragdrop',
      'iframe',
      'tab',
      'keyboard',
      'toast-sec',
      'api'
    ];

    assert.strictEqual(stationSlugs.length, 14, 'Must verify exactly 14 jurus');

    for (let i = 0; i < stationSlugs.length; i++) {
      const slug = stationSlugs[i];
      const jurusNumber = i + 1;

      // Check navigation link
      assert.ok(
        html.includes(`href="#${slug}"`),
        `Navigation link for jurus ${jurusNumber} (#${slug}) must be present`
      );

      // Check station section exists
      assert.ok(
        html.includes(`id="${slug}"`),
        `Station section for jurus ${jurusNumber} (id="${slug}") must be present`
      );

      // Check brief & task & practice area within station
      assert.ok(
        html.includes(`<span class="n">${jurusNumber}.</span>`),
        `Heading must contain step number "${jurusNumber}."`
      );

      // Check solution test code exists for this jurus
      assert.ok(
        html.includes(`test('jurus ${jurusNumber}:`),
        `Solution test for jurus ${jurusNumber} must be present`
      );
    }
  });

  await t.test('3. Legacy App Purge - Ensure KlinikQA and PerpusQA are NOT in navigation or HTML', async () => {
    const publicDir = path.resolve('public');
    const files = fs.readdirSync(publicDir);
    const htmlAndNavFiles = files.filter(f => f.endsWith('.html') || f === 'pg-nav.js');

    const forbiddenPatterns = [/klinikqa/i, /perpusqa/i];

    for (const file of htmlAndNavFiles) {
      const content = fs.readFileSync(path.join(publicDir, file), 'utf8');
      for (const pattern of forbiddenPatterns) {
        const match = content.match(pattern);
        assert.strictEqual(
          match,
          null,
          `Found forbidden legacy reference ${pattern} in ${file}`
        );
      }
    }
  });

  // -------------------------------------------------------------
  // SECTION 2: Customer Journey & Authentication Edge Cases
  // -------------------------------------------------------------
  await t.test('4. Customer Auth & Credentials Verification', async () => {
    // Attempt login with specified credentials in UI/OpenAPI: customer / rahasia123
    const specCustomerRes = await e2eApp.request('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
      body: JSON.stringify({ username: 'customer', password: 'rahasia123' })
    });

    if (specCustomerRes.status === 200) {
      const data = await specCustomerRes.json();
      customerToken = data.token;
      assert.strictEqual(data.user.role, 'customer');
    } else {
      // Discrepancy detected: UI displays 'customer / rahasia123' but SEED_USERS has 'budi / password123'
      const err = await specCustomerRes.json();
      assert.strictEqual(specCustomerRes.status, 401);
      assert.strictEqual(err.code, 'INVALID_CREDENTIALS');

      // Fallback to seeded customer user (budi / password123) to validate full customer shopping flow
      const fallbackRes = await e2eApp.request('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
        body: JSON.stringify({ username: 'budi', password: 'password123' })
      });
      assert.strictEqual(fallbackRes.status, 200, 'Seeded customer budi must succeed');
      const fallbackData = await fallbackRes.json();
      customerToken = fallbackData.token;
      assert.strictEqual(fallbackData.user.role, 'customer');
    }
    assert.ok(customerToken, 'Customer token must be acquired');
  });

  await t.test('5. Customer Cart Journey - add items and verify subtotal', async () => {
    // Reset cart
    await e2eApp.request('/api/cart', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${customerToken}`, 'x-session-id': sessionId }
    });

    // prod-1: Kopi Arabika Gayo Single Origin 250g, price: 85,000
    const prod = store.getProductById('prod-1');
    productInitialStock = prod.stock;

    // Add 2 items of prod-1
    const addRes = await e2eApp.request('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({ productId: 'prod-1', quantity: 2 })
    });

    assert.strictEqual(addRes.status, 200);
    const cartData = await addRes.json();
    assert.strictEqual(cartData.totalItems, 2);
    assert.strictEqual(cartData.totalPrice, 170000);
    assert.strictEqual(cartData.items[0].productId, 'prod-1');
    assert.strictEqual(cartData.items[0].quantity, 2);
  });

  await t.test('6. Coupon Application - apply HEMAT10 on cart', async () => {
    const res = await e2eApp.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'HEMAT10',
        cartTotal: 170000
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.valid, true);
    assert.strictEqual(data.coupon.code, 'HEMAT10');
    // 10% of 170,000 is 17,000
    assert.strictEqual(data.discountAmount, 17000);
    assert.strictEqual(data.finalTotal, 153000);
  });

  await t.test('7. Order Creation - create order, verify waiting status and stock deduction', async () => {
    const res = await e2eApp.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-1', quantity: 2 }],
        couponCode: 'HEMAT10',
        recipientName: 'Budi Santoso',
        paymentMethod: 'bank_transfer'
      })
    });

    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.ok(data.order, 'Order object must be returned');
    createdOrderId = data.order.id;

    // Verify initial status is menunggu_pembayaran or baru
    const validInitialStatuses = ['menunggu_pembayaran', 'baru', 'Baru'];
    assert.ok(
      validInitialStatuses.includes(data.order.status),
      `Order status must be in [${validInitialStatuses.join(', ')}], got '${data.order.status}'`
    );

    // Stock for prod-1 must be deducted by 2
    const currentProd = store.getProductById('prod-1');
    assert.strictEqual(
      currentProd.stock,
      productInitialStock - 2,
      `Stock must decrease from ${productInitialStock} to ${productInitialStock - 2}`
    );
  });

  await t.test('8. Order Cancellation & Stock Restoration - cancel newly created order', async () => {
    assert.ok(createdOrderId, 'Order ID must exist from previous step');

    const res = await e2eApp.request(`/api/orders/${createdOrderId}/cancel`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    const validCancelStatuses = ['dibatalkan', 'Dibatalkan'];
    assert.ok(
      validCancelStatuses.includes(data.order.status),
      `Cancelled order status must be 'dibatalkan', got '${data.order.status}'`
    );

    // Verify stock restoration
    const restoredProd = store.getProductById('prod-1');
    assert.strictEqual(
      restoredProd.stock,
      productInitialStock,
      `Product stock must be restored to original ${productInitialStock}`
    );
  });

  // -------------------------------------------------------------
  // SECTION 3: Admin Journey & RBAC Enforcement
  // -------------------------------------------------------------
  await t.test('9. Admin Journey - login as admin (admin / admin123)', async () => {
    const res = await e2eApp.request('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.token, 'Admin token must be returned');
    assert.strictEqual(data.user.role, 'admin');
    adminToken = data.token;
  });

  await t.test('10. Admin Summary - access /api/admin/summary with admin token', async () => {
    const res = await e2eApp.request('/api/admin/summary', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.summary, 'Summary must exist');
    assert.strictEqual(typeof data.summary.totalOrders, 'number');
    assert.strictEqual(typeof data.summary.totalRevenue, 'number');
    assert.strictEqual(typeof data.summary.totalProducts, 'number');
  });

  await t.test('11. Admin Product Restock - restock product and verify increment', async () => {
    const prod = store.getProductById('prod-1');
    const stockBefore = prod.stock;

    const res = await e2eApp.request('/api/admin/products/prod-1/restock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({ quantity: 15 })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.product.stock, stockBefore + 15);
  });

  await t.test('12. Admin Coupons Management - verify coupon list contains system coupons', async () => {
    const res = await e2eApp.request('/api/admin/coupons', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.coupons));
    const codes = data.coupons.map(c => c.code);
    assert.ok(codes.includes('HEMAT10'), 'HEMAT10 must be in coupon list');
    assert.ok(codes.includes('HEMAT50K'), 'HEMAT50K must be in coupon list');
  });

  await t.test('13. RBAC Enforcement - customer token cannot access admin endpoints (403)', async () => {
    const res = await e2eApp.request('/api/admin/summary', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.code, 'FORBIDDEN');
  });

  // -------------------------------------------------------------
  // SECTION 4: Negative Testing & Error Handling
  // -------------------------------------------------------------
  await t.test('14. Negative Auth - login as locked user terkunci returns 403', async () => {
    // When password matches seeded credential
    const res = await e2eApp.request('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
      body: JSON.stringify({ username: 'terkunci', password: 'password123' })
    });

    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.code, 'ACCOUNT_LOCKED');
  });

  await t.test('15. Negative Auth - missing or invalid Bearer token returns 401', async () => {
    // Missing token
    const resMissing = await e2eApp.request('/api/me', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });
    assert.strictEqual(resMissing.status, 401);
    const dataMissing = await resMissing.json();
    assert.strictEqual(dataMissing.code, 'UNAUTHORIZED');

    // Forged / invalid token
    const resInvalid = await e2eApp.request('/api/me', {
      method: 'GET',
      headers: {
        Authorization: 'Bearer invalid.token.signature',
        'x-session-id': sessionId
      }
    });
    assert.strictEqual(resInvalid.status, 401);
    const dataInvalid = await resInvalid.json();
    assert.strictEqual(dataInvalid.code, 'INVALID_TOKEN');
  });

  await t.test('16. Negative Coupons - non-existent coupon returns 404', async () => {
    const res = await e2eApp.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'KUPON_PALSU_XYZ',
        cartTotal: 100000
      })
    });

    assert.strictEqual(res.status, 404);
    const data = await res.json();
    assert.strictEqual(data.code, 'COUPON_NOT_FOUND');
  });

  await t.test('17. Negative Coupons - expired or inactive coupon returns error (400)', async () => {
    const res = await e2eApp.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'KADALUARSA',
        cartTotal: 100000
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.ok(
      ['COUPON_INACTIVE', 'COUPON_EXPIRED'].includes(data.code),
      `Expected coupon error code, got ${data.code}`
    );
  });

  await t.test('18. Negative Cart - adding items exceeding stock returns 400', async () => {
    const res = await e2eApp.request('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        productId: 'prod-8', // Limited stock product
        quantity: 9999
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.code, 'INSUFFICIENT_STOCK');
  });

  await t.test('19. UI credentials alignment - customer returns 200, terkunci returns 403', async () => {
    // Check 1: UI and spec state customer / rahasia123
    const customerUiRes = await e2eApp.request('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
      body: JSON.stringify({ username: 'customer', password: 'rahasia123' })
    });
    assert.strictEqual(customerUiRes.status, 200);
    const customerData = await customerUiRes.json();
    assert.strictEqual(customerData.user.username, 'customer');
    assert.strictEqual(customerData.user.role, 'customer');

    // Check 2: UI states terkunci / rahasia123
    const lockedUiRes = await e2eApp.request('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
      body: JSON.stringify({ username: 'terkunci', password: 'rahasia123' })
    });
    assert.strictEqual(lockedUiRes.status, 403);
    const lockedErr = await lockedUiRes.json();
    assert.strictEqual(lockedErr.code, 'ACCOUNT_LOCKED');
  });

  await t.test('20. Light-only theme & Full/Lite display mode toggle verification', async () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'public/pg.css'), 'utf8');
    assert.ok(css.includes('color-scheme: light only;'), 'pg.css must enforce light-only color-scheme');
    assert.ok(!css.includes('prefers-color-scheme: dark'), 'pg.css must not include dark mode media queries');
    assert.ok(css.includes('html[data-mode="lite"]'), 'pg.css must define Lite mode overrides');

    const navJs = fs.readFileSync(path.join(process.cwd(), 'public/pg-nav.js'), 'utf8');
    assert.ok(!navJs.includes('${modeSwitchMarkup()}'), 'pg-nav.js must not render Full/Lite toggle in Playground subpage header');

    const kitJs = fs.readFileSync(path.join(process.cwd(), 'public/app-kit.js'), 'utf8');
    assert.ok(!kitJs.includes('pg.modeSwitchMarkup'), 'app-kit.js must not render Full/Lite toggle inside TokoQA header');

    const htmlPages = ['index.html', 'arena.html', 'shop.html', 'mulai.html', 'api.html', 'spec.html'];
    for (const file of htmlPages) {
      const content = fs.readFileSync(path.join(process.cwd(), 'public', file), 'utf8');
      assert.ok(content.includes('<meta name="color-scheme" content="light">'), `${file} must declare light color-scheme meta`);
    }

    const indexHtml = fs.readFileSync(path.join(process.cwd(), 'public/index.html'), 'utf8');
    assert.ok(indexHtml.includes('<html lang="en">'), 'index.html must default to English (lang="en")');
    assert.ok(indexHtml.includes('data-testid="mode-full"'), 'index.html must render Full mode toggle');
    assert.ok(indexHtml.includes('data-testid="mode-lite"'), 'index.html must render Lite mode toggle');
    assert.ok(indexHtml.includes('id="view-full"'), 'index.html must contain #view-full');
    assert.ok(indexHtml.includes('id="view-lite"'), 'index.html must contain #view-lite');
    assert.ok(indexHtml.includes('data-set-mode="full"'), 'index.html Lite view must provide inline link back to Full view');
    assert.ok(navJs.includes('data-testid="lang-en"'), 'pg-nav.js must render EN language toggle');
    assert.ok(navJs.includes('data-testid="lang-id"'), 'pg-nav.js must render ID language toggle');
    assert.ok(navJs.includes("return 'en';"), 'pg-nav.js must default language to English');
    assert.ok(kitJs.includes('pg.langSwitchMarkup'), 'app-kit.js must render EN/ID toggle inside TokoQA header');
  });

  await t.test('21. Playwright Academy & playwright.tiyurlab.com subdomain routing verification', async () => {
    const academyFiles = [
      { path: '/academy/index.html', ct: 'text/html' },
      { path: '/academy/module.html', ct: 'text/html' },
      { path: '/academy/cheatsheet.html', ct: 'text/html' },
      { path: '/academy/academy.css', ct: 'text/css' },
      { path: '/academy/academy.js', ct: 'javascript' },
      { path: '/academy/curriculum.js', ct: 'javascript' },
      { path: '/academy/modules-detail.js', ct: 'javascript' },
    ];
    for (const f of academyFiles) {
      const res = await e2eApp.request(f.path);
      assert.strictEqual(res.status, 200, `Expected 200 OK for ${f.path}`);
      assert.ok((res.headers.get('content-type') || '').includes(f.ct), `Unexpected content-type for ${f.path}`);
    }

    // Verify curriculum + modules-detail runtime objects (catches duplicate key collisions!)
    const vm = await import('node:vm');
    const currSrc = fs.readFileSync(path.join(process.cwd(), 'public/academy/curriculum.js'), 'utf8');
    const detailSrc = fs.readFileSync(path.join(process.cwd(), 'public/academy/modules-detail.js'), 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(currSrc, sandbox);
    vm.runInNewContext(detailSrc, sandbox);
    const acData = sandbox.window.ACADEMY_DATA;
    assert.strictEqual(acData.phases.length, 4, 'Must have 4 phases');
    assert.strictEqual(acData.modules.length, 17, 'Must have 17 modules');
    assert.strictEqual(acData.cheatsheet.length, 8, 'Must have 8 cheatsheet sections');
    for (const p of acData.phases) {
      assert.strictEqual(typeof p.slug, 'string', 'Phase slug must be a string');
      const phaseMods = acData.modules.filter((m) => m.phase === p.slug);
      assert.ok(phaseMods.length > 0, `Phase ${p.slug} must have at least 1 module`);
    }
    for (let i = 1; i <= 17; i++) {
      const slug = `m${String(i).padStart(2, '0')}`;
      const mod = acData.modules.find((m) => m.slug === slug);
      assert.ok(mod, `Runtime ACADEMY_DATA missing module ${slug}`);
      assert.ok(mod.en?.title && mod.id?.title, `Module ${slug} must have EN and ID titles`);
      assert.ok(Array.isArray(mod.sections) && mod.sections.length > 0, `Module ${slug} must have enriched sections`);
      assert.ok(Array.isArray(mod.exercises) && mod.exercises.length > 0, `Module ${slug} must have exercises`);
    }
    const m17 = acData.modules.find((m) => m.slug === 'm17');
    assert.strictEqual(m17.reviewChecklist.en.length, 12, 'm17 must have 12 EN review checklist items');
    assert.ok(!/klinikqa|perpusqa/i.test(currSrc + detailSrc), 'Curriculum must not reference KlinikQA or PerpusQA');

    // Verify Host: playwright.tiyurlab.com routes to Academy
    const subRes = await e2eApp.request('/', { headers: { host: 'playwright.tiyurlab.com' } });
    assert.strictEqual(subRes.status, 302);
    assert.strictEqual(subRes.headers.get('location'), '/academy/');

    // Verify Host: tiyurlab.com serves main homepage (200 OK)
    const mainRes = await e2eApp.request('/', { headers: { host: 'tiyurlab.com' } });
    assert.strictEqual(mainRes.status, 200);
    const mainHtml = await mainRes.text();
    assert.ok(mainHtml.includes('Tio Anggie Hizbullah'));

    // Verify /m/m04, /cheatsheet, /playwright aliases
    const modRes = await e2eApp.request('/m/m04');
    assert.strictEqual(modRes.status, 302);
    assert.strictEqual(modRes.headers.get('location'), '/academy/module.html?id=m04');

    const csRes = await e2eApp.request('/cheatsheet');
    assert.strictEqual(csRes.status, 302);
    assert.strictEqual(csRes.headers.get('location'), '/academy/cheatsheet.html');

    const pwRes = await e2eApp.request('/playwright');
    assert.strictEqual(pwRes.status, 302);
    assert.strictEqual(pwRes.headers.get('location'), '/academy/');

    // Verify Host: playground.tiyurlab.com routes to /playground.html & static 404/robots/sitemap exist
    const pgHostRes = await e2eApp.request('/', { headers: { host: 'playground.tiyurlab.com' } });
    assert.strictEqual(pgHostRes.status, 302);
    assert.strictEqual(pgHostRes.headers.get('location'), '/playground.html');

    for (const p of ['/playground.html', '/404.html', '/robots.txt', '/sitemap.xml']) {
      const r = await e2eApp.request(p);
      assert.strictEqual(r.status, 200, `Expected 200 OK for ${p}`);
    }
  });
});
