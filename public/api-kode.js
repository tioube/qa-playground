// Generator kode Playwright (Python dan TypeScript) untuk satu request.
// Dipakai API Lab (tab Kode) dan API Spec (tombol Salin kode), jadi hasil kodenya sama persis.
window.ApiKode = (() => {
  const ymd = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const besok = new Date(); besok.setDate(besok.getDate() + 1); if (besok.getDay() === 0) besok.setDate(besok.getDate() + 1);
  const m10 = new Date(); m10.setDate(m10.getDate() - 10);
  const TANGGAL = ymd(besok);
  const MUNDUR10 = ymd(m10);
  const unik = () => Math.random().toString(16).slice(2, 8);
  const isi = (v) => JSON.parse(JSON.stringify(v ?? null).replaceAll('TANGGAL', TANGGAL).replaceAll('MUNDUR10', MUNDUR10).replaceAll('UNIK', unik().toUpperCase()));

  // Bahasa pilihan pengguna (default ts)
  const bahasa = () => { try { return JSON.parse(localStorage.getItem('pwa-prefs-v1'))?.lang === 'py' ? 'py' : 'ts'; } catch { return 'ts'; } };

  /** pakaiAuth: kirim token di header Authorization atau tidak (Bearer JWT). */
  function kode({ lang, method, path, bodyText = '', pakaiAuth, origin }) {
    const m = method.toLowerCase();
    const [pathOnly, query] = path.trim().split('?');
    const qs = query ? Object.fromEntries(new URLSearchParams(query)) : null;
    let data = null;
    try { data = ['post', 'put', 'patch'].includes(m) && bodyText.trim() ? JSON.parse(bodyText) : null; } catch { data = null; }
    if (lang === 'py') {
      const pyVal = (v) => JSON.stringify(v, null, 4).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None');
      const args = [`"${pathOnly}"`];
      if (qs) args.push(`params=${pyVal(qs)}`);
      if (data) args.push(`data=${pyVal(data)}`);
      if (pakaiAuth) args.push('headers={"Authorization": f"Bearer {token}"}');
      return `# api = playwright.request.new_context(base_url="${origin || ''}")\nres = api.${m}(${args.join(', ')})\nprint(res.status, res.json() if res.body() else "")`;
    }
    const opts = [];
    if (qs) opts.push(`params: ${JSON.stringify(qs)}`);
    if (data) opts.push(`data: ${JSON.stringify(data, null, 2).replace(/\n/g, '\n  ')}`);
    if (pakaiAuth) opts.push('headers: { Authorization: `Bearer ${token}` }');
    return `// fixture { request } memakai baseURL dari playwright.config.ts\nconst res = await request.${m}('${pathOnly}'${opts.length ? `, {\n  ${opts.join(',\n  ')},\n}` : ''});\nconsole.log(res.status(), await res.text());`;
  }

  return { kode, isi, bahasa };
})();
