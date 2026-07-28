# W4D Design System Update

Dokumen ini mencatat perubahan design system yang benar-benar diterapkan pada Sprint W4D. Source of truth runtime tetap berada di `src/app/globals.css`; dokumen ini menjelaskan alasan dan cara memakai tokennya.

## Direction

Konsep visual: **Quiet Campus Signal**. Cari.In memakai atmosfer warm white dengan cahaya icy blue dan mint berskala besar. Orange dan teal bukan dekorasi: orange menandai lost/attention, teal menandai found/safe. Midnight navy dipakai sebagai momen trust.

## Token Architecture

| Layer | Examples | Purpose |
|---|---|---|
| Primitive | `--blue-500`, `--teal-500`, `--space-6`, `--radius-lg` | Nilai dasar yang jarang berubah |
| Semantic | `--color-brand`, `--color-found`, `--color-text-secondary`, `--glass-bg-light` | Makna yang dapat dipetakan ulang untuk tema lain |
| Component | `--button-bg`, `--input-border`, `--card-radius` | Kontrak visual komponen |

Alias W4 lama seperti `--color-primary`, `--color-primary-dark`, dan `--color-border-light` tetap tersedia agar report browser tidak rusak selama migrasi.

## Color Semantics

| Meaning | Core | Accessible strong/text |
|---|---:|---:|
| Primary action | `#007AFF` | `#0062C7` / `#004F9F` |
| Found / safe | `#0D9488` | `#0B6B64` |
| Lost / attention | `#FF9500` | `#9A5500` |
| Resolved / success | `#34C759` | `#247A3A` |
| Trust | `#061529` | `#0A1D35` |
| Base | `#FBFCF8` | `#0B1729` text |

Warna core dapat dipakai untuk marker besar atau dekorasi. Teks kecil dan action solid memakai varian strong agar contrast tetap aman.

## Typography

- Family: Plus Jakarta Sans variable melalui `next/font/google`.
- Fallback: Aptos, Segoe UI, sans-serif.
- Display: weight 760–780, tracking negatif, line-height 0.98–1.04.
- Body: weight regular/medium, line-height 1.65, measure ideal 45–65 karakter.
- Label: weight 650–750; uppercase hanya untuk konteks administratif yang sudah ada atau label sangat singkat.
- Hanya satu keluarga font utama; mono dipakai untuk nomor timeline atau data teknis.

## Radius and Elevation

| Token | Value | Use |
|---|---:|---|
| `--radius-sm` | 10 px | Icon/object surface kecil |
| `--radius-md` | 16 px | Input, compact surface |
| `--radius-lg` | 24 px | Card atau glass container besar |
| `--radius-xl` | 32 px | Hero/closing panel |
| `--radius-full` | capsule | Navigation, button, segmented control |
| `--shadow-sm` | 2/8 px | Resting surface |
| `--shadow-md` | 14/38 px | Hover atau compact floating surface |
| `--shadow-lg` | 28/84 px | Hero composition |

Tidak semua section memiliki surface. Radius digunakan pada objek yang memang perlu boundary, bukan sebagai default grouping.

## Glass Tokens and Budget

| Component | Level | Why |
|---|---|---|
| Hero search | Strong | Primary task surface perlu terangkat dari atmosphere |
| Hero device | Strong | Product visual utama dan spatial focal point |
| Floating navbar | Medium | Contextual chrome di atas seluruh halaman |
| Mobile navigation | Medium | Sheet perlu memisahkan foreground dari page |
| Privacy principle list | Medium | Satu grouped policy surface, bukan card per item |
| Closing CTA | Medium | Action penting di atas pale-blue field |
| FAQ container | Subtle | Satu container besar; item tetap divider-only |
| Report featured | Subtle hybrid | Solid media + translucent-feeling content, tanpa list blur |
| Timeline / capabilities / footer | None | Readability dan rhythm lebih penting daripada efek |

Token yang tersedia: `--glass-bg-light`, `--glass-bg-strong`, `--glass-border`, `--glass-highlight`, `--glass-shadow`, `--glass-blur`, dan `--glass-saturate`.

Setiap glass surface memiliki opaque fallback. Blur hanya dinaikkan di dalam `@supports` untuk `backdrop-filter`; teks tidak diletakkan di atas noise kontras tinggi.

## Motion

- Fast 180 ms, normal 280 ms, slow 420 ms.
- Easing utama `cubic-bezier(0.22, 1, 0.36, 1)`.
- Animasi hanya memakai transform/opacity atau state transition lokal.
- Hero visual memiliki satu entrance; tidak ada continuous float, animated blur, parallax, atau scroll hijacking.
- `prefers-reduced-motion: reduce` mematikan animation/transition efektif dan menetralkan transform dekoratif.

## Layout

- Container maksimum 1240 px.
- Breakpoints utama 640, 768, 896, 1024, dan 1360 px.
- Hero memakai split 7/5 mulai 1024 px; tablet dan mobile memakai single flow.
- Timeline: vertical mobile, two-column tablet, horizontal four-step desktop.
- Editorial split privacy dan FAQ aktif saat ruang baca cukup; bukan dipaksakan di mobile.
- Touch target minimum 44 px, tanpa horizontal overflow pada viewport yang diuji.

## Component Impact

- `Button`: capsule action, accessible strong blue, soft secondary, stable press state.
- `Input`/`SearchField`: optional leading icon; hero variant dipresentasikan sebagai Spotlight surface tanpa menghilangkan label/description dari accessibility tree.
- `Card`: hybrid solid surface dan lighter border; hover hanya 2 px.
- `Badge`: marker tetap disertai teks; lost/found/resolved mengikuti semantic color.
- `Icon`: satu outline family 1.8 px; ditambah wallet, key, bottle, umbrella, calendar, dan tag.
- `SiteHeader`: floating glass capsule dan mobile sheet.
- `SiteFooter`: midnight editorial close, bukan grid utilitas empat kolom.

## Future Dark Mode

Dark mode tidak diimplementasikan. Struktur semantic token memungkinkan override kelak tanpa mengubah komponen. Glass opacity, border, text contrast, dan atmospheric lighting harus diaudit ulang secara terpisah ketika dark mode dikerjakan.
