import { Hono } from 'hono';
import { optionalAuthenticate } from '../middleware/auth.js';

export const productRoutes = new Hono();

// GET /api/products
productRoutes.get('/', async (c) => {
  const store = c.get('store');
  const { search, category, sort, minPrice, maxPrice, page, limit } = c.req.query();

  const data = store.getProducts({
    search,
    category,
    sort,
    minPrice,
    maxPrice,
    page,
    limit
  });

  return c.json({
    ...data,
    data: data.products
  });
});

// GET /api/products/:id
productRoutes.get('/:id', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const product = store.getProductById(id);

  if (!product) {
    return c.json(
      {
        error: 'Produk tidak ditemukan',
        code: 'PRODUCT_NOT_FOUND'
      },
      404
    );
  }

  const reviews = store.getReviews(id);

  return c.json({
    product,
    reviews
  });
});

// GET /api/products/:id/reviews
productRoutes.get('/:id/reviews', async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const product = store.getProductById(id);

  if (!product) {
    return c.json(
      {
        error: 'Produk tidak ditemukan',
        code: 'PRODUCT_NOT_FOUND'
      },
      404
    );
  }

  const reviews = store.getReviews(product.id);
  const total = reviews.length;
  const totalRating = reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
  const average = total > 0 ? Number((totalRating / total).toFixed(1)) : 0;

  return c.json({
    total,
    average,
    data: reviews,
    reviews: reviews
  });
});

// POST /api/products/:id/reviews
productRoutes.post('/:id/reviews', optionalAuthenticate, async (c) => {
  const store = c.get('store');
  const id = c.req.param('id');
  const product = store.getProductById(id);

  if (!product) {
    return c.json(
      {
        error: 'Produk tidak ditemukan',
        code: 'PRODUCT_NOT_FOUND'
      },
      404
    );
  }

  const body = await c.req.json().catch(() => ({}));
  const user = c.get('user');

  const rating = Number(body.rating);
  if (!rating || rating < 1 || rating > 5) {
    return c.json(
      {
        error: 'Rating harus berupa angka antara 1 dan 5',
        code: 'INVALID_RATING'
      },
      400
    );
  }

  if (!body.comment || body.comment.trim().length === 0) {
    return c.json(
      {
        error: 'Ulasan tidak boleh kosong',
        code: 'INVALID_COMMENT'
      },
      400
    );
  }

  const userName = body.userName || user?.name || 'Anonim';
  const newReview = store.addReview(id, {
    userName,
    rating,
    comment: body.comment.trim()
  });

  return c.json(
    {
      message: 'Ulasan berhasil ditambahkan',
      review: newReview,
      product: store.getProductById(id)
    },
    201
  );
});
