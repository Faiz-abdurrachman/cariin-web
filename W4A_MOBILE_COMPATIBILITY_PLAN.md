# W4A Mobile Compatibility Plan — Cari.In

> Analysis source: current local mobile code and local schema snapshot  
> Mobile files changed in W4A: **None**  
> Design status: **Needs User Approval**  
> Implementation status: **Open / Not Implemented**

## Audit method and coverage

The audit searched first for direct `reports` access, every report RPC, delete
operations, `ReportStatus`, and all five frozen status values. Every actual
create, edit, delete, approve, reject, resolve, admin walk-in, photo upload/
replacement, status display/filter, and service call site was then read.

All report-row mutations inside `src/` are centralized in
`src/services/report.service.ts`; no screen performs direct report mutation.
That source organization is useful, but it is not a security boundary because an
authenticated user can call Supabase Data API directly.

Primary files reviewed:

- `src/services/report.service.ts`;
- `src/services/upload.service.ts`;
- `src/screens/main/CreateReportScreen.tsx`;
- `src/screens/profile/EditPostScreen.tsx`;
- `src/screens/profile/MyPostsScreen.tsx`;
- `src/screens/admin/AdminCreateFoundScreen.tsx`;
- `src/screens/admin/AdminEditReportScreen.tsx`;
- `src/screens/admin/AdminReviewScreen.tsx`;
- admin report/dashboard screens and status displays;
- `src/models/Admin.ts`;
- `src/utils/constants.ts`;
- relevant navigation types and store refresh call sites;
- `supabase-schema.sql`.

## Current mutation inventory and target boundary

| Mobile function/flow | Current query or RPC | Current behavior/risk | Recommended target | Mobile change required |
|---|---|---|---|---|
| Student create | `createReport()` direct `reports.insert()` | Client supplies `user_id` and `status='pending'`; insert policy does not force pending | `submit_report` RPC derives owner/status and accepts source allowlist only | Replace direct insert; align return type/errors |
| Student edit | `updateReport()` direct `reports.update()` | Service can update eight source fields; UI edits four; approved remains approved | `edit_own_report` RPC; every allowed approved source edit becomes pending while mobile raw reads remain shared | Update service; show re-review warning/result |
| Owner delete | Storage remove then direct `reports.delete()` | Offered for every mobile status; can hard-delete/cascade; cross-service partial failure | `remove_own_report`; private conditional delete, public archive/takedown | Change wording/actions and cleanup handling |
| Owner resolve | `mark_report_resolved` RPC | Correctly owner + approved only | Keep as canonical hardened RPC | Typed result/error and regression tests |
| Admin approve | Generic `update_report_status(...approved...)` | No moderation payload; generic transition wider than UI | Dedicated atomic `approve_report` with complete public payload | Add moderation form/preview and expected version |
| Admin reject | Generic `update_report_status(...rejected...)` | UI requires note but generic DB function does not; wider transitions | Dedicated `reject_report`, pending-only, note enforced by DB | Change service RPC and handle typed errors |
| Admin walk-in create | `create_admin_report` RPC | Immediately approved; no public snapshot; `event_time` parameter ignored in SQL | Atomic source + private identity + moderated publication | Add public fields/media decision; update RPC contract |
| Admin edit | `update_admin_report` RPC | Source changes on any status; no public snapshot update; photo may change | Atomic source + moderation update, or fail unless full reviewed payload | Add moderation controls/preview/version check |
| Admin resolve | `admin_mark_report_resolved` RPC | Correct approved-to-resolved path | Retain one canonical function | Remove dependency on duplicate alias after preflight |
| Admin delete | Reuses owner `deleteReport()` | Student-owned row may affect zero rows while UI reports success; storage policy gap | Dedicated admin archive/takedown only for approved/resolved; ordinary pending/rejected/archived hard delete denied | Separate service function, status-gated UI, and maintenance path |
| Admin stats | Direct raw report scan | Counts client-side; `updated_at` used as approval heuristic; expired rows remain active | Match 90/30-day visibility for active counts; broader aggregate redesign is adjacent | Compatibility change plus separate improvement request |
| Source photo upload | Public `report-photos` object upload | Returns public source URL; orphans possible | Private source workflow; derivative is separate moderation output | Separate approved storage change set |

## Current service details

### `createReport`

Writes `user_id`, `type`, `title`, `description`, `category`, `location`,
`custody_point`, `photo_url`, `event_time`, and `status`. The final owner RPC must
not accept trusted ownership, status, admin fields, public fields, IDs, or
timestamps from the client.

### `updateReport`

The wrapper technically supports `type`, `title`, `description`, `category`,
`location`, `custody_point`, `photo_url`, and `event_time`. Current
`EditPostScreen` sends only `title`, `location`, `custody_point`, and
`description`. The target RPC must enforce every field server-side because a
caller can bypass the screen and service wrapper.

