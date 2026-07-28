# Current Visual Problems

Audit ini dibuat sebelum implementasi Sprint W4D. Penilaian didasarkan pada struktur komponen, sistem CSS, accessibility tree, serta screenshot landing page pada viewport 1440 px dan 375 px.

## AI-Slop Indicators

- Hampir semua bagian mengikuti formula yang sama: eyebrow, heading, deskripsi, lalu grid berisi kotak.
- Section laporan hilang dan ditemukan dipisah menjadi dua blok penuh meski kebutuhan narasinya sama.
- Card memakai outline, radius, dan shadow yang seragam; hasilnya aman tetapi terasa seperti template SaaS.
- Eyebrow uppercase muncul terlalu sering dan lebih terasa sebagai dekorasi daripada alat orientasi.
- Hero menggunakan komposisi klasik copy kiri + mockup kanan + form tambahan, tanpa hubungan spasial yang kuat antarlapisan.
- Warna biru utama mendominasi action, background, icon box, dan section sehingga identitas lost/found tidak cukup bermakna.
- Papan hero, feature grid, privacy grid, FAQ, dan footer safety semuanya kembali ke bentuk rounded rectangle.
- Pola titik pada background dan kartu catatan miring terasa generik serta tidak membawa karakter Cari.In.

## Hierarchy Problems

- Tiga CTA hero memiliki bobot yang hampir setara; pencarian sebagai tugas utama justru berada setelah CTA.
- Hero memiliki dua focal point yang saling bersaing: headline sangat besar dan papan navy-oranye yang berat.
- Label fixture dan penjelasan batas data terlalu menonjol pada setiap preview sehingga konten contoh terasa administratif.
- Section capability memakai judul “sedang dipersiapkan”, membuat pesan kepercayaan terdengar seperti status proyek, bukan nilai produk.
- Privacy penting secara produk, tetapi disajikan setelah lima kotak setara sehingga pernyataan brand utamanya tenggelam.
- Footer membagi perhatian ke empat kolom kecil dan satu safety card, bukan menutup cerita dengan satu pesan kuat.

## Layout Problems

- Ritme vertikal landing monoton: container 1200 px, heading kiri, lalu grid; pola diulang enam kali.
- Lost dan found menghabiskan dua section penuh dengan struktur identik dan total tinggi halaman yang tidak perlu.
- Hero desktop terlalu patuh pada dua kolom; visual kanan tidak menembus grid dan terasa ditempel.
- Mobile hero menumpuk tiga CTA sebelum search sehingga aksi pencarian terlambat terlihat.
- How It Works berupa empat sel tertutup, bukan alur yang dapat dipindai sebagai urutan.
- Capabilities dan privacy masih menggunakan grid kartu sehingga section dengan fungsi emosional berbeda terasa sama.
- FAQ hanya mengisi sebagian lebar container tanpa editorial split yang mengikat heading dan pertanyaan.

## Typography Problems

- Stack utama mengandalkan `Inter` meski font tidak dimuat oleh aplikasi; fallback dapat berbeda antarsistem.
- Headline hero padat dan kuat, tetapi pemenggalan mobile menghasilkan terlalu banyak baris pendek.
- Section heading cenderung memiliki skala, alignment, dan measure yang sama.
- Metadata card dipresentasikan sebagai tabel tiga baris dengan divider, sehingga terlalu teknis untuk preview editorial.
- Penggunaan weight 800–900 sangat luas; hierarki kurang memperoleh kontras dari regular/medium weight.
- Copy seperti “Kemampuan yang sedang dipersiapkan” dan “Statistik tanpa angka rekaan” jujur, tetapi terdengar internal dan kurang manusiawi.

## Color Problems

- Primary blue lama `#2563EB` terasa seperti default utility palette dan tidak sama dengan arah iOS blue `#007AFF`.
- Semantic color belum lengkap: surface glass, subtle border, shadow, dan glass state belum memiliki token khusus.
- Resolved memakai ungu, menambah warna sistem yang tidak dibutuhkan dan melanggar arah success green.
- Hero menggunakan blok navy dan oranye pekat yang bertabrakan dengan atmosfer ringan di belakangnya.
- Background section berganti sebagai bidang datar (`surface-subtle`, `primary-light`, navy) tanpa transisi cahaya yang menyatukan halaman.
- Border medium digunakan terlalu sering untuk membentuk hierarki yang seharusnya dapat dibangun lewat spacing, tone, dan elevation.

## Component Problems

