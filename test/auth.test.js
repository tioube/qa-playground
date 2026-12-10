import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('Auth API & RBAC Suite', async (t) => {
  const sessionId = 'test-auth-session';

  await t.test('POST /api/login - succeeds with valid customer credentials', async () => {
    const res = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'budi',
        password: 'password123'
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.token, 'Must return JWT token');
    assert.strictEqual(data.user.username, 'budi');
    assert.strictEqual(data.user.role, 'customer');
  });

  await t.test('POST /api/login - fails with invalid password (401)', async () => {
    const res = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'budi',
        password: 'wrongpassword'
      })
    });

    assert.strictEqual(res.status, 401);
    const data = await res.json();
    assert.strictEqual(data.code, 'INVALID_CREDENTIALS');
  });

  await t.test('POST /api/login - locked user terkunci returns 403', async () => {
    const res = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'terkunci',
        password: 'password123'
      })
    });

    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.strictEqual(data.code, 'ACCOUNT_LOCKED');
  });

  await t.test('GET /api/me - returns 401 without Bearer token', async () => {
    const res = await app.request('/api/me', {
      method: 'GET',
      headers: {
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 401);
    const data = await res.json();
    assert.strictEqual(data.code, 'UNAUTHORIZED');
  });

  await t.test('GET /api/me - returns user profile with valid Bearer token', async () => {
    // 1. Login to obtain token
    const loginRes = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'budi',
        password: 'password123'
      })
    });
    const { token } = await loginRes.json();

    // 2. Fetch /api/me
    const meRes = await app.request('/api/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(meRes.status, 200);
    const meData = await meRes.json();
    assert.strictEqual(meData.user.username, 'budi');
    assert.strictEqual(meData.user.role, 'customer');
    assert.strictEqual(meData.username, 'budi');
    assert.strictEqual(meData.role, 'customer');
    assert.strictEqual(meData.name, 'Budi Santoso');
  });

  await t.test('RBAC - customer token accessing /api/admin/summary returns 403 FORBIDDEN', async () => {
    const loginRes = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'budi',
        password: 'password123'
      })
    });
    const { token } = await loginRes.json();

    const adminRes = await app.request('/api/admin/summary', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(adminRes.status, 403);
    const data = await adminRes.json();
    assert.strictEqual(data.code, 'FORBIDDEN');
  });

  await t.test('RBAC - admin token accessing /api/admin/summary returns 200', async () => {
    const loginRes = await app.request('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    });
    const { token } = await loginRes.json();

    const adminRes = await app.request('/api/admin/summary', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(adminRes.status, 200);
    const data = await adminRes.json();
    assert.ok(data.summary);
    assert.strictEqual(typeof data.summary.totalProducts, 'number');

    // Test GET /api/admin/products
    const prodRes = await app.request('/api/admin/products', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });
    assert.strictEqual(prodRes.status, 200);
    const prodData = await prodRes.json();
    assert.ok(Array.isArray(prodData.products));

    // Test GET /api/admin/coupons/:code & PATCH /api/admin/coupons/:code
    const coupRes = await app.request('/api/admin/coupons/HEMAT10', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      }
    });
    assert.strictEqual(coupRes.status, 200);

    const patchCoup = await app.request('/api/admin/coupons/HEMAT10', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({ description: 'Diskon 10% update' })
    });
    assert.strictEqual(patchCoup.status, 200);
  });
});
