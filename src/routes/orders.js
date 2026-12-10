import { Hono } from 'hono';
import { optionalAuthenticate, authenticate, requireRole } from '../middleware/auth.js';

export const orderRoutes = new Hono();

const requireAdmin = requireRole(['admin']);

orderRoutes.use('*', optionalAuthenticate);

function getOrderUserId(c) {
  const user = c.get('user');
  if (user && user.id) return user.id;
  const customId = c.req.header('x-user-id') || c.req.query('userId');
  return customId || 'user-budi';
}

export function formatStatus(status) {
  if (!status) return 'Baru';
  const s = String(status).toLowerCase();
  if (s === 'menunggu_pembayaran' || s === 'baru') return 'Baru';
  if (s === 'diproses') return 'Diproses';
  if (s === 'dikirim') return 'Dikirim';
  if (s === 'selesai') return 'Selesai';
  if (s === 'dibatalkan') return 'Dibatalkan';
  return status;
}

export function normalizeOrder(o) {
  if (!o) return o;
  const status = formatStatus(o.status);
  const items = (o.items || []).map((i) => {
    const qty = Number(i.qty !== undefined ? i.qty : (i.quantity !== undefined ? i.quantity : 1));
    const price = Number(i.price || 0);
    const subtotal = Number(i.subtotal !== undefined ? i.subtotal : (price * qty));
    return {
      ...i,
      productId: i.productId ?? i.id,
      name: i.name || 'Produk',
      price,
      qty,
      quantity: qty,
      subtotal
    };
  });

  const totalQty = o.totalQty ?? items.reduce((s, i) => s + (i.qty || 1), 0);
  const subtotal = Number(o.subtotal !== undefined ? o.subtotal : items.reduce((s, i) => s + (i.subtotal || 0), 0));
  const shippingFee = Number(o.shippingFee !== undefined ? o.shippingFee : 0);
  const shipping = o.shipping || (shippingFee > 0 ? 'express' : 'reguler');
  const shippingLabel = o.shippingLabel || (shipping === 'express' ? 'Express' : 'Reguler');
  const shippingEta = o.shippingEta || (shipping === 'express' ? '1 hari kerja' : '3 sampai 5 hari kerja');
  const discount = Number(o.discount !== undefined ? o.discount : (o.discountAmount || 0));
  const coupon = o.coupon || o.couponCode || null;
  const total = Number(o.total !== undefined ? o.total : Math.max(0, subtotal - discount + shippingFee));
  const payment = o.payment || o.paymentMethod || 'transfer';

  const recipientName = o.recipientName || o.shippingAddress?.recipientName || o.name || 'Pelanggan';
  const phone = o.phone || o.shippingAddress?.phone || '';
  const address = o.address || (typeof o.shippingAddress === 'string' ? o.shippingAddress : ([o.shippingAddress?.addressLine, o.shippingAddress?.city, o.shippingAddress?.postalCode].filter(Boolean).join(', '))) || 'Alamat Penerima';

  const STATUS_FLOW = ['Baru', 'Diproses', 'Dikirim', 'Selesai'];
  const curIdx = STATUS_FLOW.indexOf(status);
  const history = (o.history && o.history.length > 0) ? o.history : [
    { status: 'Baru', at: o.createdAt || new Date().toISOString(), by: o.username || 'customer' },
    ...(curIdx >= 1 ? [{ status: 'Diproses', at: o.updatedAt || o.createdAt || new Date().toISOString(), by: 'admin' }] : []),
    ...(curIdx >= 2 ? [{ status: 'Dikirim', at: o.updatedAt || o.createdAt || new Date().toISOString(), by: 'admin' }] : []),
    ...(curIdx >= 3 ? [{ status: 'Selesai', at: o.updatedAt || o.createdAt || new Date().toISOString(), by: 'admin' }] : []),
    ...(status === 'Dibatalkan' ? [{ status: 'Dibatalkan', at: o.updatedAt || o.createdAt || new Date().toISOString(), by: o.cancelledBy || 'customer' }] : [])
  ];

  return {
    ...o,
    id: o.id,
    userId: o.userId,
    username: o.username || (o.userId === 'user-customer' ? 'customer' : (o.userId === 'user-budi' ? 'budi' : 'customer')),
    status,
    createdAt: o.createdAt || new Date().toISOString(),
    updatedAt: o.updatedAt || o.createdAt || new Date().toISOString(),
    items,
    totalQty,
    subtotal,
    shipping,
    shippingFee,
    shippingLabel,
    shippingEta,
    discount,
    discountAmount: discount,
    coupon,
    couponCode: coupon,
    total,
    payment,
    paymentMethod: payment,
    name: recipientName,
    recipientName,
    phone,
    address,
    history,
    cancelledBy: o.cancelledBy || null,
    cancelReason: o.cancelReason || null
  };
}

