# ADR-008 — Explicit Unavailable Service Boundary

## Status
Accepted

## Context

SQL public projection belum di-apply. Mengembalikan fixture seolah remote siap
atau melakukan fallback ke raw `reports` akan membuat kontrak backend palsu dan
melanggar privacy boundary.

## Decision

`getPublicReports()` dan `getPublicReportDetail()` memvalidasi input lalu melempar
`PublicProjectionUnavailableError` dengan code
`PUBLIC_PROJECTION_NOT_APPLIED`. Tidak ada remote fetch sampai proposal selesai
direview, diterapkan dengan izin, dan lulus negative security tests.

## Alternatives Considered

- Query raw `reports` sementara.
- Return empty success response.
- Mengaktifkan mock secara implisit di production service.

## Consequences

Build tetap offline dan status runtime jujur. W4 static UI dapat memakai fixture
yang eksplisit dan terisolasi, tetapi service production tidak boleh berpura-pura
tersedia.

## Security Impact

Menghilangkan jalur fallback yang dapat membocorkan raw row ketika projection
belum ada atau gagal.

## Revisit When

Public projection sudah mendapat izin apply, remote contract tests lulus, dan
service mapper dapat diaktifkan tanpa raw-table access.
