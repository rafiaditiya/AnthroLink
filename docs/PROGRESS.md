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

## Phase 5 — Matching Engine (Selesai)
- Menambahkan tipe `Match`, `MatchStatus`, dan `MatchLabel` pada `src/types/anthrolink.ts`.
- Mengimplementasikan Matching Engine & Quantity Management murni di `src/utils/matching.ts` (kompatibilitas kategori, item, kondisi `New > Like New > Good > Fair`, self-match prevention, label `High Match` / `Partial Match` / `Alternative Match`, serta `validateManualMatch`).
- Memperbarui `src/utils/listingMapper.ts`, `src/components/shared/ItemCard.tsx`, `src/App.tsx`, `src/pages/HomePage.tsx`, dan `src/pages/ExplorePage.tsx`, serta membuat `src/components/shared/MatchRecommendationCard.tsx` untuk menampilkan rekomendasi kecocokan otomatis dan sisa kuantitas aktual.
- Menguji 18 skenario unit matching & quantity management via `tsc` + `node:assert`: seluruh skenario lolos.
- Menjalankan `npm.cmd run lint` (0 warnings, 0 errors) dan `npm.cmd run build`.
- Keterbatasan: Pengujian interaktif langsung di browser masih tertunda (pending).

### Phase 5.1 — Matching Engine Hardening (Penyempurnaan Phase 5, Selesai)
- Mengganti pencocokan substring `includes()` pada `areItemsCompatible()` dengan pencocokan urutan token utuh (*word-boundary token matching*) sehingga `"buku tulis"` tidak lagi cocok dengan `"buku tulisan"`.
- Menolak Request atau Offer berstatus `Fulfilled` baik di `evaluateMatchPair()` maupun `validateManualMatch()`.
- Menghapus properti `fulfilledQuantity` dari `ItemRequest` (`src/types/anthrolink.ts`, `src/data/seedData.ts`, `src/pages/CreatePage.tsx`) agar `Match` records menjadi satu-satunya *single source of truth* untuk perhitungan kuantitas.
- Menghapus lookup `SEED_USERS` dari `MatchRecommendationCard.tsx` dan meneruskan `recipientName` serta `donorName` melalui props dari `ExplorePage.tsx`.
- Menjalankan ulang 18 skenario Phase 5 + seluruh regression test Phase 5.1 (lolos), serta `npm.cmd run lint` dan `npm.cmd run build` (lolos).

## Phase 6 — Match Lifecycle (Selesai)
- Memperluas tipe `Match` di `src/types/anthrolink.ts` dengan `initiatedBy`, `completedByRecipient`, dan `completedByDonor`.
- Membuat `src/utils/matchLifecycle.ts` untuk `createMatch`, `getAllowedMatchActions`, `transitionMatchStatus`, `deriveRequestStatus`, dan `deriveOfferStatus`.
- Mengintegrasikan pembuatan Match (rekomendasi otomatis & manual matching), pencegahan duplikat/self-match, dan transisi lifecycle di `src/App.tsx`, `src/pages/ExplorePage.tsx`, `src/pages/ActivityPage.tsx`, `src/pages/MatchDetailPage.tsx`, `src/components/shared/MatchRecommendationCard.tsx`, `src/components/shared/MatchProgress.tsx`, dan `src/components/shared/statusBadgeHelper.ts`.
- Menjalankan 14 skenario unit test lifecycle & otorisasi via `tsc` + `node:assert`: seluruh skenario lolos.
- Menjalankan `npm.cmd run lint` (0 warnings, 0 errors) dan `npm.cmd run build`.
- Keterbatasan: `ACTIVE_DEMO_USER_ID` masih tetap `'U001'` sehingga konfirmasi pihak lawan secara interaktif di browser menunggu Switch User penuh pada Phase 8; pengujian browser interaktif masih tertunda.

