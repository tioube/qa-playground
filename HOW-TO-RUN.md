# Panduan Menjalankan QA Playground (HOW TO RUN)

Panduan lengkap untuk menjalankan backend dan frontend platform **QA Playground** di komputer lokal Anda, menjalankan pengujian otomatis, serta opsi deploy ke Cloudflare.

---

## 📋 1. Prasyarat Sistem

Pastikan komputer/laptop Anda telah terpasang:
- **Node.js**: Versi 20.x atau lebih baru (disarankan Node.js v22+)
- **NPM**: Versi 10.x atau lebih baru

Untuk memeriksa versi yang terpasang di terminal:
```bash
node -v
npm -v
```

---

## 📦 2. Instalasi Dependensi

Buka terminal pada direktori proyek (`qa-playground-tio`):

```bash
cd /Users/tio.hizbullah/Documents/qa-playground-tio
npm install
```

---

## 🚀 3. Menjalankan Backend & Frontend (Local Server)

Platform ini menggunakan arsitektur **Hono Dual-Runtime** di mana backend REST API dan seluruh halaman frontend disajikan secara terpadu melalui satu proses server di port `3000`.

### A. Mode Standar
Jalankan perintah:
```bash
npm start
```
*Output yang muncul:*
```text
QA Playground server running on http://127.0.0.1:3000
```

### B. Mode Development (Auto-Reload saat file diubah)
Jika Anda sedang melakukan penyesuaian kode:
```bash
npm run dev
```

### C. Menjalankan di Port Lain (Opsional)
Jika port `3000` sedang dipakai oleh aplikasi lain di komputer Anda, Anda dapat mengubahnya melalui environment variable `PORT`:
```bash
# Menjalankan di port 4400
PORT=4400 npm start

# Atau port 8080
PORT=8080 npm start
```

---

## 🌐 4. Mengakses Aplikasi Melalui Browser

Setelah server berjalan, buka browser (Chrome, Firefox, Safari, Edge) pada URL berikut:

