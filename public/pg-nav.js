/* Navigasi playground (dipakai semua halaman). Pasang tepat setelah <nav class="pg-bar" data-current="...">
   supaya langsung tergambar tanpa kedip. Nilai data-current: hub, arena, toko, spec, api.
   Halaman aplikasi yang punya <header id="app-header"> menyembunyikan bar ini lewat CSS; daftar aplikasinya
   dipakai ulang oleh menu pengalih di header aplikasi (lihat Kit.header).
   File ini juga memasang footer kredit dan dialog donasi QRIS di akhir halaman. */
(function () {
  // ---------- Mode tampilan Full / Lite & Bahasa EN (default) / ID ----------
  const MODE_KEY = 'pg-mode';
  const LANG_KEY = 'pg-lang';
  const root = document.documentElement;
  const readMode = () => {
    try { return localStorage.getItem(MODE_KEY) === 'lite' ? 'lite' : 'full'; }
    catch { return 'full'; }
  };
  const readLang = () => {
    try { return localStorage.getItem(LANG_KEY) === 'id' ? 'id' : 'en'; }
    catch { return 'en'; }
  };
  root.dataset.mode = readMode();
  root.dataset.lang = readLang();
  root.lang = root.dataset.lang;

  const I18N = {
    en: {
      'nav.brand': 'Playground',
      'nav.arena': 'Arena',
      'nav.toko': 'TokoQA',
      'nav.spec': 'API Spec',
      'nav.api': 'API Lab',
      'nav.mulai': 'Setup',
      'nav.tutorial': 'Academy',
      'nav.apps': 'Practice apps',
      'nav.hub': 'Playground home',
      'nav.back_home': 'Back to home',
      'nav.can_do': 'What you can do',
      'nav.logout': 'Sign out',
      'status.checking': 'Checking server…',
      'status.on': 'Server active',
      'status.off': 'Server not responding',
    },
    id: {
      'nav.brand': 'Playground',
      'nav.arena': 'Arena',
      'nav.toko': 'TokoQA',
      'nav.spec': 'API Spec',
      'nav.api': 'API Lab',
      'nav.mulai': 'Persiapan',
      'nav.tutorial': 'Academy',
      'nav.apps': 'Aplikasi latihan',
      'nav.hub': 'Beranda playground',
      'nav.back_home': 'Kembali ke beranda',
      'nav.can_do': 'Yang bisa kamu lakukan',
      'nav.logout': 'Keluar',
      'status.checking': 'Memeriksa server…',
      'status.on': 'Server aktif',
      'status.off': 'Server tidak merespons',
    },
  };

  const t = (key, fallback = '') => {
    const lang = root.dataset.lang === 'id' ? 'id' : 'en';
    return I18N[lang]?.[key] ?? I18N.en?.[key] ?? fallback;
  };

  function applyI18n(scope = document) {
    const lang = root.dataset.lang === 'id' ? 'id' : 'en';
    const dict = I18N[lang] || I18N.en;
    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = dict[el.dataset.i18n];
      if (val !== undefined) el.textContent = val;
    });
    scope.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const val = dict[el.dataset.i18nHtml];
      if (val !== undefined) el.innerHTML = val;
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = dict[el.dataset.i18nPlaceholder];
      if (val !== undefined) el.setAttribute('placeholder', val);
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = dict[el.dataset.i18nAria];
      if (val !== undefined) el.setAttribute('aria-label', val);
    });
    if (dict['page.title']) document.title = dict['page.title'];
  }

  function registerI18n(bundle) {
    if (bundle?.en) Object.assign(I18N.en, bundle.en);
    if (bundle?.id) Object.assign(I18N.id, bundle.id);
    applyI18n(document);
  }

  const modeSwitchMarkup = () =>
    `<div class="mode-switch" role="group" aria-label="Display mode">
      <button type="button" data-mode="full" data-testid="mode-full" aria-pressed="${root.dataset.mode === 'full'}">Full</button>
      <button type="button" data-mode="lite" data-testid="mode-lite" aria-pressed="${root.dataset.mode === 'lite'}">Lite</button>
    </div>`;

  const langSwitchMarkup = () =>
    `<div class="lang-switch" role="group" aria-label="Language">
      <button type="button" data-lang="en" data-testid="lang-en" aria-pressed="${root.dataset.lang === 'en'}">EN</button>
      <button type="button" data-lang="id" data-testid="lang-id" aria-pressed="${root.dataset.lang === 'id'}">ID</button>
    </div>`;

  function syncModeSwitches() {
    document.querySelectorAll('.mode-switch button[data-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.mode === root.dataset.mode));
    });
  }

  function syncLangSwitches() {
    document.querySelectorAll('.lang-switch button[data-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === root.dataset.lang));
    });
  }

  function setMode(mode, interactive = false) {
    const next = mode === 'lite' ? 'lite' : 'full';
    if (interactive) root.classList.add('mode-switched');
    root.dataset.mode = next;
    try { localStorage.setItem(MODE_KEY, next); } catch {}
    syncModeSwitches();
    if (interactive && document.getElementById('view-lite')) {
      window.scrollTo({ top: 0 });
    }
  }

  function setLang(lang) {
    const next = lang === 'id' ? 'id' : 'en';
    root.dataset.lang = next;
    root.lang = next;
    try { localStorage.setItem(LANG_KEY, next); } catch {}
    syncLangSwitches();
    applyI18n(document);
    document.dispatchEvent(new CustomEvent('pg-lang-change', { detail: { lang: next } }));
  }

  function bindModeSwitch(container = document) {
    container.querySelectorAll('.mode-switch').forEach((w) => {
      if (w.dataset.bound === '1') return;
      w.dataset.bound = '1';
      w.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-mode]');
        if (!b) return;
        setMode(b.dataset.mode, true);
      });
    });
    container.querySelectorAll('.lang-switch').forEach((w) => {
      if (w.dataset.bound === '1') return;
      w.dataset.bound = '1';
      w.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-lang]');
        if (!b) return;
        setLang(b.dataset.lang);
      });
    });
    container.querySelectorAll('[data-set-mode]').forEach((el) => {
      if (el.dataset.bound === '1') return;
      el.dataset.bound = '1';
      el.addEventListener('click', (e) => {
        e.preventDefault();
        setMode(el.dataset.setMode, true);
      });
    });
    syncModeSwitches();
    syncLangSwitches();
  }
  document.addEventListener('DOMContentLoaded', () => {
    bindModeSwitch(document);
    applyI18n(document);
  });

  const ITEMS = [
    ['arena', 'arena.html', 'Arena', 'cursor-click'],
    ['toko', 'login-toko.html', 'TokoQA', 'storefront'],
    ['spec', 'spec.html', 'API Spec', 'scroll'],
    ['api', 'api.html', 'API Lab', 'brackets-curly'],
    ['mulai', '/mulai', 'Setup', 'lightning'],
  ];
  const LINKS = {
    linkedin: 'https://www.linkedin.com/in/tioube',
    email: 'mailto:tyoube@hotmail.com',
    refSite: 'https://aminhamzah.com',
  };
  const ACADEMY = /^(www\.|playground\.)?tiyurlab\.com$/i.test(location.hostname)
    ? 'https://playwright.tiyurlab.com'
    : location.hostname === 'playground.aminhamzah.com' ? 'https://playwright.aminhamzah.com'
    : `${location.origin}/academy`;
  const PLAYGROUND_HOME = /^playground\./i.test(location.hostname)
    ? '/'
    : /^(www\.)?tiyurlab\.com$/i.test(location.hostname)
      ? 'https://playground.tiyurlab.com/'
      : '/playground.html';

  const isLocalAcademy = ACADEMY.endsWith('/academy');
  const mapAcademyHref = (h) => {
    if (!isLocalAcademy) return ACADEMY + h;
    if (h === '/cheatsheet') return '/academy/cheatsheet.html';
    if (h === '/mulai') return '/academy/mulai.html';
    const m = h.match(/^\/m\/(m\d{2})$/i);
    if (m) return `/academy/module.html?id=${m[1].toLowerCase()}`;
    return ACADEMY + h;
  };
  const toAcademy = (root) => root.querySelectorAll?.('a[href^="/#"], a[href="/"], a[href^="/m/"], a[href="/cheatsheet"]').forEach((a) => a.setAttribute('href', mapAcademyHref(a.getAttribute('href'))));
  if (ACADEMY !== location.origin) {
    document.addEventListener('DOMContentLoaded', () => toAcademy(document));
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && (n.matches?.('a[href^="/#"], a[href="/"], a[href^="/m/"], a[href="/cheatsheet"]') ? toAcademy(n.parentNode) : toAcademy(n))))).observe(document.documentElement, { childList: true, subtree: true });
  }
  const prevEl = document.currentScript.previousElementSibling;
  const nav = prevEl && prevEl.classList.contains('pg-bar') ? prevEl : null;
  const cur = nav ? nav.dataset.current : '';
  const link = ([key, href, label, icon]) => `<a href="${href}"${key === cur ? ' aria-current="page"' : ''}><i class="ph ph-${icon}" aria-hidden="true"></i><span data-i18n="nav.${key}">${t('nav.' + key, label)}</span></a>`;
  if (nav) {
    nav.innerHTML = `<div class="in">
        <a class="pg-brand" href="${PLAYGROUND_HOME}"${cur === 'hub' ? ' aria-current="page"' : ''}><span class="pg-mark has-img"><img src="/assets/logo.png" alt="" width="34" height="34"></span><span class="txt" data-i18n="nav.brand">${t('nav.brand', 'Playground')}</span></a>
        <div class="pg-links">${ITEMS.map(link).join('')}
        </div>
        <div class="pg-actions">
          ${langSwitchMarkup()}
          <a class="pg-back" href="${ACADEMY}/" target="_blank" rel="noopener" data-testid="nav-academy"><i class="ph ph-graduation-cap" aria-hidden="true"></i><span class="txt" data-i18n="nav.tutorial">${t('nav.tutorial', 'Academy')}</span></a>
        </div>
      </div>`;
    bindModeSwitch(nav);
  }

  // Dipakai menu pengalih, bahasa, dan mode tampilan di header aplikasi (app-kit.js).
  window.PG = {
    ITEMS,
    current: cur,
    LINKS,
    openDonate,
    academy: ACADEMY,
    playgroundHome: PLAYGROUND_HOME,
    getMode: () => root.dataset.mode,
    setMode,
    getLang: () => root.dataset.lang,
    setLang,
    t,
    applyI18n,
    registerI18n,
    modeSwitchMarkup,
    langSwitchMarkup,
    bindModeSwitch,
  };

  // ---------- Dialog donasi QRIS: dibuat saat tombol ditekan, dihapus saat ditutup ----------
  function openDonate() {
    const opener = document.activeElement;
    const root = document.createElement('div');
    root.className = 'modal-backdrop';
    root.innerHTML = `<div class="modal donate" role="dialog" aria-modal="true" aria-labelledby="donate-title" aria-describedby="donate-desc">
        <div class="d-head"><h2 id="donate-title"><i class="ph ph-heart" aria-hidden="true"></i>Dukung Playwright Academy</h2>
          <button type="button" class="d-close" aria-label="Tutup"><i class="ph ph-x" aria-hidden="true"></i></button></div>
        <div class="qr"><img src="${LINKS.qris}" width="220" height="220" alt="Kode QRIS donasi atas nama AMIN HAMZAH"></div>
        <p class="who-qr">QRIS a.n. AMIN HAMZAH</p>
        <p id="donate-desc">Nominal bebas, dari e-wallet atau m-banking apa saja. Di ponsel, simpan gambarnya lalu unggah di aplikasi pembayaranmu.</p>
        <a class="btn" href="${LINKS.qris}" download="qris-amin-hamzah.png"><i class="ph ph-download-simple" aria-hidden="true"></i>Simpan gambar QRIS</a>
        <p class="thanks">Terima kasih sudah mendukung belajar automation testing gratis.</p>
      </div>`;
    document.body.append(root);
    const close = () => { root.remove(); document.removeEventListener('keydown', onKey); opener?.focus?.(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    root.addEventListener('click', (e) => { if (e.target === root) close(); });
    root.querySelector('.d-close').addEventListener('click', close);
    root.querySelector('.d-close').focus();
  }

  // ---------- Footer kredit ----------
  function footer() {
    if (document.querySelector('.site-foot') || document.body.dataset.noFooter !== undefined) return;
    const f = document.createElement('footer');
    f.className = 'site-foot';
    f.innerHTML = `<div class="foot-in">
        <span class="who"><span class="avatar has-img" aria-hidden="true"><img src="/assets/logo.png" alt="" width="28" height="28"></span><span>QA Playground · <a href="${LINKS.linkedin}" target="_blank" rel="noopener">Tio Anggie Hizbullah</a> <span class="muted">(ref. <a href="${LINKS.refSite}" target="_blank" rel="noopener">aminhamzah.com</a>)</span></span></span>
        <span class="links">
          <a class="ico-link" href="${LINKS.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn Tio Anggie Hizbullah"><i class="ph ph-linkedin-logo" aria-hidden="true"></i></a>
          <a class="ico-link" href="${LINKS.email}" aria-label="Email Tio Anggie Hizbullah"><i class="ph ph-envelope-simple" aria-hidden="true"></i></a>
        </span>
      </div>`;
    document.body.append(f);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', footer);
  else footer();
})();