- `SiteHeader` seluruhnya menjadi Client Component; kebutuhan interaktif benar, tetapi visual mobile panel masih berupa box di alur dokumen dan bukan sheet kontekstual.
- `Button` memiliki radius medium yang sama untuk semua konteks dan secondary button terlalu outline-heavy.
- `SearchField` memakai komponen `Input` vertikal dengan label/deskripsi di dalam panel, belum menyerupai Spotlight surface yang ringkas.
- `Card` menjadi default untuk hampir semua report presentation; desain universal ini menghapus karakter objek lost/found.
- `ReportPreviewCard` tidak memiliki detail link dan placeholder visual didominasi pola garis, bukan komposisi objek yang tenang.
- `Section` memaksakan satu struktur heading row untuk semua bagian; variasi membutuhkan class/layout khusus, bukan selalu komponen baru.
- FAQ memakai card per item, border penuh, dan icon bubble berulang.
- Icon sudah konsisten sebagai SVG outline, tetapi banyak icon ditempatkan dalam icon box dekoratif yang sama.
- `EmptyState` dan report browser perlu tetap stabil; redesign global tidak boleh mengorbankan route laporan yang sudah berfungsi.

## Glass Opportunities

- Floating navbar: medium glass dengan opaque fallback.
- Hero search: strong glass sebagai action surface utama.
- Hero product composition: strong glass hanya pada main mobile panel; floating report previews menggunakan hybrid solid/translucent surfaces.
- Mobile navigation: medium glass sheet dengan scrim dan focus management yang sudah ada.
- Featured/selected report preview: medium glass; report lain tetap hybrid/solid.
- Privacy principle list: subtle-to-medium glass pada satu container besar, bukan tiap item.
- Final CTA panel: medium glass di atas atmosfer pale blue.
- FAQ: subtle glass pada container besar; item hanya memakai divider.

## Sections to Remove/Merge

- Gabungkan “Pratinjau laporan barang hilang” dan “Pratinjau laporan barang ditemukan” menjadi satu section “Laporan terbaru”.
- Ubah capability grid menjadi satu immersive navy band dengan tiga kolom tanpa card individual.
- Gabungkan privacy feature grid dan privacy callout menjadi editorial split: statement kiri, glass list kanan.
- Pertahankan FAQ sebagai section, tetapi ubah menjadi split layout dan accordion divider.
- Kurangi footer dari empat kolom menjadi brand statement + CTA + satu kelompok navigasi ringkas.
- Hilangkan pola dot hero, icon box berulang, metadata divider per baris, serta badge fixture di tiap card.

## New Visual Direction

Konsep: **Quiet Campus Signal** — antarmuka editorial yang terasa seperti permukaan iOS di pagi hari: warm white, cahaya icy blue dan mint yang luas, satu jejak orange sebagai sinyal barang hilang, serta navy sebagai momen trust. Keunikan Cari.In datang dari dua “signal paths” lost/found yang saling mendekat, bukan dari dekorasi glass yang tersebar.

- Base menggunakan warm off-white dengan mesh radial sangat besar dan grain CSS beropacity rendah.
- Typography memakai Plus Jakarta Sans variable melalui `next/font`, satu keluarga dengan kontras weight dan skala yang lebih disiplin.
- Grid desktop tetap 12 kolom secara konseptual, tetapi section memilih komposisi 7/5, 4/8, full-bleed, atau timeline.
- Hero memusatkan tugas: headline → search Spotlight → dua CTA yang berbeda bobot; visual produk menjadi rangkaian layer yang tampak terhubung.
- Lost menggunakan ivory/orange; found menggunakan cool mint/teal; resolved menggunakan green.
- Glass hanya muncul ketika ada alasan spasial: floating chrome, search, visual utama, privacy list, dan CTA panel.
- Motion dibatasi pada entrance ringan, hover elevation kecil, accordion native, dan perubahan segmented control via navigasi URL.
- Semua surface memiliki opaque fallback sebelum `@supports (backdrop-filter)` meningkatkan efek glass.

## Before → After Plan

| Area | Before | After |
|---|---|---|
| Navbar | Bar putih full-width dengan border bawah | Capsule glass mengambang, nav ringkas, active pill halus, mobile sheet |
| Hero | Copy kiri, tiga CTA, form box, papan tertutup kanan | Editorial headline, Spotlight search, dua CTA, product constellation berlapis |
| Background | Gradient/pola titik per section | Atmosfer kontinu warm white + blue/mint/orange light berskala besar + grain halus |
| Reports | Dua section card grid identik | Satu story section dengan segmented links, satu featured report, dua supporting reports |
| Report cards | Border penuh, placeholder berpola, metadata tabel | Image field luas, hybrid surface, metadata ringkas berikon, accent semantik |
| How it works | Empat kotak tertutup | Timeline horizontal; garis alur desktop dan vertical rail mobile |
| Capabilities | Tiga glass-like cards dalam navy | Full-width midnight scene, tiga item terbuka dengan divider |
| Privacy | Lima card + callout | Editorial split dengan statement kuat dan satu glass principle list |
| FAQ | Heading + accordion cards | Split 4/8 dengan satu translucent accordion container dan divider |
| Footer | Empat kolom dan safety card | Brand statement besar, CTA tunggal, navigasi ringkas, legal row |
| Motion | Hover dan transform generik | Entrance/press/elevation 180–420 ms, transform/opacity only, reduced-motion fallback |
| Responsive | Stack komponen lama | Reordered hero task flow, compact layers, vertical timeline, no horizontal overflow |
