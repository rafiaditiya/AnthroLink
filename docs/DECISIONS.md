# Architectural & Design Decisions — AnthroLink

## 1. Dokumentasi di Root `docs/`
- **Keputusan**: Seluruh dokumentasi proyek ditempatkan di `docs/` pada root proyek (`MASTER_PROMPT_ANTHROLINK.md`, `PROGRESS.md`, `DECISIONS.md`).
- **Alasan**: Memisahkan dokumentasi proyek dari source code aplikasi di `src/` agar struktur lebih bersih dan mudah diakses.

## 2. Design Direction: Warm, Humanis, Non-Marketplace
- **Keputusan**: Menggunakan palet warna utama Forest Green (`#294C43`), Warm Gold (`#E8B978`), Cream (`#F5F0E7`), dan Sage (`#DCE8DF`) dengan tipografi sans-serif yang bersih.
- **Alasan**: Menghindari kesan dingin/korporat atau gaya *e-commerce* komersial, serta memperkuat identitas komunitas yang ramah dan dapat dipercaya.

## 3. Dual-Path CTA & Single Identity
- **Keputusan**: Halaman Home langsung menyediakan dua CTA utama (*Request an Item* dan *Give an Item*) tanpa pemisahan peran akun.
- **Alasan**: Memenuhi prinsip *5-Second Rule* dan mendukung sistem identitas tunggal di mana satu pengguna dapat menjadi Recipient maupun Donor.

## 4. Privacy-First WhatsApp Integration
- **Keputusan**: Nomor WhatsApp tidak ditampilkan di halaman Explore dan hanya dibuka di Match Detail saat status `Confirmed` atau `Handover`.
- **Alasan**: Melindungi privasi pengguna dan membangun rasa aman dalam interaksi komunitas.

## 5. Tailwind CSS v4 CSS-First Configuration
- **Keputusan**: Mendefinisikan seluruh design tokens warna brand dan surface langsung melalui blok `@theme` di `src/index.css` tanpa membuat `tailwind.config.js`.
- **Alasan**: Sesuai dengan `@tailwindcss/vite` v4 yang terpasang dan menjaga konfigurasi tetap ringkas.

## 6. Application Shell & Routing Structure
- **Keputusan**: Menggunakan `AppLayout` dengan `Navbar` (desktop) dan `MobileBottomNav` (mobile) untuk 4 menu utama (`Home`, `Explore`, `Create`, `Activity`), sedangkan `Profile` diakses melalui ikon avatar dan `MatchDetail` melalui route `/matches/:id`.
- **Alasan**: Menjaga navigasi tetap sederhana, konsisten dengan design guidelines, dan nyaman di perangkat mobile maupun desktop.

## 7. Static Data & Reusable Shared Components
- **Keputusan**: Memusatkan dummy data Phase 3 di `src/data/staticDemoData.ts` dan mengekstrak komponen `ItemCard`, `SectionHeader`, `EmptyState`, `MatchProgress`, serta `statusBadgeHelper` di `src/components/shared/`.
- **Alasan**: Memastikan konsistensi data antara halaman Home, Explore, Activity, dan Match Detail serta menghindari duplikasi markup atau mapping status badge.

## 8. State Sementara di `App.tsx` untuk Phase 4
- **Keputusan**: Mengelola state `requests` dan `offers` sementara menggunakan `useState` di `src/App.tsx` dan meneruskannya melalui props ke `HomePage`, `ExplorePage`, dan `CreatePage`.
- **Alasan**: Sesuai batasan Phase 4 untuk memilih pendekatan paling sederhana sebelum implementasi Context API + `useReducer` + LocalStorage pada Phase 8.
- **Rencana Phase 8**: Memindahkan state `requests`, `offers`, `matches`, `activities`, dan `currentUser` ke `AppContext` dengan `useReducer` dan sinkronisasi LocalStorage.

## 9. Perlindungan Privasi Nomor WhatsApp di Tingkat Tipe Data
- **Keputusan**: Membuat `PublicExploreItem` di `ItemCard.tsx` dan `src/utils/listingMapper.ts` tanpa properti `whatsappNumber`.
- **Alasan**: Memastikan nomor WhatsApp Donor tidak pernah terbaca atau tampil di `ExplorePage`, `HomePage`, maupun komponen kartu publik.

