# ADR-003 — Anon-Key-Only Web Clients

## Status
Accepted

## Context

Web MVP adalah guest browse-only. Tidak ada kebutuhan operasi privileged, auth
session browser, atau admin backend. Menempatkan code di Next.js server tidak
secara otomatis memberi authorization tambahan.

## Decision

Browser dan server Supabase client sama-sama memakai
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. Auth refresh, URL session detection, dan session
persistence dinonaktifkan. Service-role, secret key, database password, JWT
secret, dan credential admin dilarang.

## Alternatives Considered

- Service-role client di Next.js server.
- Supabase SSR auth/cookie client.
- Separate privileged API backend.

## Consequences

Semua read tetap tunduk pada database privileges dan RLS untuk object terkait.
Fitur yang membutuhkan privilege atau identity memerlukan architecture review
baru.

## Security Impact

Kompromi runtime web tidak memberikan key yang dapat bypass RLS. Anon key tetap
aman hanya jika public projection dan grants benar.

## Revisit When

Web authentication, guest submission, admin tooling, atau operasi privileged
masuk change request yang disetujui.
