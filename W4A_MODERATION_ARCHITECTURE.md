# W4A Moderation Architecture — Cari.In

> Sprint: W4A — Database & Mobile Moderation Design  
> Date: 28 Juli 2026  
> Scope: documentation and local static analysis only  
> SQL apply: **NO**  
> Remote database/storage access: **NO**  
> Design disposition: **Needs User Approval**  
> Implementation status: **Open / Not Implemented**

## Executive recommendation

Use **Model A — Harden current same-row hybrid model**.

The existing `reports` row remains the private source and also stores the eight
protected public/publication fields already proposed in W3. The approved row is
treated as a locked moderated publication state:

```text
authenticated reads
        │ RLS
        ▼
private reports row
        │ RPC-only business mutations
        │
        ├── source/private fields
        ├── protected public snapshot fields
        └── protected publication fields
                    │
                    ▼
           allowlisted public_reports view
                    │ anon SELECT only
                    ▼
               Cari.In Web
```

The selected lifecycle is:

```text
owner edits public-impacting content on approved report
→ source edit and approved → pending happen atomically
→ report immediately disappears from public projection
→ admin reviews the current source row
→ dedicated approve_report writes the complete moderated payload atomically
→ report becomes approved and public again
```

This recommendation preserves the frozen 13-field public DTO, the accepted
allowlist-view architecture, and the five frozen report statuses. It does not
add a revision status or a publication table. It requires coordinated database
and mobile changes and therefore is not accepted on behalf of the user.

## Sources and fact boundary

This design was derived from:

- `cariin-mobile/supabase-schema.sql` as the latest local schema snapshot;
- W2 freeze, public contract, privacy rules, media rules, and UI/UX spec;
- W3 database proposal and SQL files;
- W3A architecture/security/SQL findings;
- W4 boundary documentation;
- current mobile report services, screens, types, upload flow, and call sites;
- current web TypeScript DTO and runtime schemas.

No remote schema sync, metadata inspection, preflight, query, or mutation was
performed. Names in the W4A prompt were treated as hints, not schema facts.

## Field inventory

### Actual `reports` columns in the local snapshot

The local snapshot has exactly 19 columns.

| Field | PostgreSQL | Nullable | Used by mobile | Public effect | Owner write recommendation | Moderation |
|---|---|:---:|---|---|---|:---:|
| `id` | `uuid` PK | No | Row/navigation/RPC key | Never public | Never client-controlled | N/A |
| `user_id` | `uuid` FK | Yes | Ownership, My Posts, chat relation | Explicitly denied | DB derives `auth.uid()`; immutable to owner | N/A |
| `type` | `text` | No | Create, edit-capable service, filter, display | Direct frozen DTO field | RPC only; approved edit demotes to pending | Yes |
| `title` | `text` | No | Create, edit, display, search | Direct frozen DTO field | RPC only; approved edit demotes to pending | Yes |
| `description` | `text` | Yes | Create, edit, display, search | Raw denied; informs reviewed description | RPC only; approved edit demotes to pending | Yes |
| `category` | `text` | No | Internal category/filter | Raw not public; informs public taxonomy | RPC only; approved edit demotes to pending | Yes |
| `location` | `text` | No | Raw location input/display/search | Explicitly denied | RPC only; approved edit demotes to pending | Yes |
| `custody_point` | `text` | Yes | Pickup/custody flow; currently visible to authenticated mobile feed readers | Explicitly denied | RPC only; approved edit demotes until the mobile raw-read boundary is hardened | Operational re-review while shared |
| `photo_url` | `text` | Yes | Source upload/display/delete | Source URL denied | RPC only; replacement demotes to pending | Yes |
| `status` | `text`, default `pending` | No | Workflow/filter/badges | View exposes approved/resolved only | Never generic owner update; action RPCs only | System/admin |
| `admin_note` | `text` | Yes | Admin review | Explicitly denied | Never owner-editable | Admin only |
| `created_by_admin` | `boolean` | No | Walk-in badge/behavior | Explicitly denied | Function-owned | Admin RPC only |
| `reporter_name` | `text` | Yes | Walk-in identity UI | Explicitly denied | Never owner-editable | Admin only/private |
| `reporter_nim` | `text` | Yes | Walk-in identity UI | Explicitly denied | Never owner-editable | Admin only/private |
| `reporter_faculty` | `text` | Yes | Walk-in identity UI | Explicitly denied | Never owner-editable | Admin only/private |
| `resolved_at` | `timestamptz` | Yes | Present in mobile model | Frozen DTO field | Resolve RPC only | System/admin |
| `created_at` | `timestamptz` | No | Sort/display | Denied | DB-owned | N/A |
| `updated_at` | `timestamptz` | No | Current admin-stat heuristic | Denied | Trigger-owned; approval concurrency token | N/A |
| `event_time` | `timestamptz` | Yes | Create/detail; partial admin support | Derives date-only `event_date` | RPC only; approved edit demotes to pending | Yes |

