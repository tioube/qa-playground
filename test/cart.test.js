import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

test('TokoQA Cart API Suite', async (t) => {
  const sessionId = 'test-cart-session';

  // Clear cart before testing
  await app.request('/api/cart', {
    method: 'DELETE',
    headers: { 'x-session-id': sessionId }
  });

  await t.test('GET /api/cart - initially returns empty cart', async () => {
    const res = await app.request('/api/cart', {
      method: 'GET',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.totalItems, 0);
    assert.strictEqual(data.totalPrice, 0);
    assert.strictEqual(data.items.length, 0);
  });

  await t.test('POST /api/cart/items - adds item to cart and calculates subtotal', async () => {
    const res = await app.request('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        productId: 'prod-1', // Kopi Arabika Gayo price 85000
        quantity: 2
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.totalItems, 2);
    assert.strictEqual(data.totalPrice, 170000);
    assert.strictEqual(data.items.length, 1);
    assert.strictEqual(data.items[0].productId, 'prod-1');
  });

  await t.test('OpenAPI Spec Aliases: POST /api/cart, PATCH /api/cart/:id, DELETE /api/cart/:id', async () => {
    // 1. POST /api/cart with { productId, qty }
    const postRes = await app.request('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        productId: 'prod-4',
        qty: 1
      })
    });
    assert.strictEqual(postRes.status, 200);

    // 2. PATCH /api/cart/prod-4 with { qty: 2 }
    const patchRes = await app.request('/api/cart/prod-4', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        qty: 2
      })
    });
    assert.strictEqual(patchRes.status, 200);

    // 3. DELETE /api/cart/prod-4
    const delRes = await app.request('/api/cart/prod-4', {
      method: 'DELETE',
      headers: { 'x-session-id': sessionId }
    });
    assert.strictEqual(delRes.status, 200);
    const delData = await delRes.json();
    assert.ok(!delData.items.some((i) => i.productId === 'prod-4'));
  });

  await t.test('POST /api/cart/items - returns 400 when exceeding product stock', async () => {
    // prod-8 has stock: 5
    const res = await app.request('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        productId: 'prod-8',
        quantity: 999
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.code, 'INSUFFICIENT_STOCK');
  });

  await t.test('PUT /api/cart/items/:productId - updates item quantity', async () => {
    const res = await app.request('/api/cart/items/prod-1', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        quantity: 3
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.totalItems, 3);
    assert.strictEqual(data.totalPrice, 255000); // 85000 * 3
  });

  await t.test('PUT /api/cart/items/:productId with qty 0 - removes item from cart', async () => {
    const res = await app.request('/api/cart/items/prod-1', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        quantity: 0
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.totalItems, 0);
    assert.strictEqual(data.totalPrice, 0);
  });

  await t.test('DELETE /api/cart - empties cart completely', async () => {
    // Add item first
    await app.request('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId
      },
      body: JSON.stringify({
        productId: 'prod-3',
        quantity: 2
      })
    });

    // Clear
    const res = await app.request('/api/cart', {
      method: 'DELETE',
      headers: { 'x-session-id': sessionId }
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.totalItems, 0);
    assert.strictEqual(data.items.length, 0);
  });
});
