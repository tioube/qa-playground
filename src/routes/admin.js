import { Hono } from 'hono';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { normalizeOrder } from './orders.js';

export const adminRoutes = new Hono();

// Apply auth & admin check to all admin routes
adminRoutes.use('*', authenticate, requireAdmin);

// GET /api/admin/summary
adminRoutes.get('/summary', async (c) => {
  const store = c.get('store');
  const summary = store.getAdminSummary();
  return c.json({
    summary
  });
});

// GET /api/admin/orders
adminRoutes.get('/orders', async (c) => {
  const store = c.get('store');
  const { status, userId } = c.req.query();
  const rawOrders = store.getOrders(userId || null, status || null);
  const orders = rawOrders.map(normalizeOrder);
  return c.json({
    total: orders.length,
    data: orders,
    orders
  });
});

// GET /api/admin/orders/:id
adminRoutes.get('/orders/:id', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const raw = store.getOrderById(id);

  if (!raw) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  const order = normalizeOrder(raw);
  return c.json({
    ...order,
    order
  });
});

// Helper for Updating Order Status
async function handleUpdateOrderStatus(c) {
  const store = c.get('store');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));
  const rawStatus = body.status;

  const validStatuses = ['menunggu_pembayaran', 'baru', 'diproses', 'dikirim', 'selesai', 'dibatalkan'];
  const lower = rawStatus ? String(rawStatus).toLowerCase() : '';
  if (!lower || !validStatuses.includes(lower)) {
    return c.json(
      {
        error: `Status tidak valid. Pilihan: ${validStatuses.join(', ')}`,
        code: 'INVALID_STATUS'
      },
      400
    );
  }

  const existingOrder = store.getOrderById(id);
  if (!existingOrder) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  let updated;
  if (lower === 'dibatalkan') {
    updated = store.cancelOrder(id, body.reason, 'admin');
  } else {
    updated = store.updateOrderStatus(id, lower);
  }

  const normalized = normalizeOrder(updated);

  return c.json({
    message: `Status pesanan berhasil diperbarui menjadi '${rawStatus}'`,
    ...normalized,
    order: normalized
  });
}

// POST /api/admin/orders/:id/status & PATCH /api/admin/orders/:id
adminRoutes.post('/orders/:id/status', handleUpdateOrderStatus);
adminRoutes.patch('/orders/:id', handleUpdateOrderStatus);

// GET /api/admin/products
adminRoutes.get('/products', async (c) => {
  const store = c.get('store');
  const data = store.getProducts({ limit: 1000 });
  return c.json({
    products: data.products,
    total: data.total
  });
});

// POST /api/admin/products/:id/restock
adminRoutes.post('/products/:id/restock', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));
  const quantity = Number(body.quantity);

  if (!quantity || Number.isNaN(quantity) || quantity <= 0) {
    return c.json(
      {
        error: 'Jumlah restock harus berupa angka bulat positif lebih besar dari 0',
        code: 'INVALID_QUANTITY'
      },
      400
    );
  }

  const updatedProduct = store.restockProduct(id, quantity);
  if (!updatedProduct) {
    return c.json(
      {
        error: 'Produk tidak ditemukan',
        code: 'PRODUCT_NOT_FOUND'
      },
      404
    );
  }

  return c.json({
    message: `Berhasil menambahkan ${quantity} stok untuk produk '${updatedProduct.name}'`,
    product: updatedProduct
  });
});

// GET /api/admin/coupons
adminRoutes.get('/coupons', async (c) => {
  const store = c.get('store');
  const coupons = store.getCoupons();
  return c.json({
    coupons,
    total: coupons.length
  });
});

// GET /api/admin/coupons/:code
adminRoutes.get('/coupons/:code', async (c) => {
  const store = c.get('store');
  const code = c.req.param('code');
  const coupon = store.getCouponByCode(code);

  if (!coupon) {
    return c.json({ error: 'Kupon tidak ditemukan', code: 'COUPON_NOT_FOUND' }, 404);
  }

  return c.json({ coupon });
});

// POST /api/admin/coupons
adminRoutes.post('/coupons', async (c) => {
  const store = c.get('store');
  const body = await c.req.json().catch(() => ({}));
  const { code, type, discount, minPurchase, maxDiscount, expiresAt, isActive, description } = body;

  if (!code || typeof code !== 'string' || code.trim() === '') {
    return c.json(
      {
        error: 'Kode kupon wajib diisi',
        code: 'MISSING_CODE'
      },
      400
    );
  }

  if (discount === undefined || Number.isNaN(Number(discount)) || Number(discount) <= 0) {
    return c.json(
      {
        error: 'Nilai diskon harus berupa angka lebih besar dari 0',
        code: 'INVALID_DISCOUNT'
      },
      400
    );
  }

  const couponType = type === 'fixed' ? 'fixed' : 'percentage';
  const discountVal = Number(discount);
  if (couponType === 'percentage' && discountVal > 100) {
    return c.json(
      {
        error: 'Diskon persentase tidak boleh melebihi 100%',
        code: 'INVALID_DISCOUNT'
      },
      400
    );
  }

  try {
    const coupon = store.addCoupon({
      code: code.trim().toUpperCase(),
      type: couponType,
      discount: discountVal,
      minPurchase: Number(minPurchase) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      expiresAt,
      isActive: isActive !== false,
      description: description || ''
    });

    return c.json(
      {
        message: 'Kupon promo berhasil dibuat',
        coupon
      },
      201
    );
  } catch (err) {
    return c.json(
      {
        error: err.message,
        code: 'COUPON_CREATION_FAILED'
      },
      400
    );
  }
});

// PATCH /api/admin/coupons/:code
adminRoutes.patch('/coupons/:code', async (c) => {
  const store = c.get('store');
  const code = c.req.param('code');
  const body = await c.req.json().catch(() => ({}));

  try {
    const updated = store.updateCoupon(code, body);
    if (!updated) {
      return c.json({ error: 'Kupon tidak ditemukan', code: 'COUPON_NOT_FOUND' }, 404);
    }
    return c.json({
      message: `Kupon '${code.toUpperCase()}' berhasil diperbarui`,
      coupon: updated
    });
  } catch (err) {
    return c.json({ error: err.message, code: 'COUPON_UPDATE_FAILED' }, 400);
  }
});

// DELETE /api/admin/coupons/:code
adminRoutes.delete('/coupons/:code', async (c) => {
  const store = c.get('store');
  const code = c.req.param('code');

  const deleted = store.deleteCoupon(code);
  if (!deleted) {
    return c.json(
      {
        error: 'Kupon tidak ditemukan',
        code: 'COUPON_NOT_FOUND'
      },
      404
    );
  }

  return c.json({
    message: `Kupon '${code.toUpperCase()}' berhasil dihapus`
  });
});