### W3 proposal columns

The W3 SQL proposes exactly eight nullable same-row fields.

| Proposal field | PostgreSQL | Mobile today | Frozen public DTO | Write owner |
|---|---|---|---|---|
| `public_id` | `text` | Absent | `public_id` | Approval function only; immutable |
| `public_category` | `text` | Absent | `public_category` | Moderation RPC only |
| `public_location_label` | `text` | Absent | `public_location_label` | Moderation RPC only |
| `public_location_type` | `text` | Absent | `public_location_type` | Moderation RPC only |
| `public_description` | `text` | Absent | `public_description` | Moderation RPC only |
| `public_photo_url` | `text` | Absent | `public_photo_url` | Moderation/takedown path only |
| `photo_treatment` | `text` | Absent | `photo_treatment` | Moderation/takedown path only |
| `published_at` | `timestamptz` | Absent | `published_at` | Approval function only |

The following are **not** actual or current W3 proposal columns:

- `report_type` — the actual field is `type`;
- `event_date` — derived from `event_time` in Asia/Jakarta;
- `public_title`;
- `public_status`;
- `public_location`;
- `media_visibility`;
- `archived_at`.

This recommendation does not require any of those fields. It also does not
require a new field or table to close W3A-001/W3A-002. The trade-off is limited
publication history: Model A preserves only the current moderated state.

## Model comparison

| Criterion | Model A — Harden same-row hybrid | Model B — Dedicated publication snapshot | Model C — Approved publication + pending revision |
|---|---|---|---|
| Security | Strong only with protected columns, strict transitions, and RPC-only writes | Strong source/public separation | Strongest continuity and separation |
| Complexity | Low–medium | Medium–high | High |
| Mobile compatibility | Coordinated service/UI changes; keeps current row model | New table/sync/reconciliation concepts | New revision UI, state, and approval flow |
| Migration | Keeps eight-field additive proposal | New table, backfill, FK, view rewrite | Publication and revision storage plus migration |
| Auditability | Current state and timestamps; limited history | Publication row can preserve release history | Best version history |
| Owner edit UX | Public report temporarily disappears | Old snapshot can remain | Old approved version remains while revision waits |
| Rollback | Smallest data/object surface | More definitions and sync state | Most difficult |
| Future web needs | Adequate for campus MVP | Better when independent publication lifecycle is proven necessary | Best for high-volume editorial workflow |
| Proportionality | **Recommended** | Valid future option, currently excessive | Not proportional for MVP |

Model B should be revisited if public continuity during edits becomes a measured
product requirement. Model C must keep revision state separate from
`reports.status`; adding `revision_pending`, `draft`, or `needs_review` to the
frozen status is prohibited without a change request.

## Source and public-state rules

### Directly projected source fields

`type`, `title`, `event_time` (as `event_date`), `status`, and `resolved_at` are
not duplicated by the W3 proposal. They are safe only when the approved/resolved
row is locked against owner direct mutation.

### Moderated snapshot fields

`public_category`, `public_location_label`, `public_location_type`,
`public_description`, `public_photo_url`, and `photo_treatment` are copied or
curated by an admin during moderation. They are never owner-writable.

### Publication fields

`public_id` is generated by the database and remains immutable. `published_at`
is set to the current approval time, including reapproval after an owner edit.
An ordinary moderator correction that keeps an already-approved row approved
preserves the original `published_at`; it must not reset the 90-day clock. The
view must require both a public status and complete publication eligibility.

## Owner-edit policy

| Field group | Pending | Approved | Resolved/rejected/archived | Public result |
|---|---|---|---|---|
| `type`, `title`, `description`, `category`, `location`, `event_time`, `custody_point` | Editable through owner RPC; remains pending | Editable through owner RPC; atomically becomes pending | Denied | Removed until reapproval |
| `photo_url` replacement | Editable through a dedicated source-photo path | Atomically becomes pending; old derivative enters takedown | Denied | No automatic source/derivative publication |
| Any mixed payload containing a public-impacting field | Pending | Entire edit becomes pending | Denied | Removed until reapproval |
| Identity, status, admin, reporter, timestamps, public/publication fields | Denied | Denied | Denied | No client effect |

