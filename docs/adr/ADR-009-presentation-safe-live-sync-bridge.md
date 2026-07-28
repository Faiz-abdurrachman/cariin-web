# ADR-009 — Presentation-safe live sync bridge

## Status

Approved for local implementation by user request on 2026-07-28. Remote apply
remains pending separate explicit approval and preflight review.

## Context

The Web MVP must demonstrate approved mobile reports without modifying the
installed mobile application. The historical same-row proposal cannot be
applied because current mobile approval sends no public moderation payload, and
projecting mutable raw fields would allow owner edits to change anonymous web
content without review.

## Decision

Use a dedicated private publication snapshot as a compatibility bridge. An
admin approval copies only a minimum-safe subset, maps location/category into
the frozen DTO, hides media and description, and exposes the snapshot through
the existing 13-field `public.public_reports` view.

The source report remains authoritative for mobile. The snapshot is
authoritative for anonymous web reads. Source edits do not mutate an approved
snapshot; resolve/delete lifecycle changes are synchronized by database
transition/cascade behavior.

## Consequences

- No mobile source/RPC signature change is needed for the presentation.
- Web and mobile use the same Supabase project with no manual data copying.
- Anonymous users never receive the source row or UUID.
- Existing approved rows can be backfilled with a deliberately reduced payload.
- Web descriptions and photos are unavailable in this bridge.
- This transitional decision does not silently accept or close the broader W4A
  moderation, archive, media, mutation, or takedown architecture.
