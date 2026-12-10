---
name: tiyurlab-multi-homepage
description: >-
  Architecture, UI/i18n invariants, and development runbook for this single-project
  dual-homepage platform serving tiyurlab.com (Portfolio + QA Playground) and
  playwright.tiyurlab.com (Playwright Academy) on Node.js and Cloudflare Workers.
  Use when adding or modifying pages, subdomain routes, Academy modules, theme/Full-Lite
  modes, EN/ID translations, API endpoints, or deployment configs in this repository.
---

# Tiyurlab Dual-Homepage Platform Guide

This single repository powers **two distinct homepages** from one Hono + Cloudflare Workers + Node.js codebase:

| Surface | Production Host | Local Preview | Entry Files |
| :--- | :--- | :--- | :--- |
| **Main Homepage & QA Playground** | `tiyurlab.com` | `http://localhost:3000/` | `public/index.html`, `public/arena.html`, `public/shop.html`, `public/spec.html`, `public/api.html`, `public/mulai.html` |
| **Playwright Academy (17 Modules)** | `playwright.tiyurlab.com` | `http://localhost:3000/academy/` | `public/academy/index.html`, `public/academy/module.html`, `public/academy/cheatsheet.html` |

---

## 1. Host & Subdomain Routing Rules

1. **Host detection in `src/app.js`**:
   - `isPlaywrightHost(c)` inspects `Host` for `playwright.*`.
   - On Cloudflare Workers (`c.env?.ASSETS` present), `serveAcademyAsset` rewrites `/` → `/academy/index.html`, `/m/:id` → `/academy/module.html`, and `/cheatsheet` → `/academy/cheatsheet.html` directly (200 OK, no redirect).
   - On Node.js (`server.js` / tests), non-`playwright.*` requests to `/` call `return next()` so `serveStatic` serves `public/index.html`; Academy aliases (`/playwright`, `/academy`, `/m/:id`, `/cheatsheet`) redirect cleanly to `/academy/*`.
2. **Cloudflare Workers config (`wrangler.toml`)**:
   - Keep `[assets] binding = "ASSETS"` and `run_worker_first` covering `/`, `/m/*`, `/cheatsheet`, `/playwright`, `/academy`, `/mulai`, `/persiapan`, `/api/*`, and `/download/*`.
   - Bind both `tiyurlab.com` and `playwright.tiyurlab.com` as Custom Domains on the same Worker.
3. **Cross-Domain Link Resolution**:
   - In `public/pg-nav.js`: `ACADEMY` resolves to `https://playwright.tiyurlab.com` on `tiyurlab.com` and `${location.origin}/academy` locally.
   - In `public/academy/academy.js`: `playgroundUrl(path)` resolves to `https://tiyurlab.com/<path>` on `playwright.*` and `/<path>` locally.
   - Never hardcode `localhost:3000` or external reference domains into navigation links.

---

## 2. UI, Branding, Mode & i18n Invariants

1. **Light-Only Theme**:
   - `public/pg.css` enforces `color-scheme: light only;` with no `@media (prefers-color-scheme: dark)` blocks.
   - Every HTML page under `public/` (including `public/academy/`) must include `<meta name="color-scheme" content="light">`.
2. **Full / Lite Display Modes**:
   - Persisted in `localStorage` under `pg-mode` (`'full'` default, `'lite'` alternate) and reflected on `html[data-mode]`.
   - `public/index.html` uses dual-view markup (`#view-full` + `#view-lite` 520px 2-card layout).
   - Sub-pages keep the segmented `Full | Lite` toggle in the top bar (`.pg-bar` via `pg-nav.js`, `#app-header` via `app-kit.js`) — never floating over `.toast`.
3. **Multi-Language (English Default + Indonesian)**:
   - Persisted in `localStorage` under `pg-lang` (`'en'` default, `'id'` alternate) and synced across both homepages (`pg-nav.js` and `academy.js`).
   - New user-facing text must include `data-i18n` / `data-i18n-html` keys (on Playground pages) or `{ en, id }` entries (in `public/academy/curriculum.js`).
   - Academy code examples also support the `TS | Python` toggle (`academy-code-lang`).
4. **Branding & Scope Guardrails**:
   - Use `assets/logo.png` and `assets/favicon.png` across all pages.
   - Profile & credit links point to Tio Anggie Hizbullah (`https://www.linkedin.com/in/tioube`).
   - **Never reintroduce `KlinikQA` or `PerpusQA`** in navigation, HTML, curriculum, or API routes.

---

## 3. Backend & Frontend Compatibility Rules

1. **Dual-Runtime Safety**: Guard Node-only globals (e.g., `typeof process !== 'undefined'`) in `src/` so `worker.js` stays Cloudflare-safe.
2. **Contract Parity**: Keep OpenAPI 3.1 (`public/spec/tokoqa.json`), backend routes (`src/routes/*`), and frontend consumers aligned. Prefer hybrid response shapes (`{ ...entity, entity }` or `{ total, data, <plural> }`) when supporting both UI and existing tests.
3. **Shared Utilities**: Pages calling `Kit.*` must load `app-kit.js` (and keep a defensive fallback if inline scripts run early).

---

## 4. Verification Workflow (Run After Every Change)

1. **JS & Inline Script Syntax Check**:
   ```bash
   node --check src/app.js && node --check public/pg-nav.js && node --check public/app-kit.js && node --check public/academy/academy.js && node --check public/academy/curriculum.js
   ```
2. **Automated Test Suite**:
   ```bash
   node --test test/*.test.js
   ```
   Verify all suites pass (including static routes, `Host: playwright.tiyurlab.com` vs `Host: tiyurlab.com`, light-only theme, EN default i18n, Full/Lite toggle, and legacy app purge).