When an approved edit becomes pending:

1. lock the current row;
2. confirm ownership and expected `updated_at`;
3. write only allowed source fields;
4. set `status = 'pending'` and `published_at = NULL` in the same transaction;
5. retain immutable `public_id`;
6. make old public media projection-ineligible immediately;
7. require the next approval RPC to overwrite the complete moderated payload.

Public snapshot fields may remain private for admin comparison, but no generic
status setter may republish them. Media replacement additionally requires old
derivative/cache cleanup before reapproval.

## Recommended write boundary

Select **RPC-only report mutations**:

- revoke table-level `INSERT`, `UPDATE`, and `DELETE` from `authenticated`;
- retain only the RLS-governed `SELECT` required by mobile, subject to a separate
  future read-boundary review;
- deny all direct anon access to raw tables;
- expose narrowly scoped owner/admin business RPCs;
- revoke routine execution from `PUBLIC` and `anon` unless explicitly needed;
- use fully qualified objects, fixed/empty `search_path`, controlled function
  ownership, and internal ownership/admin checks in every security-definer RPC.

Recommended canonical actions:

| Actor | Canonical action | Purpose |
|---|---|---|
| Owner | `submit_report` | DB derives owner and pending status |
| Owner | `edit_own_report` | Field allowlist plus approved-to-pending rule |
| Owner | `remove_own_report` | Controlled private delete or public takedown |
| Owner | `mark_report_resolved` | Own approved to resolved |
| Admin | `approve_report` | Atomic moderation/publication |
| Admin | `reject_report` | Pending-only rejection with required note |
| Admin | `create_admin_report` | Atomic walk-in source + publication |
| Admin | `update_admin_report` | Atomic source/moderated update |
| Admin | `admin_mark_report_resolved` | Canonical admin resolution |
| Admin | `admin_archive_report` | Explicit takedown/archive action |

These are **W4A-proposed conceptual names**, not claims that the routines already
exist.

Final SQL should have only one canonical action for each transition. Every
obsolete/incomplete signature of `approve_report`, `create_admin_report`, and
`update_admin_report`, plus generic `update_report_status` and duplicate
`admin_resolve_report`, must be replaced in place or revoked and dropped after
preflight confirms consumers and a coordinated mobile cutover is complete.
Adding a new overload while leaving an unsafe old overload executable is
prohibited.

### Conceptual RPC contracts

| Action | Trusted input | Database-derived/protected state | Required result/error behavior |
|---|---|---|---|
| `submit_report` | Allowed source payload only | owner, pending status, IDs, timestamps | Typed created ID/version; reject unexpected protected parameters |
| `edit_own_report` | report ID, expected version, allowed source patch | owner/current status; approved edits demote | Typed new status/version; conflict, forbidden-field, and not-found-safe errors |
| `remove_own_report` | report ID, expected version, requested remove action | owner/status and delete-vs-takedown branch | Explicit deleted/taken-down outcome; never zero-row success |
| `mark_report_resolved` | report ID, expected version | owner, current eligibility, resolution time | Typed resolved outcome; deny repeat/non-eligible resolution |
| `approve_report` | report ID, expected version, complete moderated payload, note | admin, public ID, lifecycle timestamps | Atomic reviewed publication or full rollback |
| `reject_report` | report ID, expected version, nonblank reason | admin/current pending state | Atomic rejection/notification or full rollback |
| `create_admin_report` | complete source, private walk-in identity, moderated payload | admin/provenance, IDs, approved timestamps | One typed approved row or no row |
| `update_admin_report` | report ID, expected version; pending accepts allowed source/private patch, approved requires complete matching source/public patch | admin/current status; timestamp policy | Pending remains pending; approved replacement is atomic and preserves `published_at`; resolved/rejected/archived denied by default |
| `admin_mark_report_resolved` | report ID, expected version | admin/current eligibility | Typed resolved outcome; deny repeat/non-eligible resolution |
| `admin_archive_report` | report ID, expected version, reason | admin/current public state | Typed immediate takedown plus restricted cleanup reference |

Exact SQL argument types, defaults, names, return shape, and error codes must be
frozen in the separately authorized implementation change set before any remote
apply; no unresolved overload may be left callable.

Column grants alone are not recommended: student and admin both use the database
role `authenticated`, while permission depends on logical role, ownership,
current status, action, and combinations of fields. RLS and column grants cannot
express that business state as clearly as narrow RPCs.

## RLS, privilege, and RPC responsibilities