For the first compatible UI, keep that existing editable text subset; exposing
`type`, `category`, or `event_time` as new owner controls requires a separate UX
change request. The server allowlist still defines safe behavior if a future
approved client exposes them. Owner photo replacement is a dedicated planned
control, not an implicit generic text edit.

### `deleteReport`

Current order is:

```text
read photo_url
→ best-effort source object delete
→ direct row delete
```

Failure cases:

- storage succeeds and row delete fails: row has a broken source URL;
- storage fails and row delete succeeds: object remains reachable;
- admin deletes a student report: storage and row policy can deny it;
- zero affected rows are not explicitly distinguished from success;
- report deletion can cascade conversations/messages;
- no derivative/CDN cleanup exists.

The final UI must distinguish `Delete private report`, `Withdraw public report`,
and privileged physical purge.

## Required mobile changes by file

| File | Required future change | Why |
|---|---|---|
| `src/services/report.service.ts` | Replace direct DML with narrow RPCs; remove generic status RPC; add typed moderation/takedown contracts | Core write boundary |
| `src/screens/main/CreateReportScreen.tsx` | Use submit RPC; compensate orphan upload; review event date semantics | Safe create contract |
| `src/screens/profile/EditPostScreen.tsx` | Explain every approved edit becomes pending; handle version conflict; add a dedicated private upload/photo-replacement flow or keep the control explicitly unavailable | Owner UX/status/media change |
| `src/screens/profile/MyPostsScreen.tsx` | Add archived filter/status; split private delete vs public withdraw; verify outcome | Frozen archive/delete compatibility |
| `src/screens/admin/AdminReviewScreen.tsx` | Add public preview/fields/media decision; call dedicated approve/reject; show edit only for pending/approved and takedown only for approved/resolved; hide ordinary delete for pending/rejected/archived | W3A-002 and admin action correctness |
| `src/screens/admin/AdminCreateFoundScreen.tsx` | Capture complete moderation payload or use fail-closed staged flow; preserve event time | Atomic walk-in publication |
| `src/screens/admin/AdminEditReportScreen.tsx` | Add event date/time and moderated public fields; handle approved update atomically; cleanup old photo | Prevent silent live source change |
| admin dashboard/report screens | Add archived handling and correct labels/filters | Frozen status compatibility |
| `src/components/StatusBadge.tsx` | Add archived label/color/icon | Avoid fallback/mislabel |
| `src/utils/constants.ts` | Add only frozen `archived` to `ReportStatus` and label mapping | Type safety |
| `src/services/upload.service.ts` | Private-source/signed access design and reliable compensation | Source privacy/storage integrity |
| generated/handwritten Supabase types | Type every new/revised RPC result and payload | Catch signature drift at TSC |

No file above is changed by W4A.

## Moderation UI contract

The future admin approval/walk-in UI must submit:

- report ID and expected `updated_at` for existing reports;
- reviewed public category;
- general public location label and type;
- reviewed public description or explicit null;
- media decision;
- safe derivative URL only when media is approved;
- optional private admin note.

It must preview exactly the frozen public DTO fields, not the raw row, and must
never display walk-in identity or custody point in the public preview.

`title`, `type`, and `event_time` are not duplicated proposal fields. The admin
is confirming the current locked source values that will become public `title`,
`type`, and derived `event_date`.

## Rollout compatibility sequence

1. Approve the W4A design and exact RPC payloads.
2. Add new fail-closed RPCs while the public projection remains unavailable.
3. Implement and test the mobile service/UI changes.
4. Release the compatible mobile version and define a minimum-version/cutover
   policy.
5. Verify create/edit/delete/approve/reject/resolve/walk-in on device and staging.
6. During controlled database cutover, revoke direct authenticated DML and retire
   every incomplete legacy `approve_report`, `create_admin_report`, and
   `update_admin_report` signature plus generic `update_report_status` and
   duplicate `admin_resolve_report`; do not leave old overloads executable.
7. Run negative Data API tests before any anon public grant.
8. Backfill and activate the projection only after mobile compatibility passes.

If old installed clients cannot be forced to upgrade, the temporary compatibility
path must fail closed:

- legacy owner direct DML receives a database permission error after revoke; a
  clear upgrade message requires a minimum-version gate or client-side error
  mapping and is not supplied by `REVOKE` itself;
- incomplete legacy walk-in creation becomes pending or fails;
- legacy approval without public fields never publishes;
- the compatibility path has a removal date and tests.

Keeping unsafe direct UPDATE active beside an anon public view is prohibited.

## Archived compatibility

Mobile currently knows only:

```text
pending | approved | rejected | resolved
```

Returning `archived` without a mobile release would cause:

