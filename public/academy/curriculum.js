/* =====================================================================
   Playwright Academy Curriculum Data (4 Phases, 17 Modules + Cheatsheet)
   Bilingual: English (default) & Indonesian.
   Playground links strictly target Arena & TokoQA (tiyurlab.com).
   ===================================================================== */
window.ACADEMY_DATA = {
  phases: [
    {
      slug: 'fondasi',
      num: 1,
      mins: 80,
      en: { name: 'Foundations', desc: 'Core concepts, project setup, and your very first automated test.' },
      id: { name: 'Fondasi', desc: 'Konsep dasar, setup project, dan script test pertama yang langsung jalan.' },
    },
    {
      slug: 'inti',
      num: 2,
      mins: 195,
      en: { name: 'Core Techniques', desc: 'Resilient locators, user actions, web-first assertions, test runner, and codegen.' },
      id: { name: 'Jurus Inti', desc: 'Locator yang tangguh, aksi pengguna, assertion auto-retry, test runner, dan codegen.' },
    },
    {
      slug: 'nyata',
      num: 3,
      mins: 160,
      en: { name: 'Real-World Patterns', desc: 'Dialogs, iframes, Page Object Model, test data isolation, and trace debugging.' },
      id: { name: 'Dunia Nyata', desc: 'Dialog, iframe, Page Object Model, isolasi test data, dan debugging dengan trace.' },
    },
    {
      slug: 'pro',
      num: 4,
      mins: 250,
      en: { name: 'Pro Level', desc: 'REST API testing, Git workflows, CI/CD pipelines, AI & MCP, and capstone project.' },
      id: { name: 'Level Pro', desc: 'API testing, alur Git, pipeline CI/CD, AI & MCP, dan proyek akhir E2E.' },
    },
  ],

  modules: [
    {
      slug: 'm01', num: 1, phase: 'fondasi', mins: 20, level: { en: 'Beginner', id: 'Pemula' },
      docs: 'https://playwright.dev/docs/intro',
      playground: { path: 'arena.html', en: 'Open Arena', id: 'Buka Arena' },
      en: {
        title: 'Intro to Test Automation',
        summary: 'Why teams automate, what belongs in E2E vs API tests, and how Playwright interacts with real browsers.',
        concepts: [
          'Playwright automates Chromium, Firefox, and WebKit through a single API.',
          'Every test runs inside an isolated BrowserContext (like a clean incognito profile).',
          'Automate repeatable, high-risk user journeys first (login, checkout, critical flows).',
        ],
        qaTip: 'Focus E2E tests on critical business flows (e.g., TokoQA checkout). Push edge-case permutations down to fast API or unit tests.',
        watchOut: 'Avoid testing third-party external websites you do not control; use a dedicated sandbox like QA Playground.',
        exTitle: 'Map 3 Critical Flows in TokoQA',
        exTask: 'Visit TokoQA login, list 3 high-value E2E scenarios (happy path + negative path), and check which ones can be verified faster via API.',
        exExpect: 'You have 3 prioritized test cases: customer login, add-to-cart + checkout, and locked-account 403 rejection.',
      },
      id: {
        title: 'Pengantar Automation',
        summary: 'Mengapa tim melakukan automation, mana yang cocok untuk E2E vs API test, dan cara kerja arsitektur Playwright.',
        concepts: [
          'Playwright mengotomatisasi Chromium, Firefox, dan WebKit lewat satu API yang konsisten.',
          'Setiap test berjalan di dalam BrowserContext terisolasi (seperti profil incognito bersih).',
          'Prioritaskan alur bisnis berisiko tinggi dan berulang (login, checkout, transaksi utama).',
        ],
        qaTip: 'Fokuskan E2E test pada alur bisnis utama (mis. checkout TokoQA). Uji variasi edge-case lebih cepat lewat API test.',
        watchOut: 'Hindari mengetes situs eksternal yang tidak kamu kendalikan; gunakan sandbox khusus seperti QA Playground.',
        exTitle: 'Petakan 3 Alur Kritis di TokoQA',
        exTask: 'Buka halaman login TokoQA, catat 3 skenario E2E bernilai tinggi (positif & negatif), lalu tandai mana yang bisa diuji lewat API.',
        exExpect: 'Kamu punya 3 skenario prioritas: login customer, tambah keranjang + checkout, dan penolakan akun terkunci (403).',
      },
      code: {
        ts: `// Playwright architecture: Browser -> BrowserContext -> Page
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const context = await browser.newContext(); // isolated cookies & storage
const page = await context.newPage();
await page.goto('https://tiyurlab.com/arena.html');
await browser.close();`,
        py: `# Playwright architecture: Browser -> BrowserContext -> Page
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context()  # isolated cookies & storage
    page = context.new_page()
    page.goto("https://tiyurlab.com/arena.html")
    browser.close()`,
      },
    },
    {
      slug: 'm02', num: 2, phase: 'fondasi', mins: 30, level: { en: 'Beginner', id: 'Pemula' },
      docs: 'https://playwright.dev/docs/installation',
      playground: { path: 'mulai.html', en: 'Open Setup Guide', id: 'Buka Panduan Persiapan' },
      en: {
        title: 'Playwright Setup',
        summary: 'Initialize a clean Playwright project, configure baseURL, install browser binaries, and run your first CLI command.',
        concepts: [
          'TypeScript uses `npm init playwright@latest` with built-in `@playwright/test` runner.',
          'Python uses `pytest-playwright` inside a `.venv` virtual environment.',
          'Set `baseURL` once in config so every test can call `page.goto("/arena.html")`.',
        ],
        qaTip: 'Commit `playwright.config.ts` (or `pytest.ini`) and `.gitignore` (`test-results/`, `playwright-report/`) from day one.',
        watchOut: 'Never forget `playwright install` after upgrading the Playwright package version, or browser binaries will mismatch.',
        exTitle: 'Initialize & Verify Browser Binaries',
        exTask: 'Run the setup command for your chosen language and execute the sample test in headed mode.',
        exExpect: 'Browser launches automatically and terminal reports `1 passed`.',
      },
      id: {
        title: 'Setup Playwright',
        summary: 'Inisialisasi project Playwright yang rapi, atur baseURL, install binary browser, dan jalankan perintah CLI pertama.',
        concepts: [
          'TypeScript memakai `npm init playwright@latest` dengan runner bawaan `@playwright/test`.',
          'Python memakai `pytest-playwright` di dalam virtual environment `.venv`.',
          'Setel `baseURL` di konfigurasi supaya setiap test cukup memanggil `page.goto("/arena.html")`.',
        ],
        qaTip: 'Simpan `playwright.config.ts` (atau `pytest.ini`) dan `.gitignore` (`test-results/`, `playwright-report/`) sejak hari pertama.',
        watchOut: 'Jangan lupa menjalankan `playwright install` setelah upgrade versi Playwright agar binary browser tetap cocok.',
        exTitle: 'Inisialisasi & Verifikasi Binary Browser',
        exTask: 'Jalankan perintah setup sesuai bahasa pilihanmu lalu jalankan test bawaan dalam mode headed.',
        exExpect: 'Browser terbuka otomatis dan terminal melaporkan `1 passed`.',
      },
      code: {
        ts: `# Initialize TypeScript project
npm init playwright@latest
npx playwright install chromium
npx playwright test --headed`,
        py: `# Initialize Python project
python3 -m venv .venv && source .venv/bin/activate
pip install pytest-playwright
playwright install chromium
pytest --headed`,
      },
    },
    {
      slug: 'm03', num: 3, phase: 'fondasi', mins: 30, level: { en: 'Beginner', id: 'Pemula' },
      docs: 'https://playwright.dev/docs/writing-tests',
      playground: { path: 'login-toko.html', en: 'Open TokoQA Login', id: 'Buka Login TokoQA' },
      en: {
        title: 'Your First Script',
        summary: 'Write a complete end-to-end login test against TokoQA and verify the greeting on the storefront.',
        concepts: [
          'Use the built-in `page` fixture — Playwright creates and cleans up the browser context automatically.',
          'Follow Arrange → Act → Assert: navigate, interact, and assert visible outcome.',
          'Prefer `expect(page).toHaveURL(...)` and `expect(locator).toContainText(...)` over manual sleeps.',
        ],
        qaTip: 'Always assert something meaningful after login (URL + user greeting), not just that the button was clicked.',
        watchOut: 'Do not use `waitForTimeout(3000)` — Playwright auto-waits for elements and assertions.',
        exTitle: 'Login to TokoQA as Customer',
        exTask: 'Create `m03-first-test` that logs into `/login-toko.html` with `customer` / `rahasia123` and asserts `Rina` appears in `[data-testid="greeting"]`.',
        exExpect: 'Test redirects to `shop.html` and passes without flaky waits.',
      },
      id: {
        title: 'Script Pertama',
        summary: 'Tulis test login end-to-end pertama ke TokoQA dan verifikasi sapaan pengguna di halaman katalog.',
        concepts: [
          'Gunakan fixture bawaan `page` — Playwright membuat dan membersihkan context otomatis.',
          'Ikuti pola Arrange → Act → Assert: buka halaman, lakukan aksi, lalu pastikan hasilnya.',
          'Gunakan `expect(page).toHaveURL(...)` dan `expect(locator).toContainText(...)` daripada sleep manual.',
        ],
        qaTip: 'Selalu assert hasil nyata setelah login (URL + sapaan profil), bukan sekadar tombol sudah diklik.',
        watchOut: 'Jangan pakai `waitForTimeout(3000)` — Playwright sudah punya mekanisme auto-wait bawaan.',
        exTitle: 'Login ke TokoQA sebagai Customer',
        exTask: 'Buat test `m03-first-test` yang login ke `/login-toko.html` dengan `customer` / `rahasia123` dan pastikan nama `Rina` muncul di `[data-testid="greeting"]`.',
        exExpect: 'Test berpindah ke `shop.html` dan lulus stabil tanpa sleep manual.',
      },
      code: {
        ts: `import { test, expect } from '@playwright/test';

test('customer can sign in to TokoQA', async ({ page }) => {
  await page.goto('/login-toko.html');
  await page.getByLabel('Username').fill('customer');
  await page.getByLabel('Password').fill('rahasia123');
  await page.getByTestId('login-button').click();

  await expect(page).toHaveURL(/shop\\.html/);
  await expect(page.getByTestId('greeting')).toContainText('Rina');
});`,
        py: `from playwright.sync_api import Page, expect
import re

def test_customer_can_sign_in(page: Page):
    page.goto("/login-toko.html")
    page.get_by_label("Username").fill("customer")
    page.get_by_label("Password").fill("rahasia123")
    page.get_by_test_id("login-button").click()

    expect(page).to_have_url(re.compile(r"shop\\.html"))
    expect(page.get_by_test_id("greeting")).to_contain_text("Rina")`,
      },
    },
    {
      slug: 'm04', num: 4, phase: 'inti', mins: 45, level: { en: 'Core', id: 'Inti' },
      docs: 'https://playwright.dev/docs/locators',
      playground: { path: 'arena.html#tabel', en: 'Practice in Arena Table', id: 'Latihan di Arena Tabel' },
      en: {
        title: 'Resilient Locators',
        summary: 'Master user-facing locators (`getByRole`, `getByLabel`, `getByTestId`) and chaining/filtering for dynamic lists.',
        concepts: [
          'Priority order: `getByRole` → `getByLabel` → `getByPlaceholder` / `getByText` → `getByTestId`.',
          'Avoid brittle CSS paths like `div > div:nth-child(3) > span`.',
          'Use `.filter({ hasText: ... })` to target a specific row in a table or product card.',
        ],
        qaTip: 'User-facing locators double as accessibility checks — if `getByRole` cannot find a button, screen readers probably cannot either.',
        watchOut: 'Playwright operates in strict mode: if a locator matches 2 elements, it throws an error immediately so ambiguity never hides.',
        exTitle: 'Locate a Specific Student Row in Arena',
        exTask: 'Open `/arena.html#tabel`, locate the row containing `Budi`, click its Detail button, and assert `Detail: Budi`.',
        exExpect: 'Row-scoped locator clicks only Budi’s button without using numeric indices.',
      },
      id: {
        title: 'Locator',
        summary: 'Kuasai user-facing locator (`getByRole`, `getByLabel`, `getByTestId`) serta chaining & filtering untuk daftar dinamis.',
        concepts: [
          'Urutan prioritas: `getByRole` → `getByLabel` → `getByPlaceholder` / `getByText` → `getByTestId`.',
          'Hindari CSS selector rapuh seperti `div > div:nth-child(3) > span`.',
          'Gunakan `.filter({ hasText: ... })` untuk membidik baris tabel atau kartu produk tertentu.',
        ],
        qaTip: 'Locator berbasis peran sekaligus menguji aksesibilitas — jika `getByRole` tidak menemukan tombol, screen reader biasanya juga kesulitan.',
        watchOut: 'Playwright memakai strict mode: jika locator cocok dengan 2 elemen, test langsung gagal agar tidak ada ambiguitas.',
        exTitle: 'Bidik Baris Siswa Tertentu di Arena',
        exTask: 'Buka `/arena.html#tabel`, cari baris berisi `Budi`, klik tombol Detail di baris itu, dan pastikan muncul `Detail: Budi`.',
        exExpect: 'Locator terlingkup baris mengklik tombol milik Budi tanpa indeks angka.',
      },
      code: {
        ts: `import { test, expect } from '@playwright/test';

test('filter table row by student name', async ({ page }) => {
  await page.goto('/arena.html#tabel');
  const budiRow = page.locator('#students tr').filter({ hasText: 'Budi' });
  await budiRow.getByRole('button', { name: 'Detail' }).click();
  await expect(page.getByTestId('table-result')).toHaveText('Detail: Budi');
});`,
        py: `from playwright.sync_api import Page, expect

def test_filter_table_row(page: Page):
    page.goto("/arena.html#tabel")
    budi_row = page.locator("#students tr").filter(has_text="Budi")
    budi_row.get_by_role("button", name="Detail").click()
    expect(page.get_by_test_id("table-result")).to_have_text("Detail: Budi")`,
      },
    },
    {
      slug: 'm05', num: 5, phase: 'inti', mins: 40, level: { en: 'Core', id: 'Inti' },
      docs: 'https://playwright.dev/docs/input',
      playground: { path: 'arena.html#formulir', en: 'Practice in Arena Forms', id: 'Latihan di Arena Formulir' },
      en: {
        title: 'User Actions',
        summary: 'Click, double-click, right-click, fill forms, select options, hover, drag-and-drop, file uploads, and keyboard shortcuts.',
        concepts: [
          'Playwright runs actionability checks (visible, stable, enabled, receives events) before every click or fill.',
          'Use `setInputFiles` with in-memory buffers to test uploads without committing dummy files.',
          'Use `dragTo` for drag-and-drop and `keyboard.press` for modifier combos like `Control+K`.',
        ],
        qaTip: 'Use `fill()` instead of `type()` for normal text inputs — it clears existing text and is dramatically faster.',
        watchOut: 'Never pass `force: true` by default; it bypasses actionability checks and can mask real overlapping-element UI bugs.',
        exTitle: 'Submit the Practice Form in Arena',
        exTask: 'Fill Nama lengkap (`Rina`), select radio `Mahir`, choose `java`, uncheck newsletter, submit, and assert the summary.',
        exExpect: '`[data-testid="form-result"]` matches the submitted values.',
      },
      id: {
        title: 'Actions',
        summary: 'Klik, double-click, klik kanan, isi form, dropdown, hover, drag-and-drop, upload file, hingga shortcut keyboard.',
        concepts: [
          'Playwright melakukan actionability check (visible, stable, enabled) otomatis sebelum klik/isi.',
          'Gunakan `setInputFiles` dengan buffer memori untuk mengetes upload tanpa menyimpan file dummy.',
          'Gunakan `dragTo` untuk drag-and-drop dan `keyboard.press` untuk kombinasi tombol.',
        ],
        qaTip: 'Gunakan `fill()` daripada `type()` untuk input teks biasa karena lebih cepat dan otomatis membersihkan nilai lama.',
        watchOut: 'Hindari `force: true` kecuali benar-benar terpaksa, karena bisa menyembunyikan bug elemen tertutup.',
        exTitle: 'Kirim Formulir Latihan di Arena',
        exTask: 'Isi Nama lengkap (`Rina`), pilih radio `Mahir`, dropdown `java`, hapus centang newsletter, kirim, lalu verifikasi hasilnya.',
        exExpect: '`[data-testid="form-result"]` menampilkan ringkasan sesuai input.',
      },
      code: {
        ts: `await page.goto('/arena.html#formulir');
await page.getByLabel('Nama lengkap').fill('Rina');
await page.getByLabel('Mahir').check();
await page.getByLabel('Bahasa favorit').selectOption('java');
await page.getByLabel('Berlangganan newsletter').uncheck();
await page.getByRole('button', { name: 'Kirim formulir' }).click();`,
        py: `page.goto("/arena.html#formulir")
page.get_by_label("Nama lengkap").fill("Rina")
page.get_by_label("Mahir").check()
page.get_by_label("Bahasa favorit").select_option("java")
page.get_by_label("Berlangganan newsletter").uncheck()
page.get_by_role("button", name="Kirim formulir").click()`,
      },
    },
    {
      slug: 'm06', num: 6, phase: 'inti', mins: 40, level: { en: 'Core', id: 'Inti' },
      docs: 'https://playwright.dev/docs/test-assertions',
      playground: { path: 'arena.html#asinkron', en: 'Practice Async Waits', id: 'Latihan Asinkron' },
      en: {
        title: 'Web-First Assertions',
        summary: 'Write flake-free assertions that automatically retry until the UI settles or timeout expires.',
        concepts: [
          'Web-first assertions (`await expect(el).toHaveText(...)`) retry automatically; generic `expect(await el.textContent()).toBe(...)` does NOT.',
          'Use `expect.soft()` when you want a test to collect multiple field checks before failing.',
          'Wait for spinners to disappear with `await expect(spinner).toBeHidden()`.',
        ],
        qaTip: '90% of flaky tests disappear once you replace manual `isVisible()` checks with `await expect(locator).toBeVisible()`.',
        watchOut: 'Forgetting `await` on an async `expect(...)` in TypeScript makes the test pass falsely before the check completes.',
        exTitle: 'Verify Async Loading in Arena',
        exTask: 'Trigger async load on `/arena.html#asinkron` and assert the final loaded items appear without any fixed sleep.',
        exExpect: 'Web-first assertion waits automatically for the simulated delay and passes reliably.',
      },
      id: {
        title: 'Assertion',
        summary: 'Tulis assertion bebas flaky yang otomatis mencoba ulang hingga UI siap atau timeout tercapai.',
        concepts: [
          'Web-first assertion (`await expect(el).toHaveText(...)`) melakukan auto-retry; `expect(await el.textContent()).toBe(...)` TIDAK.',
          'Gunakan `expect.soft()` bila ingin mengumpulkan beberapa pengecekan sekaligus sebelum gagal.',
          'Tunggu spinner menghilang menggunakan `await expect(spinner).toBeHidden()`.',
        ],
        qaTip: 'Sebagian besar test flaky langsung sembuh saat `isVisible()` diganti dengan `await expect(locator).toBeVisible()`.',
        watchOut: 'Lupa `await` di depan `expect(...)` pada TypeScript membuat test tampak hijau padahal assertion belum selesai.',
        exTitle: 'Verifikasi Loading Asinkron di Arena',
        exTask: 'Klik tombol muat data di `/arena.html#asinkron` lalu assert hasil akhirnya tanpa sleep manual.',
        exExpect: 'Assertion otomatis menunggu simulasi delay selesai dan lulus stabil.',
      },
      code: {
        ts: `await page.goto('/arena.html#asinkron');
await page.getByTestId('btn-load').click();
await expect(page.locator('#load-area li')).toHaveCount(3, { timeout: 10000 });`,
        py: `page.goto("/arena.html#asinkron")
page.get_by_test_id("btn-load").click()
expect(page.locator("#load-area li")).to_have_count(3, timeout=10000)`,
      },
    },
    {
      slug: 'm07', num: 7, phase: 'inti', mins: 45, level: { en: 'Core', id: 'Inti' },
      docs: 'https://playwright.dev/docs/running-tests',
      playground: { path: 'shop.html', en: 'Open TokoQA Shop', id: 'Buka Katalog TokoQA' },
      en: {
        title: 'Test Runner & Fixtures',
        summary: 'Organize suites with `describe`, hooks (`beforeEach`), tags (`@smoke`), parallel workers, and custom fixtures.',
        concepts: [
          'Run tests in parallel across workers; keep tests independent so execution order never matters.',
          'Tag fast critical tests (`@smoke`) to run on every commit and full suites nightly.',
          'Share authenticated state with `storageState` or custom fixtures to skip repetitive UI logins.',
        ],
        qaTip: 'Use `--ui` mode locally to watch tests run step-by-step with live DOM snapshots.',
        watchOut: 'Never mutate shared global state across parallel tests without session isolation.',
        exTitle: 'Tag & Run a Smoke Subset',
        exTask: 'Group 2 tests under `test.describe`, tag one with `@smoke`, and run only `@smoke` from the terminal.',
        exExpect: 'Only the tagged smoke test executes and passes.',
      },
      id: {
        title: 'Test Runner',
        summary: 'Kelola suite dengan `describe`, hooks (`beforeEach`), tag (`@smoke`), paralel worker, dan custom fixture.',
        concepts: [
          'Jalankan test secara paralel di banyak worker; pastikan tiap test independen dari urutan eksekusi.',
          'Beri tag `@smoke` untuk skenario kritis yang cepat dijalankan di setiap commit.',
          'Bagikan sesi login dengan `storageState` atau custom fixture agar tidak mengulang login UI.',
        ],
        qaTip: 'Gunakan `--ui` di lokal untuk memantau eksekusi langkah demi langkah lengkap dengan DOM snapshot.',
        watchOut: 'Jangan berbagi state global yang saling timpa antar test paralel tanpa isolasi sesi.',
        exTitle: 'Jalankan Subset Smoke Test',
        exTask: 'Kelompokkan 2 test di `test.describe`, beri tag `@smoke` pada satu test, lalu jalankan hanya `@smoke` dari CLI.',
        exExpect: 'Hanya test bertag smoke yang dieksekusi dan lulus.',
      },
      code: {
        ts: `test.describe('TokoQA Catalog', () => {
  test('search products @smoke', async ({ page }) => {
    await page.goto('/shop.html');
    await expect(page.locator('.product')).not.toHaveCount(0);
  });
});
// CLI: npx playwright test --grep @smoke`,
        py: `import pytest
from playwright.sync_api import Page, expect

@pytest.mark.smoke
def test_catalog_loads(page: Page):
    page.goto("/shop.html")
    expect(page.locator(".product").first).to_be_visible()
# CLI: pytest -m smoke`,
      },
    },
    {
      slug: 'm08', num: 8, phase: 'inti', mins: 25, level: { en: 'Core', id: 'Inti' },
      docs: 'https://playwright.dev/docs/codegen',
      playground: { path: 'arena.html', en: 'Record on Arena', id: 'Rekam di Arena' },
      en: {
        title: 'Codegen Recorder',
        summary: 'Generate initial Playwright locators and flows interactively, then refactor into clean maintainable tests.',
        concepts: [
          'Launch `playwright codegen <url>` to record clicks, fills, and assertions live.',
          'Use the Pick Locator inspector to discover the cleanest `getByRole` / `getByTestId` selector.',
          'Treat recorded code as a draft — rename variables, extract Page Objects, and tighten assertions.',
        ],
        qaTip: 'Codegen is fastest for exploring unfamiliar pages and inspecting accessible roles in seconds.',
        watchOut: 'Never copy-paste raw 100-line recorded scripts straight into your repo without refactoring.',
        exTitle: 'Record & Clean Up a Checkout Draft',
        exTask: 'Run `playwright codegen` against `/arena.html`, record 3 interactions, and refactor the output with explicit assertions.',
        exExpect: 'Clean 10-line test file that runs deterministically.',
      },
      id: {
        title: 'Codegen',
        summary: 'Hasilkan draft locator dan alur test secara interaktif, lalu rapikan menjadi kode test yang maintainable.',
        concepts: [
          'Jalankan `playwright codegen <url>` untuk merekam klik, input, dan assertion secara langsung.',
          'Manfaatkan Pick Locator untuk menemukan `getByRole` / `getByTestId` terbersih.',
          'Perlakukan hasil rekaman sebagai draft — rapikan nama variabel, ekstrak Page Object, dan perkuat assertion.',
        ],
        qaTip: 'Codegen sangat cepat untuk memetakan halaman baru dan memeriksa accessible role elemen.',
        watchOut: 'Jangan langsung commit script rekaman mentah sepanjang 100 baris tanpa refactoring.',
        exTitle: 'Rekam & Rapikan Interaksi Arena',
        exTask: 'Jalankan `playwright codegen` ke `/arena.html`, rekam 3 aksi, lalu rapikan dengan assertion eksplisit.',
        exExpect: 'File test ringkas (~10 baris) yang lulus konsisten.',
      },
      code: {
        ts: `# Launch Codegen targeting local QA Playground
npx playwright codegen http://localhost:3000/arena.html`,
        py: `# Launch Codegen with Python pytest target
playwright codegen --target python-pytest http://localhost:3000/arena.html`,
      },
    },
    {
      slug: 'm09', num: 9, phase: 'nyata', mins: 40, level: { en: 'Intermediate', id: 'Menengah' },
      docs: 'https://playwright.dev/docs/dialogs',
      playground: { path: 'arena.html#iframe', en: 'Practice Dialog & Iframe', id: 'Latihan Dialog & Iframe' },
      en: {
        title: 'Dialogs, Iframes & New Tabs',
        summary: 'Handle native browser alert/confirm/prompt dialogs, nested iframes (`frameLocator`), and popup tabs.',
        concepts: [
          'Register `page.once("dialog", ...)` BEFORE clicking the button that triggers the dialog.',
          'Use `page.frameLocator("iframe")` to interact cleanly inside embedded frames.',
          'Wait for new tabs with `context.waitForEvent("page")` paired with the click action.',
        ],
        qaTip: 'Playwright auto-dismisses unhandled native dialogs so tests never hang forever.',
        watchOut: 'Always start `waitForEvent("page")` BEFORE triggering the click that opens the new tab to avoid race conditions.',
        exTitle: 'Submit Newsletter Inside Arena Iframe',
        exTask: 'Navigate to `/arena.html#iframe`, fill `[data-testid="frame-email"]` inside the iframe, submit, and assert registration.',
        exExpect: '`[data-testid="frame-result"]` displays `Terdaftar: qa@tiyurlab.com`.',
      },
      id: {
        title: 'Dialog & iframe',
        summary: 'Tangani dialog native alert/confirm/prompt, elemen dalam iframe (`frameLocator`), dan tab baru.',
        concepts: [
          'Daftarkan `page.once("dialog", ...)` SEBELUM mengklik tombol pemicu dialog.',
          'Gunakan `page.frameLocator("iframe")` untuk berinteraksi bersih di dalam frame.',
          'Tangkap tab baru dengan `context.waitForEvent("page")` berpasangan dengan aksi klik.',
        ],
        qaTip: 'Playwright otomatis menutup dialog native yang tidak ditangani agar test tidak hang.',
        watchOut: 'Selalu pasang `waitForEvent("page")` SEBELUM aksi klik pembuka tab agar tidak terjadi race condition.',
        exTitle: 'Kirim Newsletter di Dalam Iframe Arena',
        exTask: 'Buka `/arena.html#iframe`, isi `[data-testid="frame-email"]` di dalam iframe, klik kirim, dan verifikasi hasilnya.',
        exExpect: '`[data-testid="frame-result"]` menampilkan `Terdaftar: qa@tiyurlab.com`.',
      },
      code: {
        ts: `await page.goto('/arena.html#iframe');
const frame = page.frameLocator('iframe');
await frame.getByTestId('frame-email').fill('qa@tiyurlab.com');
await frame.getByTestId('frame-submit').click();
await expect(frame.getByTestId('frame-result')).toHaveText('Terdaftar: qa@tiyurlab.com');`,
        py: `page.goto("/arena.html#iframe")
frame = page.frame_locator("iframe")
frame.get_by_test_id("frame-email").fill("qa@tiyurlab.com")
frame.get_by_test_id("frame-submit").click()
expect(frame.get_by_test_id("frame-result")).to_have_text("Terdaftar: qa@tiyurlab.com")`,
      },
    },
    {
      slug: 'm10', num: 10, phase: 'nyata', mins: 45, level: { en: 'Intermediate', id: 'Menengah' },
      docs: 'https://playwright.dev/docs/pom',
      playground: { path: 'login-toko.html', en: 'Model TokoQA Pages', id: 'Buat POM TokoQA' },
      en: {
        title: 'Page Object Model (POM)',
        summary: 'Encapsulate selectors and page workflows into reusable classes so UI refactors only require one-place updates.',
        concepts: [
          'Keep locators and business actions (`loginAsCustomer()`, `addToCart()`) inside Page classes.',
          'Keep test assertions inside the spec files so each test clearly expresses its expected behavior.',
          'Combine POM with Playwright fixtures to inject ready-to-use page objects automatically.',
        ],
        qaTip: 'Name methods after user intent (`checkoutWithCoupon`), not low-level clicks (`clickBtn3`).',
        watchOut: 'Avoid giant "God Page Objects" — split by cohesive page or reusable component (e.g., `HeaderComponent`).',
        exTitle: 'Create a `LoginPage` Object for TokoQA',
        exTask: 'Extract TokoQA login into `pages/LoginPage` and reuse it for both valid customer login and locked-user 403 test.',
        exExpect: 'Both tests become concise, readable, and share zero duplicated selectors.',
      },
      id: {
        title: 'Page Object',
        summary: 'Bungkus selector dan alur halaman ke dalam kelas reusable agar perubahan UI cukup diperbaiki di satu tempat.',
        concepts: [
          'Simpan locator dan aksi bisnis (`loginAsCustomer()`, `addToCart()`) di dalam kelas Page.',
          'Biarkan assertion tetap di file spec agar tujuan setiap test langsung terbaca jelas.',
          'Gabungkan POM dengan fixture Playwright agar Page Object otomatis siap pakai di setiap test.',
        ],
        qaTip: 'Beri nama method sesuai maksud pengguna (`checkoutWithCoupon`), bukan aksi rendah (`clickBtn3`).',
        watchOut: 'Hindari kelas Page yang terlalu gemuk — pisahkan per halaman atau komponen bersama.',
        exTitle: 'Buat `LoginPage` untuk TokoQA',
        exTask: 'Ekstrak halaman login TokoQA ke `pages/LoginPage` lalu pakai ulang untuk test login valid dan akun terkunci.',
        exExpect: 'Kedua test menjadi ringkas, rapi, dan tanpa duplikasi selector.',
      },
      code: {
        ts: `export class LoginPage {
  constructor(private page) {}
  async goto() { await this.page.goto('/login-toko.html'); }
  async login(user: string, pass: string) {
    await this.page.getByLabel('Username').fill(user);
    await this.page.getByLabel('Password').fill(pass);
    await this.page.getByTestId('login-button').click();
  }
}`,
        py: `class LoginPage:
    def __init__(self, page):
        self.page = page
    def goto(self):
        self.page.goto("/login-toko.html")
    def login(self, user: str, password: str):
        self.page.get_by_label("Username").fill(user)
        self.page.get_by_label("Password").fill(password)
        self.page.get_by_test_id("login-button").click()`,
      },
    },
    {
      slug: 'm11', num: 11, phase: 'nyata', mins: 40, level: { en: 'Intermediate', id: 'Menengah' },
      docs: 'https://playwright.dev/docs/test-parameterize',
      playground: { path: 'api.html?p=toko', en: 'Inspect TokoQA Coupons', id: 'Cek Kupon di API Lab' },
      en: {
        title: 'Test Data & Isolation',
        summary: 'Manage credentials with `.env`, run data-driven tests, and reset sandbox state cleanly between runs.',
        concepts: [
          'Never hardcode real secrets; read environment variables from `.env` (gitignored).',
          'Drive coupon/validation matrices from structured arrays or JSON fixtures.',
          'Call `POST /api/session/reset` in hooks to guarantee a clean seed state before each suite.',
        ],
        qaTip: 'Use unique `x-session-id` headers per worker so parallel API/UI tests never collide on cart or stock.',
        watchOut: 'Never share mutable test data between tests that run concurrently.',
        exTitle: 'Data-Driven Coupon Validation',
        exTask: 'Parameterize a test over `HEMAT10`, `HEMAT50K`, and `KADALUARSA` and verify expected discount vs rejection.',
        exExpect: 'All 3 coupon cases execute cleanly from a single parameterized test loop.',
      },
      id: {
        title: 'Test Data',
        summary: 'Kelola kredensial lewat `.env`, bangun data-driven test, dan reset state sandbox secara bersih antar eksekusi.',
        concepts: [
          'Jangan hardcode rahasia asli; baca dari variabel lingkungan `.env` (masuk `.gitignore`).',
          'Jalankan matriks validasi kupon dari array atau file JSON fixture.',
          'Panggil `POST /api/session/reset` pada hook agar kondisi awal selalu bersih.',
        ],
        qaTip: 'Gunakan header `x-session-id` unik per worker agar test paralel tidak saling bentrok stok atau keranjang.',
        watchOut: 'Hindari berbagi data yang dimodifikasi antar test yang berjalan bersamaan.',
        exTitle: 'Validasi Kupon Berbasis Data',
        exTask: 'Buat test terparameter untuk `HEMAT10`, `HEMAT50K`, dan `KADALUARSA`, lalu verifikasi diskon vs penolakannya.',
        exExpect: 'Ketiga kasus kupon berjalan otomatis dari satu loop test.',
      },
      code: {
        ts: `for (const [code, expectedStatus] of [['HEMAT10', 200], ['KADALUARSA', 400]]) {
  test(\`coupon \${code} returns \${expectedStatus}\`, async ({ request }) => {
    const res = await request.post('/api/coupons/apply', { data: { code, subtotal: 250000 } });
    expect(res.status()).toBe(expectedStatus);
  });
}`,
        py: `import pytest

@pytest.mark.parametrize("code,status", [("HEMAT10", 200), ("KADALUARSA", 400)])
def test_coupons(playwright, code, status):
    ctx = playwright.request.new_context(base_url="http://localhost:3000")
    res = ctx.post("/api/coupons/apply", data={"code": code, "subtotal": 250000})
    assert res.status == status`,
      },
    },
    {
      slug: 'm12', num: 12, phase: 'nyata', mins: 35, level: { en: 'Intermediate', id: 'Menengah' },
      docs: 'https://playwright.dev/docs/trace-viewer',
      playground: { path: 'arena.html#api', en: 'Practice Network Mock', id: 'Latihan Mock Network' },
      en: {
        title: 'Debugging & Trace Viewer',
        summary: 'Diagnose failures in minutes using Playwright Inspector, Trace Viewer time-travel, screenshots, and network logs.',
        concepts: [
          'Set `trace: "on-first-retry"` in CI to capture DOM snapshots, console errors, and network requests automatically.',
          'Run `npx playwright test --debug` or `PWDEBUG=1 pytest` to step through actions line-by-line.',
          'Inspect failed CI traces offline via `npx playwright show-trace trace.zip`.',
        ],
        qaTip: 'Trace Viewer shows the exact DOM state BEFORE and AFTER every click — far more useful than a static screenshot.',
        watchOut: 'Avoid enabling `trace: "on"` for thousands of passing tests in CI; `"on-first-retry"` or `"retain-on-failure"` keeps artifacts fast.',
        exTitle: 'Capture & Open a Trace',
        exTask: 'Intentionally break an assertion in your Arena test, run with `--trace on`, and inspect the failure in Trace Viewer.',
        exExpect: 'You can pinpoint the failing locator, network log, and DOM snapshot in Trace Viewer.',
      },
      id: {
        title: 'Debugging',
        summary: 'Diagnosis kegagalan dalam hitungan menit lewat Playwright Inspector, Trace Viewer, screenshot, dan log jaringan.',
        concepts: [
          'Setel `trace: "on-first-retry"` di CI agar snapshot DOM, console error, dan network terekam otomatis.',
          'Jalankan `npx playwright test --debug` atau `PWDEBUG=1 pytest` untuk step-by-step debugging.',
          'Buka file trace hasil CI lewat `npx playwright show-trace trace.zip`.',
        ],
        qaTip: 'Trace Viewer menampilkan kondisi DOM SEBELUM dan SESUDAH setiap klik — jauh lebih informatif daripada screenshot biasa.',
        watchOut: 'Hindari `trace: "on"` untuk ribuan test hijau di CI; pakai `"on-first-retry"` agar pipeline tetap cepat.',
        exTitle: 'Rekam & Inspeksi Trace',
        exTask: 'Sengaja buat satu assertion gagal di test Arena, jalankan dengan `--trace on`, lalu buka hasilnya di Trace Viewer.',
        exExpect: 'Kamu bisa melihat locator gagal, log network, dan snapshot DOM secara presisi.',
      },
      code: {
        ts: `# Step-by-step interactive debugger
npx playwright test --debug
# Open saved trace archive
npx playwright show-trace test-results/.../trace.zip`,
        py: `# Step-by-step interactive debugger
PWDEBUG=1 pytest -s
# Open saved trace archive
playwright show-trace trace.zip`,
      },
    },
    {
      slug: 'm13', num: 13, phase: 'pro', mins: 70, level: { en: 'Pro', id: 'Pro' },
      docs: 'https://playwright.dev/docs/api-testing',
      playground: { path: 'spec.html?p=toko', en: 'Open TokoQA API Spec', id: 'Buka API Spec TokoQA' },
      en: {
        title: 'API Testing & Hybrid Flows',
        summary: 'Test REST endpoints directly with `APIRequestContext`, verify RBAC (401/403), and speed up UI tests via API login.',
        concepts: [
          'Validate status codes, JSON contracts, stock mutations, and RBAC guards directly via `request`.',
          'Combine API + UI: authenticate via `POST /api/login`, inject `tokoqa_token` into `localStorage`, and jump straight to `checkout.html`.',
          'Mock edge-case responses (500 errors, empty lists) with `page.route("**/api/products", ...)`.',
        ],
        qaTip: 'Use API Spec (`spec.html`) and API Lab (`api.html`) in QA Playground to explore every TokoQA endpoint before scripting.',
        watchOut: 'Always test negative cases too: missing token (401), customer hitting `/api/admin/*` (403), and out-of-stock (400).',
        exTitle: 'Verify TokoQA RBAC via API',
        exTask: 'Login as `customer`, call `GET /api/admin/summary` with that Bearer token, and assert HTTP 403.',
        exExpect: 'API returns `403` and prevents privilege escalation.',
      },
      id: {
        title: 'API Testing',
        summary: 'Uji endpoint REST langsung dengan `APIRequestContext`, verifikasi RBAC (401/403), dan percepat UI test lewat hybrid API login.',
        concepts: [
          'Validasi status code, kontrak JSON, perubahan stok, dan proteksi RBAC langsung via `request`.',
          'Gabungkan API + UI: login lewat `POST /api/login`, simpan `tokoqa_token` ke `localStorage`, lalu langsung buka `checkout.html`.',
          'Simulasikan respons error/kosong dengan `page.route("**/api/products", ...)`.',
        ],
        qaTip: 'Gunakan API Spec (`spec.html`) dan API Lab (`api.html`) untuk mengeksplorasi semua endpoint TokoQA sebelum menulis kode.',
        watchOut: 'Jangan hanya uji happy path: uji juga tanpa token (401), customer akses `/api/admin/*` (403), dan stok kurang (400).',
        exTitle: 'Verifikasi RBAC TokoQA lewat API',
        exTask: 'Login sebagai `customer`, panggil `GET /api/admin/summary` memakai token tersebut, lalu pastikan statusnya 403.',
        exExpect: 'API menolak dengan HTTP `403` (RBAC terjaga).',
      },
      code: {
        ts: `test('customer cannot access admin summary', async ({ request }) => {
  const login = await request.post('/api/login', { data: { username: 'customer', password: 'rahasia123' } });
  const { token } = await login.json();
  const res = await request.get('/api/admin/summary', { headers: { Authorization: \`Bearer \${token}\` } });
  expect(res.status()).toBe(403);
});`,
        py: `def test_customer_cannot_access_admin(playwright):
    api = playwright.request.new_context(base_url="http://localhost:3000")
    token = api.post("/api/login", data={"username": "customer", "password": "rahasia123"}).json()["token"]
    res = api.get("/api/admin/summary", headers={"Authorization": f"Bearer {token}"})
    assert res.status == 403`,
      },
    },
    {
      slug: 'm14', num: 14, phase: 'pro', mins: 35, level: { en: 'Pro', id: 'Pro' },
      docs: 'https://playwright.dev/docs/best-practices',
      playground: { path: 'mulai.html', en: 'Review Project Structure', id: 'Lihat Struktur Project' },
      en: {
        title: 'Git Workflow for QA Engineers',
        summary: 'Branch cleanly, write atomic test commits, review PR diffs, and keep reports/secrets out of version control.',
        concepts: [
          'Create feature branches (`test/toko-checkout`) and open Pull Requests with clear test evidence.',
          'Always ignore `node_modules/`, `.venv/`, `test-results/`, `playwright-report/`, and `.env`.',
          'Keep each commit focused on one test suite or Page Object refactor.',
        ],
        qaTip: 'Include the exact test command and pass count in every Pull Request description.',
        watchOut: 'Never commit `.env` files, API tokens, or large binary trace archives to Git.',
        exTitle: 'Prepare a Clean QA Commit',
        exTask: 'Check `git status` in your Playwright project, verify reports are gitignored, and make a clean conventional commit.',
        exExpect: 'Only source specs, page objects, and config are tracked by Git.',
      },
      id: {
        title: 'Git',
        summary: 'Gunakan branching yang rapi, commit test yang fokus, tinjau PR diff, dan jaga report/secret tetap di luar repo.',
        concepts: [
          'Buat branch fitur (`test/toko-checkout`) dan buka Pull Request lengkap dengan bukti hasil test.',
          'Pastikan `node_modules/`, `.venv/`, `test-results/`, `playwright-report/`, dan `.env` ada di `.gitignore`.',
          'Jaga tiap commit fokus pada satu suite test atau satu refactor Page Object.',
        ],
        qaTip: 'Sertakan perintah test dan jumlah pass/fail pada deskripsi setiap Pull Request.',
        watchOut: 'Jangan pernah commit file `.env`, API token, atau arsip trace besar ke Git.',
        exTitle: 'Siapkan Commit QA yang Bersih',
        exTask: 'Periksa `git status`, pastikan folder laporan masuk `.gitignore`, lalu buat conventional commit.',
        exExpect: 'Hanya file spec, page object, dan konfigurasi yang masuk ke repositori.',
      },
      code: {
        ts: `git checkout -b test/tokoqa-checkout
git add tests/ pages/ playwright.config.ts
git commit -m "test(tokoqa): add end-to-end checkout and coupon suite"`,
        py: `git checkout -b test/tokoqa-checkout
git add tests/ pages/ pytest.ini
git commit -m "test(tokoqa): add pytest checkout and coupon suite"`,
      },
    },
    {
      slug: 'm15', num: 15, phase: 'pro', mins: 40, level: { en: 'Pro', id: 'Pro' },
      docs: 'https://playwright.dev/docs/ci-intro',
      playground: { path: 'mulai.html', en: 'Open CI Config Tips', id: 'Lihat Konfigurasi CI' },
      en: {
        title: 'CI/CD with GitHub Actions',
        summary: 'Run Playwright automatically on every push and Pull Request, upload HTML reports as artifacts, and block broken merges.',
        concepts: [
          'Use `npm ci` + `npx playwright install --with-deps` for reproducible Linux runners.',
          'Upload `playwright-report/` with `if: always()` so you can inspect failures after CI finishes.',
          'Enable `retries: 2` on CI while keeping `retries: 0` locally to catch flakiness early.',
        ],
        qaTip: 'Pair CI test runs with Cloudflare deployment so broken code never reaches production.',
        watchOut: 'Use `forbidOnly: !!process.env.CI` so a forgotten `test.only` fails CI instead of skipping the whole suite.',
        exTitle: 'Add `.github/workflows/playwright.yml`',
        exTask: 'Add a GitHub Actions workflow that runs your test suite on every PR and uploads the HTML report.',
        exExpect: 'Pull requests automatically display green checks and downloadable reports.',
      },
      id: {
        title: 'CI/CD',
        summary: 'Jalankan Playwright otomatis di setiap push & PR, unggah laporan HTML sebagai artifact, dan cegah merge yang rusak.',
        concepts: [
          'Gunakan `npm ci` + `npx playwright install --with-deps` agar runner Linux konsisten.',
          'Unggah `playwright-report/` dengan `if: always()` agar laporan tetap tersedia saat test gagal.',
          'Aktifkan `retries: 2` di CI dan `retries: 0` di lokal supaya test flaky cepat terdeteksi.',
        ],
        qaTip: 'Hubungkan job test CI dengan tahap deploy Cloudflare agar kode rusak tidak pernah masuk produksi.',
        watchOut: 'Aktifkan `forbidOnly: !!process.env.CI` supaya `test.only` yang tertinggal tidak meloloskan suite kosong.',
        exTitle: 'Tambahkan `.github/workflows/playwright.yml`',
        exTask: 'Tambahkan workflow GitHub Actions yang mengeksekusi suite test di setiap PR dan menyimpan artifact laporan.',
        exExpect: 'Setiap PR otomatis menampilkan status hijau dan laporan yang bisa diunduh.',
      },
      code: {
        ts: `name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test`,
        py: `name: Pytest Playwright
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - run: pip install pytest-playwright
      - run: playwright install --with-deps
      - run: pytest`,
      },
    },
    {
      slug: 'm16', num: 16, phase: 'pro', mins: 45, level: { en: 'Pro', id: 'Pro' },
      docs: 'https://playwright.dev/docs/test-agents',
      playground: { path: 'spec.html?p=toko', en: 'Feed OpenAPI Spec to AI', id: 'Uji Kontrak Spec dengan AI' },
      en: {
        title: 'AI & Playwright MCP',
        summary: 'Use AI assistants and Playwright MCP safely to plan test matrices, explore UIs, and accelerate test authoring without losing rigor.',
        concepts: [
          'Playwright MCP lets AI agents inspect live accessibility trees instead of guessing CSS selectors.',
          'Feed real OpenAPI specs (`spec/tokoqa.json`) and PRDs to AI to generate edge-case matrices.',
          'Always verify AI-generated tests by running them AND testing a known-broken case.',
        ],
        qaTip: 'Great QA engineers use AI to eliminate repetitive boilerplate while owning test strategy, edge cases, and assertion quality.',
        watchOut: 'Never accept a green AI-generated test without reading its assertions — weak assertions can pass even when features are broken.',
        exTitle: 'Audit an AI-Generated Test',
        exTask: 'Generate a TokoQA cart test with an AI assistant, review every locator and assertion, and run it against your local server.',
        exExpect: 'Verified test with strong web-first assertions and zero brittle selectors.',
      },
      id: {
        title: 'AI & MCP',
        summary: 'Manfaatkan AI assistant dan Playwright MCP secara terukur untuk menyusun matriks test, eksplorasi UI, dan mempercepat penulisan test.',
        concepts: [
          'Playwright MCP memungkinkan agen AI membaca accessibility tree langsung daripada menebak CSS selector.',
          'Berikan kontrak nyata (`spec/tokoqa.json`) ke AI untuk menghasilkan matriks skenario edge-case.',
          'Selalu verifikasi test buatan AI dengan menjalankannya dan menguji kasus negatif.',
        ],
        qaTip: 'QA Engineer memanfaatkan AI untuk memangkas boilerplate berulang sambil tetap memegang kendali strategi dan kualitas assertion.',
        watchOut: 'Jangan langsung percaya test buatan AI hanya karena hijau — periksa apakah assertion-nya benar-benar menguji perilaku.',
        exTitle: 'Audit Test Buatan AI',
        exTask: 'Buat test keranjang TokoQA dengan bantuan AI, tinjau setiap locator dan assertion-nya, lalu jalankan ke server lokal.',
        exExpect: 'Test terverifikasi dengan web-first assertion yang kuat dan tanpa selector rapuh.',
      },
      code: {
        ts: `// Example MCP server config for Playwright
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}`,
        py: `# Example MCP server config (works with Python or TS repos)
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}`,
      },
    },
    {
      slug: 'm17', num: 17, phase: 'pro', mins: 60, level: { en: 'Capstone', id: 'Proyek Akhir' },
      docs: 'https://playwright.dev/docs/best-practices',
      playground: { path: 'login-toko.html', en: 'Launch Capstone in TokoQA', id: 'Mulai Proyek Akhir di TokoQA' },
      en: {
        title: 'Capstone Project: TokoQA E2E',
        summary: 'Combine everything — POM, API + UI hybrid flows, RBAC, negative cases, and CI — into a portfolio-ready TokoQA test suite.',
        concepts: [
          'End-to-end Customer journey: login → search product → add to cart → apply `HEMAT10` → checkout → verify order detail.',
          'Admin journey: login as `admin` → process order status (`Baru` → `Diproses` → `Dikirim` → `Selesai`) → restock product.',
          'Negative & RBAC suite: locked account (403), expired coupon `KADALUARSA`, customer blocked from admin APIs.',
        ],
        qaTip: 'Publish your completed suite on GitHub with a green GitHub Actions badge and clear README — it makes an outstanding SDET portfolio piece.',
        watchOut: 'Verify your suite passes cleanly 3 times in a row in parallel mode before calling it done.',
        exTitle: 'Complete the Full TokoQA Portfolio Suite',
        exTask: 'Implement Customer E2E, Admin Order Lifecycle, and Negative RBAC tests using POM and run them in CI.',
        exExpect: '100% green multi-browser report ready to showcase on GitHub & LinkedIn.',
      },
      id: {
        title: 'Proyek Akhir: TokoQA E2E',
        summary: 'Gabungkan semua materi — POM, hybrid API + UI, RBAC, kasus negatif, dan CI — menjadi suite portofolio TokoQA yang utuh.',
        concepts: [
          'Alur Customer: login → cari produk → tambah keranjang → pakai kupon `HEMAT10` → checkout → cek detail pesanan.',
          'Alur Admin: login sebagai `admin` → proses status pesanan (`Baru` → `Diproses` → `Dikirim` → `Selesai`) → restock produk.',
          'Suite Negatif & RBAC: akun terkunci (403), kupon `KADALUARSA`, customer ditolak di endpoint admin.',
        ],
        qaTip: 'Publikasikan suite akhir ini di GitHub lengkap dengan badge GitHub Actions hijau sebagai portofolio SDET.',
        watchOut: 'Pastikan seluruh suite lulus bersih 3 kali berturut-turut dalam mode paralel sebelum dianggap selesai.',
        exTitle: 'Selesaikan Suite Portofolio TokoQA',
        exTask: 'Implementasikan Customer E2E, Admin Order Lifecycle, dan Negative RBAC dengan POM lalu jalankan di CI.',
        exExpect: 'Laporan multi-browser 100% hijau yang siap ditampilkan di GitHub & LinkedIn.',
      },
      code: {
        ts: `// Capstone structure:
// pages/{LoginPage,ShopPage,CheckoutPage,AdminPage}.ts
// tests/{customer-e2e,admin-orders,rbac-api}.spec.ts
// Run all: npx playwright test --reporter=html`,
        py: `# Capstone structure:
# pages/{login_page,shop_page,checkout_page,admin_page}.py
# tests/{test_customer_e2e,test_admin_orders,test_rbac_api}.py
# Run all: pytest --html=report.html`,
      },
    },
  ],

  cheatsheet: [
    {
      slug: 'setup',
      en: 'Setup & CLI',
      id: 'Setup & Terminal',
      rows: [
        { en: 'Init project', id: 'Inisialisasi project', ts: 'npm init playwright@latest', py: 'pip install pytest-playwright' },
        { en: 'Install browsers', id: 'Install browser', ts: 'npx playwright install --with-deps', py: 'playwright install --with-deps' },
        { en: 'Run all tests', id: 'Jalankan semua test', ts: 'npx playwright test', py: 'pytest' },
        { en: 'Headed / UI mode', id: 'Mode browser / UI', ts: 'npx playwright test --ui', py: 'pytest --headed' },
        { en: 'Codegen recorder', id: 'Rekam Codegen', ts: 'npx playwright codegen http://localhost:3000', py: 'playwright codegen http://localhost:3000' },
        { en: 'Open trace viewer', id: 'Buka Trace Viewer', ts: 'npx playwright show-trace trace.zip', py: 'playwright show-trace trace.zip' },
      ],
    },
    {
      slug: 'nav',
      en: 'Navigation & Page',
      id: 'Navigasi & Halaman',
      rows: [
        { en: 'Open URL', id: 'Buka URL', ts: "await page.goto('/arena.html');", py: 'page.goto("/arena.html")' },
        { en: 'Reload page', id: 'Muat ulang', ts: 'await page.reload();', py: 'page.reload()' },
        { en: 'Screenshot', id: 'Ambil screenshot', ts: "await page.screenshot({ path: 'shot.png' });", py: 'page.screenshot(path="shot.png")' },
      ],
    },
    {
      slug: 'locators',
      en: 'Locators',
      id: 'Locator',
      rows: [
        { en: 'By ARIA role', id: 'Berdasarkan role', ts: "page.getByRole('button', { name: 'Masuk' })", py: 'page.get_by_role("button", name="Masuk")' },
        { en: 'By form label', id: 'Berdasarkan label', ts: "page.getByLabel('Username')", py: 'page.get_by_label("Username")' },
        { en: 'By data-testid', id: 'Berdasarkan testid', ts: "page.getByTestId('greeting')", py: 'page.get_by_test_id("greeting")' },
        { en: 'Filter container', id: 'Filter baris/kartu', ts: "page.locator('tr').filter({ hasText: 'Budi' })", py: 'page.locator("tr").filter(has_text="Budi")' },
        { en: 'Inside iframe', id: 'Di dalam iframe', ts: "page.frameLocator('iframe').getByTestId('frame-email')", py: 'page.frame_locator("iframe").get_by_test_id("frame-email")' },
      ],
    },
    {
      slug: 'actions',
      en: 'Actions',
      id: 'Aksi',
      rows: [
        { en: 'Click / Double click', id: 'Klik / Double klik', ts: 'await el.click(); await el.dblclick();', py: 'el.click(); el.dblclick()' },
        { en: 'Fill input', id: 'Isi teks', ts: "await el.fill('customer');", py: 'el.fill("customer")' },
        { en: 'Check / Uncheck', id: 'Centang / Hapus', ts: 'await el.check(); await el.uncheck();', py: 'el.check(); el.uncheck()' },
        { en: 'Select dropdown', id: 'Pilih dropdown', ts: "await el.selectOption('java');", py: 'el.select_option("java")' },
        { en: 'Upload file', id: 'Unggah file', ts: "await el.setInputFiles('file.txt');", py: 'el.set_input_files("file.txt")' },
        { en: 'Drag and drop', id: 'Tarik & lepas', ts: 'await src.dragTo(target);', py: 'src.drag_to(target)' },
      ],
    },
    {
      slug: 'assertions',
      en: 'Assertions',
      id: 'Assertion',
      rows: [
        { en: 'Visible / Hidden', id: 'Terlihat / Tersembunyi', ts: 'await expect(el).toBeVisible();', py: 'expect(el).to_be_visible()' },
        { en: 'Exact text', id: 'Teks persis', ts: "await expect(el).toHaveText('3');", py: 'expect(el).to_have_text("3")' },
        { en: 'Contains text', id: 'Mengandung teks', ts: "await expect(el).toContainText('Rina');", py: 'expect(el).to_contain_text("Rina")' },
        { en: 'Element count', id: 'Jumlah elemen', ts: 'await expect(list).toHaveCount(8);', py: 'expect(list).to_have_count(8)' },
        { en: 'URL match', id: 'Kecocokan URL', ts: 'await expect(page).toHaveURL(/shop\\.html/);', py: 'expect(page).to_have_url(re.compile(r"shop\\.html"))' },
      ],
    },
    {
      slug: 'events',
      en: 'Events (Dialogs, Downloads, Tabs)',
      id: 'Event (Dialog, Download, Tab Baru)',
      rows: [
        { en: 'Accept alert/confirm', id: 'Terima alert/confirm', ts: "page.once('dialog', d => d.accept());", py: 'page.once("dialog", lambda d: d.accept())' },
        { en: 'Wait for download', id: 'Tangkap download', ts: "const dl = await Promise.all([page.waitForEvent('download'), btn.click()]);", py: 'with page.expect_download() as dl: btn.click()' },
        { en: 'Wait for popup tab', id: 'Tangkap tab baru', ts: "const [tab] = await Promise.all([context.waitForEvent('page'), link.click()]);", py: 'with context.expect_page() as tab: link.click()' },
      ],
    },
    {
      slug: 'api',
      en: 'API & Network',
      id: 'API & Jaringan',
      rows: [
        { en: 'GET request', id: 'Request GET', ts: "const res = await request.get('/api/products');", py: 'res = api.get("/api/products")' },
        { en: 'POST JSON', id: 'POST JSON', ts: "await request.post('/api/login', { data: { ... } });", py: 'api.post("/api/login", data={...})' },
        { en: 'Mock route', id: 'Mock endpoint', ts: "await page.route('**/api/products', r => r.fulfill({ json: { data: [] } }));", py: 'page.route("**/api/products", lambda r: r.fulfill(json={"data": []}))' },
      ],
    },
    {
      slug: 'runner',
      en: 'Test Runner & Fixtures',
      id: 'Test Runner & Fixture',
      rows: [
        { en: 'Group tests', id: 'Kelompokkan test', ts: "test.describe('Suite', () => { ... });", py: 'class TestSuite: ...' },
        { en: 'Before each hook', id: 'Hook sebelum tiap test', ts: 'test.beforeEach(async ({ page }) => { ... });', py: '@pytest.fixture(autouse=True)\ndef setup(page): ...' },
        { en: 'Run by tag', id: 'Jalankan per tag', ts: 'npx playwright test --grep @smoke', py: 'pytest -m smoke' },
        { en: 'Save auth state', id: 'Simpan sesi login', ts: "await context.storageState({ path: 'auth.json' });", py: 'context.storage_state(path="auth.json")' },
      ],
    },
  ],
};
