# Design Tokens — AnthroLink
## Community Giving Platform

Dokumen ini mendefinisikan token visual yang akan diimplementasikan menggunakan **Tailwind CSS v4 (`@theme` di `src/index.css`)**.

---

## 1. Color Palette

### Brand & Surface Colors
| Token | Hex | Penggunaan |
|---|---|---|
| `--color-forest` | `#294C43` | Primary brand, heading utama, tombol utama (Primary CTA), active nav |
| `--color-forest-hover` | `#1F3A33` | Hover state untuk tombol Primary |
| `--color-gold` | `#E8B978` | Secondary accent, highlight, tombol sekunder / warm CTA |
| `--color-gold-hover` | `#DDA65C` | Hover state untuk elemen Warm Gold |
| `--color-cream` | `#F5F0E7` | Background utama halaman (warm canvas) |
| `--color-sage` | `#DCE8DF` | Surface lembut, card highlight, section accent |
| `--color-surface` | `#FFFFFF` | Background Card, Modal, dan Form container |

### Text & Border Colors
| Token | Hex | Penggunaan |
|---|---|---|
| `--color-ink` | `#1C2B27` | Teks utama (kontras tinggi di atas Cream & White) |
| `--color-muted` | `#556963` | Teks sekunder, deskripsi, label metadata |
| `--color-border` | `#D3DDD6` | Border halus untuk Card, Input, dan Divider |

### Semantic Status Colors
| Status | Background | Text | Penggunaan |
|---|---|---|---|
| **Success / Completed / High Match** | `#DCFCE7` | `#166534` | Status `Completed`, `Confirmed`, `High Match` |
| **Warning / Pending / Partial Match** | `#FEF3C7` | `#92400E` | Status `Awaiting Confirmation`, `Handover`, `Partial Match` |
| **Info / Alternative Match** | `#E0F2FE` | `#075985` | Status `Alternative Match`, info sistem |
| **Danger / Rejected / Cancelled** | `#FEE2E2` | `#991B1B` | Status `Rejected`, `Cancelled`, error validasi |

---

## 2. Typography Scale

Menggunakan font sans-serif modern yang bersih dan mudah dibaca (*Inter* / system sans-serif fallback).

- **Page Title (`h1`)**: `1.875rem` (30px) mobile / `2.25rem` (36px) desktop — `font-bold`, `leading-tight`
- **Section Heading (`h2`)**: `1.25rem` (20px) / `1.5rem` (24px) — `font-semibold`
- **Card Title (`h3`)**: `1.125rem` (18px) — `font-semibold`
- **Body Text**: `1rem` (16px) — `leading-relaxed`
- **Metadata / Caption**: `0.875rem` (14px) — `text-muted`
- **Badge / Micro Label**: `0.75rem` (12px) — `font-medium`

---

## 3. Spacing, Border Radius & Shadow

- **Container Max Width**: `1200px` (`max-w-6xl mx-auto px-4 sm:px-6`)
- **Card Padding**: `1.25rem` (`p-5`) mobile, `1.5rem` (`p-6`) desktop
- **Grid Gap**: `1rem` (`gap-4`) hingga `1.5rem` (`gap-6`)
- **Border Radius**:
  - Card & Modal: `0.75rem` (`rounded-xl`)
  - Button & Input: `0.5rem` (`rounded-lg`)
  - Badge & Pill: `9999px` (`rounded-full`)
- **Shadow**:
  - Card default: `0 1px 3px rgba(28, 43, 39, 0.06)` (`shadow-sm`)
  - Card hover / Modal: `0 10px 25px rgba(28, 43, 39, 0.08)` (`shadow-md` / `shadow-lg`)

---

## 4. Component Styles

- **Primary Button**: Background `Forest Green (#294C43)`, teks putih, `rounded-lg`, `px-4 py-2.5`, focus ring `ring-2 ring-forest/40`.
- **Secondary Button**: Background `Sage (#DCE8DF)`, teks `Forest Green (#294C43)`, `rounded-lg`.
- **Outline Button**: Border `1px solid #D3DDD6`, teks `Ink (#1C2B27)`, hover `bg-cream`.
- **Input / Select / Textarea**: Background putih, border `#D3DDD6`, `rounded-lg`, `px-3.5 py-2.5`, focus border `Forest Green`, error border `#DC2626`.
- **Icon Style**: `lucide-react`, ukuran standar `18px`–`20px` (`w-5 h-5`), `strokeWidth={1.75}` untuk kesan ramah dan konsisten.

---

## 5. Responsive Breakpoints

Menggunakan breakpoint standar Tailwind CSS:
- **Mobile (default)**: `< 640px` — 1 kolom, navigasi bottom bar / drawer.
- **Tablet (`sm` / `md`)**: `640px` – `1023px` — 2 kolom grid untuk Explore.
- **Desktop (`lg` / `xl`)**: `>= 1024px` — 3 kolom grid untuk Explore, top navbar lengkap.
