# ADR-001 — Separate Web Repository

## Status
Accepted

## Context

Cari.In Mobile sudah memiliki runtime Expo, release cadence, dependency graph, dan
perubahan lokal yang harus dipertahankan. Web membutuhkan Next.js, metadata, SEO,
dan deployment lifecycle yang berbeda. W1 dan W2A menetapkan nama repository
`cariin-web` serta melarang restrukturisasi mobile menjadi monorepo untuk MVP.

## Decision

Pertahankan `cariin-mobile` dan `cariin-web` sebagai dua repository independen.
Kontrak publik diselaraskan melalui dokumentasi dan contract tests, bukan melalui
import source lintas repository.

## Alternatives Considered

- Monorepo Expo + Next.js.
- Menambahkan web ke repository mobile.
- Shared package sejak awal.

## Consequences

Build, dependency, Git history, dan deployment terisolasi. Sinkronisasi kontrak
memerlukan review eksplisit. Shared package baru layak dievaluasi jika setidaknya
dua artefak lintas platform sudah stabil.

## Security Impact

Isolasi mengurangi blast radius perubahan web terhadap runtime mobile dan
mencegah credential/config web tercampur dengan aplikasi mobile.

## Revisit When

Ada minimal dua shared package stabil dan kebutuhan release terkoordinasi yang
terukur.
