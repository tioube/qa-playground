/* =====================================================================
   Playwright Academy Shell (playwright.tiyurlab.com & /academy/)
   Handles: Top bar, live '/' sidebar search, progress tracking (localStorage),
   TypeScript / Python code toggle, EN (default) / ID language toggle,
   and smart cross-domain links back to tiyurlab.com Playground.
   ===================================================================== */
(function () {
  'use strict';

  const LANG_KEY = 'pg-lang';
  const CODE_KEY = 'academy-code-lang';
  const DONE_KEY = 'academy-done';
  const root = document.documentElement;

  const isSubdomain = () => /^playwright\./i.test(location.hostname);
  const playgroundBase = () => {
    if (isSubdomain()) {
      const parentHost = location.hostname.replace(/^playwright\./i, '');
      return `${location.protocol}//playground.${parentHost}${location.port ? ':' + location.port : ''}`;
    }
    return '';
  };

  const playgroundUrl = (relPath) => {
    const clean = relPath.replace(/^\//, '');
    if (isSubdomain()) return `${playgroundBase()}/${clean}`;
    return clean ? `/${clean}` : '/playground.html';
  };

  const academyUrl = (relPath) => {
    const clean = relPath.replace(/^\//, '');
    if (isSubdomain()) return `/${clean}`;
    return `/academy/${clean}`;
  };

  const moduleUrl = (id) => (isSubdomain() ? `/m/${id}` : `/academy/module.html?id=${id}`);
  const setupUrl = () => (isSubdomain() ? '/mulai' : '/academy/mulai.html');
  const cheatsheetUrl = () => (isSubdomain() ? '/cheatsheet' : '/academy/cheatsheet.html');
  const homeUrl = () => (isSubdomain() ? '/' : '/academy/');

  const getLang = () => {
    try { return localStorage.getItem(LANG_KEY) === 'id' ? 'id' : 'en'; }
    catch { return 'en'; }
  };
  const getCodeLang = () => {
    try { return localStorage.getItem(CODE_KEY) === 'py' ? 'py' : 'ts'; }
    catch { return 'ts'; }
  };
  const getDone = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch { return new Set(); }
  };
  const saveDone = (set) => {
    try { localStorage.setItem(DONE_KEY, JSON.stringify([...set])); } catch {}
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Safe inline prose formatter: escapes HTML, renders `inline code` as <code>, and -> as →
  const fmt = (s) =>
    esc(s)
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/ -&gt; /g, ' → ');

  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.textContent = msg;
    clearTimeout(window.__acToast);
    window.__acToast = setTimeout(() => (el.textContent = ''), 2400);
  }

  function copyText(text, btn) {
    const write = navigator.clipboard
      ? navigator.clipboard.writeText(text)
      : Promise.resolve().then(() => {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.append(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        });
    write.then(() => {
      toast(getLang() === 'id' ? 'Kode disalin!' : 'Code copied!');
      if (btn) {
        const orig = btn.innerHTML;
        btn.innerHTML = `<i class="ph ph-check" aria-hidden="true"></i> ${getLang() === 'id' ? 'Tersalin' : 'Copied'}`;
        setTimeout(() => (btn.innerHTML = orig), 1600);
      }
    });
  }

  const UI = {
    en: {
      brandSub: 'tiyurlab',
      searchPh: 'Search modules or topics',
      progressOf: (n, total) => `${n} of ${total}`,
      homeNav: 'Home & Syllabus',
      pgNav: 'QA Playground',
      setupNav: 'Step 0 · Setup',
      appendix: 'Appendix',
      csNav: 'TS & Python Cheatsheet',
    },
    id: {
      brandSub: 'tiyurlab',
      searchPh: 'Cari modul atau topik',
      progressOf: (n, total) => `${n} dari ${total}`,
      homeNav: 'Beranda & Silabus',
      pgNav: 'QA Playground',
      setupNav: 'Langkah 0 · Persiapan',
      appendix: 'Lampiran',
      csNav: 'Cheatsheet TS & Python',
    },
  };

  function setLang(lang) {
    const next = lang === 'id' ? 'id' : 'en';
    root.lang = next;
    root.dataset.lang = next;
    try { localStorage.setItem(LANG_KEY, next); } catch {}
    renderShell();
    document.dispatchEvent(new CustomEvent('ac-update'));
  }

  function setCodeLang(codeLang) {
    const next = codeLang === 'py' ? 'py' : 'ts';
    root.dataset.codeLang = next;
    try { localStorage.setItem(CODE_KEY, next); } catch {}
    renderShell();
    document.dispatchEvent(new CustomEvent('ac-update'));
  }

  function toggleDone(modId) {
    const done = getDone();
    const added = !done.has(modId);
    if (added) done.add(modId); else done.delete(modId);
    saveDone(done);
    toast(
      getLang() === 'id'
        ? (added ? 'Modul ditandai selesai!' : 'Tanda selesai dihapus')
        : (added ? 'Module marked complete!' : 'Completion mark removed')
    );
    renderShell();
    document.dispatchEvent(new CustomEvent('ac-update'));
    return added;
  }

  let currentPage = { type: 'home', id: '' };

  function renderShell() {
    const lang = getLang();
    const codeLang = getCodeLang();
    const done = getDone();
    const data = window.ACADEMY_DATA;
    const ui = UI[lang];
    root.lang = lang;
    root.dataset.lang = lang;
    root.dataset.codeLang = codeLang;

    const headerEl = document.getElementById('ac-header');
    if (headerEl) {
      const pct = data.modules.length ? done.size / data.modules.length : 0;
      const circ = 2 * Math.PI * 8;
      const offset = (circ * (1 - pct)).toFixed(1);
      headerEl.innerHTML = `
        <button type="button" class="ac-menu-btn" id="ac-menu-btn" aria-label="Menu"><i class="ph ph-list" aria-hidden="true"></i></button>
        <a class="ac-brand" href="${homeUrl()}">
          <img src="/assets/logo.png" alt="" width="30" height="30">
          <span>Playwright Academy <small>${ui.brandSub}</small></span>
        </a>
        <div class="ac-search">
          <i class="ph ph-magnifying-glass" aria-hidden="true"></i>
          <input type="search" id="ac-search-input" placeholder="${esc(ui.searchPh)}" autocomplete="off" data-testid="ac-search">
          <kbd>/</kbd>
        </div>
        <div class="ac-header-right">
          <a class="ac-prog-pill" href="${homeUrl()}" data-testid="ac-progress" title="${esc(ui.progressOf(done.size, data.modules.length))}">
            <svg class="ac-ring" viewBox="0 0 20 20" aria-hidden="true">
              <circle class="bg" cx="10" cy="10" r="8"></circle>
              <circle class="fg" cx="10" cy="10" r="8" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <span>${ui.progressOf(done.size, data.modules.length)}</span>
          </a>
          <div class="ac-seg" role="group" aria-label="Code language">
            <button type="button" data-ac-code="ts" data-testid="ac-code-ts" aria-pressed="${codeLang === 'ts'}">TS</button>
            <button type="button" data-ac-code="py" data-testid="ac-code-py" aria-pressed="${codeLang === 'py'}">Python</button>
          </div>
          <div class="ac-seg" role="group" aria-label="Language">
            <button type="button" data-ac-lang="en" data-testid="ac-lang-en" aria-pressed="${lang === 'en'}">EN</button>
            <button type="button" data-ac-lang="id" data-testid="ac-lang-id" aria-pressed="${lang === 'id'}">ID</button>
          </div>
        </div>`;

      headerEl.querySelectorAll('[data-ac-code]').forEach((b) =>
        b.addEventListener('click', () => setCodeLang(b.dataset.acCode))
      );
      headerEl.querySelectorAll('[data-ac-lang]').forEach((b) =>
        b.addEventListener('click', () => setLang(b.dataset.acLang))
      );
      headerEl.querySelector('#ac-menu-btn')?.addEventListener('click', () => {
        document.getElementById('ac-sidebar')?.classList.toggle('open');
      });
      const searchInput = headerEl.querySelector('#ac-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', () => filterSidebar(searchInput.value));
      }
    }

    const sideEl = document.getElementById('ac-sidebar');
    if (sideEl) {
      const phasesHtml = data.phases.map((p) => {
        const mods = data.modules.filter((m) => m.phase === p.slug);
        const doneCount = mods.filter((m) => done.has(m.slug)).length;
        const items = mods.map((m) => {
          const isCur = currentPage.type === 'module' && currentPage.id === m.slug;
          const isDone = done.has(m.slug);
          const title = m[lang].title;
          const searchBlob = `${m.slug} ${m.en.title} ${m.id.title} ${m[lang].summary}`.toLowerCase();
          return `<li data-search="${esc(searchBlob)}">
            <a class="ac-nav-link${isDone ? ' is-done' : ''}" href="${moduleUrl(m.slug)}"${isCur ? ' aria-current="page"' : ''}>
              <span class="ac-num">${String(m.num).padStart(2, '0')}</span>
              <span>${esc(title)}</span>
              <i class="ph ph-check-circle ac-chk" aria-hidden="true"></i>
            </a>
          </li>`;
        }).join('');
        const phasePct = mods.length ? Math.round((doneCount / mods.length) * 100) : 0;
        return `<div class="ac-phase-grp">
          <div class="ac-phase-head"><span>${esc(p[lang].name)}</span><span>${doneCount}/${mods.length}</span></div>
          <div class="ac-phase-bar" aria-hidden="true"><i style="width:${phasePct}%"></i></div>
          <ul class="ac-phase-list">${items}</ul>
        </div>`;
      }).join('');

      sideEl.innerHTML = `
        <div class="ac-nav-top">
          <a class="ac-nav-link" href="${homeUrl()}"${currentPage.type === 'home' ? ' aria-current="page"' : ''}>
            <i class="ph ph-house" aria-hidden="true"></i><span>${esc(ui.homeNav)}</span>
          </a>
          <a class="ac-nav-link" href="${playgroundUrl('')}">
            <i class="ph ph-flask" aria-hidden="true"></i><span>${esc(ui.pgNav)}</span>
            <i class="ph ph-arrow-up-right" style="margin-left:auto;font-size:13px;" aria-hidden="true"></i>
          </a>
          <a class="ac-nav-link" href="${setupUrl()}"${currentPage.type === 'mulai' ? ' aria-current="page"' : ''}>
            <i class="ph ph-lightning" aria-hidden="true"></i><span>${esc(ui.setupNav)}</span>
          </a>
        </div>
        ${phasesHtml}
        <div class="ac-phase-grp" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--line);">
          <div class="ac-phase-head"><span>${esc(ui.appendix)}</span></div>
          <ul class="ac-phase-list">
            <li>
              <a class="ac-nav-link" href="${cheatsheetUrl()}"${currentPage.type === 'cheatsheet' ? ' aria-current="page"' : ''}>
                <i class="ph ph-book-open" aria-hidden="true"></i><span>${esc(ui.csNav)}</span>
              </a>
            </li>
          </ul>
        </div>`;
    }
  }

  function filterSidebar(q) {
    const term = String(q || '').trim().toLowerCase();
    document.querySelectorAll('#ac-sidebar .ac-phase-list li[data-search]').forEach((li) => {
      const match = !term || li.textContent.toLowerCase().includes(term) || li.dataset.search.includes(term);
      li.style.display = match ? '' : 'none';
    });
  }

  // Shortcut '/' focuses search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      const inp = document.getElementById('ac-search-input');
      if (inp) { e.preventDefault(); inp.focus(); }
    }
  });

  function init(pageMeta) {
    currentPage = pageMeta || { type: 'home', id: '' };
    renderShell();
  }

  window.Academy = {
    init,
    getLang,
    setLang,
    getCodeLang,
    setCodeLang,
    getDone,
    toggleDone,
    esc,
    fmt,
    toast,
    copyText,
    playgroundUrl,
    academyUrl,
    moduleUrl,
    setupUrl,
    cheatsheetUrl,
    homeUrl,
  };
})();
