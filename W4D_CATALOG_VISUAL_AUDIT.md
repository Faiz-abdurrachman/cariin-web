# W4D Catalog Visual Audit

Audit lanjutan ini memakai screenshot katalog yang diberikan sebagai source of truth visual. Scope hanya halaman `/laporan` dan komponen presentasi laporan; kontrak public projection, route, filter, dan detail link tetap sama.

## AI-Slop Indicators

- Katalog masih memakai satu `Card` generik untuk setiap laporan, sehingga semua item mempunyai siluet, padding, divider, dan ritme yang identik.
- Placeholder foto menggunakan pola diagonal dan ikon `image-off` berulang. Pola itu terbaca sebagai state teknis, bukan bidang visual editorial.
- Toolbar, sidebar, kartu, pagination, dan empty state semuanya dibingkai sebagai rounded rectangle dengan border yang setara.
- Label uppercase dan metadata tabel membuat katalog terasa seperti dashboard admin, bukan permukaan publik yang tenang.
- Warna laporan hadir sebagai badge kecil berulang; relasi lost/orange dan found/teal belum terasa pada media field.

## Hierarchy Problems

- Judul, search, filter, dan hasil tidak membentuk satu focal flow. Hasil pencarian langsung masuk ke grid box yang berat.
- Search surface belum menjadi objek utama seperti Spotlight: field, sort, quick filter, dan helper terpisah secara visual.
- Report card memulai cerita dari badge dan teks, bukan dari objek/gambar atau media field.
- Metadata lokasi, tanggal, dan kategori disusun sebagai tiga baris label-value yang terlalu teknis.
- Filter sidebar mengambil perhatian yang sama dengan hasil karena white card, outline, dan shadow-nya setara.

## Layout Problems

- Atmosfer hanya radial gradient kecil di pojok; area katalog lainnya flat warm white.
- Grid tiga kolom tidak memiliki depth atau variasi media. Setiap kartu terlihat seperti tile dashboard.
- Mobile dan desktop mewarisi struktur yang sama tanpa reordering yang jelas: search, filter, lalu report object.
- Footer masih terasa sebagai blok terpisah dari scene halaman; katalog membutuhkan transition ke midnight glass yang lebih menyatu.

## Typography Problems

- Semua label dan metadata memakai weight tinggi, sehingga body copy, title, dan utility text kurang mempunyai kontras.
- Measure deskripsi dan metadata terlalu sempit di dalam card, membuat layout terlihat padat.
- Heading katalog belum memiliki napas editorial: terlalu dekat dengan helper copy dan result count.

## Color Problems

- Surface laporan putih solid menghapus cahaya biru/mint di belakangnya.
- Accent lost/found hanya muncul sebagai badge; belum menjadi tint lembut pada media dan content surface.
- Border abu-abu terlihat terlalu sering dan terlalu kontras untuk arah liquid glass.
- Result count masih menjadi card white terpisah, padahal reference memakai floating translucent count chip.

## Component Problems

- `PublicReportCard` bergantung pada `Card`, sehingga API generic memaksa struktur eyebrow → title → description → dl → footer untuk semua report.
- `ReportMedia` fallback hanya mengkomunikasikan “foto tidak ditampilkan”; visual object cue yang aman belum ada.
- `ReportSearchToolbar` belum memiliki quick filter rail dan submit affordance berbentuk round arrow.
- `ReportFilterPanel` belum menjadi frosted sidebar dengan select pills dan divider internal yang tipis.
- Badge status/type terlalu banyak jika ditaruh semuanya di area atas card.

## Glass Opportunities

- Strong: satu search/filter control surface di bawah header.
- Medium: floating header, result count, filter sidebar, dan optional featured report surface.
- Subtle: report card content hybrid surface dan mobile filter sheet.
- None: pagination, timeline-like metadata, dan footer copy; biarkan material background yang bekerja.

## Sections to Merge or Recompose

- Search, sort, privacy helper, dan quick filters menjadi satu `report-search-toolbar` surface.
- Report media, badges, title, and metadata menjadi satu editorial object card, bukan generic `Card`.
- Active filter chips tetap dipertahankan secara fungsional, tetapi diposisikan sebagai utility rail ringan.
- Footer dipertahankan secara konten, namun diberi rounded immersive transition dan atmospheric overlay dari halaman katalog.

## New Visual Direction

**Quiet catalog / morning glass**: warm off-white yang ditembus cahaya icy blue dan mint, dengan satu orange signal untuk barang hilang. Search surface adalah focal point. Report item menjadi image-first object dengan media field yang luas, body semi-translucent, sedikit label, dan metadata satu baris. Blur hanya berada pada beberapa surface besar sehingga cahaya di belakangnya tetap terbaca.

## Before → After Plan

| Area | Before | After |
|---|---|---|
| Atmosphere | Warm white + satu radial corner | Blue/mint light field, soft grain, large blurred organic pseudo-shapes |
| Search | White toolbar dengan label terpisah | Spotlight-like glass surface dengan round blue submit and quick filters |
| Filter | Sidebar white outlined | Frosted sidebar, select pills, internal hairline dividers |
| Report card | Generic `Card`, metadata table, striped placeholder | Custom editorial article, image-first media, hybrid surface, compact metadata |
| Media fallback | Diagonal stripes + image-off circle | Calm abstract object field with semantic lost/found tint |
| Result count | Standalone white tile | Small translucent floating count chip aligned to header |
| Footer transition | Separate dark block | Rounded midnight scene with atmospheric bleed |
