/* TokoQA: helper bersama semua halaman toko (customer dan admin).
   Login memakai JWT yang disimpan di localStorage (tokoqa_token) dan dikirim lewat header Authorization. */
(function () {
  'use strict';
  const TOKEN_KEY = 'tokoqa_token';
  const getToken = () => localStorage.getItem(TOKEN_KEY);

  async function api(path, opts = {}) {
    const token = getToken();
    const res = await fetch(path, {
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) },
    });
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (res.status === 401 && !opts.skipAuthRedirect) {
      localStorage.removeItem(TOKEN_KEY);
      location.replace('login-toko.html');
      return new Promise(() => {}); // halaman segera ditinggalkan
    }
    if (!res.ok) {
      const err = new Error(data?.error || 'Permintaan gagal. Coba lagi.');
      err.status = res.status;
      err.fields = data?.fields;
      throw err;
    }
    return data;
  }

  const logout = () => { localStorage.removeItem(TOKEN_KEY); location.href = 'login-toko.html'; };

  // Ringkasan peran untuk menu profil (aturan lengkapnya di API Spec, tab Peran dan akses).
  const CAN = {
    customer: ['Belanja dan mengatur jumlah di keranjang', 'Checkout dengan alamat tersimpan dan pilihan ongkir', 'Membatalkan pesanan yang masih Baru', 'Menulis ulasan setelah pesanan Selesai'],
    admin: ['Memproses pesanan semua customer', 'Membatalkan pesanan yang Baru atau Diproses', 'Menambah stok produk', 'Membuat dan mengatur kupon promo'],
  };
  const STATUSES = ['Baru', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'];
  const FLOW = ['Baru', 'Diproses', 'Dikirim', 'Selesai'];
  const STATUS_MAP = {
    menunggu_pembayaran: 'Baru', baru: 'Baru', diproses: 'Diproses',
    dikirim: 'Dikirim', selesai: 'Selesai', dibatalkan: 'Dibatalkan',
    Baru: 'Baru', Diproses: 'Diproses', Dikirim: 'Dikirim', Selesai: 'Selesai', Dibatalkan: 'Dibatalkan'
  };
  const STATUS_CHIP = {
    Baru: 'info', Diproses: 'warn', Dikirim: 'info', Selesai: 'ok', Dibatalkan: 'muted',
    baru: 'info', diproses: 'warn', dikirim: 'info', selesai: 'ok', dibatalkan: 'muted',
    menunggu_pembayaran: 'info'
  };
  const PAYMENT_LABEL = { transfer: 'Transfer Bank', ewallet: 'E-Wallet', cod: 'COD', bank_transfer: 'Transfer Bank' };
  // Foto produk sesuai deskripsinya (assets/products/<id>.webp). Mendukung format ID angka murni (1) maupun string dengan prefix (prod-1).
  const cleanId = (id) => String(id || '').replace(/^prod-/, '') || '1';
  const img = (id, size) => `<img class="p-img" src="assets/products/${cleanId(id)}.webp" alt="" loading="lazy" decoding="async"${size ? ` width="${size}" height="${size}"` : ''}>`;
  const thumb = (id, size = 56) => `<span class="p-thumb" style="width:${size}px;height:${size}px" aria-hidden="true">${img(id, size)}</span>`;
  const chip = (status) => {
    const norm = STATUS_MAP[status] || status;
    return `<span class="chip ${STATUS_CHIP[status] || STATUS_CHIP[norm] || ''}" data-testid="order-status">${norm}</span>`;
  };

  // Status yang boleh dipilih admin dari status sekarang: hanya maju, Dibatalkan dari Baru atau Diproses.
  function nextStatuses(status) {
    const norm = STATUS_MAP[status] || status;
    if (['Selesai', 'Dibatalkan'].includes(norm)) return [];
    const forward = FLOW.slice(FLOW.indexOf(norm) + 1);
    return ['Baru', 'Diproses'].includes(norm) ? [...forward, 'Dibatalkan'] : forward;
  }

  // Timeline status pesanan: tahap yang sudah dilewati diberi waktu dari history.
  function timeline(order) {
    const normStatus = STATUS_MAP[order.status] || order.status || 'Baru';
    const at = {};
    for (const h of (order.history || [])) {
      const hNorm = STATUS_MAP[h.status] || h.status;
      at[hNorm] = h;
    }
    const reachedIdx = normStatus === 'Dibatalkan'
      ? Math.max(...(order.history || []).map((h) => FLOW.indexOf(STATUS_MAP[h.status] || h.status)).filter((idx) => idx >= 0), 0)
      : FLOW.indexOf(normStatus);
    const steps = FLOW.map((s, i) => {
      const reached = i <= reachedIdx;
      const meta = at[s] ? `${Kit.dateTime(at[s].at)} oleh ${at[s].by}` : reached ? '' : 'Belum';
      return `<li class="${reached ? 'reached' : ''}"><span class="t-title">${s}</span><span class="t-meta">${meta}</span></li>`;
    });
    if (normStatus === 'Dibatalkan') {
      const h = at.Dibatalkan || at.dibatalkan;
      steps.splice(reachedIdx + 1, steps.length, `<li class="cancelled"><span class="t-title">Dibatalkan</span><span class="t-meta">${h ? `${Kit.dateTime(h.at)} oleh ${h.by}` : ''}${order.cancelReason ? `. ${Kit.esc(order.cancelReason)}` : ''}</span></li>`);
    }
    return `<ol class="timeline" data-testid="order-timeline">${steps.join('')}</ol>`;
  }

  function redirectToLogin() { location.replace('login-toko.html'); return new Promise(() => {}); }

  // Halaman customer. current: katalog | pesanan | keranjang. Admin diarahkan ke dashboard.
  async function customerPage(current, { optional = false } = {}) {
    const token = getToken();
    const appHeaderEl = document.getElementById('app-header');
    if (!token) {
      if (optional) {
        if (appHeaderEl) {
          const header = Kit.header(appHeaderEl, {
            app: 'TokoQA', icon: 'storefront', home: 'shop.html', rulesHref: 'spec.html#akses', onLogout: logout,
            nav: [
              { href: 'shop.html', label: 'Katalog', icon: 'squares-four', current: current === 'katalog' },
              { href: 'orders.html', label: 'Pesanan saya', icon: 'receipt', current: current === 'pesanan' },
              { href: 'cart.html', label: 'Keranjang', icon: 'shopping-cart-simple', current: current === 'keranjang', testid: 'cart-link', badge: { testid: 'cart-count', value: 0 } },
            ],
          });
          header.setUser({ name: 'Tamu', roleLabel: 'Publik', can: CAN.customer });
          return { me: null, header };
        }
        return { me: null, header: { setBadge: () => {} } };
      }
      return redirectToLogin();
    }
    const header = Kit.header(appHeaderEl, {
      app: 'TokoQA', icon: 'storefront', home: 'shop.html', rulesHref: 'spec.html#akses', onLogout: logout,
      nav: [
        { href: 'shop.html', label: 'Katalog', icon: 'squares-four', current: current === 'katalog' },
        { href: 'orders.html', label: 'Pesanan saya', icon: 'receipt', current: current === 'pesanan' },
        { href: 'cart.html', label: 'Keranjang', icon: 'shopping-cart-simple', current: current === 'keranjang', testid: 'cart-link', badge: { testid: 'cart-count', value: 0 } },
      ],
    });
    try {
      const res = await api('/api/me');
      const me = res?.user ? { ...res.user, ...res } : (res || {});
      const role = me.role || me.user?.role || 'customer';
      const name = me.name || me.user?.name || me.username || me.user?.username || 'Customer';
      if (role === 'admin') { location.replace('admin.html'); return new Promise(() => {}); }
      header.setUser({ name, roleLabel: 'Customer', can: CAN.customer });
      return { me, header };
    } catch (e) {
      if (optional) {
        header.setUser({ name: 'Tamu', roleLabel: 'Publik', can: CAN.customer });
        return { me: null, header };
      }
      return redirectToLogin();
    }
  }

  // Halaman admin. Customer melihat tampilan "Akses ditolak" (elemen #denied-view).
  async function adminPage() {
    const token = getToken();
    if (!token) return redirectToLogin();
    const header = Kit.header(document.getElementById('app-header'), {
      app: 'TokoQA', icon: 'storefront', home: 'admin.html', context: 'Admin', rulesHref: 'spec.html#akses', onLogout: logout,
      nav: [{ href: 'admin.html', label: 'Dashboard', icon: 'chart-bar', current: true }],
    });
    const res = await api('/api/me');
    const me = res?.user ? { ...res.user, ...res } : (res || {});
    const role = me.role || me.user?.role || 'admin';
    const name = me.name || me.user?.name || me.username || me.user?.username || 'Administrator';
    header.setUser({ name, roleLabel: role === 'admin' ? 'Admin' : 'Customer', can: CAN[role] });
    return { me, header, isAdmin: role === 'admin' };
  }

  window.Toko = {
    get token() { return getToken(); },
    getToken,
    api,
    logout,
    CAN,
    STATUSES,
    FLOW,
    STATUS_CHIP,
    PAYMENT_LABEL,
    img,
    thumb,
    chip,
    nextStatuses,
    timeline,
    customerPage,
    adminPage
  };
})();
