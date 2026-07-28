# W4D Visual Review

Review dilakukan dengan browser Chromium melalui server Next.js lokal. Pemeriksaan mencakup screenshot, accessibility tree, DOM bounds, interaksi, dan horizontal overflow.

## Viewport Results

| Width | Layout Result | Overflow | Notes |
|---:|---|---|---|
| 320 px | Single column; CTA stack; compact header; vertical timeline | None | Headline tiga baris; search tetap operable; supporting report dipertahankan horizontal untuk menghemat tinggi |
| 375 px | Single column; product constellation turun setelah core actions | None | Segmented control memenuhi lebar; report/FAQ targets 44 px atau lebih |
| 430 px | Large phone rhythm dengan visual hero mulai terlihat di fold berikutnya | None | Trust items dapat tetap satu baris; CTA stack tetap jelas |
| 768 px | Tablet single-flow; headline/search mendominasi, product visual mengikuti | None | Mobile navigation masih dipakai agar chrome tidak padat |
| 1024 px | Split hero 7/5; desktop navigation aktif | None | Headline maksimum empat baris; product layers tetap terbaca |
| 1280 px | Spacious split; report editorial layout aktif | None | Floating match chip dikoreksi agar tidak menyentuh viewport edge |
| 1440 px | Full composition dengan controlled grid break | None | Hero menjadi focal point dan section rhythm terbaca jelas |

## Hierarchy and Rhythm

- Hero adalah focal point tunggal: headline, search, lalu CTA; visual produk mendukung tugas tersebut.
- Lost dan found menjadi satu cerita dengan segmented control, menghapus satu section duplikat.
- Perubahan rhythm nyata: report composition → timeline → immersive navy band → privacy split → FAQ split → closing CTA.
- Heading tidak semuanya center-aligned dan tidak semua content dibatasi card.
- Footer menutup dengan satu statement brand besar dan navigasi ringkas.

## Issues Found and Fixed

| Issue found during review | Fix |
|---|---|
| Report tabs hanya membuat selected tab focusable tetapi belum memiliki arrow navigation | Tambah Arrow Left/Right handler dan focus transfer |
| Mobile menu scrim awalnya menjadi fixed terhadap glass containing block | Pindahkan scrim menjadi sibling navbar; DOM bounds kini 0/0 dan sama dengan viewport 375×812 |
| Supporting report dan footer terlalu tinggi pada small phone | Pertahankan compact report horizontal dan footer links dua kolom hingga 320 px |
| Match chip terpotong pada 1280 px karena negative visual margin terlalu dini | Pindahkan extra negative margin ke breakpoint 1360 px; bounds 1280 sekarang contained |
| Search/visual layering berisiko overflow pada 320 px | Gunakan minmax columns, constrained floating card width, dan verified scrollWidth 320 px |

## Interaction Review

- Mobile menu membuka sheet, memindahkan fokus ke link pertama, menutup lewat Escape, route change, trigger, atau scrim.
- Report segmented control mengubah `aria-selected`, panel content, dan dapat dioperasikan dengan pointer atau arrow keys.
- FAQ memiliki button native, `aria-expanded`, `aria-controls`, named region, dan satu open item awal.
- Hero search mempertahankan label/description untuk screen reader dan mengarahkan query melalui safe route builder.
- Focus ring terlihat; active navigation tidak bergantung pada warna saja.

## Glass Readability

- Strong glass dibatasi ke hero search dan hero device.
- Opaque fallback tetap memiliki background, border, dan shadow yang cukup jelas.
- Atmosphere di belakang glass berskala besar dan beropacity rendah; tidak ada text di atas detail bising.
- Long lists, capability items, timeline, dan footer tidak menggunakan backdrop blur.
- Key text/action pairs diuji secara matematis: body secondary 7.83:1, white on strong blue 5.88:1, found 5.91:1, lost 5.37:1, dan white on navy 18.31:1.

## Performance Review

- Production trace lokal (Chromium, 1× CPU, tanpa network throttling) mencatat LCP 159 ms dengan H1 sebagai LCP element dan CLS 0.00. Tidak ada field/CrUX data untuk localhost.
- Satu critical CSS request selesai dalam 10 ms; insight tool memperkirakan 0 ms LCP/FCP savings dari render-blocking request dan critical path maksimum 27 ms.
- Font self-hosted hasil `next/font` berukuran decoded 27,272 byte dan berstatus loaded. Tidak ada image resource pada landing hero.
- Trace melihat sembilan script framework/route dengan total decoded 822,502 byte; tidak ada library baru, dan state W4D tetap dibatasi pada dua client islands baru.
- Tidak ada UI atau animation library baru.
- Atmosphere dibuat dengan pseudo-element/radial gradient; tidak ada stock raster hero atau image request baru.
- Blur tidak dianimasikan dan tidak diterapkan per report/FAQ item.
- Client JavaScript baru dibatasi pada segmented reports dan FAQ accordion; landing page utama tetap Server Component.
- Font dikelola `next/font` dengan variable font dan swap; production build berhasil.
- Width/height visual didefinisikan sehingga tidak ada layout jump dari media eksternal.

## Final Verdict

Hierarchy, glass readability, navigation, card consistency, section rhythm, footer, dan responsive behavior lulus review visual. Browser dev indicator dan extension-injected caret style diabaikan karena bukan bagian production output.
