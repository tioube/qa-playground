/* Kit UI bersama TokoQA, Arena, API Spec, dan API Lab.
   Header + menu profil, paginasi, tampilan memuat/kosong/error, dialog konfirmasi, toast, dan pembantu kecil.
   Setiap aplikasi tetap punya fungsi api() sendiri karena kunci token dan halaman login-nya berbeda. */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupiah = (n) => 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const initials = (name) => String(name || '?').replace(/^(dr|drg)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const dateTime = (iso) => new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  const dateLong = (iso) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.textContent = ''), 2800);
  }

  // ---------- Header aplikasi + menu profil ----------
  // opts: { app, icon, home, context (teks kecil di bawah nama aplikasi, bawaan 'Playground'), nav: [{ href, label, icon, current, badge: { testid, value } }], rulesHref, onLogout }
  // Setelah data pengguna didapat: header.setUser({ name, role, roleLabel, can: [...] })
  function header(el, opts) {
    const nav = (opts.nav || []).map((n) => `
      <a href="${n.href}"${n.current ? ' aria-current="page"' : ''}${n.testid ? ` data-testid="${n.testid}"` : ''}>
        <i class="ph ph-${n.icon}" aria-hidden="true"></i><span>${esc(n.label)}</span>${n.badge ? ` <span class="badge" data-testid="${n.badge.testid}">${n.badge.value ?? 0}</span>` : ''}
      </a>`).join('');
    // Menu pengalih: daftar aplikasi playground dari pg-nav.js (bar playground disembunyikan di halaman aplikasi).
    const pg = window.PG || { ITEMS: [], current: '' };
    const switchItems = [['hub', './', pg.t ? pg.t('nav.hub', 'Playground home') : 'Playground home', 'flask'], ...pg.ITEMS].map(([key, href, label, icon]) =>
      `<a href="${href}"${key === pg.current ? ' aria-current="page"' : ''}><i class="ph ph-${icon}" aria-hidden="true"></i><span data-i18n="nav.${key}">${esc(pg.t ? pg.t('nav.' + key, label) : label)}</span></a>`).join('');
    el.classList.add('app-header');
    el.innerHTML = `
      <div class="in">
        <div class="switcher">
          <a class="logo" href="${opts.home}"><span class="mark" aria-hidden="true"><i class="ph ph-${opts.icon}"></i></span><span class="logo-txt"><b>${esc(opts.app)}</b><small>${esc(opts.context || 'Playground')}</small></span></a>
          <button type="button" class="switch-btn" aria-label="Switch app" aria-expanded="false" aria-controls="switch-menu"><i class="ph ph-caret-down" aria-hidden="true"></i></button>
          <div class="switch-menu" id="switch-menu" hidden>
            <p data-i18n="nav.apps">${pg.t ? pg.t('nav.apps', 'Practice apps') : 'Practice apps'}</p>${switchItems}<hr><a href="/"><i class="ph ph-arrow-left" aria-hidden="true"></i><span data-i18n="nav.back_home">${pg.t ? pg.t('nav.back_home', 'Back to home') : 'Back to home'}</span></a>
          </div>
        </div>
        ${nav ? `<nav class="app-nav" aria-label="Menu ${esc(opts.app)}">${nav}</nav>` : ''}
        <span class="spacer"></span>
        ${pg.langSwitchMarkup ? pg.langSwitchMarkup() : ''}
        ${pg.modeSwitchMarkup ? pg.modeSwitchMarkup() : ''}
        <div class="profile">
          <button type="button" class="profile-btn" aria-expanded="false" aria-controls="profile-menu">
            <span class="avatar" aria-hidden="true"></span><span class="pname" id="greeting" data-testid="greeting"></span><i class="ph ph-caret-down" aria-hidden="true"></i>
          </button>
          <div class="profile-menu" id="profile-menu" hidden>
            <div class="pm-head"><strong class="pm-name"></strong><span class="chip accent pm-role" data-testid="role-chip"></span></div>
            <p class="pm-label" data-i18n="nav.can_do">${pg.t ? pg.t('nav.can_do', 'What you can do') : 'What you can do'}</p>
            <ul class="pm-can"></ul>
            ${opts.rulesHref ? `<a class="pm-link" href="${opts.rulesHref}"><i class="ph ph-scroll" aria-hidden="true"></i>Peran dan aturan lengkap</a>` : ''}
            <button type="button" class="pm-logout"><i class="ph ph-sign-out" aria-hidden="true"></i><span data-i18n="nav.logout">${pg.t ? pg.t('nav.logout', 'Sign out') : 'Sign out'}</span></button>
          </div>
        </div>
      </div>`;
    // Dua menu lipat (pengalih aplikasi dan profil) dengan perilaku yang sama: klik di luar atau Escape menutup.
    const popover = (btn, menu, scope) => {
      const setOpen = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
      btn.addEventListener('click', () => setOpen(menu.hidden));
      document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest(scope)) setOpen(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); } });
    };
    popover(el.querySelector('.switch-btn'), el.querySelector('.switch-menu'), '.switcher');
    popover(el.querySelector('.profile-btn'), el.querySelector('.profile-menu'), '.profile');
    if (pg.bindModeSwitch) pg.bindModeSwitch(el);
    el.querySelector('.pm-logout').addEventListener('click', () => opts.onLogout?.());
    return {
      setUser({ name, roleLabel, can = [] }) {
        const displayName = name || 'Customer';
        const displayRole = roleLabel || 'Customer';
        el.querySelector('.avatar').textContent = initials(displayName);
        el.querySelector('.pname').textContent = `Halo, ${displayName}`;
        el.querySelector('.pm-name').textContent = displayName;
        el.querySelector('.pm-role').textContent = displayRole;
        el.querySelector('.pm-can').innerHTML = can.map((c) => `<li>${esc(c)}</li>`).join('');
      },
      setBadge(testid, value) { const b = el.querySelector(`[data-testid="${testid}"]`); if (b) b.textContent = value; },
    };
  }

  // ---------- Tampilan memuat, kosong, dan error ----------
  const view = {
    loading(rows = 4, label = 'Memuat data') {
      return `<div class="sk-list" aria-busy="true"><span class="sr-only">${esc(label)}...</span>${'<div class="sk-row" aria-hidden="true"><i></i><i></i><i></i></div>'.repeat(rows)}</div>`;
    },
    // action: { label, href } atau { label, id }
    empty({ icon = 'tray', title, text = '', action } = {}) {
      const act = !action ? '' : action.href
        ? `<a class="btn secondary sm" href="${action.href}">${esc(action.label)}</a>`
        : `<button type="button" class="secondary sm" id="${action.id}">${esc(action.label)}</button>`;
      return `<div class="state" data-state="empty"><i class="ph ph-${icon}" aria-hidden="true"></i><strong>${esc(title)}</strong>${text ? `<p>${esc(text)}</p>` : ''}${act}</div>`;
    },
    error(message) {
      return `<div class="state error" data-state="error" role="alert"><i class="ph ph-warning-circle" aria-hidden="true"></i><strong>Data gagal dimuat</strong><p>${esc(message)}</p><button type="button" class="secondary sm" data-retry>Coba lagi</button></div>`;
    },
  };

  // Jalankan fn yang mengisi el. Selama menunggu tampil skeleton, kalau gagal tampil error + tombol Coba lagi.
  async function load(el, fn, { rows = 4 } = {}) {
    el.innerHTML = view.loading(rows);
    try {
      await fn();
    } catch (err) {
      el.innerHTML = view.error(err.message || 'Periksa koneksimu, lalu coba lagi.');
      el.querySelector('[data-retry]').addEventListener('click', () => load(el, fn, { rows }), { once: true });
    }
  }

  // ---------- Paginasi ----------
  function pager(el, { page, totalPages, total, label = 'data', onPage }) {
    if (!total) { el.innerHTML = ''; return; }
    el.innerHTML = `<nav class="app-pager" aria-label="Halaman ${esc(label)}">
      <button type="button" class="secondary sm" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}><i class="ph ph-caret-left" aria-hidden="true"></i>Sebelumnya</button>
      <span class="pager-info" data-testid="pager-info" aria-live="polite">Halaman ${page} dari ${totalPages}<span class="muted"> · ${total} ${esc(label)}</span></span>
      <button type="button" class="secondary sm" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Berikutnya<i class="ph ph-caret-right" aria-hidden="true"></i></button>
    </nav>`;
    el.onclick = (e) => { const b = e.target.closest('[data-page]'); if (b && !b.disabled) onPage(Number(b.dataset.page)); };
  }

  // ---------- Dialog konfirmasi (role="dialog") ----------
  // Mengembalikan Promise: null kalau dibatalkan, atau FormData isi dialog kalau dikonfirmasi.
  function confirm({ title, body = '', fields = '', confirmLabel = 'Ya, lanjutkan', cancelLabel = 'Batal', danger = false }) {
    return new Promise((resolve) => {
      const opener = document.activeElement;
      const root = document.createElement('div');
      root.className = 'modal-backdrop';
      root.innerHTML = `<form class="modal" role="dialog" aria-modal="true" aria-labelledby="kit-m-title" aria-describedby="kit-m-desc" novalidate>
        <h2 id="kit-m-title">${esc(title)}</h2><p id="kit-m-desc">${body}</p>${fields}
        <div class="row"><button type="button" class="secondary" data-m="cancel">${esc(cancelLabel)}</button><button type="submit" class="${danger ? 'danger-solid' : ''}">${esc(confirmLabel)}</button></div>
      </form>`;
      document.body.append(root);
      const form = root.querySelector('form');
      const close = (result) => { root.remove(); document.removeEventListener('keydown', onKey); opener?.focus?.(); resolve(result); };
      const onKey = (e) => { if (e.key === 'Escape') close(null); };
      document.addEventListener('keydown', onKey);
      root.querySelector('[data-m="cancel"]').addEventListener('click', () => close(null));
      root.addEventListener('click', (e) => { if (e.target === root) close(null); });
      form.addEventListener('submit', (e) => { e.preventDefault(); close(new FormData(form)); });
      (form.querySelector('select, input, textarea') || root.querySelector('[data-m="cancel"]')).focus();
    });
  }

  // ---------- Tabel data jadi kartu di layar kecil ----------
  function labelTable(table) {
    table.dataset.stacked = '1';
    table.setAttribute('role', 'table');
    const heads = [...table.querySelectorAll('thead th')].map((th) => {
      const sr = th.querySelector('.sr-only');
      return sr && sr.textContent.trim() === th.textContent.trim() ? '' : th.textContent.trim();
    });
    table.querySelectorAll('thead, tbody').forEach((g) => g.setAttribute('role', 'rowgroup'));
    table.querySelectorAll('tr').forEach((tr) => tr.setAttribute('role', 'row'));
    table.querySelectorAll('thead th').forEach((th) => th.setAttribute('role', 'columnheader'));
    table.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { td.setAttribute('role', 'cell'); td.dataset.label = heads[i] || ''; }));
  }
  const stackAll = () => document.querySelectorAll('.stack-mobile table:not([data-stacked])').forEach(labelTable);
  new MutationObserver(stackAll).observe(document.documentElement, { childList: true, subtree: true });
  stackAll();

  window.Kit = { esc, rupiah, initials, debounce, dateTime, dateLong, toast, header, view, load, pager, confirm };
})();