## 10. Aturan Matching Engine & Quantity Management (Phase 5)
- **Kompatibilitas Item**: Menggunakan normalisasi teks deterministik (`lowercase`, hapus tanda baca, rapikan spasi), daftar grup sinonim terbatas (`COMPATIBLE_ITEM_GROUPS`), dan kecocokan frasa utuh minimal 2 kata untuk mencegah *false positive* tanpa dependency eksternal.
- **Prioritas Label Match**:
  1. Wilayah sama dan `availableOfferQuantity >= remainingRequestQuantity` → `High Match`.
  2. Wilayah sama dan stok hanya memenuhi sebagian kebutuhan → `Partial Match`.
  3. Wilayah berbeda namun seluruh syarat utama terpenuhi → `Alternative Match`.
- **Single Source of Truth Kuantitas**: `Reserved Quantity` (`Awaiting Confirmation`, `Confirmed`, `Handover`) dan `Completed Quantity` (`Completed`) dihitung langsung dari array `matches` oleh fungsi murni di `src/utils/matching.ts`. Status `Rejected` dan `Cancelled` otomatis melepaskan kuantitas yang ditahan tanpa *double-counting*.
- **Pencegahan Over-Allocation & Self-Match**: `validateManualMatch` menolak `userId` yang sama, angka nol/negatif/desimal, serta alokasi melebihi `min(Available Offer Quantity, Remaining Request Quantity)`.

## 11. Penyempurnaan Phase 5.1 — Hardening Matching Engine
- **Token/Word-Boundary Item Compatibility**: `areItemsCompatible()` menggunakan `hasContiguousTokenSequence()` berbasis array token (bukan `includes()` substring) agar kata seperti `"buku tulis"` tidak cocok secara keliru dengan `"buku tulisan"`.
- **Pembatasan Status `Fulfilled`**: Request maupun Offer berstatus `Fulfilled` ditolak di pusat logika matching (`evaluateMatchPair` dan `validateManualMatch`) sehingga tidak bergantung pada filter UI saja.
- **Single Source of Truth Kuantitas**: Menghapus `fulfilledQuantity` dari `ItemRequest` agar sisa kebutuhan dan stok tersedia selalu dihitung murni dari array `Match`.
- **Presentational Props pada `MatchRecommendationCard`**: Nama `recipientName` dan `donorName` diselesaikan oleh komponen induk (`ExplorePage.tsx`) dan diteruskan sebagai props tanpa mengimpor `SEED_USERS` langsung di dalam kartu.

## 12. Aturan Match Lifecycle & Otorisasi (Phase 6)
- **Initiator & Persetujuan**: Baik Recipient (`request.userId`) maupun Donor (`offer.userId`) dapat mengajukan Match (`initiatedBy`). Pada status `Awaiting Confirmation`, hanya pihak lawan (`actorUserId !== match.initiatedBy`) yang dapat menyetujui (`confirm`) atau menolak (`reject`), sedangkan pengaju dapat membatalkan (`cancel`).
- **Mutual Completion pada `Handover`**: Match tidak boleh langsung melompat ke `Completed`. Status harus melewati `Confirmed` → `Handover`, dan baru berubah menjadi `Completed` setelah `completedByRecipient` dan `completedByDonor` keduanya bernilai `true`.
- **Terminal States & Pelepasan Kuantitas**: Status `Completed`, `Rejected`, dan `Cancelled` bersifat final. Status `Rejected` dan `Cancelled` otomatis melepaskan kuantitas yang sebelumnya ditahan.
- **Derivasi Status Listing**: Status `Open` / `Partial` / `Fulfilled` pada Request dan Offer diturunkan langsung dari array `Match` melalui `deriveRequestStatus` dan `deriveOfferStatus` agar tetap sinkron dengan *single source of truth*.

