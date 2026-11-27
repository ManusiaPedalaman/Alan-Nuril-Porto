# ANDM Portfolio — Creative Developer & Visual Designer

Personal creative developer portfolio of **Alan Nuril D.M (ANDM)** — blending minimalist editorial design, interactive WebGL 3D visuals, kinetic typography, and defense-in-depth security with **Next.js (App Router)** and **TypeScript**.

> Proyek ini dirancang khusus untuk portofolio profesional menggunakan **Next.js (App Router)** dan **TypeScript**, dengan fokus utama pada keteraturan struktur folder (**Clean & Modular Architecture**) dan sistem pertahanan keamanan berlapis (**Defense-in-Depth**).

---

## 📁 Struktur Folder & Berkas Lengkap

```text
porto-andm/
├── .env.example                  # Template variabel lingkungan publik & server (aman dikomit)
├── .env.local                    # Konfigurasi lokal mesin pengembang (TIDAK BOLEH dikomit)
├── .gitignore                    # Proteksi anti-bocor secret, dependensi, dan artefak build
├── next.config.mjs               # Konfigurasi Next.js + Security Headers & Strict CSP
├── middleware.ts                 # Lapisan pertahanan Edge: Anti-bot, path traversal & CSRF
├── package.json                  # Dependensi inti Next.js & TypeScript
├── tsconfig.json                 # Type checking ketat (strict mode) & path alias (@/*)
├── README.md                     # Dokumentasi arsitektur dan panduan penggunaan
│
├── public/                       # Aset publik statis (logo, favicon, og-image)
│
└── src/
    ├── app/                      # Next.js App Router (Routing, Layout & Error Boundaries)
    │   ├── api/
    │   │   ├── contact/
    │   │   │   └── route.ts      # Endpoint formulir kontak aman (Rate Limit + Anti-Spam)
    │   │   └── health/
    │   │       └── route.ts      # Healthcheck API tanpa information disclosure
    │   ├── error.tsx             # Error boundary (mencegah kebocoran stack trace)
    │   ├── globals.css           # Styling global, reset, font & animasi
    │   ├── layout.tsx            # Root layout, metadata SEO, OpenGraph & viewport
    │   ├── loading.tsx           # Fallback loading skeleton
    │   ├── not-found.tsx         # Halaman 404 custom yang aman
    │   ├── page.tsx              # Halaman utama portofolio
    │   ├── robots.ts             # Pengaturan crawler SEO (proteksi rute /api/)
    │   └── sitemap.ts            # Dynamic sitemap untuk mesin pencari
    │
    ├── components/               # Komponen antarmuka pengguna modular
    │   ├── layout/
    │   │   ├── Navbar.tsx        # Navigasi dengan efek glassmorphism & status aktif
    │   │   └── Footer.tsx        # Footer dengan rel="noopener noreferrer" pada link luar
    │   ├── sections/
    │   │   ├── Hero.tsx          # Bagian pembuka dengan highlight profil & CTA
    │   │   ├── About.tsx         # Deskripsi pilar & filosofi rekayasa perangkat lunak
    │   │   ├── Skills.tsx        # Kategori keahlian teknis (Frontend, Backend, Security)
    │   │   ├── Projects.tsx      # Showcase proyek unggulan dengan tag & tautan
    │   │   └── ContactForm.tsx   # Formulir kontak interaktif (Honeypot + feedback)
    │   └── ui/
    │       ├── Badge.tsx         # Komponen label tag teknologi
    │       ├── Button.tsx        # Tombol interaktif dengan state loading
    │       └── Card.tsx          # Kontainer glassmorphic berstandar modern
    │
    ├── config/
    │   └── site.ts               # Konfigurasi data profil terpusat & navigasi
    │
    ├── lib/                      # Pustaka utilitas dan lapisan keamanan inti
    │   ├── env.ts                # Validasi runtime variabel lingkungan yang aman
    │   ├── security/
    │   │   ├── rate-limiter.ts   # Sliding window rate limiter (anti-brute-force & DoS)
    │   │   └── sanitize.ts       # Pembersih teks anti-XSS & validator email aman
    │   ├── utils.ts              # Fungsi utilitas penggabung class CSS & format tanggal
    │   └── validations/
    │       └── contact.schema.ts # Validasi payload kontak + deteksi jebakan Honeypot
    │
    ├── styles/
    │   └── tokens.css            # Desain token (variabel CSS: warna, gradien, blur, radius)
    │
    └── types/
        ├── index.ts              # Barrel re-export tipe TypeScript
        └── portfolio.ts          # Definisi interface tipe proyek, keahlian & konfigurasi
```

