import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('Coupons API & Validation Suite', async (t) => {
  const sessionId = 'test-coupons-session';

  await t.test('GET /api/coupons - returns list of active coupons and excludes expired', async () => {
    const res = await app.request('/api/coupons', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.coupons));
    const codes = data.coupons.map((c) => c.code);
    assert.ok(codes.includes('HEMAT10'), 'Must include active coupon HEMAT10');
    assert.ok(codes.includes('HEMAT50K'), 'Must include active coupon HEMAT50K');
    assert.ok(!codes.includes('KADALUARSA'), 'Must not include expired coupon KADALUARSA');
  });

  await t.test('POST /api/coupons/apply - percentage coupon HEMAT10 applies discount capped at maxDiscount', async () => {
    // HEMAT10: 10% min 50000, maxDiscount 25000
    // Total 100000 -> 10% is 10000 (< 25000 cap)
    const res1 = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'HEMAT10',
        cartTotal: 100000
      })
    });

    assert.strictEqual(res1.status, 200);
    const data1 = await res1.json();
    assert.strictEqual(data1.valid, true);
    assert.strictEqual(data1.discountAmount, 10000);
    assert.strictEqual(data1.finalTotal, 90000);

    // Total 500000 -> 10% is 50000 (> 25000 cap), so discount should be 25000
    const res2 = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'HEMAT10',
        cartTotal: 500000
      })
    });

    assert.strictEqual(res2.status, 200);
    const data2 = await res2.json();
    assert.strictEqual(data2.discountAmount, 25000);
    assert.strictEqual(data2.finalTotal, 475000);
  });

  await t.test('POST /api/coupons/apply - fixed coupon HEMAT50K applies Rp 50.000 discount', async () => {
    // HEMAT50K: fixed 50000, minPurchase 200000
    const res = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'HEMAT50K',
        cartTotal: 250000
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.valid, true);
    assert.strictEqual(data.discountAmount, 50000);
    assert.strictEqual(data.finalTotal, 200000);
  });

  await t.test('POST /api/coupons/apply - fails when minPurchase not met', async () => {
    // HEMAT50K: minPurchase 200000, but cart is 150000
    const res = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'HEMAT50K',
        cartTotal: 150000
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.code, 'MIN_PURCHASE_NOT_MET');
  });

  await t.test('POST /api/coupons/apply - fails for expired coupon KADALUARSA', async () => {
    const res = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'KADALUARSA',
        cartTotal: 50000
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.ok(data.code === 'COUPON_EXPIRED' || data.code === 'COUPON_INACTIVE');
  });

  await t.test('POST /api/coupons/apply - returns 404 for unknown coupon', async () => {
    const res = await app.request('/api/coupons/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'BUKAN_KUPON',
        cartTotal: 100000
      })
    });

    assert.strictEqual(res.status, 404);
    const data = await res.json();
    assert.strictEqual(data.code, 'COUPON_NOT_FOUND');
  });

  await t.test('POST /api/admin/coupons - rejects percentage discount > 100 (400)', async () => {
    const adminLoginRes = await app.request('/api/login', {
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
    const { token } = await adminLoginRes.json();

    const res = await app.request('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        code: 'DISKON_LEBAY',
        type: 'percentage',
        discount: 150
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.code, 'INVALID_DISCOUNT');
  });
});
