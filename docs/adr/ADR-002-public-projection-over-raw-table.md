# ADR-002 — Public Projection over Raw Table

## Status
Accepted

## Context

`public.reports` mencampur data pengenalan barang dengan user ID, lokasi mentah,
deskripsi mentah, catatan admin, identitas walk-in, dan source photo. Guest web
tidak boleh menerima row mentah atau bergantung pada setiap caller untuk memilih
kolom dan status dengan benar.

## Decision

Web hanya boleh membaca view allowlist `public.public_reports` dan aggregate RPC
yang disetujui. Raw `reports`, `profiles`, `conversations`, `messages`,
`notifications`, dan storage metadata tidak menjadi public surface.

## Alternatives Considered

- Query `reports` dengan daftar kolom di setiap caller.
- RPC list/detail sebagai surface utama.
- Backend service-role yang memetakan raw row.
- Dedicated projection table.

## Consequences

Kontrak publik dapat diaudit sebagai satu surface dan unknown fields ditolak oleh
runtime validation. Proposal view tidak boleh diaktifkan sebelum write-path dan
moderasi source row aman dari edit yang melewati review.

## Security Impact

Projection adalah allowlist utama. Recursive denylist dan negative tests hanya
defense-in-depth; keduanya tidak menggantikan grants, RLS, dan write integrity.

## Revisit When

Sinkronisasi, takedown, atau skala membuat view tidak lagi memenuhi kebutuhan dan
dedicated projection table dapat dibuktikan lebih aman.
