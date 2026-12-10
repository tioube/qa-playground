import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { getSessionStore } from '../src/data/store.js';

test('TokoQA Order Lifecycle & Stock Suite', async (t) => {
  const sessionId = 'test-orders-session';
  const store = getSessionStore(sessionId);
  store.reset();

  let createdOrderId = null;
  let adminToken = null;

  // Obtain admin token for admin operations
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
  const adminLoginData = await adminLoginRes.json();
  adminToken = adminLoginData.token;

  await t.test('POST /api/orders - successfully creates order and deducts product stock', async () => {
    // prod-1 initial stock is 25
    const initialProduct = store.getProductById('prod-1');
    const initialStock = initialProduct.stock;
    assert.strictEqual(initialStock, 25);

    const res = await app.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-1', quantity: 3 }],
        recipientName: 'Budi Santoso',
        couponCode: 'HEMAT10',
        paymentMethod: 'bank_transfer'
      })
    });

    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.ok(data.order);
    assert.strictEqual(data.order.status, 'menunggu_pembayaran');
    createdOrderId = data.order.id;

    // Verify stock was deducted by 3
    const updatedProduct = store.getProductById('prod-1');
    assert.strictEqual(updatedProduct.stock, initialStock - 3);
  });

  await t.test('POST /api/orders - rejects invalid non-positive integer quantity (400)', async () => {
    const resZero = await app.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-1', quantity: 0 }]
      })
    });
    assert.strictEqual(resZero.status, 400);
    const dataZero = await resZero.json();
    assert.strictEqual(dataZero.code, 'INVALID_QUANTITY');

    const resNegative = await app.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-1', quantity: -5 }]
      })
    });
    assert.strictEqual(resNegative.status, 400);
    const dataNegative = await resNegative.json();
    assert.strictEqual(dataNegative.code, 'INVALID_QUANTITY');
  });

  await t.test('POST /api/orders - fails when quantity exceeds available stock', async () => {
    const res = await app.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-8', quantity: 999 }]
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.code, 'INSUFFICIENT_STOCK');
  });

  await t.test('POST /api/orders/:id/pay - transitions to diproses', async () => {
    assert.ok(createdOrderId, 'Requires order from previous test');

    const res = await app.request(`/api/orders/${createdOrderId}/pay`, {
      method: 'POST',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.order.status, 'diproses');
  });

  await t.test('POST /api/orders/:id/ship - rejects unauthenticated request (401)', async () => {
    const res = await app.request(`/api/orders/${createdOrderId}/ship`, {
      method: 'POST',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/orders/:id/ship - transitions to dikirim with admin token', async () => {
    const res = await app.request(`/api/orders/${createdOrderId}/ship`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.order.status, 'dikirim');
  });

  await t.test('POST /api/orders/:id/complete - transitions to selesai with admin token', async () => {
    const res = await app.request(`/api/orders/${createdOrderId}/complete`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'x-session-id': sessionId
      }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.order.status, 'selesai');
  });

  await t.test('POST /api/orders/:id/cancel - cancels order and restores product stock', async () => {
    // 1. Create a fresh order for cancellation
    const product = store.getProductById('prod-4'); // tumbler stock: 30
    const stockBefore = product.stock;

    const createRes = await app.request('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        items: [{ productId: 'prod-4', quantity: 5 }]
      })
    });

    const createData = await createRes.json();
    const cancelOrderId = createData.order.id;

    // Stock should be deducted
    assert.strictEqual(store.getProductById('prod-4').stock, stockBefore - 5);

    // 2. Cancel order
    const cancelRes = await app.request(`/api/orders/${cancelOrderId}/cancel`, {
      method: 'POST',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(cancelRes.status, 200);
    const cancelData = await cancelRes.json();
    assert.strictEqual(cancelData.order.status, 'dibatalkan');

    // 3. Stock must be restored!
    assert.strictEqual(store.getProductById('prod-4').stock, stockBefore);
  });
});