## Phase 7 — WhatsApp Integration (Selesai)
- Membuat `src/utils/whatsapp.ts` untuk `buildWhatsAppPrefillMessage`, `buildWhatsAppUrl` (`https://wa.me/{number}?text=...` tanpa tanda `+`), dan `getMatchWhatsAppAccess` (kontrol akses terpusat).
- Memperbarui `src/pages/MatchDetailPage.tsx` untuk mengganti placeholder WhatsApp dengan tombol kontekstual yang aktif hanya saat status `Confirmed` atau `Handover` bagi pihak terkait dengan nomor valid, serta menampilkan alasan yang jelas saat disabled.
- Menjalankan 15 skenario unit test WhatsApp & privasi via `tsc` + `node:assert`: seluruh skenario lolos (`ALL_15_PHASE7_WHATSAPP_TESTS_PASSED`).
- Menjalankan `npm.cmd run lint` (0 warnings, 0 errors) dan `npm.cmd run build`.
- Keterbatasan: `ItemRequest` tidak menyimpan nomor WhatsApp Recipient, sehingga tombol WhatsApp dari sisi Donor ke Recipient tetap disabled dengan penjelasan yang jelas; pengujian browser interaktif masih tertunda.

## Phase 8 — Persistence & Demo Account Switcher (Selesai)
- Membuat `src/utils/storage.ts` untuk persistensi LocalStorage (`anthrolink_users`, `anthrolink_requests`, `anthrolink_offers`, `anthrolink_matches`, `anthrolink_active_user`, `anthrolink_schema_version` versi `'1'`) lengkap dengan fallback aman untuk JSON rusak, key hilang, schema tidak cocok, dan storage yang tidak tersedia.
- Membuat `src/context/appReducer.ts`, `src/context/AppContext.tsx`, dan `src/context/useApp.ts` (Context API + `useReducer`) untuk mengelola state terpusat (`ADD_REQUEST`, `ADD_OFFER`, `ADD_MATCH`, `UPDATE_MATCH`, `SWITCH_USER`, `RESET_DEMO`) serta menyinkronkan status Request/Offer secara otomatis dari `matches`.
- Mengintegrasikan `useApp()` ke seluruh halaman (`HomePage`, `ExplorePage`, `CreatePage`, `ActivityPage`, `MatchDetailPage`, `ProfilePage`) dan `Navbar` (menampilkan nama akun aktif).
- Mengaktifkan **Demo Account Switcher** (`U001` Andi, `U002` Siti, `U003` Budi) dan **Reset Demo** dengan konfirmasi eksplisit di `ProfilePage.tsx`.
- Menjalankan 20 skenario unit test State Management, LocalStorage, dan Data Integrity via `tsc` + `node:assert`: seluruh 20 skenario lolos (`ALL_20_PHASE8_PERSISTENCE_TESTS_PASSED`).
- Menjalankan `npm.cmd run lint` (0 warnings, 0 errors) dan `npm.cmd run build`.
- Keterbatasan: Pengujian interaktif langsung di browser (verifikasi refresh halaman dan alur multi-user end-to-end di DOM) masih tertunda hingga Phase 9.

### Phase 8.1 — Usability & Matching Refinement (Penyempurnaan Phase 8, Selesai)
- Memperbaiki *interactive cursor & visual feedback* (`cursor-pointer`, `disabled:cursor-not-allowed`, `active:scale-[0.99]`, `focus-visible:ring-2`) pada `Button.tsx`, `Select.tsx`, `ProfilePage.tsx`, `ExplorePage.tsx`, dan `CreatePage.tsx`.
- Mengimplementasikan fitur **Edit Request & Offer** (`src/utils/listingEdit.ts`, `UPDATE_REQUEST` / `UPDATE_OFFER` di `appReducer.ts`, `ItemCard.tsx`, `CreatePage.tsx`, `ExplorePage.tsx`) dengan validasi kepemilikan, penolakan status `Fulfilled`, batas minimal kuantitas *reserved + completed*, serta perlindungan nama/kategori saat masih ada Match aktif.
- Meningkatkan **Fuzzy Item-Name Matching** (`damerauLevenshtein` + normalisasi satuan seperti `256GB` ↔ `256 GB` + penjagaan akronim pendek dan penolakan substring) di `src/utils/matching.ts`.
- Mengimplementasikan **Quick Condition Adjustment Per Match** (`Lower-Condition Alternative`, persetujuan eksplisit khusus pemilik Request, pencatatan `acceptedConditionOverride`, `requestedMinimumCondition`, `offeredCondition` pada `Match`, tanpa mengubah syarat Request asli).
- Menjalankan seluruh unit test Phase 8.1 (`ALL_PHASE8_1_TESTS_PASSED`), `npm.cmd run lint` (0 warnings, 0 errors), dan `npm.cmd run build` (berhasil).

## Phase Berikutnya
- **Phase 9 — Testing and Refinement** (menunggu persetujuan).
