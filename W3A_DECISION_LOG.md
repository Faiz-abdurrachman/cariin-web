# W3A Decision Log — Cari.In Web

> Date: 28 Juli 2026  
> Scope: independent foundation review; no W4 implementation or remote mutation

## W3A-DEC-001 — Static Web Foundation Is Conditionally Fit for W4

**Decision:** The source/layout/contract foundation may continue to static Design
System Primitives and Landing Page work after user approval, provided it uses no
remote public report data.

**Reason:** App Router, Server Component boundaries, strict types, routes, and
offline build are sound after minimal hardening. High findings are confined to
the unapplied database/write integration.

## W3A-DEC-002 — Overall W4 Entry Gate Fails While High SQL Findings Are Open

**Decision:** Record the formal gate as **Failed**, while preserving the W2A
exception that static landing work may proceed independently.

**Reason:** The gate explicitly requires no High security issue. W3A-001 and
W3A-002 remain open and require mobile/backend design plus user permission.

## W3A-DEC-003 — SQL Proposal Remains NOT APPLIED and Not Ready

**Decision:** Do not patch/apply the SQL during W3A.

**Reason:** Correcting source-write integrity, column privileges, status
transitions, and mobile moderation is not a small isolated SQL edit. It changes a
shared backend boundary and needs a named change set, mobile regression, backup,
rollback, role tests, and explicit permission.

## W3A-DEC-004 — Keep the Owner-Executed Allowlist View Decision

**Decision:** Do not switch the proposal to `security_invoker` or grant anon raw
table access.

**Reason:** The W2A/W3 public projection decision remains valid. The defect is the
untrusted write path feeding the view, not the 13-column read allowlist. Any
alternative requires a new architecture decision.

## W3A-DEC-005 — Retain Offset Pagination

**Decision:** Keep offset pagination, default 12, max pageSize 24, max page 100.

**Reason:** It supports frozen numbered/shareable UX and is adequate for a small
campus dataset. Deterministic tie-breaking and query tests are implementation
requirements, not evidence for changing pagination.

## W3A-DEC-006 — Harden Defense-in-Depth Without Expanding Product Scope

**Decision:** Apply minimal local patches for recursive denylist aliases,
Unicode/whitespace search normalization, inclusive date bounds, media invariants,
test coverage, focus/touch baseline, and placeholder noindex.

**Reason:** These are small contract/config/test gaps within W3A patch policy.
Allowlist projection and strict response schemas remain primary.

## W3A-DEC-007 — Placeholder Routes Default to Noindex

**Decision:** W3/W3A pages inherit `noindex, follow`. Future finalized pages must
opt in deliberately after content/privacy review.

**Reason:** Technical foundation copy is not final production content and should
not create a false public product promise.

## W3A-DEC-008 — Component Primitives Are Created on First Use

**Decision:** W4 may create Button, Container, Section, Badge, Input/SearchField,
Card, and EmptyState, while evolving existing SiteHeader/SiteFooter.

**Reason:** This is enough for landing/dashboard foundations without premature
modal, filter, pagination, carousel, chart, or theme abstractions.

## W3A-DEC-009 — Blurred Media Needs a Change Request if Derivative Is Unavailable

**Decision:** Do not silently remove `blurred` from the frozen contract. Recommend
a formal change request to use only approved/hidden for MVP if no verified manual
or automated permanent-blur derivative can be produced.

**Reason:** CSS blur is prohibited and no operational pipeline was verified.

## Proposed Change Request — Temporarily Park Blurred Media

### Why Needed

`blurred` is safe only when the public object is an irreversible derivative with
metadata removed. That mechanism is not currently verified.

### MVP Scope Impact

Admin selects only approved or hidden until a verified derivative workflow is
available. The enum can remain reserved but no blurred record is published.

### Database Impact

No immediate schema change; moderation validation would temporarily reject
blurred without a verified derivative.

### Security Impact

Prevents a source image or removable CSS blur from being presented as protected.

### Decision

**Deferred — requires explicit user approval.**

## Technical Debt Accepted

- empty feature directories/barrels until first implementation;
- missing self-hosted Inter loading;
- design token accessible `on-error`/`on-warning` roles;
- Node/Vitest `DEP0205` warning;
- production site URL fail-fast gate;
- dynamic metadata, sitemap, 410, cache/takedown, rate limiting, CSP, monitoring;
- component/a11y/visual/E2E/SQL integration suites in their target sprints.

None of these debts authorizes public-data use or production launch.
