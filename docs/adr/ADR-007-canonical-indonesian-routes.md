# ADR-007 — Canonical Indonesian Routes

## Status
Accepted

## Context

W2A menetapkan information architecture berbahasa Indonesia: `/laporan`,
`/tentang`, dan `/privasi`. Scaffold awal juga memiliki route Inggris yang perlu
dipertahankan sebagai compatibility entry, bukan IA kedua.

## Decision

Route Indonesia menjadi canonical. `/reports`, `/about`, `/privacy`, dan detail
`/reports/[id]` hanya mengembalikan permanent redirect menuju route canonical.

## Alternatives Considered

- Dua IA paralel Indonesia/Inggris.
- Menghapus route Inggris tanpa redirect.
- Menjadikan route Inggris canonical.

## Consequences

Internal links, metadata, sitemap future, dan deep link web memakai route
Indonesia. Redirect harus tetap satu arah dan bebas loop.

## Security Impact

Satu canonical surface mengurangi duplicate cache/metadata dan peluang konten
yang sudah dihapus bertahan pada alias route.

## Revisit When

Internationalization menjadi scope resmi dengan locale routing dan canonical/
hreflang strategy.
