# W4A Decision Log — Cari.In

> Scope: database and mobile moderation design only  
> No decision below is accepted on behalf of the user.  
> SQL/mobile implementation: **Not started**

## MOD-001 — Harden the current same-row hybrid model

### Context

The W3 proposal adds eight public/publication fields to `reports` and projects
five actual/derived source values. The current source write path is too broad,
but the frozen DTO and allowlist view are otherwise suitable for MVP.

### Options

1. Harden the same-row hybrid and lock approved/resolved projected data.
2. Add a dedicated publication snapshot table.
3. Add approved publication plus pending revision storage.

### Decision

**Recommend Option 1.** Treat an approved same-row record as the current locked
moderated publication. Keep the eight W3 proposal fields and do not invent
`public_title`, `public_status`, `media_visibility`, or a revision status.

### Security Impact

Safe only when direct writes are revoked, public/publication fields are protected,
and owner public-impacting edits atomically leave the public state.

### Mobile Impact

Requires new mutation RPCs and moderation UI, but no new report/version model.

### Web Impact

Frozen 13-field DTO and allowlisted view remain unchanged.

### Migration Impact

Smallest additive migration and rollback surface among the options.

### Status

**Needs User Approval**

## MOD-002 — Approved owner content edit returns to pending

### Context

Current mobile lets an owner edit approved title/location/description while the
row stays approved. Model B/C could retain the old public version but require new
storage/state.

### Options

1. Approved edit becomes pending and temporarily disappears.
2. Keep old approved publication while a revision waits.
3. Prohibit all approved owner edits.

### Decision

**Recommend Option 1.** Any allowed source edit, including `custody_point`,
atomically changes approved to pending. Although custody is excluded from the web
DTO, current authenticated mobile readers can see it on shared approved/resolved
rows. A custody-only exception is deferred until a separately approved mobile
read-boundary change proves it private. No new status is added.

### Security Impact

Unreviewed values never remain projection-eligible after commit.

### Mobile Impact

Edit UI must warn about re-review and handle the returned pending state.

### Web Impact

The report temporarily disappears until approval; no stale public version is
promised.

### Migration Impact

Requires a strict owner-edit RPC, status lock, and media takedown behavior.

### Status

**Needs User Approval**

## MOD-003 — Use RPC-only report mutations

### Context

RLS currently controls rows, not columns or transitions. Student and admin are
both PostgreSQL `authenticated`; direct DML plus column grants would still need
complex triggers/RPCs for stateful actions.

### Options

1. Direct table DML with column grants, RLS, and triggers.
2. Revoke direct report INSERT/UPDATE/DELETE and use narrow business RPCs.

### Decision

**Recommend Option 2.** Retain RLS-governed mobile SELECT, revoke authenticated
direct DML, and expose one canonical RPC per owner/admin action.

### Security Impact

Closes direct Data API status/public/admin-field bypass and centralizes actor,
field, state, concurrency, and notification validation.

### Mobile Impact

All report mutation wrappers change; installed-client cutover must be planned.

### Web Impact

Public web remains read-only and anon-key-only.

### Migration Impact

New RPCs/mobile release must precede DML revocation; anon grants occur last.

### Status

**Needs User Approval**

## MOD-004 — Make approval a dedicated atomic action

### Context

Mobile currently calls generic `update_report_status`, while current proposal
validation lacks the full moderation payload and optimistic concurrency check.

### Options

1. Keep generic status updates and add triggers.
2. Use dedicated approve/reject/resolve actions.

### Decision

**Recommend Option 2.** `approve_report` locks a pending row, checks expected
`updated_at`, validates/writes the complete public payload, sets publication
state, and creates one notification in a transaction. `reject_report` is
pending-only with a required note. An ordinary complete moderator correction on
an already-approved row preserves `published_at`; only pending reapproval resets
it. Retire every incomplete approve/create-admin/update-admin overload plus the
generic/duplicate transition paths after cutover.

### Security Impact

Prevents stale-preview approval, partial public state, arbitrary transition, and
notification/state divergence.

### Mobile Impact

Admin review gains public fields, media decision, exact preview, and conflict UX.

### Web Impact

Only complete moderated rows can enter the projection.

### Migration Impact

Exact signatures, grants, legacy function retirement, and role tests are required.

### Status

**Needs User Approval**

## MOD-005 — Create admin walk-in source and publication atomically

### Context

Current `create_admin_report` immediately inserts approved, ignores its event-time
parameter, and receives no public moderation fields.

### Options

