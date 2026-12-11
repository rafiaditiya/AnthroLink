# Project Progress — AnthroLink

## Phase 0 — Project Inspection (Selesai)
- Memeriksa struktur proyek awal (Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router v7 + Lucide React).
- Memverifikasi kesiapan dependency dan konfigurasi `vite.config.ts`, `tsconfig.app.json`, dan `src/index.css`.
- Memverifikasi pemindahan dokumentasi ke `docs/` (`MASTER_PROMPT_ANTHROLINK.md`, `PROGRESS.md`, `DECISIONS.md`).

## Phase 1 — UI/UX Research (Selesai)
- Melakukan riset pola desain community sharing & donation platform, komponen aksesibel (Card, Badge, Form), serta UX platform nirlaba.
- Menentukan design direction AnthroLink (hangat, humanis, bukan marketplace, mobile-first, privacy-first).
- Membuat `design/design-guidelines.md`.
- Membuat `design/design-tokens.md`.

## Phase 2 — Foundation and Design System (Selesai)
- Mengonfigurasi Tailwind CSS v4 `@theme` di `src/index.css` sesuai `design/design-tokens.md`.
- Memperbarui judul aplikasi di `index.html`.
- Menyiapkan struktur folder `src/components/`, `src/pages/`, `src/context/`, `src/data/`, `src/types/`, dan `src/utils/`.
- Membuat komponen dasar: `Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Navbar`, `MobileBottomNav`, dan `AppLayout`.
- Mengonfigurasi React Router (`BrowserRouter` & `Routes`) di `src/App.tsx` untuk halaman `Home`, `Explore`, `Create`, `Activity`, `Profile`, dan `MatchDetail`.
- Menjalankan `oxlint` (0 warnings, 0 errors) dan `npm.cmd run build`.

## Phase 3 — Static UI (Selesai)
- Membuat dummy data statis yang konsisten di `src/data/staticDemoData.ts` (3 akun demo, 6 listing Request/Offer, 5 Match dengan variasi status).
- Membuat komponen reusable di `src/components/shared/`: `SectionHeader`, `ItemCard`, `EmptyState`, `MatchProgress`, dan `statusBadgeHelper`.
- Mengimplementasikan 6 halaman Static UI: `HomePage`, `ExplorePage` (dengan search & filter lokal), `CreatePage`, `ActivityPage` (dengan filter status), `ProfilePage` (dengan Demo Account Switcher lokal), dan `MatchDetailPage`.
- Menjalankan `oxlint` (0 warnings, 0 errors) dan `npm.cmd run build`.

## Phase 4 — Request and Offer (Selesai)
- Membuat tipe data TypeScript di `src/types/anthrolink.ts` (`GoodsCategory`, `ItemCondition`, `ItemRequest`, `ItemOffer`, `User`) tanpa `enum` klasik (sesuai `erasableSyntaxOnly`).
- Membuat `src/data/seedData.ts` untuk data awal Request, Offer, dan User (`U001`–`U003`).
- Membuat `src/utils/validation.ts` untuk validasi Request/Offer, normalisasi whitespace, validasi & normalisasi nomor WhatsApp Indonesia (`08`/`62`/`+62` → `628...`), serta deteksi sederhana barang terlarang.
- Membuat `src/utils/listingMapper.ts` untuk memetakan `ItemRequest` dan `ItemOffer` ke `PublicExploreItem` tanpa menyertakan `whatsappNumber`.
- Mengangkat state sementara `requests` dan `offers` di `src/App.tsx` agar terhubung antara `CreatePage`, `ExplorePage`, dan `HomePage`.
- Mengimplementasikan form interaktif pada `CreatePage.tsx` (2 jalur Request an Item & Give an Item) dan pencarian/filter gabungan pada `ExplorePage.tsx` (tabs, search, kategori, wilayah dinamis, empty state).
- Menjalankan `npm.cmd run lint` (0 warnings, 0 errors) dan `npm.cmd run build`.
- Memverifikasi unit validasi & privasi (`validateRequestForm`, `validateOfferForm`, `normalizeWhatsAppNumber`, `mapOfferToPublicItem`, `mapRequestToPublicItem`) melalui kompilasi `tsc` ke CommonJS di direktori scratch: seluruh skenario lolos.
- Catatan: Pengujian interaktif langsung di browser masih tertunda (pending).

## Phase Berikutnya
- **Phase 5 — Matching Engine** (menunggu persetujuan).