---

## 🛡️ Lapisan Keamanan (Security Hardening) yang Diterapkan

1. **Strict HTTP Security Headers (`next.config.mjs`)**:
   - `Content-Security-Policy (CSP)`: Mencegah eksekusi script asing dari luar domain.
   - `X-Frame-Options: DENY`: Memblokir serangan Clickjacking di dalam iframe.
   - `X-Content-Type-Options: nosniff`: Mencegah manipulasi MIME-type.
   - `Referrer-Policy: strict-origin-when-cross-origin`: Melindungi data rujukan URL.
   - `Permissions-Policy`: Menonaktifkan akses sensor perangkat keras (kamera, mikrofon, lokasi).
   - `Strict-Transport-Security (HSTS)`: Memaksa koneksi aman HTTPS selama 2 tahun dengan preload.
   - `poweredByHeader: false`: Menyembunyikan identitas `X-Powered-By: Next.js` agar tidak mudah di-fingerprint oleh peretas.

2. **Edge Security Middleware (`middleware.ts`)**:
   - **Bad Bot & Scanner Shield**: Otomatis memblokir request dengan user-agent scanner eksploitasi (`sqlmap`, `nikto`, `gobuster`, dll).
   - **Path Traversal Protection**: Mencegah dan memblokir pencarian berkas sensitif seperti `/.env`, `/.git`, `/wp-admin`, dll.
   - **CSRF Origin Verification**: Memvalidasi kesesuaian header `Origin` dan `Host` pada setiap mutasi API (`POST/PUT/DELETE`).
   - **Request ID Tracking**: Menghasilkan header audit unik `X-Request-Id` untuk pelacakan log keamanan.

3. **Anti-Spam & DoS Protection (`src/lib/security/rate-limiter.ts`)**:
   - Algoritma *Sliding Window Rate Limiter* pada formulir kontak (default: maksimal 5 permintaan per 60 detik per IP klien).
   - Mengembalikan HTTP status `429 Too Many Requests` dan header `Retry-After`.

4. **Input Sanitization & Anti-XSS (`src/lib/security/sanitize.ts`)**:
   - Mengonversi karakter berbahaya (`<`, `>`, `&`, `"`, `'`, `/`) ke entitas HTML aman sebelum diproses.
   - Menghapus *null bytes* (`\0`) untuk mencegah eksploitasi pemotongan string.

5. **Bot Trap Honeypot (`src/lib/validations/contact.schema.ts`)**:
   - Menyediakan kolom input tersembunyi `website`. Manusia tidak dapat melihatnya, namun bot otomatis akan mengisinya dan langsung ditolak oleh server.

6. **Information Disclosure Prevention (`error.tsx` & Error Handlers)**:
   - Stack trace dan query internal server tidak pernah ditampilkan ke publik, melainkan dialihkan ke antarmuka *fallback* yang aman dan ramah pengguna.

7. **Environment Variable Validation (`src/lib/env.ts`)**:
   - Mencegah runtime crash dan memastikan kunci rahasia server (seperti API keys) tidak pernah bocor ke sisi klien.

---

## 💻 Panduan Menjalankan Proyek

### 1. Prasyarat: Instalasi Node.js
Jika komputer Anda belum memiliki Node.js, Anda dapat menginstalnya dengan mudah melalui PowerShell:
```powershell
winget install OpenJS.NodeJS.LTS
```
*Setelah selesai, tutup dan buka kembali terminal PowerShell Anda.*

### 2. Menginstal Dependensi
Di dalam direktori proyek ini, jalankan (gunakan `npm.cmd` pada Windows PowerShell jika kebijakan skrip `.ps1` dinonaktifkan):
```powershell
npm.cmd install
```

### 3. Menjalankan Server Pengembangan
```powershell
npm.cmd run dev
```
Buka browser Anda di `http://localhost:3000`.

### 4. Melakukan Build untuk Produksi
```powershell
npm.cmd run build
npm.cmd run start
```
