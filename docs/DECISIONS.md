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