## 13. WhatsApp Click-to-Chat & Aturan Privasi (Phase 7)
- **Normalisasi & Format URL**: Menggunakan ulang `normalizeWhatsAppNumber()` dan `isValidIndonesianWhatsApp()` dari `src/utils/validation.ts` untuk mengubah `08...` / `+62...` menjadi `628...` tanpa tanda `+` atau karakter pemisah, lalu membentuk `https://wa.me/{number}?text={encodeURIComponent(message)}`.
- **Kontrol Akses Terpusat**: `getMatchWhatsAppAccess()` di `src/utils/whatsapp.ts` hanya mengizinkan akses ketika status Match adalah `Confirmed` atau `Handover`, pengguna aktif adalah peserta Match (`recipientId` / `donorId`), dan nomor tujuan tersedia serta valid.
- **Privasi Nomor Telepon**: Nomor WhatsApp tidak pernah dirender di UI publik (Home, Explore, Recommendation Card, Activity) dan tidak disertakan dalam `PublicExploreItem`. Di `MatchDetailPage`, tombol hanya membuka tab baru saat diklik tanpa menampilkan nomor mentah di layar.
- **Ketiadaan Nomor pada `ItemRequest`**: Karena `ItemRequest` tidak menyimpan nomor WhatsApp, akses WhatsApp dari Donor ke Recipient secara sadar dinonaktifkan dengan pesan penjelasan tanpa mengarang nomor palsu.

## 14. Arsitektur State Terpusat, LocalStorage & Data Kontak (Phase 8)
- **Context API + `useReducer`**: Menggantikan `useState` sementara di `App.tsx` dengan `AppProvider` (`src/context/AppContext.tsx`), `appReducer` (`src/context/appReducer.ts`), dan `useApp` (`src/context/useApp.ts` dipisah agar memenuhi aturan React Fast Refresh `only-export-components`).
- **LocalStorage & Schema Versioning**: Menggunakan key `anthrolink_users`, `anthrolink_requests`, `anthrolink_offers`, `anthrolink_matches`, `anthrolink_active_user`, dan `anthrolink_schema_version` (`'1'`). Jika versi schema tidak cocok, JSON rusak, atau storage tidak tersedia, aplikasi aman kembali ke seed data tanpa menimpa data valid saat inisialisasi normal.
- **Reset Demo Terisolasi**: `clearAppStorage()` hanya menghapus 6 key `anthrolink_*` tanpa menyentuh data aplikasi lain di browser, lalu mengembalikan seed data dan akun aktif `U001`.
- **Arsitektur Data Kontak WhatsApp**: Nomor WhatsApp tetap disimpan pada `ItemOffer.whatsappNumber` (dan tetap dikecualikan dari `PublicExploreItem`), tanpa memindahkan paksa ke `User` atau mengarang nomor untuk `ItemRequest` / `SEED_USERS`, agar konsisten dengan form Offer Phase 4 dan aturan privasi Phase 7.

## 15. Penyempurnaan Phase 8.1 — Usability, Edit Listing, Fuzzy Matching & Condition Override
- **Interactive Feedback**: Menambahkan `cursor-pointer`, `disabled:cursor-not-allowed`, dan `focus-visible:ring-2` pada elemen interaktif (`Button`, `Select`, tombol pilihan mode, tombol tutup, dan kartu akun demo) tanpa menambahkan animasi berlebihan atau mengubah kursor elemen statis.
- **Aturan Edit Request/Offer**: Hanya pemilik listing yang dapat mengedit; listing `Fulfilled` tidak dapat diedit; kuantitas baru tidak boleh di bawah `reserved + completed`; nama barang dan kategori dikunci selama masih ada Match aktif agar Match yang ada tidak rusak secara diam-diam.
- **Fuzzy Item-Name Matching**: Menggunakan kombinasi normalisasi satuan (`256 GB` → `256gb`), grup sinonim, pencocokan frasa pada batas token, dan jarak *Damerau-Levenshtein* (`<= 1`) dengan aturan ketat untuk kata pendek (`len <= 4` wajib `len >= 3`, huruf awal sama, jarak `1`) agar typo ringan ditoleransi sementara *false positive* seperti `"buku tulis"` vs `"buku tulisan"` tetap ditolak.
- **Condition Adjustment Per Match**: Kondisi di bawah syarat minimum tetap ditolak secara default; saat opsi `includeLowerCondition` diaktifkan di Explore, kandidat muncul berlabel `Lower-Condition Alternative` dan hanya pemilik Request yang dapat menyetujuinya melalui tombol `Terima Kondisi Ini`. Pengecualian dicatat di `Match` (`acceptedConditionOverride`, `requestedMinimumCondition`, `offeredCondition`) sebagai field opsional agar data LocalStorage lama tetap kompatibel.
