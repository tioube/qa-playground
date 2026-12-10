# QA Playground

Platform latihan otomasi QA (*Automation Testing Playground*) mandiri untuk web & API testing (Playwright, Cypress, Selenium, dsb). Rebuild komprehensif dari `playground.aminhamzah.com` dengan fokus penuh pada **TokoQA** dan **Arena 14 Jurus**, serta meniadakan KlinikQA dan PerpusQA.

Ditenagai oleh framework modern **Hono (Dual-Runtime)** yang berjalan di lokal via Node.js pada port `3000` dan siap dideploy langsung ke **Cloudflare Pages / Workers**.

---

## ⚡ Quick Start

```bash
# 1. Masuk ke direktori
cd qa-playground-tio

# 2. Install dependensi (jika belum)
npm install

# 3. Jalankan server lokal
npm start

# 4. Buka di browser
# http://localhost:3000
```

Untuk panduan lengkap cara penggunaan, daftar halaman, akun latihan, dan troubleshooting, silakan baca:
👉 **[HOW-TO-RUN.md](./HOW-TO-RUN.md)**

---

## 🧪 Menjalankan Test Suite

```bash
npm test
```
*59 skenario pengujian otomatis mencakup Unit Test, Integrasi, Security RBAC, dan Edge Cases (100% Pass).*

---

## ☁️ Deploy ke Cloudflare

```bash
npm run deploy
```

---

## 👥 Tim Multi-Agent
Pengembangan proyek ini dikerjakan melalui kolaborasi multi-agent Antigravity:
- **`backend-developer`**: REST API, in-memory store, JWT RBAC.
- **`frontend-developer`**: UI responsif, Arena 14 Jurus, TokoQA store, API Spec & Lab.
- **`code-validator`**: Verifikasi perilaku dan integrasi E2E (**59/59 tests pass**).
- **`code-reviewer`**: Audit keamanan dan persetujuan rilis (**APPROVED**).
Lihat [`.agents/team-charter.md`](./.agents/team-charter.md) untuk detail piagam tim.