| Halaman | URL Akses | Deskripsi |
|---|---|---|
| **Hub / Beranda Utama** | [http://localhost:3000/](http://localhost:3000/) | Halaman muka dengan indikator server aktif, kartu Arena & TokoQA, dan tabel akun demo. |
| **Arena Latihan 14 Jurus** | [http://localhost:3000/arena.html](http://localhost:3000/arena.html) | 14 modul tantangan otomasi QA (Form, Click, Dialog, Async, Table, Upload/Download, Drag & Drop, Iframe, Shadow DOM, Toast, API). |
| **TokoQA (Login)** | [http://localhost:3000/login-toko.html](http://localhost:3000/login-toko.html) | Halaman login dengan tombol instan "Pakai" kredensial demo. |
| **TokoQA (Katalog Belanja)** | [http://localhost:3000/shop.html](http://localhost:3000/shop.html) | Katalog produk, pencarian real-time, filter kategori, rating, dan keranjang belanja. |
| **TokoQA (Keranjang)** | [http://localhost:3000/cart.html](http://localhost:3000/cart.html) | Manajemen kuantitas produk, hapus item, dan kupon promo. |
| **TokoQA (Checkout)** | [http://localhost:3000/checkout.html](http://localhost:3000/checkout.html) | Wizard checkout 3 tahap: alamat pengiriman, opsi kurir, dan pembayaran. |
| **TokoQA (Pesanan Saya)** | [http://localhost:3000/orders.html](http://localhost:3000/orders.html) | Riwayat pesanan customer, pembatalan pesanan baru, dan tracking timeline. |
| **TokoQA (Admin Dashboard)** | [http://localhost:3000/admin.html](http://localhost:3000/admin.html) | Dashboard pendapatan, restock inventori barang, dan CRUD kupon promo. |
| **TokoQA (Admin Orders)** | [http://localhost:3000/admin-order.html](http://localhost:3000/admin-order.html) | Pemrosesan status pesanan customer dari `menunggu_pembayaran` hingga `selesai`. |
| **API Lab** | [http://localhost:3000/api.html](http://localhost:3000/api.html) | Konsol interaktif REST API TokoQA lengkap dengan generator kode Playwright (TS/Python). |
| **API Spec (OpenAPI 3.1)** | [http://localhost:3000/spec.html](http://localhost:3000/spec.html) | Visualisasi interaktif kontrak OpenAPI 3.1 TokoQA dan unduh JSON. |

---

## 🔑 5. Kredensial Akun Latihan Demo

Pada form login, Anda dapat mengklik tombol **"Pakai"** atau mengetik manual kredensial berikut:

| Peran | Username | Password | Akses & Perilaku |
|---|---|---|---|
| **Customer** | `customer` | `rahasia123` | Masuk ke Toko: belanja, checkout 3 tahap, riwayat pesanan, pembatalan pesanan baru, tulis ulasan. |
| **Admin** | `admin` | `admin123` | Masuk ke Dashboard Admin: proses pesanan customer, restock produk habis, buat kupon promo. Ditolak 403 di endpoint belanja. |
| **Terkunci** | `terkunci` | `rahasia123` | **Selalu ditolak HTTP 403** (*Account Locked*) untuk latihan skenario pengujian negatif. |

---

## 🧪 6. Menjalankan Pengujian Otomatis (Test Suite)

Untuk memverifikasi kehandalan seluruh sistem (unit test, RBAC, proteksi token JWT, kalkulasi kupon diskon, siklus pesanan, dan integrasi E2E):

```bash
npm test
```

*Seluruh 63 test cases akan berjalan dan menghasilkan laporan status pass/fail.*

---

## ☁️ 7. Deploy ke Cloudflare Workers (Tier Gratis `*.workers.dev` & GitHub Actions)

Aplikasi ini sudah siap di-deploy ke **Cloudflare Workers + Static Assets (Free Tier)** menggunakan domain gratis `https://qa-playground.<subdomain>.workers.dev`.

### A. Deploy via GitHub Actions (Manual Trigger — Direkomendasikan)
Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) tidak auto-deploy saat push; push/PR hanya menjalankan test + dry-run. Deploy hanya berjalan saat Anda menekan **Run workflow**.

1. **Siapkan Secrets di GitHub**:
   Buka `Settings → Secrets and variables → Actions → Repository secrets`, tambahkan:
   - `CLOUDFLARE_API_TOKEN` (dibuat dari Cloudflare Dashboard → Profile → API Tokens → template **Edit Cloudflare Workers**)
   - `CLOUDFLARE_ACCOUNT_ID` (dari Cloudflare Dashboard → Workers & Pages → Account Details)
   - *(Opsional, di tab Variables)* `PROD_URL` = `https://qa-playground.<subdomain>.workers.dev` untuk smoke test `/api/health`.
2. **Jalankan Deploy Manual**:
   Buka tab **Actions** → pilih **Deploy to Cloudflare Workers** → klik **Run workflow** → pilih branch `main` → **Run workflow**.
3. **Set `JWT_SECRET` Produksi (sekali setelah deploy pertama)**:
   Di Cloudflare Dashboard → **Workers & Pages → `qa-playground` → Settings → Variables and Secrets → Add** (Type: `Secret`, Name: `JWT_SECRET`, Value: string acak 32+ karakter).

### B. Deploy atau Rollback via CLI Lokal
```bash
# Uji lokal di runtime Cloudflare Workers
npm run dev:cf

# Validasi bundle tanpa deploy
npm run deploy:dry

# Login & deploy manual dari laptop
npx wrangler login
npx wrangler secret put JWT_SECRET
npm run deploy

# Rollback ke versi sebelumnya
npx wrangler rollback
```

### C. Upgrade ke Custom Domain (`tiyurlab.com`) Nanti
Saat domain sudah tersedia di Cloudflare, cukup buka **Workers & Pages → `qa-playground` → Settings → Domains & Routes → Add Custom Domain** dan tambahkan `tiyurlab.com`, `playground.tiyurlab.com`, dan `playwright.tiyurlab.com` (tanpa perlu ubah kode).

---

## 🔧 8. Tips & Troubleshooting

- **Menghentikan Server**: Tekan `Ctrl + C` di jendela terminal yang sedang menjalankan server.
- **Port Conflict (`EADDRINUSE`)**:
  Jika muncul pesan `listen EADDRINUSE: address already in use :::3000`:
  - Jalankan server di port lain: `PORT=3001 npm start`, atau
  - Cari dan matikan proses yang menggunakan port 3000:
    ```bash
    lsof -i :3000
    kill -9 <PID>
    ```
- **Reset Data Latihan**:
  Data keranjang dan pesanan tersimpan di memori server per sesi. Cukup *restart* server (`Ctrl + C` lalu `npm start`) untuk mengembalikan seluruh stok produk dan data ke kondisi awal (*fresh seed*).
