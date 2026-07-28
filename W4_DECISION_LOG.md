# W4 Decision Log — Cari.In Web

> Tanggal: 28 Juli 2026  
> Scope: static primitives and finalized landing only

## W4-DEC-001 — Server-first page with two client islands

**Decision:** Keep landing content, preview cards, section composition, and footer
as Server Components. Use Client Components only for SearchField and SiteHeader.

**Reason:** Search routing and menu state require browser interaction; all other
content benefits from zero client state and static rendering.

## W4-DEC-002 — Explicit synthetic preview fixture

**Decision:** Show four safely labelled demo rows on landing rather than implying
that the remote projection is live.

**Reason:** Preview cards exercise the frozen DTO and new components while the
database remains blocked. They contain no PII/media and never fall back from the
production service or populate dashboard/detail routes.

## W4-DEC-003 — Capability statements replace remote statistics

**Decision:** Keep the Statistics section but render three non-numeric capability
statements while remote aggregate data is unavailable.

**Reason:** Removing fabricated counts preserves the W2 information hierarchy
without deceiving visitors.

## W4-DEC-004 — Mobile navigation is non-modal and in-flow

**Decision:** Expand mobile navigation within the header rather than opening a
full-screen overlay.

**Reason:** The small navigation set remains usable without body scroll locking or
modal focus containment. Escape closes the menu and restores trigger focus.

## W4-DEC-005 — Landing explicitly opts into indexing

**Decision:** Keep the root layout default `noindex, follow` for placeholders and
set only `/` to `index, follow` with safe canonical/Open Graph metadata.

**Reason:** The landing copy is finalized for W4; dashboard/detail/info
placeholders are not final public surfaces.

## W4-DEC-006 — No new UI or font dependency

**Decision:** Implement typed primitives, inline SVG icons, and the frozen Inter-
first fallback stack using existing dependencies and plain CSS.

**Reason:** W4 does not need a component framework. Avoiding a remotely fetched
font keeps offline builds deterministic; local/system fallback prevents layout
blocking.

## W4-DEC-007 — Database findings remain open

**Decision:** Document W3A-001/W3A-002 without modifying SQL, mobile, or service
availability.

**Reason:** The findings require a coordinated database/mobile design sprint and
cannot be solved inside static frontend scope.

No new ADR was created because these decisions implement the already accepted
plain-CSS, guest-browse, canonical-route, and explicit-unavailable architecture.