```text
RLS
→ which rows a direct invoker may access, especially the mobile read surface

table/routine privileges
→ whether direct Data API DML or a particular RPC is reachable

RPC validation
→ which business action, fields, and status transition are valid atomically
```

RLS remains enabled for direct invoker access and the mobile read surface. A
`SECURITY DEFINER` function may bypass RLS depending on its owner,
`FORCE ROW LEVEL SECURITY`, and `BYPASSRLS` state, so an RPC must never rely on
RLS for its internal authorization. Actor, ownership/admin role, row, current
state, expected version, and transition checks inside each RPC are authoritative.

## Atomic approval workflow

The final `approve_report` must accept a complete moderation payload and one
optimistic concurrency value, such as the `updated_at` shown in admin preview.
In one database transaction it must:

1. verify `auth.uid()` is an admin;
2. lock the report and require current status `pending`;
3. reject if the current `updated_at` differs from the reviewed version;
4. validate `type`, title, event time, taxonomy, general location, public text,
   media state, and derivative URL;
5. generate or preserve a collision-safe immutable 12-character `public_id`;
6. overwrite every moderated public field;
7. set `status = 'approved'`, `published_at = now()`, and
   `resolved_at = NULL`;
8. create exactly one notification when an owner exists;
9. return the resulting reviewed row/payload.

No automatic sanitizer may silently convert raw description/location into public
text. Admin review remains authoritative. Missing or invalid input rolls back the
row and notification together.

Use dedicated `reject_report`; require a nonblank reason in the database and
allow only `pending → rejected`. Use one canonical resolve function for each
actor. A generic arbitrary status RPC is not part of the final boundary.

Resolution additionally requires that an approved row is still inside its
90-day publication window. An expired row that remains internally `approved`
must be archived/materialized first; resolving it must not republish it for a
fresh 30-day window.

An approved admin correction with a complete matching moderated payload remains
approved and preserves `published_at`. Only a genuine `pending → approved`
approval/reapproval sets `published_at = now()`.

## Admin walk-in workflow

The final recommendation is one atomic admin action:

```text
admin supplies source fields
+ private walk-in identity
+ complete moderated public payload
→ create_admin_report transaction
→ source row + protected public state + approved publication
```

The function must save `event_time`, derive the admin from `auth.uid()`, keep
walk-in identity private, validate media, and never copy raw category/location/
description into public fields automatically.

Current mobile does not send moderation fields. Migration therefore requires a
new mobile UI/contract before strict cutover. A temporary compatibility wrapper
is allowed only during rollout, must fail closed to `pending` when the public
payload is absent, and must have an explicit retirement gate. It must never
publish an incomplete legacy walk-in report.

## Public media decision

Recommended operational MVP states:

```text
active now: approved | hidden
reserved:   blurred
```

The frozen TypeScript/DTO enum remains `approved | blurred | hidden`. Until a
permanent derivative workflow has been verified, the moderation RPC rejects
`blurred`. This is a formal W4A recommendation requiring user approval, not a
silent contract change.

Rules:

- admin sets the media decision during approval;
- `approved` requires an HTTPS URL in `report-photos-public` and verified
  derivative processing;
- `hidden` always emits a null URL;
- source media never becomes a public fallback;
- current `report-photos` source storage is public; source bucket hardening
  remains a separate approved storage change set, and until it passes known and
  guessed URL denial tests a takedown must delete the source or remain blocked;
- old approved photos require manual privacy review; do not copy source URLs;
- owner photo replacement after approval triggers pending and old derivative
  takedown before reapproval.

Database and Storage/CDN cannot share one ACID transaction. Public eligibility is
removed first; object and cache cleanup follows an idempotent restricted runbook.

## Delete and takedown behavior

| Case | Recommended database action | Public effect | Cleanup |
|---|---|---|---|
| Owner deletes pending | Dedicated owner RPC; physical delete only after cascade/retention review | None | Own source cleanup or reliable compensation |
| Owner deletes rejected | Same as pending | None | Same |
| Owner deletes approved | No direct hard delete; set `archived` as takedown | Immediate removal | Derivative/cache/CDN cleanup; source may be retained only after private-bucket denial tests |
| Owner deletes resolved | Same as approved | Immediate removal | Same |
| Admin deletes any public report | Admin archive/takedown by default | Immediate removal | Admin-run cleanup and verification |
| Admin removes pending/rejected or any actor removes archived | No ordinary UI hard delete | None/already non-public | Separate retention-maintenance action only |
| Physical purge | Separate maintenance action | Already non-public | Requires explicit retention/cascade approval |

Hard deleting `reports` can cascade into conversations and messages. W4A does
not authorize that data loss. Public takedown must happen before media cleanup:

