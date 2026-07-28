# W4D Redesign Plan

Sprint ini mempertahankan kontrak data, route, dan tujuan produk. Perubahan hanya menyentuh presentasi, content refinement, accessibility UI, fixture lokal aman, dan test terkait landing.

| Section | Current Problem | New Direction | Glass Level | Layout |
|---|---|---|---|---|
| Site Header | Full-width white bar, border-led, mobile menu tumbuh di flow | Floating navigation capsule dengan opaque fallback, active state non-color, CTA app yang jelas, mobile sheet kontekstual | Medium | Floating container; logo kiri, nav tengah, CTA kanan |
| Hero Atmosphere | Gradient/pattern generik dan dua focal point bertabrakan | Warm-white atmospheric mesh dengan icy blue, mint, dan satu orange signal; grain halus via pseudo-element | None | Full-width background; 12-column 7/5 composition |
| Hero Copy & CTA | Tiga CTA setara, search terlambat, copy administratif | Headline konkret “Barang hilang tidak harus berakhir hilang.”, supporting copy singkat, primary search, CTA app + report browse | Subtle | Editorial left stack dengan measure terkendali |
| Hero Search | Form box dengan label/deskripsi vertikal | Spotlight-like search surface; label tetap tersedia untuk screen reader, helper dipindahkan ke trust line, quick filters berupa link | Strong | Satu baris desktop, stack terkontrol di 320 px |
| Hero Product Visual | Navy board terasa seperti ilustrasi terpisah | Main mobile search panel, floating lost/found report, location/status chips, reflection dan depth scale | Strong | Overlapping constellation yang melewati grid secara terkendali |
| Latest Reports | Dua section hampir identik dan terlalu panjang | Satu “Laporan terbaru” dengan segmented links Hilang/Ditemukan; featured + supporting reports memakai fixture aman | Medium | Editorial 7/5 asymmetry; 1 column mobile |
| Report Preview Card | Border/table-heavy dan placeholder dominan | Hybrid surface: solid media field + warm/cool translucent body; metadata Location/Date/Category dalam satu baris | Subtle | Featured horizontal/large; supporting vertical compact |
| How It Works | Empat icon cards generik | Nomor besar, teks ringkas, satu continuous flow line; icon tanpa box dekoratif | None | Horizontal timeline desktop; vertical timeline mobile |
| Capabilities | Tiga card dalam navy dan copy terasa status proyek | Immersive midnight trust band: satu headline, tiga capability items terbuka dengan divider | None | Full-bleed navy; header 5 columns, items 7 columns |
| Privacy | Lima small cards dan brand statement tenggelam | Pale-blue field; statement besar di kiri, satu glass principle list di kanan, highlight note sebagai penutup | Medium | Editorial split 5/7; single-column mobile |
| FAQ | Default accordion card per item | Satu subtle glass container, minimal dividers, large target, plus/minus, left-side intro | Subtle | Split 4/8 desktop; stacked mobile |
| Closing CTA | Belum ada momen penutup sebelum footer | Panel ajakan singkat di atmosfer biru-mint; satu CTA app dan secondary browse | Medium | Wide asymmetric capsule/panel |
| Site Footer | Empat kolom kecil dan safety box tambahan | Deep navy close: statement besar, app CTA, compact nav, privacy line | None | Brand 7 columns, links 5 columns, legal row |
| Shared UI | Radius/shadow/border tidak sistematis | Primitive → semantic → component tokens untuk color, radius, shadow, glass, motion | None | Tetap kompatibel dengan route publik lain |
| Responsive & Motion | Stack panjang dan hover generik | Breakpoints 320/375/768/1024/1440, 44 px targets, opacity/transform motion, reduced-motion reset | None | Mobile-first; no scroll hijacking atau animated blur |

## Glass Budget

Level **Strong** hanya dipakai pada dua area utama: hero search dan hero product visual. Header, report featured state, privacy list, mobile sheet, dan closing CTA dibatasi pada Medium atau lebih rendah. Card laporan biasa, timeline, capabilities, dan footer tidak menggunakan full glass.

## Implementation Order

1. Refactor semantic copy and fixture presentation without changing public data fields.
2. Update root typography and metadata-safe layout using the installed Next.js 16 App Router conventions.
3. Refine shared primitives (`Button`, `Input`, `SearchField`, `Section`, `Badge`, `Card`, `Icon`) without breaking report routes.
4. Redesign `SiteHeader`, mobile navigation, and `SiteFooter`.
5. Recompose landing page sections and report preview variants.
6. Replace the landing/shared token layer in `globals.css` while preserving report-browser styles.
7. Add focused tests for navigation, hero CTA/search, FAQ semantics, heading order, reduced-motion CSS, and fixture privacy.
8. Run responsive browser review, record findings, fix them, then run the full verification suite.
