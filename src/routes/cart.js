import { Hono } from 'hono';
import { optionalAuthenticate } from '../middleware/auth.js';

export const cartRoutes = new Hono();

cartRoutes.use('*', optionalAuthenticate);

function getCartUserId(c) {
  const user = c.get('user');
  if (user && user.id) return user.id;
  const customId = c.req.header('x-user-id') || c.req.query('userId');
  return customId ? `user-${customId}` : 'guest';
}

// GET /api/cart
cartRoutes.get('/', async (c) => {
  const store = c.get('store');
  const userId = getCartUserId(c);
  const cart = store.getCart(userId);
  return c.json(cart);
});

// Helper for Add to Cart
async function handleAddToCart(c) {
  const store = c.get('store');
  const userId = getCartUserId(c);
  const body = await c.req.json().catch(() => ({}));
  const productId = body.productId;
  const rawQuantity = body.qty !== undefined ? body.qty : (body.quantity !== undefined ? body.quantity : 1);

  if (!productId) {
    return c.json(
      {
        error: 'productId wajib diisi',
        code: 'MISSING_PRODUCT_ID'
      },
      400
    );
  }

  const qty = Number(rawQuantity);
  if (Number.isNaN(qty) || qty <= 0) {
    return c.json(
      {
        error: 'Kuantitas harus berupa angka lebih besar dari 0',
        code: 'INVALID_QUANTITY'
      },
      400
    );
  }

  try {
    const updatedCart = store.addToCart(userId, productId, qty);
    return c.json({
      message: 'Produk berhasil ditambahkan ke keranjang',
      ...updatedCart
    });
  } catch (err) {
    if (err.message === 'PROD_NOT_FOUND') {
      return c.json({ error: 'Produk tidak ditemukan', code: 'PRODUCT_NOT_FOUND' }, 404);
    }
    if (err.message === 'INSUFFICIENT_STOCK') {
      return c.json(
        {
          error: 'Stok produk tidak mencukupi untuk jumlah yang diminta',
          code: 'INSUFFICIENT_STOCK'
        },
        400
      );
    }
    return c.json({ error: err.message, code: 'CART_ERROR' }, 400);
  }
}

// Helper for Update Cart Item
async function handleUpdateCartItem(c) {
  const store = c.get('store');
  const userId = getCartUserId(c);
  const productId = c.req.param('productId');
  const body = await c.req.json().catch(() => ({}));
  const rawQuantity = body.qty !== undefined ? body.qty : body.quantity;

  if (rawQuantity === undefined || Number.isNaN(Number(rawQuantity))) {
    return c.json(
      {
        error: 'Kuantitas wajib diisi dalam bentuk angka',
        code: 'INVALID_QUANTITY'
      },
      400
    );
  }

  const qty = Number(rawQuantity);

  try {
    const updatedCart = store.updateCartItem(userId, productId, qty);
    return c.json({
      message: qty <= 0 ? 'Item dihapus dari keranjang' : 'Kuantitas berhasil diperbarui',
      ...updatedCart
    });
  } catch (err) {
    if (err.message === 'PROD_NOT_FOUND') {
      return c.json({ error: 'Produk tidak ditemukan', code: 'PRODUCT_NOT_FOUND' }, 404);
    }
    if (err.message === 'INSUFFICIENT_STOCK') {
      return c.json(
        {
          error: 'Stok produk tidak mencukupi untuk jumlah yang diminta',
          code: 'INSUFFICIENT_STOCK'
        },
        400
      );
    }
    return c.json({ error: err.message, code: 'CART_ERROR' }, 400);
  }
}

// Helper for Remove Cart Item
async function handleRemoveCartItem(c) {
  const store = c.get('store');
  const userId = getCartUserId(c);
  const productId = c.req.param('productId');

  const updatedCart = store.removeFromCart(userId, productId);
  return c.json({
    message: 'Item berhasil dihapus dari keranjang',
    ...updatedCart
  });
}

// Mount Add to Cart (both / and /items)
cartRoutes.post('/', handleAddToCart);
cartRoutes.post('/items', handleAddToCart);

// Mount Update Cart Item (both /:productId and /items/:productId, PATCH and PUT)
cartRoutes.patch('/:productId', handleUpdateCartItem);
cartRoutes.put('/:productId', handleUpdateCartItem);
cartRoutes.put('/items/:productId', handleUpdateCartItem);

// Mount Remove Cart Item (both /:productId and /items/:productId)
cartRoutes.delete('/:productId', handleRemoveCartItem);
cartRoutes.delete('/items/:productId', handleRemoveCartItem);

// DELETE /api/cart
cartRoutes.delete('/', async (c) => {
  const store = c.get('store');
  const userId = getCartUserId(c);

  const updatedCart = store.clearCart(userId);
  return c.json({
    message: 'Keranjang berhasil dikosongkan',
    ...updatedCart
  });
});
