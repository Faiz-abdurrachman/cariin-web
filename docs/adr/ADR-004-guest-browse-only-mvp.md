# ADR-004 — Guest Browse-Only MVP

## Status
Accepted

## Context

Tujuan Web MVP adalah memperluas discovery tanpa memperluas account, moderation,
atau ownership workflow. Mobile sudah menangani login, pembuatan laporan,
pengelolaan laporan, dan admin review.

## Decision

Guest hanya dapat browse, search, filter, paginate, dan membuka detail laporan
publik. Tidak ada login guest, submission, claim, verification, admin dashboard,
atau public write pada Web MVP.

## Alternatives Considered

- Guest submission dengan CAPTCHA.
- Login mahasiswa di web.
- Claim workflow.

## Consequences

Information architecture dan data contract tetap kecil. Fitur partisipasi harus
melalui change request dan threat model tersendiri.

## Security Impact

Tidak ada auth/session atau write surface baru, sehingga risiko account abuse,
spam, CSRF, dan privilege escalation tidak diperluas pada MVP.

## Revisit When

Discovery MVP stabil dan kebutuhan submission/login tervalidasi dengan product
evidence serta security design.
