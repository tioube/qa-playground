import {
  SEED_USERS,
  SEED_PRODUCTS,
  SEED_COUPONS,
  SEED_REVIEWS,
  SEED_ADDRESSES,
  SEED_ORDERS
} from './seed.js';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

class SessionStore {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.reset();
  }

  reset() {
    this.users = deepClone(SEED_USERS);
    this.products = deepClone(SEED_PRODUCTS);
    this.coupons = deepClone(SEED_COUPONS);
    this.reviews = deepClone(SEED_REVIEWS);
    this.addresses = deepClone(SEED_ADDRESSES);
    this.orders = deepClone(SEED_ORDERS);
    // Carts keyed by userId (or guest session string)
    this.carts = {
      'user-budi': [],
      'user-siti': [],
      'guest': []
    };
  }

  // --- Users ---
  getUserByUsername(username) {
    return this.users.find((u) => u.username.toLowerCase() === (username || '').toLowerCase());
  }

  getUserById(id) {
    return this.users.find((u) => u.id === id);
  }

  // --- Products ---
  getProducts({ search, category, sort, minPrice, maxPrice, page = 1, limit = 20 } = {}) {
    let result = [...this.products];

    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'Semua') {
      result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min)) {
        result = result.filter((p) => p.price >= min);
      }
    }

    if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max)) {
        result = result.filter((p) => p.price <= max);
      }
    }

    if (sort) {
      if (sort === 'price_asc') {
        result.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        result.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating_desc') {
        result.sort((a, b) => b.rating - a.rating);
      } else if (sort === 'name_asc') {
        result.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    const total = result.length;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 20);
    const offset = (pageNum - 1) * limitNum;
    const paginated = result.slice(offset, offset + limitNum);

    return {
      products: paginated,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    };
  }

  getProductById(id) {
    if (!id) return null;
    const target = String(id).toLowerCase();
    const targetNum = target.replace(/^prod-/, '');
    return this.products.find((p) => {
      const pId = String(p.id).toLowerCase();
      const pNum = pId.replace(/^prod-/, '');
      return pId === target || pNum === targetNum;
    });
  }

  restockProduct(id, quantity) {
    const product = this.getProductById(id);
    if (!product) return null;
    const qty = Math.max(0, Number(quantity) || 0);
    product.stock += qty;
    return product;
  }

  updateProductStock(id, delta) {
    const product = this.getProductById(id);
    if (!product) return null;
    product.stock = Math.max(0, product.stock + delta);
    return product;
  }

  // --- Reviews ---
  getReviews(productId) {
    if (!productId) return [];
    const target = String(productId).toLowerCase();
    const targetNum = target.replace(/^prod-/, '');
    return this.reviews.filter((r) => {
      const rId = String(r.productId).toLowerCase();
      const rNum = rId.replace(/^prod-/, '');
      return rId === target || rNum === targetNum;
    });
  }

  addReview(productId, { userName, rating, comment }) {
    const product = this.getProductById(productId);
    if (!product) return null;

    const newReview = {
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productId,
      userName: userName || 'Anonim',
      rating: Number(rating) || 5,
      comment: comment || '',
      createdAt: new Date().toISOString()
    };
    this.reviews.push(newReview);

    // Recalculate average rating
    const prodReviews = this.getReviews(productId);
    const totalRating = prodReviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = Number((totalRating / prodReviews.length).toFixed(1));
    product.reviewCount = prodReviews.length;

    return newReview;
  }

  // --- Coupons ---
  getCoupons() {
    return [...this.coupons];
  }

  getCouponByCode(code) {
    if (!code) return null;
    return this.coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
  }

  addCoupon(couponData) {
    const existing = this.getCouponByCode(couponData.code);
    if (existing) {
      throw new Error(`Kupon dengan kode ${couponData.code} sudah ada`);
    }
    const couponType = couponData.type || 'percentage';
    const discount = Number(couponData.discount) || 0;
    if (couponType === 'percentage' && (discount <= 0 || discount > 100)) {
      throw new Error('Diskon persentase harus antara 1 dan 100 persen');
    }

    const newCoupon = {
      code: couponData.code.trim().toUpperCase(),
      type: couponType,
      discount,
      minPurchase: Number(couponData.minPurchase) || 0,
      maxDiscount: Number(couponData.maxDiscount) || 0,
      expiresAt: couponData.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      isActive: couponData.isActive !== false,
      description: couponData.description || ''
    };
    this.coupons.push(newCoupon);
    return newCoupon;
  }

  deleteCoupon(code) {
    const index = this.coupons.findIndex((c) => c.code.toUpperCase() === code.trim().toUpperCase());
    if (index === -1) return false;
    this.coupons.splice(index, 1);
    return true;
  }

  updateCoupon(code, data) {
    const coupon = this.getCouponByCode(code);
    if (!coupon) return null;
    if (data.type) coupon.type = data.type;
    if (data.discount !== undefined) {
      const disc = Number(data.discount);
      if (coupon.type === 'percentage' && (disc <= 0 || disc > 100)) {
        throw new Error('Diskon persentase harus antara 1 dan 100 persen');
      }
      coupon.discount = disc;
    }
    if (data.minPurchase !== undefined) coupon.minPurchase = Number(data.minPurchase);
    if (data.maxDiscount !== undefined) coupon.maxDiscount = Number(data.maxDiscount);
    if (data.expiresAt !== undefined) coupon.expiresAt = data.expiresAt;
    if (data.isActive !== undefined) coupon.isActive = Boolean(data.isActive);
    if (data.description !== undefined) coupon.description = data.description;
    return coupon;
  }

  // --- Cart ---
  getCart(userId = 'guest') {
    if (!this.carts[userId]) {
      this.carts[userId] = [];
    }
    const cartItems = this.carts[userId];
    const populated = [];
    let totalPrice = 0;
    let totalItems = 0;

    for (const item of cartItems) {
      const product = this.getProductById(item.productId);
      if (product) {
        const subtotal = product.price * item.quantity;
        totalPrice += subtotal;
        totalItems += item.quantity;
        populated.push({
          product,
          productId: product.id,
          quantity: item.quantity,
          subtotal
        });
      }
    }

    return {
      items: populated,
      totalItems,
      totalPrice
    };
  }

  addToCart(userId = 'guest', productId, quantity = 1) {
    const product = this.getProductById(productId);
    if (!product) {
      throw new Error('PROD_NOT_FOUND');
    }
    if (quantity <= 0) {
      throw new Error('INVALID_QUANTITY');
    }

    if (!this.carts[userId]) {
      this.carts[userId] = [];
    }
    const cart = this.carts[userId];
    const existing = cart.find((i) => i.productId === productId);
    const newQty = (existing ? existing.quantity : 0) + quantity;

    if (newQty > product.stock) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    if (existing) {
      existing.quantity = newQty;
    } else {
      cart.push({ productId, quantity });
    }

    return this.getCart(userId);
  }

  updateCartItem(userId = 'guest', productId, quantity) {
    const product = this.getProductById(productId);
    if (!product) {
      throw new Error('PROD_NOT_FOUND');
    }

    if (!this.carts[userId]) {
      this.carts[userId] = [];
    }
    const cart = this.carts[userId];
    const index = cart.findIndex((i) => i.productId === productId);

    if (quantity <= 0) {
      if (index !== -1) {
        cart.splice(index, 1);
      }
      return this.getCart(userId);
    }

    if (quantity > product.stock) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    if (index !== -1) {
      cart[index].quantity = quantity;
    } else {
      cart.push({ productId, quantity });
    }

    return this.getCart(userId);
  }

  removeFromCart(userId = 'guest', productId) {
    if (!this.carts[userId]) return this.getCart(userId);
    this.carts[userId] = this.carts[userId].filter((i) => i.productId !== productId);
    return this.getCart(userId);
  }

  clearCart(userId = 'guest') {
    this.carts[userId] = [];
    return this.getCart(userId);
  }

  // --- Addresses ---
  getAddresses(userId) {
    return this.addresses.filter((a) => a.userId === userId);
  }

  getAddressById(userId, addressId) {
    return this.addresses.find((a) => a.id === addressId && a.userId === userId) || null;
  }

  addAddress(userId, addressData) {
    const id = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const isPrimary = Boolean(addressData.isPrimary);

    if (isPrimary) {
      // Set other user addresses to not primary
      this.addresses.forEach((a) => {
        if (a.userId === userId) a.isPrimary = false;
      });
    }

    const newAddress = {
      id,
      userId,
      recipientName: addressData.recipientName || '',
      phone: addressData.phone || '',
      addressLine: addressData.addressLine || '',
      city: addressData.city || '',
      postalCode: addressData.postalCode || '',
      isPrimary
    };

    this.addresses.push(newAddress);
    return newAddress;
  }

  updateAddress(userId, addressId, addressData) {
    const address = this.addresses.find((a) => a.id === addressId && a.userId === userId);
    if (!address) return null;

    if (addressData.isPrimary) {
      this.addresses.forEach((a) => {
        if (a.userId === userId) a.isPrimary = false;
      });
    }

    Object.assign(address, {
      recipientName: addressData.recipientName ?? address.recipientName,
      phone: addressData.phone ?? address.phone,
      addressLine: addressData.addressLine ?? address.addressLine,
      city: addressData.city ?? address.city,
      postalCode: addressData.postalCode ?? address.postalCode,
      isPrimary: addressData.isPrimary !== undefined ? Boolean(addressData.isPrimary) : address.isPrimary
    });

    return address;
  }

  deleteAddress(userId, addressId) {
    const index = this.addresses.findIndex((a) => a.id === addressId && a.userId === userId);
    if (index === -1) return false;
    this.addresses.splice(index, 1);
    return true;
  }

  // --- Orders ---
  getOrders(userId = null, status = null) {
    let result = [...this.orders];
    if (userId) {
      result = result.filter((o) => o.userId === userId);
    }
    if (status) {
      result = result.filter((o) => o.status === status);
    }
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getOrderById(id) {
    return this.orders.find((o) => o.id === id);
  }

  createOrder({ userId, items, recipientName, shippingAddress, couponCode, paymentMethod, shipping, shippingFee: customShippingFee }) {
    if (!items || items.length === 0) {
      throw new Error('NO_ITEMS');
    }

    // Check quantity and stock for all items first
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new Error('INVALID_QUANTITY');
      }
      const product = this.getProductById(item.productId);
      if (!product) {
        throw new Error(`PROD_NOT_FOUND:${item.productId}`);
      }
      if (product.stock < qty) {
        throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
      }
    }

    // Deduct stock
    const populatedItems = [];
    let subtotal = 0;
    for (const item of items) {
      const qty = Number(item.quantity);
      const product = this.getProductById(item.productId);
      product.stock -= qty;
      const itemSubtotal = product.price * qty;
      subtotal += itemSubtotal;
      populatedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: qty,
        subtotal: itemSubtotal
      });
    }

    // Coupon discount calculation
    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = this.getCouponByCode(couponCode);
      if (coupon && coupon.isActive) {
        const isNotExpired = new Date(coupon.expiresAt) > new Date();
        if (isNotExpired && subtotal >= coupon.minPurchase) {
          if (coupon.type === 'percentage') {
            const rawDiscount = (subtotal * coupon.discount) / 100;
            discountAmount = coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
          } else if (coupon.type === 'fixed') {
            discountAmount = Math.min(coupon.discount, subtotal);
          }
          appliedCoupon = coupon.code;
        }
      }
    }

    // Shipping fee (express = 25000, reguler = 0; fallback: free if subtotal >= 200000, otherwise 15000)
    let shippingFee = 0;
    if (customShippingFee !== undefined) {
      shippingFee = Number(customShippingFee);
    } else if (shipping === 'express') {
      shippingFee = 25000;
    } else if (shipping === 'reguler') {
      shippingFee = 0;
    } else {
      shippingFee = subtotal >= 200000 ? 0 : 15000;
    }
    const total = Math.max(0, subtotal - discountAmount + shippingFee);

    const orderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = {
      id: orderId,
      userId,
      recipientName: recipientName || 'Pelanggan TokoQA',
      items: populatedItems,
      subtotal,
      shippingFee,
      shipping: shipping || 'reguler',
      shippingLabel: shipping === 'express' ? 'Express' : 'Reguler',
      shippingEta: shipping === 'express' ? '1 hari kerja' : '3 sampai 5 hari kerja',
      couponCode: appliedCoupon,
      discountAmount,
      total,
      status: 'menunggu_pembayaran',
      paymentMethod: paymentMethod || 'bank_transfer',
      createdAt: new Date().toISOString(),
      shippingAddress: shippingAddress || {}
    };

    this.orders.unshift(order);

    // Clear cart after checkout
    this.clearCart(userId);

    return order;
  }

  updateOrderStatus(id, newStatus) {
    const order = this.getOrderById(id);
    if (!order) return null;
    order.status = newStatus;
    return order;
  }

  cancelOrder(id, reason = null, by = 'customer') {
    const order = this.getOrderById(id);
    if (!order) return null;
    if (order.status === 'dibatalkan' || order.status === 'Dibatalkan') {
      return order;
    }

    // Restore stock
    for (const item of (order.items || [])) {
      const product = this.getProductById(item.productId);
      if (product) {
        product.stock += (item.qty || item.quantity || 1);
      }
    }

    order.status = 'dibatalkan';
    order.cancelledBy = by;
    order.cancelReason = reason || 'Dibatalkan oleh pembeli';
    if (!order.history) order.history = [];
    order.history.push({ status: 'dibatalkan', at: new Date().toISOString(), by });
    return order;
  }

  getAdminSummary() {
    const totalOrders = this.orders.length;
    const totalRevenue = this.orders
      .filter((o) => o.status !== 'dibatalkan')
      .reduce((sum, o) => sum + o.total, 0);
    const totalProducts = this.products.length;
    const lowStockProducts = this.products.filter((p) => p.stock <= 10).length;
    const activeCoupons = this.coupons.filter(
      (c) => c.isActive && new Date(c.expiresAt) > new Date()
    ).length;
    const usersCount = this.users.length;

    return {
      totalOrders,
      totalRevenue,
      totalProducts,
      lowStockProducts,
      activeCoupons,
      usersCount
    };
  }
}

// Session Map to store isolated state per session
const sessionMap = new Map();

export function getSessionStore(sessionId = 'default') {
  const sid = (sessionId || 'default').trim();
  if (!sessionMap.has(sid)) {
    sessionMap.set(sid, new SessionStore(sid));
  }
  return sessionMap.get(sid);
}

export function resetSessionStore(sessionId = 'default') {
  const sid = (sessionId || 'default').trim();
  const store = getSessionStore(sid);
  store.reset();
  return store;
}

export function clearAllSessions() {
  sessionMap.clear();
}
