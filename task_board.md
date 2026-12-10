# QA Playground Task Board

| Task ID | Component | Description | Status | Assignee |
| :--- | :--- | :--- | :--- | :--- |
| **TASK-BE-01** | Backend / Infra | Initialize `package.json` (`hono`, `@hono/node-server`), `server.js` (port 3000), `worker.js` (Cloudflare Workers export), and `wrangler.toml` | **Implemented** (Pending Validation) | `backend-developer` |
| **TASK-BE-02** | Backend / Data | Seed data (8 TokoQA products, default coupons HEMAT10, HEMAT50K, KADALUARSA, reviews, demo accounts) & session-isolated in-memory store in `src/data/` | **Implemented** (Pending Validation) | `backend-developer` |
| **TASK-BE-03** | Backend / Auth | JWT Bearer auth & RBAC middleware in `src/middleware/auth.js` and `src/routes/auth.js` (`/api/login`, `/api/me`), locked user `terkunci` returns 403 | **Implemented** (Pending Validation) | `backend-developer` |
| **TASK-BE-04** | Backend / TokoQA Core | Core routes in `src/routes/` (`products`, `cart`, `addresses`, `coupons`, `orders` with status transitions & stock management) | **Implemented** (Pending Validation) | `backend-developer` |
| **TASK-BE-05** | Backend / Admin & Utils | Admin routes in `src/routes/admin.js` (`/api/admin/summary`, `/api/admin/orders`, `/api/admin/products/:id/restock`, `/api/admin/coupons`) and utility routes in `src/routes/utils.js` (`/api/health`, `/api/slow`, `/download/laporan.csv`) | **Implemented** (Pending Validation) | `backend-developer` |
| **TASK-BE-06** | Backend / Testing | Unit tests in `test/` (`auth.test.js`, `cart.test.js`, `coupons.test.js`, `orders.test.js`, `utils.test.js`), cheap structural checks | **Implemented** (Pending Validation) | `backend-developer` |
