import { Hono } from 'hono';

export const couponRoutes = new Hono();

// GET /api/coupons
couponRoutes.get('/', async (c) => {
  const store = c.get('store');
  const allCoupons = store.getCoupons();
  // Return active coupons that haven't expired
  const now = new Date();
  const availableCoupons = allCoupons.filter(
    (cp) => cp.isActive && new Date(cp.expiresAt) > now
  );

  return c.json({
    coupons: availableCoupons,
    total: availableCoupons.length
  });
});

// POST /api/coupons/apply or /api/coupons/validate
async function handleValidateCoupon(c) {
  const store = c.get('store');
  const body = await c.req.json().catch(() => ({}));
  const { code, cartTotal } = body;

  if (!code || typeof code !== 'string' || code.trim() === '') {
    return c.json(
      {
        error: 'Kode kupon wajib diisi',
        code: 'MISSING_CODE'
      },
      400
    );
  }

  const total = Number(cartTotal);
  if (cartTotal === undefined || Number.isNaN(total) || total < 0) {
    return c.json(
      {
        error: 'cartTotal wajib diisi dalam bentuk angka >= 0',
        code: 'INVALID_CART_TOTAL'
      },
      400
    );
  }

  const coupon = store.getCouponByCode(code.trim());

  if (!coupon) {
    return c.json(
      {
        error: `Kupon dengan kode '${code.trim().toUpperCase()}' tidak ditemukan`,
        code: 'COUPON_NOT_FOUND'
      },
      404
    );
  }

  if (!coupon.isActive) {
    return c.json(
      {
        error: 'Kupon sudah tidak aktif',
        code: 'COUPON_INACTIVE'
      },
      400
    );
  }

  const isExpired = new Date(coupon.expiresAt) <= new Date();
  if (isExpired) {
    return c.json(
      {
        error: 'Kupon sudah kedaluwarsa',
        code: 'COUPON_EXPIRED'
      },
      400
    );
  }

  if (total < coupon.minPurchase) {
    return c.json(
      {
        error: `Minimal belanja untuk menggunakan kupon ini adalah Rp ${coupon.minPurchase.toLocaleString('id-ID')}`,
        code: 'MIN_PURCHASE_NOT_MET',
        minPurchase: coupon.minPurchase
      },
      400
    );
  }

  let discountAmount = 0;
  if (coupon.type === 'percentage') {
    const rawDiscount = (total * coupon.discount) / 100;
    discountAmount = coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
  } else if (coupon.type === 'fixed') {
    discountAmount = Math.min(coupon.discount, total);
  }

  // Round discount to nearest integer
  discountAmount = Math.round(discountAmount);
  const finalTotal = Math.max(0, total - discountAmount);

  return c.json({
    valid: true,
    message: 'Kupon berhasil diterapkan',
    coupon: {
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
      minPurchase: coupon.minPurchase,
      maxDiscount: coupon.maxDiscount,
      description: coupon.description
    },
    discountAmount,
    finalTotal
  });
}

couponRoutes.post('/apply', handleValidateCoupon);
couponRoutes.post('/validate', handleValidateCoupon);
