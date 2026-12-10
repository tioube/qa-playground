import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('Utility Endpoints & Products API Suite', async (t) => {
  const sessionId = 'test-utils-session';

  await t.test('GET /api/health - returns status ok', async () => {
    const res = await app.request('/api/health');
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'ok');
    assert.strictEqual(data.version, '1.0.0');
  });

  await t.test('GET /download/laporan.csv - returns text/csv attachment with valid headers and rows', async () => {
    const res = await app.request('/download/laporan.csv', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    assert.ok(res.headers.get('content-type')?.includes('text/csv'));
    assert.ok(res.headers.get('content-disposition')?.includes('attachment; filename="laporan-penjualan.csv"'));

    const text = await res.text();
    assert.ok(text.includes('Order ID,Tanggal,Pelanggan'));
  });

  await t.test('GET /api/slow - completes and reports simulated delay', async () => {
    const start = Date.now();
    const res = await app.request('/api/slow?delay=150');
    const elapsed = Date.now() - start;

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'ok');
    assert.strictEqual(data.delayedMs, 150);
    assert.ok(elapsed >= 140, 'Should take at least ~150ms');
  });

  await t.test('GET /api/products - returns list of 8 products', async () => {
    const res = await app.request('/api/products', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.total, 8);
    assert.strictEqual(data.products.length, 8);
  });

  await t.test('GET /api/products/:id - returns product details and reviews', async () => {
    const res = await app.request('/api/products/prod-1', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.product.id, 'prod-1');
    assert.ok(Array.isArray(data.reviews));
  });

  await t.test('GET /api/products/:id/reviews - returns product reviews with total and average', async () => {
    // Test with full ID 'prod-3'
    const res1 = await app.request('/api/products/prod-3/reviews', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res1.status, 200);
    const data1 = await res1.json();
    assert.strictEqual(typeof data1.total, 'number');
    assert.strictEqual(typeof data1.average, 'number');
    assert.ok(Array.isArray(data1.reviews));
    assert.ok(Array.isArray(data1.data));

    // Test with flexible number ID '3'
    const res2 = await app.request('/api/products/3/reviews', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });
    assert.strictEqual(res2.status, 200);
    const data2 = await res2.json();
    assert.strictEqual(data2.total, data1.total);

    // Test with non-existent product ID
    const res404 = await app.request('/api/products/prod-9999/reviews', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });
    assert.strictEqual(res404.status, 404);
  });

  await t.test('POST /api/session/reset - resets session store to default seed state', async () => {
    const res = await app.request('/api/session/reset', {
      method: 'POST',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.sessionId, sessionId);
  });
});
