// Model alur bisnis dari kontrak (x-alur di /spec/<proyek>.json).
// Dipakai API Spec dan API Lab, jadi nomor langkah, peran, dan serah terima di kedua halaman selalu sama.
window.Alur = (() => {
  // Nada warna per peran: a = customer (hijau), b = admin (biru), n = netral (publik atau bersama)
  const NADA = { customer: 'a', admin: 'b' };
  const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

  function model(spec) {
    const a = spec['x-alur'] || { ringkas: '', jalur: [], langkah: [], serah: [] };
    const ops = {};
    for (const [path, item] of Object.entries(spec.paths || {})) {
      for (const m of METHODS) {
        if (item[m]) ops[item[m].operationId] = { path, method: m, ...item[m] };
      }
    }
    const langkah = (a.langkah || []).map((l) => ({
      ...l,
      id: l.no !== undefined ? `langkah-${l.no}` : `bantu-${l.judul.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      jalur: l.jalur ?? l.peran.filter((p) => (a.jalur || []).includes(p))
    }));
    const byNo = Object.fromEntries(langkah.filter((l) => l.no !== undefined).map((l) => [l.no, l]));
    const diLangkah = {};
    for (const l of langkah) {
      for (const id of l.ops || []) {
        (diLangkah[id] ??= []).push(l);
      }
    }
    const serah = (a.serah || []).map((s) => {
      const dari = byNo[s.dari] || { jalur: [] };
      const ke = byNo[s.ke] || { jalur: [] };
      const keJalur = ke.jalur.find((j) => !dari.jalur.includes(j)) ?? ke.jalur[0];
      const dariJalur = dari.jalur.find((j) => j !== keJalur) ?? dari.jalur[0];
      return { ...s, dariJalur, keJalur };
    });
    return {
      ringkas: a.ringkas,
      jalur: a.jalur || [],
      langkah,
      urut: langkah.filter((l) => l.no !== undefined && !l.kapanSaja),
      kapan: langkah.filter((l) => l.kapanSaja),
      bantu: langkah.filter((l) => l.bantu),
      ops,
      diLangkah,
      serah,
      byNo,
    };
  }

  // Langkah tanpa jalur (alat bantu) selalu tampil. Tanpa peran yang disorot, semua langkah tampil.
  const disorot = (l, peran) => !peran || !l.jalur.length || l.jalur.includes(peran);
  const nada = (peran) => NADA[peran] ?? 'n';
  // Warna langkah: netral kalau terbuka untuk publik atau dipakai dua jalur, selain itu warna jalurnya
  const nadaLangkah = (l) => (l.peran.includes('publik') || l.jalur.length !== 1 ? 'n' : nada(l.jalur[0]));

  return { model, disorot, nada, nadaLangkah };
})();
