# ADR-005 — Mobile-Only Chat

## Status
Accepted

## Context

Chat existing memakai Supabase Auth, conversation membership, messages, dan
mobile navigation. Web MVP tidak memiliki login dan dilarang membaca conversation
atau message data.

## Decision

Chat tetap berada di aplikasi mobile. Detail web hanya menyediakan CTA
`Buka Cari.In untuk chat` menuju deep link berbasis random `public_id`; mobile
bertanggung jawab atas login, authorization, dan pembuatan conversation.

## Alternatives Considered

- Anonymous web chat.
- Login web dan reuse conversation table.
- Menampilkan kontak pelapor.

## Consequences

Desktop guest mungkin perlu membuka atau memasang aplikasi. Web tidak menjanjikan
chat tersedia di browser dan resolved report tidak menawarkan CTA chat aktif.

## Security Impact

Profiles, conversation IDs, message previews, unread counts, dan chat content
tetap keluar dari HTML, metadata, payload, logs, dan analytics web.

## Revisit When

Web authentication memiliki scope, cache isolation, RLS tests, dan session design
yang disetujui terpisah.
