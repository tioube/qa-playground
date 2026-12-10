/* Halaman login TokoQA: tombol "Lihat" password dan tombol "Pakai" akun latihan.
   Kirim form dan simpan token tetap ditulis di halaman login, karena tujuan setelah login spesifik. */
(function () {
  const form = document.getElementById('login-form');
  const pw = document.getElementById('password');
  const toggle = document.getElementById('pw-toggle');

  // Tampilkan atau sembunyikan password
  if (toggle && pw) {
    toggle.addEventListener('click', () => {
      const show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      toggle.querySelector('span').textContent = show ? 'Sembunyikan' : 'Lihat';
      toggle.querySelector('i').className = show ? 'ph ph-eye-slash' : 'ph ph-eye';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });
  }

  // Tombol "Pakai" mengisi form dengan akun latihan, lalu fokus pindah ke tombol Masuk
  if (form) {
    document.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => {
      const [u, p] = b.dataset.fill.split(':');
      form.username.value = u;
      form.password.value = p;
      const errEl = document.getElementById('error');
      if (errEl) errEl.textContent = '';
      form.querySelector('button[type=submit]')?.focus();
    }));
  }
})();
