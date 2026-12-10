/* =====================================================================
   Detailed Multi-Section H2 Outlines, Numbered Exercises, and m17
   12-Item Review Checklist for all 17 Playwright Academy modules.
   Mirrors playwright.aminhamzah.com/m/m01..m17 structure (bilingual EN/ID),
   strictly targeting Arena & TokoQA.
   ===================================================================== */
(function () {
  'use strict';
  const DETAIL = {
    m01: {
      readMins: 6,
      docsByLang: {
        ts: 'https://playwright.dev/docs/intro',
        py: 'https://playwright.dev/python/docs/intro',
      },
      toc: {
        en: [
          ['#s-what', 'What is test automation?'],
          ['#s-team', 'Manual vs automation: one team'],
          ['#s-pyramid', 'The test pyramid'],
          ['#s-when', 'When to automate'],
          ['#s-mindset', 'Automation engineer mindset'],
          ['#s-example', 'Example test you will write'],
          ['#sec-exercise', 'Exercises (3)'],
          ['#sec-summary', 'Summary & practice'],
        ],
        id: [
          ['#s-what', 'Apa itu automation testing?'],
          ['#s-team', 'Manual vs automation: satu tim'],
          ['#s-pyramid', 'Test pyramid: test ditaruh di mana?'],
          ['#s-when', 'Kapan sebaiknya diotomasi?'],
          ['#s-mindset', 'Cara berpikir automation engineer'],
          ['#s-example', 'Contoh test yang nanti kamu tulis'],
          ['#sec-exercise', 'Latihan (3)'],
          ['#sec-summary', 'Rangkuman dan latihan'],
        ],
      },
      richRender(lang, codeLang, { esc, hl, playgroundUrl }) {
        const isId = lang === 'id';
        const sampleCode = codeLang === 'py'
          ? `from playwright.sync_api import expect

def test_login_berhasil(page):
    # 1. Siapkan kondisi
    page.goto("/login-toko.html")

    # 2. Lakukan aksi
    page.get_by_label("Username").fill("customer")
    page.get_by_label("Password").fill("rahasia123")
    page.get_by_role("button", name="Masuk").click()

    # 3. Periksa hasil
    expect(page.get_by_test_id("greeting")).to_have_text("Halo, Rina Wulandari")`
          : `import { test, expect } from '@playwright/test';

test('login berhasil', async ({ page }) => {
  // 1. Siapkan kondisi
  await page.goto('/login-toko.html');

  // 2. Lakukan aksi
  await page.getByLabel('Username').fill('customer');
  await page.getByLabel('Password').fill('rahasia123');
  await page.getByRole('button', { name: 'Masuk' }).click();

  // 3. Periksa hasil
  await expect(page.getByTestId('greeting')).toHaveText('Halo, Rina Wulandari');
});`;

        const lines = codeLang === 'py'
          ? [
              ['def test_login_berhasil(page):', isId ? 'Satu test case. Awalan <code>test_</code> dikenali pytest; <code>page</code> adalah tab browser yang otomatis disiapkan.' : 'A single test case. The <code>test_</code> prefix tells pytest to run it; <code>page</code> is an auto-provisioned browser tab.'],
              ['page.goto("/login-toko.html")', isId ? 'Precondition: membuka halaman login TokoQA.' : 'Precondition: opens the TokoQA login page.'],
              ['page.get_by_label("Username").fill("customer")', isId ? 'Mencari input berlabel Username lalu mengetik <code>customer</code>.' : 'Finds the input labeled Username and types <code>customer</code>.'],
              ['page.get_by_role("button", name="Masuk").click()', isId ? 'Mencari tombol bernama <code>Masuk</code> lalu mengkliknya.' : 'Finds the button named <code>Masuk</code> and clicks it.'],
              ['expect(...).to_have_text("Halo, Rina Wulandari")', isId ? 'Expected result: teks sapaan wajib cocok; jika beda, test gagal dan menampilkan teks aktualnya.' : 'Expected result: the greeting must match; on mismatch, the test fails and prints the actual text.'],
            ]
          : [
              ["test('login berhasil', async ({ page }) => {", isId ? 'Satu test case dengan nama yang jelas; <code>page</code> otomatis disiapkan Playwright.' : 'A single test case with a readable name; <code>page</code> is auto-provisioned by Playwright.'],
              ["await page.goto('/login-toko.html');", isId ? 'Precondition: membuka halaman login TokoQA. <code>await</code> menunggu sampai halaman siap.' : 'Precondition: opens TokoQA login. <code>await</code> waits until navigation completes.'],
              ["await page.getByLabel('Username').fill('customer');", isId ? 'Mencari input berlabel Username lalu mengetik <code>customer</code>.' : 'Finds the input labeled Username and fills <code>customer</code>.'],
              ["await page.getByRole('button', { name: 'Masuk' }).click();", isId ? 'Mencari tombol bernama <code>Masuk</code> lalu mengkliknya.' : 'Finds the button named <code>Masuk</code> and clicks it.'],
              ["await expect(...).toHaveText('Halo, Rina Wulandari');", isId ? 'Expected result: memverifikasi sapaan dengan auto-retry hingga cocok atau timeout.' : 'Expected result: auto-retries until the greeting text matches or times out.'],
            ];

        const manualRows = isId
          ? [
              ['Kecepatan', 'Lambat kalau diulang', 'Cepat, bisa jalan paralel'],
              ['Ketelitian', 'Bisa lupa atau salah langkah', 'Selalu sama persis'],
              ['Biaya di awal', 'Kecil', 'Besar, karena menulis kode'],
              ['Biaya jangka panjang', 'Bertambah setiap rilis', 'Makin hemat, sekali tulis dipakai berkali-kali'],
              ['Menemukan bug baru', 'Jago, memakai intuisi', 'Kurang, hanya mengecek yang ditulis'],
              ['Menilai tampilan & UX', 'Hanya manusia', 'Tidak bisa'],
              ['Mengecek fitur lama aman', 'Membosankan', 'Paling cocok'],
            ]
          : [
              ['Speed', 'Slow when repeated', 'Fast, runs in parallel'],
              ['Consistency', 'Easy to skip or miss a step', 'Identical every single run'],
              ['Upfront cost', 'Low', 'Higher (writing & structuring code)'],
              ['Long-term cost', 'Grows with every release', 'Pays off — written once, run hundreds of times'],
              ['Finding new bugs', 'Strong (human intuition)', 'Limited to what assertions check'],
              ['Visual & UX feel', 'Humans only', 'Cannot judge aesthetics'],
              ['Regression checks', 'Repetitive & tiring', 'Ideal fit'],
            ];

        const whenRows = isId
          ? [
              ['Pengecekan rutin setiap rilis', 'Fitur yang tampilannya masih berubah setiap hari'],
              ['Alur penting: login, pembayaran, checkout', 'Mencari celah dengan mencoba-coba (exploratory testing)'],
              ['Skenario dengan banyak kombinasi data', 'Menilai tampilan dan kenyamanan'],
              ['Pengecekan di banyak browser atau perangkat', 'Test sekali pakai yang tidak akan diulang'],
              ['Cek cepat setelah rilis (smoke test)', 'Skenario yang butuh CAPTCHA atau OTP dari HP'],
            ]
          : [
              ['Routine regression checks every release', 'Features whose UI changes daily'],
              ['Critical journeys: login, payment, checkout', 'Exploratory testing & usability discovery'],
              ['Scenarios with many data combinations', 'Judging visual polish and UX comfort'],
              ['Cross-browser & multi-device verification', 'One-off tests that will never be rerun'],
              ['Post-release smoke tests', 'Flows gated by CAPTCHA or physical SMS OTP'],
            ];

        const mindset = isId
          ? [
              ['Test juga kode.', 'Rawat kebersihannya, beri nama jelas, dan ikutkan dalam code review.'],
              ['Setiap test berdiri sendiri.', 'Hasilnya harus sama walau dijalankan sendirian atau dalam urutan acak.'],
              ['Test yang gagal memberi petunjuk.', 'Pesan error harus jelas menunjukkan expected vs actual.'],
              ['Hindari test flaky.', 'Test yang kadang lulus kadang gagal merusak kepercayaan tim.'],
              ['Curigai test yang tidak pernah gagal.', 'Sengaja rusak aplikasinya; jika test tetap hijau, artinya ia tidak mengecek apa-apa.'],
            ]
          : [
              ['Tests are production code.', 'Keep them clean, readable, and reviewed in Pull Requests.'],
              ['Every test stands alone.', 'Independent — same result when run solo or in any parallel order.'],
              ['Failing tests give clear clues.', 'Assertion diffs should immediately show expected vs actual.'],
              ['Eliminate flaky tests.', 'Intermittent pass/fail quickly erodes team trust in CI.'],
              ['Distrust tests that never fail.', 'Intentionally break the feature; if the test stays green, it checks nothing.'],
            ];

        const ex3Rows = isId
          ? [
              ['Login berhasil & gagal', 'Otomasi', 'Dipakai setiap rilis dan jadi gerbang utama semua fitur.'],
              ['Checkout end-to-end', 'Otomasi', 'Alur bisnis paling kritis berdampak langsung ke transaksi.'],
              ['Validasi form & kupon', 'Otomasi', 'Banyak kombinasi data, cepat diuji lewat API/UI.'],
              ['Kerapian tampilan & UX', 'Manual', 'Membutuhkan penilaian estetika dan kenyamanan manusia.'],
              ['Fitur baru yang desainnya berubah tiap hari', 'Manual dulu', 'Tunggu UI stabil agar tidak terus menulis ulang locator.'],
            ]
          : [
              ['Login pass & fail', 'Automate', 'Run every release and gates every authenticated feature.'],
              ['End-to-end checkout', 'Automate', 'Highest-risk revenue flow; must never regress.'],
              ['Form & coupon validation', 'Automate', 'Many data permutations, ideal for parameterized API/UI tests.'],
              ['Visual polish & UX feel', 'Manual', 'Requires human judgment and empathy.'],
              ['Prototype UI changing daily', 'Manual first', 'Wait until UI settles to avoid constant locator churn.'],
            ];

        const tk = isId
          ? [
              'Automation testing = program yang mencoba aplikasi dan mengecek hasilnya.',
              'Automation untuk yang berulang, manusia untuk mencari celah. Keduanya satu tim.',
              'Test E2E sedikit saja, khusus alur paling penting. Sisanya lewat API dan unit test.',
            ]
          : [
              'Automation testing = code that drives your app and asserts the expected outcome.',
              'Automation handles repetition; humans explore edge cases. Both work as one team.',
              'Keep E2E tests lean for critical paths; push broader coverage to fast API and unit tests.',
            ];

        const exCk = (i) => { try { return localStorage.getItem(`ac-tried-m01-${i}`) === '1'; } catch { return false; } };

        return {
          sampleCode,
          bodyHtml: `
            <p style="font-size:15.5px;color:var(--ink-2);line-height:1.65;">${isId
              ? 'Automation testing membuat pengecekan rutin berjalan sendiri, supaya waktumu dipakai untuk mencari bug yang belum terpikirkan.'
              : 'Test automation lets routine regression checks run by themselves, freeing your time to hunt for subtle bugs nobody has thought of yet.'}</p>

            <div class="ac-callout qa">
              <i class="ph ph-briefcase" aria-hidden="true"></i>
              <div>
                <strong>${isId ? 'Di dunia QA' : 'In real-world QA'}</strong>
                <p>${isId
                  ? 'Ingat regression test sebelum rilis: test case yang sama dijalankan ulang di setiap build. Automation testing adalah test case itu, ditulis sekali sebagai kode, lalu komputer yang menjalankannya setiap kali dibutuhkan.'
                  : 'Think of pre-release regression testing: the same checklist executed on every build. Automation testing turns that checklist into code once so machines run it reliably on demand.'}</p>
              </div>
            </div>

            <h2 class="ac-h2" id="s-what">${isId ? 'Apa itu automation testing?' : 'What is test automation?'}</h2>
            <p style="color:var(--ink-2);line-height:1.65;">${isId
              ? 'Automation testing adalah program kecil yang menjalankan langkah penggunaan aplikasi lalu memeriksa hasilnya. Bayangkan 40 skenario × 3 browser = 120 pengecekan manual tiap rilis — dengan script otomatis, semuanya selesai dalam hitungan menit.'
              : 'Test automation is a small program that executes user steps and verifies the outcome. Imagine 40 scenarios × 3 browsers = 120 manual checks per release — automated, the entire suite finishes in minutes.'}</p>

            <div class="ac-flow" aria-label="3 steps of a test">
              <div class="ac-flow-node">
                <strong>${isId ? '1. Siapkan kondisi' : '1. Prepare state'}</strong>
                <span>${isId ? 'buka halaman login' : 'open the login page'}</span>
              </div>
              <div class="ac-flow-arrow" aria-hidden="true">→</div>
              <div class="ac-flow-node">
                <strong>${isId ? '2. Lakukan aksi' : '2. Perform action'}</strong>
                <span>${isId ? 'isi username & password, klik Masuk' : 'fill username & password, click Sign in'}</span>
              </div>
              <div class="ac-flow-arrow" aria-hidden="true">→</div>
              <div class="ac-flow-node hl">
                <strong>${isId ? '3. Periksa hasil' : '3. Check result'}</strong>
                <span>${isId ? 'apakah muncul "Halo, Rina Wulandari"?' : 'does "Halo, Rina Wulandari" appear?'}</span>
              </div>
            </div>

            <p style="color:var(--ink-2);line-height:1.65;">${isId
              ? 'Langkah ke-3 adalah yang paling penting. Mengklik tombol tanpa memeriksa hasilnya belum disebut test — pengecekan otomatis inilah yang disebut <strong>assertion</strong> (dibahas tuntas di Modul 6).'
              : 'Step 3 is the most important part. Clicking buttons without verifying the outcome is not a test yet — that automated check is called an <strong>assertion</strong> (covered in Module 6).'}</p>

            <div class="ac-callout qa">
              <i class="ph ph-briefcase" aria-hidden="true"></i>
              <div>
                <strong>${isId ? 'Di dunia QA' : 'In real-world QA'}</strong>
                <p>${isId
                  ? 'Ketiga langkah ini sama persis dengan struktur test case manual: <strong>precondition</strong>, <strong>test steps</strong>, dan <strong>expected result</strong>. Assertion adalah expected result yang dicek oleh komputer.'
                  : 'These three steps map 1:1 to manual test cases: <strong>precondition</strong>, <strong>test steps</strong>, and <strong>expected result</strong>. An assertion is simply an expected result verified by code.'}</p>
              </div>
            </div>

            <h2 class="ac-h2" id="s-team">${isId ? 'Manual vs automation: satu tim' : 'Manual vs automation: one team'}</h2>
            <div class="table-wrap"><table class="ac-table">
              <thead><tr><th></th><th>${isId ? 'Manual testing' : 'Manual testing'}</th><th>${isId ? 'Automation testing' : 'Automation testing'}</th></tr></thead>
              <tbody>${manualRows.map(([k, m, a]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(m)}</td><td>${esc(a)}</td></tr>`).join('')}</tbody>
            </table></div>
            <p class="muted">${isId
              ? 'Automation tidak menggantikan QA manual. Automation mengambil pekerjaan yang berulang, supaya kamu punya waktu untuk mencari celah dan menilai risiko.'
              : 'Automation does not replace manual QA. It absorbs repetitive checks so you can focus on exploring edge cases and assessing product risk.'}</p>

            <h2 class="ac-h2" id="s-pyramid">${isId ? 'Test pyramid: test ditaruh di mana?' : 'The test pyramid: where do tests belong?'}</h2>
            <div class="ac-pyramid" aria-label="Test pyramid">
              <div class="ac-pyr-lvl p1"><strong>UI / End-to-End</strong><span>${isId ? 'sedikit, lambat, paling mirip pengguna' : 'few, slower, closest to real users'}</span></div>
              <div class="ac-pyr-lvl p2"><strong>API / Integration</strong><span>${isId ? 'sedang, cepat, stabil' : 'moderate, fast, stable'}</span></div>
              <div class="ac-pyr-lvl p3"><strong>Unit test</strong><span>${isId ? 'banyak, sangat cepat, ditulis developer' : 'many, ultra-fast, written by developers'}</span></div>
            </div>
            <ul style="display:grid;gap:6px;padding-left:20px;color:var(--ink-2);line-height:1.6;">
              <li><strong>Unit test:</strong> ${isId ? 'mengecek potongan kode kecil; biasanya ditulis developer.' : 'verifies small isolated functions; usually written by developers.'}</li>
              <li><strong>API test:</strong> ${isId ? 'mengecek jalur data antara UI dan server; cepat dan stabil (dibahas di Modul 13).' : 'verifies contracts and business rules between UI and server; fast and stable (Module 13).'}</li>
              <li><strong>UI / End-to-End (E2E) test:</strong> ${isId ? 'membuka browser asli dan bertindak seperti pengguna; area utama Playwright.' : 'drives a real browser like a real user; where Playwright shines.'}</li>
            </ul>

            <h2 class="ac-h2" id="s-when">${isId ? 'Kapan sebaiknya diotomasi?' : 'When to automate (and when not to)'}</h2>
            <div class="table-wrap"><table class="ac-table">
              <thead><tr><th>${isId ? 'Cocok diotomasi' : 'Great fit for automation'}</th><th>${isId ? 'Lebih baik manual' : 'Better kept manual'}</th></tr></thead>
              <tbody>${whenRows.map(([y, n]) => `<tr><td>${esc(y)}</td><td>${esc(n)}</td></tr>`).join('')}</tbody>
            </table></div>
            <p class="muted">${isId
              ? 'Hitung ROI sederhana: 1 skenario manual × 5 menit × 3 browser × 4 rilis/bulan = 60 menit/bulan. Menulis script butuh ~2 jam, artinya balik modal dalam 2 bulan.'
              : 'Simple ROI math: 1 manual scenario × 5 min × 3 browsers × 4 releases/month = 60 min/month. Writing the test takes ~2 hours — breaking even in 2 months.'}</p>

            <h2 class="ac-h2" id="s-mindset">${isId ? 'Cara berpikir automation engineer' : 'How an automation engineer thinks'}</h2>
            <ol style="display:grid;gap:8px;padding-left:20px;color:var(--ink-2);line-height:1.6;">
              ${mindset.map(([t, d]) => `<li><strong>${esc(t)}</strong> ${esc(d)}</li>`).join('')}
            </ol>

            <h2 class="ac-h2" id="s-example">${isId ? 'Contoh test yang nanti kamu tulis' : "Example test you'll write soon"}</h2>
            <p style="color:var(--ink-2);">${isId
              ? 'Belum perlu paham tiap baris hari ini — setelah Fase 2 kamu akan bisa menulisnya sendiri. Gunakan tombol TS / Python di kanan atas untuk berganti bahasa.'
              : 'No need to memorize every line today — after Phase 2 you will write this fluently. Toggle TS / Python at the top right to compare syntax.'}</p>
            <div class="ac-code">
              <div class="ac-code-head">
                <span>${codeLang === 'py' ? 'tests/test_login.py' : 'tests/login.spec.ts'}</span>
                <button type="button" class="btn secondary ac-copy" id="btn-copy-code"><i class="ph ph-copy" aria-hidden="true"></i> ${isId ? 'Salin' : 'Copy'}</button>
              </div>
              <pre><code>${hl(sampleCode, codeLang)}</code></pre>
            </div>
            <p class="muted" style="font-size:13px;margin:-6px 0 12px;">${isId ? 'Komentar 1, 2, dan 3 menandai tiga langkah tadi: siapkan, aksi, periksa.' : 'Comments 1, 2, and 3 mark the three core steps: prepare, act, assert.'}</p>

            <details class="ac-details">
              <summary><i class="ph ph-list-numbers" aria-hidden="true"></i> ${isId ? 'Arti setiap baris' : 'Line-by-line explanation'}</summary>
              <div class="ac-details-body">
                <ol style="margin:0;padding-left:18px;display:grid;gap:8px;">
                  ${lines.map(([c, exp]) => `<li><code>${hl(c, codeLang)}</code> — ${exp}</li>`).join('')}
                </ol>
              </div>
            </details>

            <details class="ac-details">
              <summary><i class="ph ph-toolbox" aria-hidden="true"></i> ${isId ? 'Lebih jauh (opsional) · Trik komunitas' : 'Go further (optional) · Community tips'}</summary>
              <div class="ac-details-body">
                <ul style="margin:0;padding-left:18px;display:grid;gap:6px;">
                  <li><strong>Testing Trophy:</strong> ${isId ? 'Tim frontend sering memperbanyak integration test + static checks (TypeScript, linter) dan menjaga E2E tetap ringkas.' : 'Frontend teams often invest heavily in integration tests + static checks while keeping E2E lean.'}</li>
                  <li><strong>${isId ? 'Mulai dari yang paling berisiko:' : 'Start with highest risk:'}</strong> ${isId ? 'Prioritaskan berdasarkan dampak jika rusak & frekuensi gagal (login dan pembayaran dulu).' : 'Prioritize by business severity & failure frequency (login and checkout first).'}</li>
                  <li><strong>${isId ? 'Minta data-testid sejak awal:' : 'Ask for data-testid early:'}</strong> ${isId ? 'Minta developer menambahkan test ID sejak awal seperti yang ada di QA Playground.' : 'Collaborate with developers to add stable test IDs early, just like in QA Playground.'}</li>
                  <li><strong>${isId ? 'Tulis dalam kalimat biasa dulu:' : 'Write plain-language scenarios first:'}</strong> ${isId ? 'Format Given-When-Then juga mudah diteruskan ke AI agent di Modul 16.' : 'Given-When-Then specs also hand off cleanly to AI test agents in Module 16.'}</li>
                </ul>
              </div>
            </details>

            <h2 class="ac-h2" id="sec-exercise">${isId ? 'Latihan' : 'Hands-on Exercises'}</h2>
            <p class="muted" style="margin:-4px 0 12px;">${isId ? 'Belum perlu menulis kode di modul ini — kenali dulu aplikasinya sebagai pengguna.' : 'No coding required in this module — explore the application as a real user first.'}</p>

            <div class="ac-ex-card">
              <h3>${isId ? 'Latihan 1 — Jadi customer TokoQA selama 10 menit' : 'Exercise 1 — Be a TokoQA customer for 10 minutes'}</h3>
              <p>${isId
                ? 'Buka TokoQA, login sebagai <code>customer</code> / <code>rahasia123</code>. Cari <code>mouse</code> dan hitung produk tersisa; bersihkan pencarian lalu pilih kategori <code>Furnitur</code>; masukkan 2 produk ke keranjang, checkout, lalu cek status di <code>Pesanan saya</code>.'
                : 'Open TokoQA and sign in as <code>customer</code> / <code>rahasia123</code>. Search <code>mouse</code> and count results; clear search and filter <code>Furnitur</code>; add 2 items to cart, checkout, and check order status in <code>My Orders</code>.'}</p>
              <p style="margin:8px 0 0;padding:10px 12px;border-radius:var(--r);background:var(--surface-2);font-size:13.5px;"><strong>${isId ? 'Hasil:' : 'Expected:'}</strong> ${isId ? 'kamu punya nomor pesanan dan tahu status awalnya.' : 'you have a new order ID and know its initial status.'}</p>
              <div class="ac-ex-foot">
                <a class="btn sm" href="${playgroundUrl('login-toko.html')}" target="_blank" rel="noopener">TokoQA <i class="ph ph-arrow-up-right" aria-hidden="true"></i></a>
                <label class="inline" style="font-size:13.5px;cursor:pointer;"><input type="checkbox" data-ex-key="ac-tried-m01-0" ${exCk(0) ? 'checked' : ''}><span>${isId ? 'Sudah dicoba' : 'Marked as tried'}</span></label>
              </div>
              <details class="ac-ex-sol"><summary>${isId ? 'Lihat jawaban' : 'Show answer'}</summary>
                <div class="ac-details-body" style="border:0;padding:10px 0 0;">${isId
                  ? 'Pencarian <code>mouse</code> menyisakan <strong>1 produk</strong> (Mouse Wireless); kategori <code>Furnitur</code> berisi <strong>2 produk</strong>; item yang stoknya 0 tombol belinya nonaktif; setelah checkout muncul nomor pesanan baru dengan status awal <strong>Baru</strong>. Setiap poin ini akan kita ubah menjadi test otomatis.'
                  : 'Searching <code>mouse</code> leaves <strong>1 product</strong> (Mouse Wireless); <code>Furnitur</code> has <strong>2 products</strong>; out-of-stock items disable the add button; post-checkout creates an order in status <strong>Baru</strong>. Each check becomes an automated test later.'}</div>
              </details>
            </div>

            <div class="ac-ex-card">
              <h3>${isId ? 'Latihan 2 — Bandingkan peran customer dan admin' : 'Exercise 2 — Compare customer vs admin roles'}</h3>
              <p>${isId
                ? 'Keluar dari akun customer, login sebagai <code>admin</code> / <code>admin123</code>, ubah status pesananmu menjadi <code>Dikirim</code>, lalu login kembali sebagai <code>customer</code> untuk melihat perubahannya. Coba juga login dengan <code>terkunci</code> / <code>rahasia123</code>.'
                : 'Sign out, log in as <code>admin</code> / <code>admin123</code>, update your order status to <code>Dikirim</code>, then sign back in as <code>customer</code> to verify the update. Also try signing in with <code>terkunci</code> / <code>rahasia123</code>.'}</p>
              <p style="margin:8px 0 0;padding:10px 12px;border-radius:var(--r);background:var(--surface-2);font-size:13.5px;"><strong>${isId ? 'Hasil:' : 'Expected:'}</strong> ${isId ? 'customer melihat status berubah menjadi Dikirim, dan akun terkunci ditolak.' : 'customer sees status updated to Dikirim, and the locked account is rejected (403).'}</p>
              <div class="ac-ex-foot">
                <a class="btn sm" href="${playgroundUrl('login-toko.html')}" target="_blank" rel="noopener">TokoQA <i class="ph ph-arrow-up-right" aria-hidden="true"></i></a>
                <label class="inline" style="font-size:13.5px;cursor:pointer;"><input type="checkbox" data-ex-key="ac-tried-m01-1" ${exCk(1) ? 'checked' : ''}><span>${isId ? 'Sudah dicoba' : 'Marked as tried'}</span></label>
              </div>
              <details class="ac-ex-sol"><summary>${isId ? 'Lihat jawaban' : 'Show answer'}</summary>
                <div class="ac-details-body" style="border:0;padding:10px 0 0;">${isId
                  ? 'Admin masuk ke <strong>Dashboard admin</strong> dan melihat pesanan semua customer; setelah diubah ke <code>Dikirim</code>, customer langsung melihat perubahan di <code>Pesanan saya</code>; akun <code>terkunci</code> ditolak dengan HTTP 403. Alur dua peran ini akan kita otomasi dengan dua BrowserContext di Modul 13.'
                  : 'Admin lands on the <strong>Admin Dashboard</strong> seeing all orders; once updated to <code>Dikirim</code>, the customer sees it in <code>My Orders</code>; <code>terkunci</code> is blocked with HTTP 403. We automate this two-role flow using two BrowserContexts in Module 13.'}</div>
              </details>
            </div>

            <div class="ac-ex-card">
              <h3>${isId ? 'Latihan 3 — Pilih skenario yang layak diotomasi' : 'Exercise 3 — Pick which scenarios to automate'}</h3>
              <p>${isId
                ? 'Tulis 5 skenario dari TokoQA di atas, tandai masing-masing <code>Otomasi</code> atau <code>Manual</code>, dan sertakan 1 kalimat alasannya.'
                : 'Write 5 scenarios from TokoQA above, mark each <code>Automate</code> or <code>Manual</code>, and give a 1-sentence reason.'}</p>
              <p style="margin:8px 0 0;padding:10px 12px;border-radius:var(--r);background:var(--surface-2);font-size:13.5px;"><strong>${isId ? 'Hasil:' : 'Expected:'}</strong> ${isId ? 'tabel 5 baris berisi keputusan dan alasannya.' : 'a 5-row table containing each decision and rationale.'}</p>
              <div class="ac-ex-foot">
                <span></span>
                <label class="inline" style="font-size:13.5px;cursor:pointer;"><input type="checkbox" data-ex-key="ac-tried-m01-2" ${exCk(2) ? 'checked' : ''}><span>${isId ? 'Sudah dicoba' : 'Marked as tried'}</span></label>
              </div>
              <details class="ac-ex-sol"><summary>${isId ? 'Lihat jawaban' : 'Show answer'}</summary>
                <div class="table-wrap" style="margin-top:10px;"><table class="ac-table" style="margin:0;">
                  <thead><tr><th>${isId ? 'Skenario' : 'Scenario'}</th><th>${isId ? 'Keputusan' : 'Decision'}</th><th>${isId ? 'Alasan' : 'Reason'}</th></tr></thead>
                  <tbody>${ex3Rows.map(([s, d, r]) => `<tr><td>${esc(s)}</td><td><strong>${esc(d)}</strong></td><td>${esc(r)}</td></tr>`).join('')}</tbody>
                </table></div>
              </details>
            </div>

            <h2 class="ac-h2" id="sec-summary">${isId ? 'Rangkuman dan latihan' : 'Summary & practice'}</h2>
            <section class="ac-takeaways" aria-labelledby="learned-h">
              <h3 id="learned-h"><i class="ph ph-check-circle" aria-hidden="true"></i> ${isId ? 'Yang sudah kamu pelajari' : "What you've learned"}</h3>
              <ul>${tk.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </section>

            <div class="card" style="margin:18px 0;">
              <h3 style="font-size:16px;margin:0 0 4px;"><i class="ph ph-flask" aria-hidden="true"></i> ${isId ? 'Latihan di playground' : 'Practice in Playground'}</h3>
              <p class="muted" style="margin:0;font-size:13.5px;">${isId ? 'Praktikkan langsung di aplikasi latihan. Halaman terbuka di tab baru.' : 'Practice directly on the sandbox apps. Links open in a new tab.'}</p>
              <div class="ac-pk-grid">
                <a class="ac-pk-card" href="${playgroundUrl('login-toko.html')}" target="_blank" rel="noopener">
                  <strong>TokoQA <i class="ph ph-arrow-up-right" aria-hidden="true"></i></strong>
                  <p>${isId ? 'Login manual sebagai customer. Langkah yang sama nanti dijalankan oleh script.' : 'Sign in manually as a customer. The exact same steps will soon run via script.'}</p>
                </a>
                <a class="ac-pk-card" href="${playgroundUrl('arena.html')}" target="_blank" rel="noopener">
                  <strong>Arena <i class="ph ph-arrow-up-right" aria-hidden="true"></i></strong>
                  <p>${isId ? 'Lihat 14 jurus interaksi yang akan kamu otomasi di modul berikutnya.' : 'Explore all 14 UI interaction stations you will automate in upcoming modules.'}</p>
                </a>
              </div>
            </div>`,
        };
      },
      sections: [
        { id: 'what', en: { h: 'What is test automation?', p: 'Test automation uses code to drive a real browser or call APIs automatically, verifying that core features still work after every code change.' }, id_copy: { h: 'Apa itu automation testing?', p: 'Automation testing menjalankan browser atau memanggil API lewat kode secara otomatis untuk memastikan fitur inti tetap bekerja setelah setiap perubahan kode.' } },
        { id: 'team', en: { h: 'Manual vs automation: one team', p: 'Manual exploratory testing discovers usability issues and new edge cases; automation guards regression paths at high speed on every commit.' }, id_copy: { h: 'Manual vs automation: satu tim', p: 'Testing manual unggul untuk eksplorasi UX dan kasus baru; automation menjaga regresi berulang dengan cepat di setiap commit.' } },
        { id: 'pyramid', en: { h: 'The test pyramid', p: 'Keep fast unit & API tests as the wide base, and reserve slower browser E2E tests for critical end-to-end user journeys like TokoQA checkout.' }, id_copy: { h: 'Test pyramid: test ditaruh di mana?', p: 'Jadikan unit & API test yang cepat sebagai fondasi lebar, dan gunakan E2E browser untuk alur bisnis kritis seperti checkout TokoQA.' } },
        { id: 'when', en: { h: 'When to automate (and when not to)', p: 'Automate stable, high-risk, repeatable flows (login, cart, payment, RBAC). Skip one-off visual experiments or rapidly changing prototypes.' }, id_copy: { h: 'Kapan sebaiknya diotomasi?', p: 'Otomasi alur stabil, berisiko tinggi, dan berulang (login, keranjang, pembayaran, RBAC). Hindari mengotomasi eksperimen sekali pakai.' } },
      ],
      exercises: [
        { en: { t: 'Be a TokoQA customer for 10 minutes', task: 'Sign in as customer and complete a checkout.', exp: 'Order ID created with status Baru.' }, id: { t: 'Jadi customer TokoQA selama 10 menit', task: 'Login sebagai customer dan selesaikan checkout.', exp: 'Nomor pesanan terbuat dengan status Baru.' } },
        { en: { t: 'Compare customer vs admin roles', task: 'Update order status as admin and test locked user.', exp: 'Customer sees Dikirim; locked user gets 403.' }, id: { t: 'Bandingkan peran customer dan admin', task: 'Ubah status sebagai admin dan uji akun terkunci.', exp: 'Customer melihat Dikirim; terkunci ditolak 403.' } },
        { en: { t: 'Pick 5 scenarios to automate', task: 'Classify 5 TokoQA flows as Automate vs Manual.', exp: '5-row decision table.' }, id: { t: 'Pilih 5 skenario yang layak diotomasi', task: 'Klasifikasikan 5 alur TokoQA sebagai Otomasi vs Manual.', exp: 'Tabel keputusan 5 baris.' } },
      ],
    },
    m02: {
      sections: [
        { id: 'what-pw', en: { h: 'What is Playwright & how it works', p: 'Playwright communicates directly with Chromium, Firefox, and WebKit via DevTools protocols, enabling fast auto-waiting and isolated contexts.' }, id_copy: { h: 'Apa itu Playwright & cara kerjanya', p: 'Playwright berkomunikasi langsung ke Chromium, Firefox, dan WebKit lewat protokol browser sehingga cepat, stabil, dan terisolasi.' } },
        { id: 'compare', en: { h: 'Choosing TypeScript vs Python', p: 'TypeScript offers native `@playwright/test` UI Mode, fixtures, and HTML reports; Python integrates cleanly with `pytest` ecosystems.' }, id_copy: { h: 'Pilih TypeScript atau Python?', p: 'TypeScript punya `@playwright/test` UI Mode & HTML report bawaan; Python cocok untuk tim yang sudah terbiasa dengan `pytest`.' } },
        { id: 'config', en: { h: 'Production-ready config', p: 'Set `baseURL: "http://localhost:3000"`, `screenshot: "only-on-failure"`, and `trace: "on-first-retry"` in `playwright.config.ts` or `pytest.ini`.' }, id_copy: { h: 'Konfigurasi project siap pakai', p: 'Setel `baseURL: "http://localhost:3000"`, `screenshot: "only-on-failure"`, dan `trace: "on-first-retry"` di `playwright.config.ts` atau `pytest.ini`.' } },
      ],
      exercises: [
        { en: { t: 'Initialize project', task: 'Run `npm init playwright@latest` (or `pip install pytest-playwright`) in a fresh folder.', exp: 'Config file and `tests/` directory are created.' }, id: { t: 'Inisialisasi project', task: 'Jalankan `npm init playwright@latest` (atau `pip install pytest-playwright`) di folder baru.', exp: 'File konfigurasi dan folder `tests/` terbentuk.' } },
        { en: { t: 'Configure baseURL', task: 'Point `baseURL` to `http://localhost:3000` (or `https://tiyurlab.com`).', exp: '`page.goto("/arena.html")` opens Arena without repeating the host.' }, id: { t: 'Atur baseURL', task: 'Arahkan `baseURL` ke `http://localhost:3000` (atau `https://tiyurlab.com`).', exp: '`page.goto("/arena.html")` langsung membuka Arena.' } },
        { en: { t: 'Run headed check', task: 'Run the sample test with `--headed` and inspect the report.', exp: 'Browser opens, test passes, report generated.' }, id: { t: 'Jalankan mode headed', task: 'Jalankan test contoh dengan `--headed` lalu buka laporannya.', exp: 'Browser terbuka, test lulus, dan laporan tampil.' } },
      ],
    },
    m03: {
      sections: [
        { id: 'bcp', en: { h: 'Browser, BrowserContext, and Page', p: 'A Browser is the engine process; a BrowserContext is a clean incognito session; a Page is a single tab inside that context.' }, id_copy: { h: 'Browser, Context, dan Page', p: 'Browser adalah proses utama; BrowserContext adalah sesi incognito bersih; Page adalah satu tab di dalam context tersebut.' } },
        { id: 'headed', en: { h: 'Headed vs headless execution', p: 'Run headless by default in CI for speed, and use `--headed` or `--ui` locally while authoring and debugging.' }, id_copy: { h: 'Headed atau headless?', p: 'Gunakan headless di CI agar cepat, dan `--headed` atau `--ui` di lokal saat menulis dan debugging test.' } },
        { id: 'shots', en: { h: 'Targeted screenshots', p: 'Capture full-page (`fullPage: true`) or element-only (`locator.screenshot(...)`) evidence when documenting bugs.' }, id_copy: { h: 'Screenshot yang lebih spesifik', p: 'Ambil screenshot satu halaman penuh (`fullPage: true`) atau khusus satu elemen (`locator.screenshot(...)`) untuk bukti bug.' } },
      ],
      exercises: [
        { en: { t: 'Login to TokoQA', task: 'Sign in with `customer` / `rahasia123` and assert `Rina` appears in the header.', exp: 'URL matches `shop.html` and greeting contains `Rina`.' }, id: { t: 'Login ke TokoQA', task: 'Masuk dengan `customer` / `rahasia123` lalu assert nama `Rina` tampil di header.', exp: 'URL cocok `shop.html` dan sapaan memuat `Rina`.' } },
        { en: { t: 'Negative locked account test', task: 'Sign in with `terkunci` / `rahasia123` and verify `[data-testid="login-error"]` is visible.', exp: 'Login is rejected with error banner visible.' }, id: { t: 'Test negatif akun terkunci', task: 'Masuk dengan `terkunci` / `rahasia123` dan pastikan `[data-testid="login-error"]` muncul.', exp: 'Login ditolak dan pesan error terlihat.' } },
        { en: { t: 'Capture storefront screenshot', task: 'Save `tokoqa-shop.png` after login succeeds.', exp: 'PNG file saved cleanly without overlapping loading skeletons.' }, id: { t: 'Ambil screenshot katalog', task: 'Simpan `tokoqa-shop.png` setelah login berhasil.', exp: 'File PNG tersimpan rapi.' } },
      ],
    },
    m04: {
      sections: [
        { id: 'priority', en: { h: 'Recommended locator priority', p: '1. `getByRole` -> 2. `getByLabel` -> 3. `getByPlaceholder` -> 4. `getByText` -> 5. `getByTestId` -> 6. CSS/XPath as last resort.' }, id_copy: { h: 'Urutan locator yang dianjurkan', p: '1. `getByRole` -> 2. `getByLabel` -> 3. `getByPlaceholder` -> 4. `getByText` -> 5. `getByTestId` -> 6. CSS/XPath sebagai pilihan terakhir.' } },
        { id: 'narrow', en: { h: 'Narrowing & chaining with `.filter()`', p: 'Scope actions inside a specific row or card using `page.locator("tr").filter({ hasText: "Budi" }).getByRole("button")`.' }, id_copy: { h: 'Mempersempit pencarian dengan `.filter()`', p: 'Batasi aksi pada baris/kartu tertentu dengan `page.locator("tr").filter({ hasText: "Budi" }).getByRole("button")`.' } },
        { id: 'strict', en: { h: 'Strict mode: Playwright never guesses', p: 'If a locator matches multiple DOM nodes, Playwright fails loudly instead of silently clicking the wrong element.' }, id_copy: { h: 'Strict mode: Playwright tidak mau menebak', p: 'Jika locator cocok dengan lebih dari satu elemen, Playwright langsung gagal agar tidak salah klik diam-diam.' } },
      ],
      exercises: [
        { en: { t: 'Role + accessible name', task: 'Click the Submit button on Arena Form using `getByRole`.', exp: 'Button clicked without any CSS selector.' }, id: { t: 'Role + nama aksesibel', task: 'Klik tombol kirim pada Formulir Arena memakai `getByRole`.', exp: 'Tombol terklik tanpa CSS selector.' } },
        { en: { t: 'Filter row in Arena Table', task: 'Find `Budi` in `#students` and click his `Detail` button.', exp: '`[data-testid="table-result"]` shows `Detail: Budi`.' }, id: { t: 'Filter baris Tabel Arena', task: 'Cari `Budi` di `#students` lalu klik tombol `Detail` miliknya.', exp: '`[data-testid="table-result"]` menampilkan `Detail: Budi`.' } },
        { en: { t: 'Locate by `data-testid`', task: 'Assert `[data-testid="greeting"]` after TokoQA login.', exp: 'Stable even if greeting copy or styling changes.' }, id: { t: 'Bidik lewat `data-testid`', task: 'Assert `[data-testid="greeting"]` setelah login TokoQA.', exp: 'Tetap stabil walau teks atau CSS berubah.' } },
        { en: { t: 'Try the Interactive Locator Lab', task: 'Click all 4 elements in the Locator Lab above and compare TS vs Python syntax.', exp: 'You recognize when to pick Role vs Label vs TestId.' }, id: { t: 'Coba Locator Lab Interaktif', task: 'Klik ke-4 elemen di Locator Lab di atas dan bandingkan sintaks TS vs Python.', exp: 'Paham kapan memilih Role, Label, atau TestId.' } },
      ],
    },
    m05: {
      sections: [
        { id: 'clicks', en: { h: 'Single, double & right clicks', p: 'Use `click()`, `dblclick()`, and `click({ button: "right" })` on Arena Station 1 (`#tombol`).' }, id_copy: { h: 'Macam-macam klik', p: 'Gunakan `click()`, `dblclick()`, dan `click({ button: "right" })` di Arena Jurus 1 (`#tombol`).' } },
        { id: 'forms', en: { h: 'Forms, checkboxes, radios & selects', p: 'Use `fill()`, `check()`, `uncheck()`, and `selectOption()` on Arena Station 2 (`#formulir`).' }, id_copy: { h: 'Mengisi formulir, checkbox, radio & dropdown', p: 'Gunakan `fill()`, `check()`, `uncheck()`, dan `selectOption()` di Arena Jurus 2 (`#formulir`).' } },
        { id: 'hover-dnd', en: { h: 'Hover, keyboard, file upload & drag-and-drop', p: 'Practice `hover()`, `keyboard.press()`, `setInputFiles()` with in-memory buffers, and `dragTo()` across Arena Stations 3, 7, 9, and 12.' }, id_copy: { h: 'Hover, keyboard, upload file & drag-and-drop', p: 'Latih `hover()`, `keyboard.press()`, `setInputFiles()` dari buffer memori, dan `dragTo()` di Arena Jurus 3, 7, 9, dan 12.' } },
        { id: 'force', en: { h: 'Why to avoid `force: true`', p: '`force: true` skips visibility and hit-target checks — only use it when an element is intentionally custom-styled beneath a label.' }, id_copy: { h: 'Soal `force: true`', p: '`force: true` melewati pengecekan visibilitas & klik — gunakan hanya bila elemen memang tersembunyi secara desain.' } },
      ],
      exercises: [
        { en: { t: 'Station 1: 3x click + dblclick + right-click', task: 'Automate all three click interactions on `/arena.html#tombol`.', exp: 'Counter = 3, double-click & context menu texts match.' }, id: { t: 'Jurus 1: klik 3x + dblclick + klik kanan', task: 'Otomasi ketiga aksi klik di `/arena.html#tombol`.', exp: 'Counter = 3, teks double-click & menu konteks cocok.' } },
        { en: { t: 'Station 7: Multi-file upload from memory', task: 'Upload `a.txt` and `b.txt` using in-memory Buffers on `/arena.html#upload`.', exp: '`File terpilih: a.txt, b.txt`.' }, id: { t: 'Jurus 7: Unggah multi file dari memori', task: 'Unggah `a.txt` dan `b.txt` dari Buffer memori di `/arena.html#upload`.', exp: '`File terpilih: a.txt, b.txt`.' } },
        { en: { t: 'Station 9: Drag & drop item', task: 'Drag an item into the drop zone on `/arena.html#dragdrop`.', exp: 'Drop zone displays the dropped item.' }, id: { t: 'Jurus 9: Drag & drop elemen', task: 'Tarik item ke area drop di `/arena.html#dragdrop`.', exp: 'Area drop menampilkan item yang ditarik.' } },
      ],
    },
    m06: {
      sections: [
        { id: 'webfirst', en: { h: 'Web-first assertions vs plain asserts', p: '`await expect(el).toHaveText(...)` polls until the DOM matches or times out; plain `assert` checks once immediately and flakes.' }, id_copy: { h: 'Web-first assertion vs assert biasa', p: '`await expect(el).toHaveText(...)` mencoba ulang otomatis hingga cocok atau timeout; `assert` biasa hanya cek sekali lalu mudah flaky.' } },
        { id: 'negate', en: { h: 'Negation (`.not`), timeouts & soft assertions', p: 'Invert checks with `.not.toBeVisible()`, extend slow waits with `{ timeout: 10000 }`, and collect multiple failures with `expect.soft()`.' }, id_copy: { h: 'Memakai `.not`, timeout & soft assertion', p: 'Balikkan pengecekan dengan `.not.toBeVisible()`, atur `{ timeout: 10000 }` untuk proses lambat, dan pakai `expect.soft()`.' } },
        { id: 'nosleep', en: { h: 'Why `sleep` should be avoided', p: 'Fixed sleeps waste CI minutes when fast and still fail when slow. Wait on visible state, network responses, or URL changes instead.' }, id_copy: { h: 'Kenapa `sleep` sebaiknya dihindari', p: 'Sleep statis membuang waktu saat cepat dan tetap gagal saat lambat. Tunggu state elemen, respons API, atau perubahan URL.' } },
      ],
      exercises: [
        { en: { t: 'Async content without sleep', task: 'Trigger async load on `/arena.html#asinkron` and assert 3 list items.', exp: 'Passes cleanly with zero fixed timeouts.' }, id: { t: 'Konten asinkron tanpa sleep', task: 'Picu loading di `/arena.html#asinkron` lalu assert 3 item daftar.', exp: 'Lulus stabil tanpa sleep statis.' } },
        { en: { t: 'Toast appear & disappear', task: 'Click Save on `/arena.html#toast-sec`, assert toast text, then assert it becomes empty.', exp: 'Verifies both toast appearance and auto-dismiss.' }, id: { t: 'Toast muncul lalu hilang', task: 'Klik simpan di `/arena.html#toast-sec`, assert teks toast lalu pastikan menghilang.', exp: 'Memverifikasi muncul dan hilangnya toast.' } },
      ],
    },
    m07: {
      sections: [
        { id: 'aaa', en: { h: 'AAA pattern: Arrange, Act, Assert', p: 'Structure every test cleanly so failures immediately show whether setup, action, or expectation broke.' }, id_copy: { h: 'Pola AAA: siapkan, lakukan, periksa', p: 'Susun setiap test agar saat gagal langsung terlihat apakah tahap persiapan, aksi, atau assertion yang bermasalah.' } },
        { id: 'fixtures', en: { h: 'Hooks, fixtures & parameterized data', p: 'Share login setup via fixtures or `beforeEach`, and run one test logic across multiple inputs using loops or `@pytest.mark.parametrize`.' }, id_copy: { h: 'Fixture, hook & satu test banyak data', p: 'Bagikan setup login via fixture/`beforeEach`, dan jalankan satu logika test untuk banyak input.' } },
        { id: 'cli', en: { h: 'Running by file, grep tag, or skip/fixme', p: 'Filter runs using `--grep @smoke` / `-m smoke`, and quarantine broken tests explicitly with `test.fixme` instead of deleting them.' }, id_copy: { h: 'Menjalankan sesuai kebutuhan & tag', p: 'Filter eksekusi dengan `--grep @smoke` / `-m smoke`, dan tandai test bermasalah dengan `test.fixme`.' } },
      ],
      exercises: [
        { en: { t: 'Tag smoke vs regression', task: 'Create `@smoke` login test and `@regression` search test, then run only `@smoke`.', exp: 'Only the smoke test runs.' }, id: { t: 'Pisahkan tag smoke & regression', task: 'Buat test `@smoke` login dan `@regression` pencarian, lalu jalankan `@smoke` saja.', exp: 'Hanya test smoke yang berjalan.' } },
        { en: { t: 'Parameterize invalid logins', task: 'Test empty password, wrong password, and locked user in one parameterized suite.', exp: 'All 3 negative cases report individually.' }, id: { t: 'Parameterisasi login negatif', task: 'Uji password kosong, password salah, dan akun terkunci dalam satu loop parameter.', exp: 'Ketiga kasus negatif terlaporkan terpisah.' } },
      ],
    },
    m08: {
      sections: [
        { id: 'run', en: { h: 'Launching Codegen & Inspector controls', p: 'Run `npx playwright codegen http://localhost:3000/login-toko.html` and toggle Record, Pick Locator, and Assert Visibility/Text.' }, id_copy: { h: 'Menjalankan Codegen & tombol Inspector', p: 'Jalankan `npx playwright codegen http://localhost:3000/login-toko.html` dan coba Record, Pick Locator, serta Assert.' } },
        { id: 'refactor', en: { h: 'Refactoring raw recordings into real tests', p: 'Replace overly long chained locators with `getByTestId`/`getByRole`, add meaningful assertions, and remove accidental clicks.' }, id_copy: { h: 'Merapikan rekaman mentah jadi test layak', p: 'Ganti locator panjang dengan `getByTestId`/`getByRole`, tambah assertion bermakna, dan hapus klik yang tidak perlu.' } },
      ],
      exercises: [
        { en: { t: 'Record TokoQA add-to-cart', task: 'Record login + adding a product to cart via Codegen, then clean it up to <= 15 lines.', exp: 'Clean, repeatable test with assertions.' }, id: { t: 'Rekam tambah keranjang TokoQA', task: 'Rekam login + tambah produk ke keranjang lewat Codegen, lalu rapikan jadi <= 15 baris.', exp: 'Test bersih dan stabil.' } },
      ],
    },
    m09: {
      sections: [
        { id: 'dialogs', en: { h: 'Native dialogs: alert, confirm, prompt', p: 'Attach `page.once("dialog", d => d.accept())` before clicking the trigger so you can inspect `d.message()` and respond.' }, id_copy: { h: 'Dialog browser: alert, confirm, prompt', p: 'Pasang `page.once("dialog", d => d.accept())` sebelum klik pemicu untuk memeriksa pesan dan menerima/menolak dialog.' } },
        { id: 'iframes', en: { h: 'Iframes & new tabs / popups', p: 'Use `page.frameLocator("iframe")` for embedded pages and `Promise.all([context.waitForEvent("page"), trigger.click()])` for new tabs.' }, id_copy: { h: 'iframe & tab baru / pop-up', p: 'Gunakan `page.frameLocator("iframe")` untuk halaman dalam iframe dan `waitForEvent("page")` untuk tab baru.' } },
        { id: 'downloads', en: { h: 'File downloads', p: 'Capture `page.waitForEvent("download")` on Arena Station 8 (`/download/laporan.csv`) and verify `suggestedFilename()`.' }, id_copy: { h: 'Download file', p: 'Tangkap `page.waitForEvent("download")` di Arena Jurus 8 (`/download/laporan.csv`) dan cek `suggestedFilename()`.' } },
      ],
      exercises: [
        { en: { t: 'Arena iframe form', task: 'Submit `qa@tiyurlab.com` inside `/arena.html#iframe`.', exp: '`Terdaftar: qa@tiyurlab.com`.' }, id: { t: 'Form dalam iframe Arena', task: 'Kirim `qa@tiyurlab.com` di dalam `/arena.html#iframe`.', exp: '`Terdaftar: qa@tiyurlab.com`.' } },
        { en: { t: 'Arena CSV download', task: 'Click download on `/arena.html#download` and assert `laporan.csv`.', exp: 'Suggested filename is `laporan.csv`.' }, id: { t: 'Download CSV di Arena', task: 'Klik unduh di `/arena.html#download` dan pastikan nama file `laporan.csv`.', exp: 'Suggested filename adalah `laporan.csv`.' } },
      ],
    },
    m10: {
      sections: [
        { id: 'why', en: { h: 'Why Page Object Model matters', p: 'When a button label or form layout changes, you update 1 Page class instead of 30 scattered spec files.' }, id_copy: { h: 'Kenapa butuh POM?', p: 'Saat label tombol atau struktur form berubah, cukup perbaiki 1 class Page daripada 30 file spec.' } },
        { id: 'classes', en: { h: 'LoginPage & ShopPage + fixture injection', p: 'Model `LoginPage` and `ShopPage` for TokoQA, then wire them into custom fixtures so specs stay clean and declarative.' }, id_copy: { h: 'LoginPage & ShopPage + injeksi fixture', p: 'Buat `LoginPage` dan `ShopPage` untuk TokoQA, lalu injeksikan lewat custom fixture agar file spec enak dibaca.' } },
      ],
      exercises: [
        { en: { t: 'Build `LoginPage` + `ShopPage`', task: 'Refactor your TokoQA customer login and search test to use Page Objects.', exp: 'Zero raw selectors left in the spec file.' }, id: { t: 'Buat `LoginPage` + `ShopPage`', task: 'Refactor test login dan pencarian TokoQA memakai Page Object.', exp: 'Tidak ada lagi selector mentah di file spec.' } },
      ],
    },
    m11: {
      sections: [
        { id: 'env', en: { h: 'Secrets in `.env`, never in code', p: 'Load credentials (`TOKO_USER`, `TOKO_PASS`, `BASE_URL`) from environment variables and keep `.env` gitignored.' }, id_copy: { h: 'Rahasia di `.env`, bukan di kode', p: 'Baca kredensial (`TOKO_USER`, `TOKO_PASS`, `BASE_URL`) dari environment variable dan masukkan `.env` ke `.gitignore`.' } },
        { id: 'storage', en: { h: 'Storage state: log in once, reuse everywhere', p: 'Save `tokoqa_token` in `storageState` during a setup project so 20 checkout tests start already authenticated.' }, id_copy: { h: 'Storage state: login sekali, pakai berkali-kali', p: 'Simpan `tokoqa_token` di `storageState` pada setup project agar 20 test checkout langsung dalam keadaan login.' } },
      ],
      exercises: [
        { en: { t: 'Reset session before suite', task: 'Call `POST /api/session/reset` in `beforeEach` with a unique `x-session-id`.', exp: 'Parallel tests never interfere with each other’s stock.' }, id: { t: 'Reset sesi sebelum suite', task: 'Panggil `POST /api/session/reset` di `beforeEach` dengan `x-session-id` unik.', exp: 'Test paralel tidak saling mengganggu stok.' } },
      ],
    },
    m12: {
      sections: [
        { id: 'triage', en: { h: 'When a test fails: where to start', p: 'Read the error diff -> open Trace Viewer -> inspect the DOM snapshot, console logs, and failed network call.' }, id_copy: { h: 'Kalau test gagal, mulai dari mana?', p: 'Baca diff error -> buka Trace Viewer -> periksa snapshot DOM, console log, dan network call yang gagal.' } },
        { id: 'flaky', en: { h: 'Eliminating flaky tests & reporting', p: 'Fix root causes (race conditions, shared state, missing waits) and publish HTML or Allure reports for the team.' }, id_copy: { h: 'Obat test flaky & reporting tim', p: 'Perbaiki akar masalah (race condition, shared state, wait) lalu bagikan HTML atau Allure report untuk tim.' } },
      ],
      exercises: [
        { en: { t: 'Inspect a trace zip', task: 'Run a failing test with `--trace on` and open `trace.zip` in Trace Viewer.', exp: 'You can inspect before/after DOM & network headers.' }, id: { t: 'Inspeksi file trace.zip', task: 'Jalankan test gagal dengan `--trace on` lalu buka `trace.zip` di Trace Viewer.', exp: 'Terlihat snapshot DOM sebelum/sesudah dan header network.' } },
      ],
    },
    m13: {
      sections: [
        { id: 'rest', en: { h: 'HTTP, REST & TokoQA Bearer JWT APIs', p: 'Call `/api/login`, `/api/products`, `/api/cart`, `/api/orders`, and `/api/admin/*` directly with `APIRequestContext`.' }, id_copy: { h: 'HTTP, REST & API Bearer JWT TokoQA', p: 'Panggil `/api/login`, `/api/products`, `/api/cart`, `/api/orders`, dan `/api/admin/*` langsung dengan `APIRequestContext`.' } },
        { id: 'hybrid', en: { h: 'Hybrid testing (API + UI) & network mocking', p: 'Seed orders via API then inspect `/order.html?id=...` in UI, or mock `/api/products` with `page.route()` to test empty/500 states.' }, id_copy: { h: 'Hybrid testing (API + UI) & network mocking', p: 'Buat pesanan lewat API lalu cek `/order.html?id=...` di UI, atau mock `/api/products` via `page.route()` untuk uji error 500.' } },
        { id: 'contract', en: { h: 'OpenAPI 3.1 contract verification', p: 'Cross-check response status codes and payload fields against `/spec/tokoqa.json` (`spec.html`) and explore live requests in `api.html`.' }, id_copy: { h: 'Kontrak OpenAPI 3.1 & contract testing', p: 'Cocokkan status code dan struktur field respons terhadap `/spec/tokoqa.json` (`spec.html`) dan coba langsung di `api.html`.' } },
      ],
      exercises: [
        { en: { t: 'Verify RBAC 403', task: 'Call `GET /api/admin/summary` using a `customer` JWT token.', exp: 'HTTP 403 Forbidden.' }, id: { t: 'Verifikasi RBAC 403', task: 'Panggil `GET /api/admin/summary` memakai token JWT `customer`.', exp: 'HTTP 403 Forbidden.' } },
        { en: { t: 'Mock empty catalog on Arena', task: 'Use `page.route("**/api/products", ...)` on `/arena.html#api` to return `[]`.', exp: '`0 produk` displayed cleanly.' }, id: { t: 'Mock katalog kosong di Arena', task: 'Gunakan `page.route("**/api/products", ...)` di `/arena.html#api` mengembalikan `[]`.', exp: 'Tampil `0 produk`.' } },
      ],
    },
    m14: {
      sections: [
        { id: 'daily', en: { h: 'Daily Git workflow & Pull Requests', p: 'Branch off `main`, commit atomic test changes, push, open a PR with test output evidence, and resolve merge conflicts cleanly.' }, id_copy: { h: 'Alur harian Git, Branch & Pull Request', p: 'Buat branch dari `main`, commit perubahan test yang fokus, buka PR dengan bukti hasil test, dan selesaikan merge conflict.' } },
      ],
      exercises: [
        { en: { t: 'Audit `.gitignore`', task: 'Verify `playwright-report/`, `test-results/`, and `.env` are excluded from Git.', exp: '`git status` stays clean after running tests.' }, id: { t: 'Audit `.gitignore`', task: 'Pastikan `playwright-report/`, `test-results/`, dan `.env` dikecualikan dari Git.', exp: '`git status` tetap bersih setelah menjalankan test.' } },
      ],
    },
    m15: {
      sections: [
        { id: 'gha', en: { h: 'GitHub Actions workflow & report artifacts', p: 'Run tests on every push and PR, upload `playwright-report/` with `if: always()`, and block deployment if any check fails.' }, id_copy: { h: 'Workflow GitHub Actions & artifact laporan', p: 'Jalankan test di setiap push & PR, unggah `playwright-report/` dengan `if: always()`, dan tahan deploy jika ada yang gagal.' } },
        { id: 'docker', en: { h: 'Official Docker image & linting', p: 'Use `mcr.microsoft.com/playwright` for identical browser versions across machines, and add ESLint/Ruff to keep test code consistent.' }, id_copy: { h: 'Container Docker resmi & linting', p: 'Gunakan image `mcr.microsoft.com/playwright` agar versi browser konsisten, serta ESLint/Ruff untuk menjaga kualitas kode.' } },
      ],
      exercises: [
        { en: { t: 'Add CI workflow YAML', task: 'Add `.github/workflows/playwright.yml` with `npm ci` + `npx playwright test` + report upload.', exp: 'Green workflow run on GitHub Actions.' }, id: { t: 'Tambah workflow CI YAML', task: 'Tambahkan `.github/workflows/playwright.yml` dengan `npm ci` + `npx playwright test` + upload report.', exp: 'Workflow hijau di GitHub Actions.' } },
      ],
    },
    m16: {
      sections: [
        { id: 'mcp', en: { h: 'What is Playwright MCP?', p: 'Model Context Protocol gives AI agents direct access to live browser accessibility snapshots so they inspect real elements instead of hallucinating selectors.' }, id_copy: { h: 'Apa itu Playwright MCP?', p: 'Model Context Protocol memberi agen AI akses langsung ke accessibility snapshot browser nyata agar tidak menebak-nebak selector.' } },
        { id: 'agents', en: { h: 'Test Agents: Planner, Generator & Healer', p: 'Use Planner to map test matrices from specs, Generator to draft runnable specs, and Healer to diagnose broken locators — always under human review.' }, id_copy: { h: 'Test Agents: Planner, Generator & Healer', p: 'Gunakan Planner untuk menyusun matriks test, Generator untuk membuat draft spec, dan Healer untuk menganalisis locator rusak — tetap dengan review QA.' } },
        { id: 'rules', en: { h: 'Ground rules when working with AI', p: 'Never trust a green test without inspecting its assertions; verify both a passing case and a known-broken case.' }, id_copy: { h: 'Aturan main saat dibantu AI', p: 'Jangan langsung percaya test hijau tanpa membaca assertion-nya; uji kasus positif dan kasus gagal yang disengaja.' } },
      ],
      exercises: [
        { en: { t: 'Review an AI-drafted test', task: 'Generate a TokoQA coupon test with AI, audit every locator & assertion, then run it.', exp: 'Zero brittle selectors and verified assertion failure on bad input.' }, id: { t: 'Review test draft AI', task: 'Buat test kupon TokoQA dengan AI, audit tiap locator & assertion, lalu jalankan.', exp: 'Tanpa selector rapuh dan assertion terbukti gagal pada input salah.' } },
      ],
    },
    m17: {
      sections: [
        { id: 'brief', en: { h: 'Capstone brief & test plan', p: 'Build a complete, portfolio-ready UI + API automation repository targeting TokoQA (Customer E2E, Admin Order Lifecycle, and Negative RBAC).' }, id_copy: { h: 'Brief proyek akhir & rencana test', p: 'Bangun repositori automation UI + API lengkap untuk TokoQA (Customer E2E, Admin Order Lifecycle, dan Negative RBAC).' } },
        { id: 'work', en: { h: 'Bringing automation to your team', p: 'Document setup in README, wire GitHub Actions CI, and keep tests fast enough to run on every Pull Request.' }, id_copy: { h: 'Membawa automation ke dunia kerja', p: 'Dokumentasikan cara jalan di README, pasang CI GitHub Actions, dan jaga durasi suite agar nyaman jalan di tiap PR.' } },
      ],
      exercises: [
        { en: { t: 'Customer E2E checkout', task: 'Login -> search -> add to cart -> apply `HEMAT10` -> checkout -> verify order detail.', exp: 'Order created and stock decremented.' }, id: { t: 'Checkout E2E Customer', task: 'Login -> cari -> tambah keranjang -> pakai `HEMAT10` -> checkout -> cek detail pesanan.', exp: 'Pesanan terbuat dan stok berkurang.' } },
        { en: { t: 'Admin order lifecycle', task: 'Login as `admin` -> transition order `Baru` -> `Diproses` -> `Dikirim` -> `Selesai`.', exp: 'Timeline reflects every status step.' }, id: { t: 'Lifecycle pesanan Admin', task: 'Login `admin` -> ubah status `Baru` -> `Diproses` -> `Dikirim` -> `Selesai`.', exp: 'Timeline mencatat setiap tahapan.' } },
        { en: { t: 'Negative & RBAC suite', task: 'Verify locked user 403, expired coupon `KADALUARSA`, and customer blocked from `/api/admin/*`.', exp: 'All 3 negative guards pass.' }, id: { t: 'Suite Negatif & RBAC', task: 'Verifikasi akun terkunci 403, kupon `KADALUARSA`, dan penolakan customer di `/api/admin/*`.', exp: 'Ketiga pengecekan negatif lulus.' } },
      ],
      reviewChecklist: {
        en: [
          'Uses user-facing locators (`getByRole`, `getByLabel`, `getByTestId`) with zero brittle XPath',
          'Zero hardcoded `waitForTimeout` / `sleep` calls',
          'All assertions use auto-retrying web-first `expect(...)`',
          'Page Objects encapsulate selectors & user actions cleanly',
          'Tests are independent and pass in parallel mode (`--workers=4`)',
          'Credentials & URLs read from `.env` or config (no secrets in Git)',
          'Covers both happy paths and negative/RBAC edge cases (401/403/400)',
          'Combines API setup/checks with UI E2E flows where appropriate',
          'Trace & screenshot enabled on failure/retry (`on-first-retry`)',
          '`.gitignore` excludes `node_modules/`, `.venv/`, `playwright-report/`, `test-results/`',
          'GitHub Actions CI workflow runs on every push & PR and uploads HTML report',
          'README documents exact install and test commands clearly',
        ],
        id: [
          'Memakai user-facing locator (`getByRole`, `getByLabel`, `getByTestId`) tanpa XPath rapuh',
          'Tidak ada `waitForTimeout` / `sleep` statis',
          'Semua assertion memakai web-first `expect(...)` dengan auto-retry',
          'Page Object membungkus selector & aksi pengguna dengan rapi',
          'Setiap test independen dan lulus dalam mode paralel (`--workers=4`)',
          'Kredensial & URL dibaca dari `.env` atau config (tanpa secret di Git)',
          'Mencakup happy path sekaligus kasus negatif/RBAC (401/403/400)',
          'Menggabungkan pengecekan/setup API dengan alur E2E UI secara tepat',
          'Trace & screenshot aktif saat gagal/retry (`on-first-retry`)',
          '`.gitignore` mengecualikan `node_modules/`, `.venv/`, `playwright-report/`, `test-results/`',
          'Workflow CI GitHub Actions jalan di setiap push & PR dan mengunggah laporan HTML',
          'README menjelaskan perintah instalasi dan eksekusi test dengan jelas',
        ],
      },
    },
  };

  if (window.ACADEMY_DATA?.modules) {
    window.ACADEMY_DATA.modules.forEach((m) => {
      if (DETAIL[m.slug]) Object.assign(m, DETAIL[m.slug]);
    });
  }
})();
