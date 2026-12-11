# Design Guidelines — AnthroLink
## Community Giving Platform

---

## 1. Ringkasan Hasil Riset UI/UX

Riset dilakukan terhadap pola desain platform berbagi komunitas (*community sharing & donation platforms* seperti Olio dan Freecycle), standar sistem desain komponen modern (*shadcn/ui* untuk Card, Badge, dan Form), serta prinsip UX platform nirlaba/komunitas (*clarity & trust*).

### Sumber Referensi yang Diperiksa
1. **Community Sharing & Donation Platform Patterns (Olio & Freecycle)** — [researchgate.net](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFSxAAbmEyp40eCkP7-SkJUm5h2LLGVaFIF-QRZI0Y_T7hctt2Oc7INFVmIgawkbm-SAxYxgU-Q7iJursPDFdxQkXA8P45NlJ2UJMf98YX-18FL_VS9nIqV5_vgXESZmsWQJ-BV2LkTohvNVneNHWaBJKaufR-QFThMfvyvXY4kBndvQC-H4rF2OpcdUD-PEoClvwGC-tw=)
2. **Accessible Component Guidelines (Card, Badge, Form)** — [shadcn.com](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFAD8aUI_sfRRRinWpQwmQIFXv64fl6wsL38_n9lZcnWqaqnbIvRrYZtOukJIAmCh5gilMZVM1TKWHL5khfovMO-zxVSbywxs9o6b55eEF5VzhycD9uhCHu1rCLOKftOwIkW1hu_w==) & [shadcnstudio.com](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQETfKKgPSREq4-4ZqrDYEKzqCyKmn-MCQ91DlGn-sPyzU6e5aNwzl70F0NjGmRXUr0QPiBKKf2-nWhjeRLFKbuTtulj74Niz4UH5uwMAKgy-KiQ3ganaNhfdwydhM547_fYwOs=)
3. **Nonprofit & Community Platform UX Best Practices** — [buildwithsimon.com](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEEUXKFonBxLOyljmVvmW5F1hq54dxVGZuSL9FqpLtP9HFFJc4fRYzUwjalUKAwTTsRJng_1fCXB3l00wnKO-3mWU9JgF6sh_1_K1u4H_9OGPmeZ1bhCL_CghFPuI1JlFhhSsG5O52LY_vhojqkSC9Z2QdnO29Vo4S4GqV77G0aOg==) & [nonprofitlearninglab.org](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFzrIQg_h1-AF-i1Rs7zwnMKoBSu1KAwtu-vn4VRVVYleCyb7QGyHKXJk6qHLMdNS627zUNJlXpAk9ScCNwyk4MToGGHDXUMPGZ-utLpxrKeJnzM-NeZIawiEzugUevI_4u7QI4CAibDmTch4QVuB51Dr_55F6tv_0-Meqxog8kppauMIqSsIqq0ON0FEKtXAKaYmkrv8rdYA==)

---

## 2. Analisis Pola Desain & Alasan Pemilihan

| Pola Desain | Temuan Riset | Penerapan di AnthroLink |
|---|---|---|
| **5-Second Rule & Dual-Path CTA** | Pengunjung harus langsung paham misi platform dan melihat dua jalur aksi utama tanpa kebingungan. | Hero section di halaman **Home** menampilkan penjelasan singkat AnthroLink (*Connecting Humanity Through Kindness*) dengan 2 CTA jelas: **Request an Item** dan **Give an Item**. |
| **Warm, Earthy Palette** | Platform berbagi menghindari warna dingin/korporat atau gaya *e-commerce* agresif. | Menggunakan palet **Forest Green (`#294C43`)**, **Warm Gold (`#E8B978`)**, **Cream (`#F5F0E7`)**, dan **Sage (`#DCE8DF`)** untuk kesan hangat, humanis, dan terpercaya. |
| **Clear Lifecycle Badges** | Pengguna butuh kejelasan status barang agar tidak membuang waktu pada barang yang sudah habis/selesai. | Menggunakan *status badge* konsisten (`Awaiting Confirmation`, `Confirmed`, `Handover`, `Completed`, `Rejected`, `Cancelled`) yang selalu disertai label teks, bukan hanya warna. |
| **Accessible Cards & Forms** | Kartu tidak boleh memiliki elemen interaktif bersarang; setiap input wajib memiliki `<label>` eksplisit dan pesan error yang jelas. | Card Request/Offer memiliki hierarki rapi (Kategori, Judul, Kondisi, Kuantitas Tersisa, Wilayah, Tombol Aksi). Form menggunakan label jelas, validasi real-time/submit, dan `aria-invalid`. |
| **Privacy-First Contact** | Keamanan dan privasi pengguna membangun kepercayaan. | Nomor WhatsApp Donor **tidak pernah** ditampilkan di halaman publik (Explore). Tombol WhatsApp hanya muncul di **Match Detail** setelah status `Confirmed` atau `Handover`. |