// GET /api/orders
orderRoutes.get('/', async (c) => {
  const store = c.get('store');
  const user = c.get('user');
  const status = c.req.query('status');

  // If admin, can view all orders or filter by user; if customer, view own orders
  const userId = user && user.role === 'admin' ? c.req.query('userId') || null : getOrderUserId(c);

  const rawOrders = store.getOrders(userId, status);
  const orders = rawOrders.map(normalizeOrder);
  return c.json({
    total: orders.length,
    data: orders,
    orders
  });
});

// GET /api/orders/:id
orderRoutes.get('/:id', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const rawOrder = store.getOrderById(id);

  if (!rawOrder) {
    return c.json(
      {
        error: 'Pesanan tidak ditemukan',
        code: 'ORDER_NOT_FOUND'
      },
      404
    );
  }

  const order = normalizeOrder(rawOrder);
  return c.json({
    ...order,
    order
  });
});

// POST /api/orders (Create Order / Checkout)
orderRoutes.post('/', async (c) => {
  const store = c.get('store');
  const userId = getOrderUserId(c);
  const user = c.get('user');
  const body = await c.req.json().catch(() => ({}));

  let items = body.items;

  // If items not provided in body, fallback to user's cart
  if (!items || !Array.isArray(items) || items.length === 0) {
    const cart = store.getCart(userId);
    if (!cart.items || cart.items.length === 0) {
      return c.json(
        {
          error: 'Keranjang belanja kosong atau daftar item tidak disediakan',
          code: 'EMPTY_CART'
        },
        400
      );
    }
    items = cart.items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity
    }));
  }

  // Validate item format and quantity
  for (const item of items) {
    if (!item || !item.productId) {
      return c.json(
        {
          error: 'Setiap item pesanan harus memiliki productId',
          code: 'INVALID_ITEM'
        },
        400
      );
    }
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      return c.json(
        {
          error: 'Kuantitas produk harus berupa bilangan bulat positif lebih besar dari 0',
          code: 'INVALID_QUANTITY'
        },
        400
      );
    }
  }

  try {
    let shippingAddress = body.shippingAddress;
    if (!shippingAddress && body.addressId) {
      const matchedAddr = store.getAddressById(userId, body.addressId);
      if (matchedAddr) {
        shippingAddress = {
          recipientName: matchedAddr.recipient || matchedAddr.recipientName,
          phone: matchedAddr.phone,
          addressLine: matchedAddr.street || matchedAddr.addressLine,
          city: matchedAddr.city,
          postalCode: matchedAddr.postalCode
        };
      }
    }

    const order = store.createOrder({
      userId,
      items,
      recipientName: (shippingAddress && shippingAddress.recipientName) || body.recipientName || user?.name || 'Pelanggan TokoQA',
      shippingAddress: shippingAddress || {
        recipientName: body.recipientName || user?.name || 'Pelanggan TokoQA',
        phone: body.phone || '081234567890',
        addressLine: body.addressLine || 'Jl. Sudirman No. 45',
        city: body.city || 'Jakarta Selatan',
        postalCode: body.postalCode || '12190'
      },
      couponCode: body.couponCode || body.coupon,
      paymentMethod: body.paymentMethod || body.payment || 'bank_transfer',
      shipping: body.shipping || 'reguler'
    });

    return c.json(
      {
        message: 'Pesanan berhasil dibuat',
        ...order,
        order
      },
      201
    );
  } catch (err) {
    if (err.message === 'INVALID_QUANTITY') {
      return c.json(
        {
          error: 'Kuantitas produk harus berupa bilangan bulat positif lebih besar dari 0',
          code: 'INVALID_QUANTITY'
        },
        400
      );
    }
    if (err.message.startsWith('INSUFFICIENT_STOCK')) {
      return c.json(
        {
          error: `Stok produk tidak mencukupi: ${err.message.replace('INSUFFICIENT_STOCK:', '')}`,
          code: 'INSUFFICIENT_STOCK'
        },
        400
      );
    }
    if (err.message.startsWith('PROD_NOT_FOUND')) {
      return c.json(
        {
          error: 'Produk dalam pesanan tidak ditemukan',
          code: 'PRODUCT_NOT_FOUND'
        },
        404
      );
    }
    return c.json(
      {
        error: err.message || 'Gagal memproses pesanan',
        code: 'ORDER_CREATION_FAILED'
      },
      400
    );
  }
});

