# Multi-Agent Team Charter: QA Playground Project

Dokumen ini mendefinisikan tim agen spesialis yang telah dibuat dan siap berkolaborasi untuk membangun platform **QA Playground**.

---

## 👥 Profil Agen & Tanggung Jawab

| Nama Agen | Role | Lingkup Tugas Utama & Instruksi |
| :--- | :--- | :--- |
| **`backend-developer`** | Custom Implementer (Backend) | • Sesuai spesifikasi kustom: implementasi fitur, bug fix, dan unit test.<br>• Melakukan *structural check* ringan (syntax/parsing), lalu menyerahkan verifikasi perilaku ke `code-validator`.<br>• Bertanggung jawab melakukan *repair* jika ditemukan kegagalan validasi.<br>• Pesan awal: `Delegating to custom implementer — claude sonnet 5.5, high reasoning.` |
| **`frontend-developer`** | Frontend Specialist | • Sesuai spesifikasi kustom: Scoped frontend implementation & UI fixes dengan *production-level quality*.<br>• Working mode: Map boundaries -> Smallest coherent UI change -> Validate behavior & accessibility.<br>• Fokus pada: State integrity, contract alignment dengan backend, loading/empty/error states, dan aksesibilitas keyboard/focus.<br>• Menghasilkan: Changed UI path, behavior change summary, validation performed, residual risk.<br>• Tidak melakukan refactoring/redesign tak terkait di luar scope. |
| **`code-validator`** | Behavioral Validator | • Menerima manifest test dari implementer dan mengeksekusi test suite perilaku secara independen.<br>• Melaporkan bukti verifikasi *pass/fail* yang objektif.<br>• Tidak mengubah kode produksi. |
| **`code-reviewer`** | Security Auditor & Quality Gatekeeper | • Audit keamanan (JWT validation, role bypass, sanitasi XSS)<br>• Verifikasi kompatibilitas Cloudflare Workers/Pages (`wrangler.toml`)<br>• Audit konsistensi penamaan dan standar kode<br>• Pemberian *approval* sebelum rilis final |

---

## 🔄 Alur Kerja Kolaborasi Tim (Workflow)

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Lead
    participant Orchestrator as Antigravity Lead
    participant Backend as backend-developer
    participant Validator as code-validator
    participant Frontend as frontend-developer
    participant Reviewer as code-reviewer

    User->>Orchestrator: Setujui Rencana & Mulai Eksekusi
    
    rect rgb(235, 245, 255)
        Note over Orchestrator,Backend: Fase 1: Backend Implementation
        Orchestrator->>Backend: Implementasi REST API Hono, Auth JWT, Store & Unit Tests
        Backend->>Backend: Cheap Structural Checks (Syntax / Parse)
        Backend-->>Orchestrator: Hand-off: Perubahan + Test Manifest
    end

    rect rgb(255, 250, 235)
        Note over Orchestrator,Validator: Fase 2: Backend Behavioral Verification
        Orchestrator->>Validator: Jalankan Test Manifest
        Validator-->>Orchestrator: Bukti Hasil Verifikasi (Evidence)
        alt Jika ada test gagal
            Orchestrator->>Backend: Resume dengan bukti kegagalan (Repair)
            Backend-->>Orchestrator: Hand-off perbaikan
            Orchestrator->>Validator: Validasi ulang
        end
    end

    rect rgb(240, 255, 240)
        Note over Orchestrator,Frontend: Fase 3: Frontend Implementation & UI Validation
        Orchestrator->>Frontend: Bangun Hub, Arena 14 Jurus, TokoQA, Spec & Lab
        Frontend->>Frontend: Map boundaries -> Implement coherent UI -> Check accessibility & state
        Frontend-->>Orchestrator: Return touched files, summary, validation, & risks
    end

    rect rgb(255, 240, 245)
        Note over Orchestrator,Reviewer: Fase 4: Code Review & Quality Audit
        Orchestrator->>Reviewer: Audit Keamanan, Kualitas Kode, & Cloudflare Ready
        Reviewer-->>Orchestrator: Laporan Audit & Approval
    end

    Orchestrator->>User: Walkthrough & Presentasi Hasil Siap Pakai
```

---

## 🛠️ Status Agen
- **Status di Sistem**: Terdaftar aktif sebagai subagent Antigravity (`backend-developer`, `frontend-developer`, `code-validator`, `code-reviewer`).
- **Kesiapan**: Siap dipanggil (*invoked*) sesuai tahapan pengerjaan.