---

## 3. UX Principles AnthroLink

1. **Human-Centered & Friendly**: Bahasa sederhana, ramah, bebas istilah teknis yang membingungkan, cocok untuk berbagai tingkat literasi digital.
2. **Not a Marketplace**: Tidak ada harga, diskon, keranjang belanja, atau elemen komersial. Fokus pada solidaritas dan gotong royong.
3. **Single Identity, Dual Activity**: Pengguna tidak perlu mengganti peran untuk memberi atau meminta barang; cukup satu akun aktif.
4. **Mobile-First & Responsive**: Navigasi desktop menggunakan *top/sidebar navigation* yang bersih; mobile menggunakan *bottom navigation* atau *drawer* yang nyaman dijangkau ibu jari.
5. **Clear Feedback**: Setiap aksi penting (ajukan match, terima/tolak, handover, selesai, reset demo) memiliki *confirmation dialog* dan *feedback* status yang jelas.

---

## 4. Navigation, Layout, Component & Responsive Guidelines

### Navigation Guidelines
- **Desktop**: Top navigation bar bersih dengan logo **AnthroLink**, menu utama (*Home*, *Explore*, *Create*, *Activity*), dan avatar pengguna di kanan untuk akses ke **Profile** (termasuk *Demo Account Switcher* dan *Reset Demo*).
- **Mobile**: Header ringkas + *bottom navigation bar* (4 item utama: Home, Explore, Create, Activity) agar mudah dijangkau ibu jari.

### Layout Guidelines
- Container utama `max-w-6xl mx-auto` dengan padding responsif (`px-4 sm:px-6`).
- Hierarki visual jelas: Page Header -> Filter/Action Bar -> Content Grid/List.
- Hindari tampilan padat ala *admin dashboard* atau *marketplace* penuh banner promo.

### Component Guidelines
- **Cards**: Menampilkan kategori, judul barang, kondisi, kuantitas tersisa, wilayah, dan satu aksi utama yang jelas. Tidak ada elemen interaktif bersarang (*nested interactive elements*).
- **Badges**: Selalu menyertakan teks status yang jelas (`Awaiting Confirmation`, `Confirmed`, `Handover`, `Completed`, `Rejected`, `Cancelled`) dengan kontras warna WCAG AA.
- **Forms**: Setiap input memiliki `<label>` eksplisit (`htmlFor`/`id`), placeholder pendukung, pesan error spesifik (`aria-invalid` & `aria-describedby`), dan tombol submit dengan state *disabled* saat tidak valid.

### Responsive Guidelines
- **Mobile (`< 640px`)**: Grid 1 kolom, form *full-width*, navigasi bawah.
- **Tablet (`640px–1023px`)**: Grid 2 kolom untuk Explore, padding sedang.
- **Desktop (`>= 1024px`)**: Grid 3 kolom untuk Explore, top navbar lengkap.

---

## 5. Rencana Penerapan ke Halaman AnthroLink

1. **Home**: Ringkasan misi (5-Second Rule), 2 CTA utama (*Request an Item* & *Give an Item*), ringkasan aktivitas terbaru, dan cara kerja singkat (3 langkah).
2. **Explore**: Pencarian teks, filter kategori (7 kategori), filter tipe (*All / Requests / Offers*), dan filter wilayah. Menampilkan Card Request & Offer dengan kuantitas tersisa secara akurat.
3. **Create Request & Create Offer**: Form terstruktur dengan validasi jelas, pilihan kategori, kondisi barang, kuantitas, wilayah, dan catatan privasi WhatsApp (untuk Offer).
4. **Match Detail**: Menampilkan detail pasangan Request–Offer, label kecocokan (*High / Partial / Alternative Match*), *stepper* status lifecycle, tombol aksi sesuai pihak terkait, dan tombol **WhatsApp Click to Chat** (khusus `Confirmed`/`Handover`).
5. **Activity**: Daftar Request, Offer, dan Match milik pengguna aktif (`userId`), difilter berdasarkan status.
6. **Profile**: Informasi akun aktif dan **Demo Account Switcher** (U001 Andi, U002 Siti, U003 Budi) beserta tombol **Reset Demo** dengan penjelasan bahwa ini adalah simulasi prototype.