1. Final walk-in action creates source plus complete publication atomically.
2. Always create pending, then require a separate approval action.
3. Keep immediate legacy approval and auto-copy public fields.

### Decision

**Recommend Option 1** for the final mobile contract. During rollout, an
incomplete legacy payload may only fail or create pending; it may never publish.
Do not auto-copy raw location/description/category/photo into public fields.

### Security Impact

Walk-in identity remains private and incomplete publications fail closed.

### Mobile Impact

Admin create UI needs moderation inputs/preview and a corrected event-time
contract.

### Web Impact

A successful walk-in result already satisfies the frozen DTO/view invariants.

### Migration Impact

Requires a coordinated signature/mobile rollout and temporary compatibility
retirement gate.

### Status

**Needs User Approval**

## MOD-006 — Operate approved and hidden media for MVP

### Context

The frozen enum includes approved, blurred, and hidden, but no permanent blurred
derivative workflow has been verified. CSS blur is prohibited.

### Options

1. Operationally allow approved/hidden; reserve and reject blurred for now.
2. Permit manual blurred publication without a verified workflow.
3. Remove blurred from the frozen DTO.

### Decision

**Recommend Option 1.** Keep the three-value enum/DTO, but allow only approved or
hidden until a permanent derivative process passes security tests. This is a
formal operational change request, not a silent contract edit.

### Security Impact

Avoids presenting a reversible/source image as privacy-protected.

### Mobile Impact

Admin moderation UI initially offers approved/hidden and explains why blur is
unavailable.

### Web Impact

No DTO change; blurred remains valid only after a later capability gate.

### Migration Impact

Approval validation rejects blurred until a separately approved storage release.

### Status

**Needs User Approval**

## MOD-007 — Use computed public expiry before scheduling archive transitions

### Context

W2 freezes 90-day approved and 30-day resolved visibility and eventually an
archived status. Mobile does not yet support archived, and no scheduler may be
created in W4A.

### Options

1. Compute visibility in the view now; add scheduled status materialization later.
2. Activate pg_cron immediately.
3. Depend only on manual admin archive.

### Decision

**Recommend Option 1.** The view enforces 90/30-day anonymous visibility. Before
public activation, the mobile feed/active counts must enforce the same windows or
expiry must be materialized. Manual takedown may use archived after mobile
support. A future approved job may materialize expired rows; W4A creates no
scheduler. Expired approved rows cannot be resolved directly.

### Security Impact

Projection expiry is fail-closed without waiting for a job. Public derivatives
still require a separately approved boundary-time cleanup mechanism and old-URL
verification; until it exists, expiring media must be hidden.

### Mobile Impact

Archived types/filters/badges and equivalent feed/count window behavior must ship
before the cross-surface archive behavior is activated.

### Web Impact

Expired rows disappear at the exact visibility boundary.

### Migration Impact

View logic can precede scheduler deployment; storage retention remains separate.

### Status

**Needs User Approval**

## MOD-008 — Treat public delete as takedown, not routine hard delete

### Context

Current owner delete is available for all statuses, Storage and DB can partially
fail, admin deletion of student rows is unreliable, and report deletion may
cascade conversations/messages.

### Options

1. Hard-delete every report from the UI.
2. Hard-delete private pending/rejected conditionally; archive/takedown public
   approved/resolved; reserve physical purge for retention maintenance.
3. Prohibit all owner removal.

### Decision

**Recommend Option 2.** Make a public row projection-ineligible first, then clean
derivative/cache via a verified admin runbook. Ordinary admin removal is limited
to approved/resolved takedown; pending/rejected/archived hard delete is a separate
retention-maintenance action. Do not claim cross-system atomicity. A source may
be retained only after its currently public bucket is hardened and denial-tested.

### Security Impact

Immediate public containment precedes fallible storage/CDN cleanup and prevents
accidental chat/audit cascade during ordinary use.

### Mobile Impact

My Posts/Admin Review must distinguish delete, withdraw, takedown, and purge.

### Web Impact

List/detail/stats and cached media are covered by the takedown drill.

### Migration Impact

Requires dedicated owner/admin actions, cleanup procedure, dependency preflight,
and a separate physical-retention decision.

### Status

**Needs User Approval**

## High finding disposition

| Finding | Design disposition | Implementation status |
|---|---|---|
| W3A-001 | Needs User Approval | Open / Not Implemented |
| W3A-002 | Needs User Approval | Open / Not Implemented |

If the user approves these recommendations, the design disposition can become
Resolved. Implementation remains Open until SQL/mobile changes exist and becomes
Verified only after authorized apply and negative role tests pass.