1. atomically make the row projection-ineligible;
2. preserve a restricted cleanup reference and notify the admin workflow without
   putting URLs or PII in notification text;
3. delete the derivative;
4. purge page/API/search/sitemap/CDN caches;
5. verify old public ID and old derivative URL;
6. clear the protected media reference and record a minimal outcome;
7. retry/escalate if the five-minute MVP takedown target is missed.

For event-driven owner/admin takedown in the small-volume MVP, a verified admin
runbook is recommended over a new job system. Natural expiry is different: a
public derivative needs boundary-time cleanup automation or must remain hidden.
A durable cleanup queue is a future option if operational volume proves the
manual takedown process unreliable.

## Status and archive model

The only valid report statuses remain:

```text
pending
approved
resolved
rejected
archived
```

No new report status is proposed.

For MVP visibility, the view computes:

- approved is visible before 90 days from `published_at`;
- resolved is visible before 30 days from `resolved_at`;
- archived is never public.

No scheduler is created or run in W4A. Manual admin takedown may use `archived`
only after mobile supports it. A later scheduled transition can materialize the
frozen archive behavior after a separate apply decision. Using computed expiry
as the immediate MVP mechanism while postponing pg_cron requires user approval.

Computed expiry governs only the anonymous projection. Before activation, mobile
feed queries and admin active counts must use the same 90/30-day predicate, or a
separately approved process must materialize expired rows as `archived`; otherwise
web and mobile would disagree. Owner/admin history may still retain the row.

Expiry also does not delete a derivative URL. Before any `approved` public-photo
path is activated, a separately authorized expiry-cleanup mechanism must remove
the derivative at the visibility boundary, purge caches, and prove the old URL
returns 404. If that mechanism is not implemented and verified, expiring rows
must use `photo_treatment = 'hidden'`. No scheduler is created or run in W4A.

## Revised public projection

Each public list item remains exactly the frozen 13 fields:

```text
public_id, type, status, title,
public_category, public_location_label, public_location_type,
event_date, public_description, public_photo_url, photo_treatment,
published_at, resolved_at
```

Public detail contains those same 13 fields and may additionally contain the
frozen optional `related_reports` array, limited to four items; every nested item
must itself be an exact 13-field list item. The database view remains a 13-column
row allowlist and service composition must not widen it.

The view may return a row only when:

- status is approved or resolved;
- required moderated/publication fields are complete and nonblank;
- the visibility window is active;
- media invariants hold;
- no takedown/archive applies.

It must never expose raw/database ID, owner/profile identity, contact data, NIM,
walk-in identity, raw description/location/photo, custody point, admin notes,
source paths, chat/message/notification metadata, or unmoderated edits.

The web service remains explicitly unavailable until revised SQL is approved,
implemented, applied with separate permission, and negative role tests pass.

## Direct Data API bypass closure

The final design explicitly blocks an authenticated caller from using PostgREST
to:

- insert an approved/self-moderated row;
- update `status`, `user_id`, `admin_note`, walk-in identity, timestamps, source
  or public fields directly;
- edit approved projected values without demotion;
- set `public_id` or publication timestamps;
- delete a public row and cascade dependent data;
- call an admin RPC as a student;
- create/update `profiles.role` to self-promote before calling an admin RPC;
- use any generic, duplicate, or incomplete legacy function/overload.

The invariant is:

```text
anon public projection may be active
ONLY AFTER
legacy authenticated broad writes are revoked
AND
strict owner/admin RPC negative tests pass
```

## High finding disposition

### W3A-001

- Design disposition: **Needs User Approval**
- Implementation status: **Open / Not Implemented**

The recommended design removes direct authenticated DML, protects every public/
publication field behind RPCs, and atomically demotes public-impacting approved
edits, including custody while it remains shared in mobile. It has not been
approved, implemented, applied, or role-tested.

### W3A-002

- Design disposition: **Needs User Approval**
- Implementation status: **Open / Not Implemented**

The recommended approval and walk-in contracts contain the complete moderated
payload and include a staged mobile cutover. Current mobile still uses legacy
payloads, and current SQL remains incompatible and unapplied.

## Design outcome

The analysis has one clear recommended path, but it is not an accepted
architecture and therefore does not claim zero remaining design blockers. User
approval is still required for the database model, RPC-only write boundary,
owner edit behavior, walk-in/approval contracts, delete/takedown behavior, media
operation, and computed archive staging. After that approval, the authorized
implementation change set must freeze exact SQL signatures/error codes and the
approved expiry-cleanup implementation before any apply review.