- no archived filter in My Posts/Admin Reports;
- archived rows to appear editable in My Posts;
- missing `StatusBadge` mapping;
- admin list/dashboard fallbacks that mislabel archived as rejected or resolved;
- review-screen copy that assumes every fallback is rejected/resolved.

`archived` must be added before any manual/scheduled status transition is
activated. No sixth status may be introduced.

Computed expiry in the web view does not currently affect mobile `listReports()`
or `getAdminStats()`: expired approved/resolved rows would remain in the feed and
active counts. Before public activation, those mobile reads must use the same
90/30-day predicate through an approved shared read boundary, or expiry must be
materialized as `archived`. Owner/admin history can continue to show non-public
rows. This compatibility requirement does not silently settle the broader raw
authenticated-column exposure described in ADJ-MOB-007.

## Photo replacement compatibility

Current owner UI cannot replace a photo; it suggests deleting and recreating the
report. Admin edit can upload a new source object but does not delete the old one.

The final approved-photo replacement flow is:

1. upload new source privately;
2. call the edit RPC with expected row version;
3. atomically make an approved row pending;
4. remove the old public projection immediately;
5. delete/purge the old derivative through the restricted cleanup path;
6. keep the new source private until admin approval;
7. compensate the new upload if the edit RPC fails.

The old source object also needs an explicit retention/cleanup rule. The current
`report-photos` bucket is public, so a known source URL remains reachable after a
database takedown. Source retention is allowed only after private-bucket/signed
access hardening passes known/guessed URL denial tests; otherwise takedown must
delete the source too. An admin replacement uploaded under the admin path must
not become undeletable by the student owner.

## Adjacent findings — not silently closed

### ADJ-MOB-001 — Admin event time is not persisted

- `create_admin_report` accepts `p_event_time` but omits it from INSERT.
- `update_admin_report` accepts `p_event_time` but omits it from UPDATE.
- `AdminEditReportScreen` has no event-time control and currently sends no value.

Impact on W3A-002: a public `event_date` could be absent/wrong for walk-in
reports. The source bug requires its own implementation test.

### ADJ-MOB-002 — Unused admin RPC parameters

`update_admin_report` also accepts `p_status` but does not use it. The service
does not send it. `COALESCE` behavior prevents clearing several nullable fields.
These are data-integrity/contract issues, not automatically solved by W4A.

### ADJ-MOB-003 — Duplicate resolve and approval paths

- `admin_mark_report_resolved` and `admin_resolve_report` are equivalent.
- dedicated `approve_report`/`reject_report` exist, but mobile uses generic
  `update_report_status` with different rules.

Preflight must identify signatures and real consumers. The final boundary keeps
one canonical function per action.

### ADJ-MOB-004 — Admin delete false success and policy gap

Admin review reuses the owner-delete service, while the local policy permits
delete only when `user_id = auth.uid()`. A student-owned row can therefore affect
zero rows even when the UI reports success. This needs a dedicated admin action.

### ADJ-MOB-005 — Return-type drift

Local SQL returns a report row from `create_admin_report`, while TypeScript casts
the result to `string`; the caller ignores it. Generated/strict RPC types should
replace the unchecked cast.

### ADJ-MOB-006 — Event date product semantics

The current time picker selects a time on the current date, while the public
contract treats `event_time` as the event date/time source. Events from another
day can therefore produce an incorrect public `event_date`. This needs a separate
product/mobile change request and is not silently expanded into W3A-001/002.

### ADJ-MOB-007 — Authenticated raw read boundary

Mobile selects `*` for approved/resolved rows. That can expose all raw/private
report columns to authenticated campus users under the current RLS. This is an
adjacent mobile privacy review; W4A's write-boundary recommendation does not
silently redesign the authenticated read contract.

## Regression matrix for the implementation sprint

- student submit success/failure and orphan-upload compensation;
- pending and approved owner edit, including version race;
- custody-only approved edit demotes while the raw mobile read boundary remains;
- pending/rejected delete, approved/resolved withdraw, and archived delete denial;
- owner resolve and repeated/invalid resolve;
- admin approve/reject with complete/invalid public payload;
- admin walk-in with and without source photo;
- admin edit approved report and photo replacement;
- admin takedown of student and walk-in rows;
- archived history/filter/badge plus 90/30-day feed/count behavior;
- feed, detail, My Posts, Admin Reports, notifications, chat references, uploads,
  and cleanup;
- offline/error UX for retired legacy clients.

## Compatibility verdict

Current mobile is **not compatible** with applying the current W3 proposal.
The required files, flows, and fail-closed behaviors are identified at design
level, but exact typed RPC contracts and every change remain unimplemented in
W4A.

W3A-002 therefore has a concrete design path but remains:

- Design disposition: **Needs User Approval**
- Implementation status: **Open / Not Implemented**