// POST /api/orders/:id/pay
orderRoutes.post('/:id/pay', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const order = store.getOrderById(id);

  if (!order) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  if (order.status !== 'menunggu_pembayaran') {
    return c.json(
      {
        error: `Pesanan dengan status '${order.status}' tidak dapat dibayar`,
        code: 'INVALID_STATUS_TRANSITION'
      },
      400
    );
  }

  const updated = store.updateOrderStatus(id, 'diproses');
  return c.json({
    message: 'Pembayaran berhasil dikonfirmasi, pesanan sedang diproses',
    order: updated
  });
});

// POST /api/orders/:id/ship (Protected: admin only)
orderRoutes.post('/:id/ship', authenticate, requireAdmin, async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const order = store.getOrderById(id);

  if (!order) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  if (order.status !== 'diproses') {
    return c.json(
      {
        error: `Pesanan dengan status '${order.status}' tidak dapat dikirim`,
        code: 'INVALID_STATUS_TRANSITION'
      },
      400
    );
  }

  const updated = store.updateOrderStatus(id, 'dikirim');
  return c.json({
    message: 'Pesanan berhasil dikirim ke kurir',
    order: updated
  });
});

// POST /api/orders/:id/complete (Protected: admin only)
orderRoutes.post('/:id/complete', authenticate, requireAdmin, async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const order = store.getOrderById(id);

  if (!order) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  if (order.status !== 'dikirim') {
    return c.json(
      {
        error: `Pesanan dengan status '${order.status}' tidak dapat diselesaikan`,
        code: 'INVALID_STATUS_TRANSITION'
      },
      400
    );
  }

  const updated = store.updateOrderStatus(id, 'selesai');
  return c.json({
    message: 'Pesanan telah selesai diterima oleh pembeli',
    order: updated
  });
});

// POST /api/orders/:id/cancel (Restores stock! Requires owner or admin)
orderRoutes.post('/:id/cancel', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const order = store.getOrderById(id);

  if (!order) {
    return c.json({ error: 'Pesanan tidak ditemukan', code: 'ORDER_NOT_FOUND' }, 404);
  }

  const user = c.get('user');
  const currentUserId = getOrderUserId(c);
  const isOwner = user ? (order.userId === user.id) : (order.userId === currentUserId);
  const isAdmin = user && user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return c.json(
      {
        error: 'Akses ditolak: Anda tidak memiliki izin untuk membatalkan pesanan ini',
        code: 'FORBIDDEN'
      },
      403
    );
  }

  if (order.status === 'selesai') {
    return c.json(
      {
        error: 'Pesanan yang sudah selesai tidak dapat dibatalkan',
        code: 'CANNOT_CANCEL_COMPLETED_ORDER'
      },
      400
    );
  }

  if (order.status === 'dibatalkan') {
    return c.json(
      {
        error: 'Pesanan sudah berstatus dibatalkan',
        code: 'ALREADY_CANCELLED'
      },
      400
    );
  }

  const body = await c.req.json().catch(() => ({}));
  const cancelled = store.cancelOrder(id, body.reason, user ? user.username : 'customer');
  const normalized = normalizeOrder(cancelled);
  return c.json({
    message: 'Pesanan berhasil dibatalkan dan stok produk telah dikembalikan',
    ...normalized,
    order: {
      ...normalized,
      status: 'dibatalkan'
    }
  });
});
