# W3A SQL Review — Cari.In Web

> Review method: static only. No SQL, preflight, migration, rollback, bucket,
> grant, RLS, or remote command was executed.

## SQL Proposal Verdict

**NOT READY FOR APPLY REVIEW.** Naming and allowlist direction match W2A, but the
proposal does not secure the source write path that feeds an owner-executed view
and would break current mobile approval/create-admin-report operations.

## File Review

| SQL File | Safe | Concern | Apply Prerequisite |
|---|:---:|---|---|
| `001-public-report-projection.sql` | No | Trigger/mobile incompatibility; mutable source/public fields can bypass moderation; weak lifecycle/public ID controls; replacement conflicts not fully preflighted | Mobile moderation design, protected writes/status transitions, manual backfill transaction, constraint/function/view compatibility checks |
| `002-public-report-indexes.sql` | Conditional | Extension namespace assumption; regular index build impact; indexes include expired rows; query plans not measured | Confirm extension schema, data volume, maintenance window, and `EXPLAIN` on synthetic/staging data after final query shape |
| `003-public-report-security.sql` | No | Correctly revokes anon raw reads, but does not address authenticated UPDATE of fields consumed by the public view; no direct-API abuse control | Final grant matrix including column privileges/RPC path; anon/authenticated negative tests; rate-limit/API-row-limit strategy |
| `PRE_APPLY_CHECKS.sql` | Read-only but incomplete | Omits constraints, trigger/function signatures, owners, column grants, extension namespaces, dependencies, storage, and RLS policy definitions | Expand preflight and capture signed result/backup before any approved apply |
| `ROLLBACK.sql` | No | Destructive; drops data and same-name objects; cannot restore grants revoked from pre-existing objects or restore replaced definitions | Schema/data backup, grant/object definition snapshot, tested staged rollback, separate explicit permission |

## Mapping and Privacy Review

The view column list is the frozen 13-field allowlist and excludes raw ID,
`user_id`, profile/contact, raw location/description/photo, admin notes, custody,
chat, messages, and notifications. `event_time` is converted to date-only in
`Asia/Jakarta`. Hidden media is projected as null. Approved and resolved windows
use 90 and 30 days respectively.

Remaining integrity gaps:

- `r.type` is not explicitly filtered/checked to `lost|found` by the proposal;
- required text checks reject null but permit empty/whitespace labels;
- public photo URL is not constrained to HTTPS/derivative bucket in SQL;
- a pending owner can supply `public_id`, `published_at`, and public fields before
  approval if table-level UPDATE remains available;
- immutable `public_id` is enforced only after it is non-null;
- changing projected fields after approval does not fire the trigger;
- public ID uniqueness is created in the next file, leaving ordering/concurrency
  risk if files are not applied as one controlled change set;
- existing constraints with different names or narrower status checks can remain
  active and conflict with `archived`.

## RLS, View, and Grant Review

The owner-executed `security_barrier` view is consistent with W3's accepted
architecture: anon does not need raw-table SELECT. PostgreSQL documents that a
normal view uses its owner's underlying permissions, while `security_invoker`
switches to caller permissions. This design is valid only when every source write
that can affect public projection is itself trusted and moderated.

That precondition is not met. Existing owner RLS protects rows, not columns. The
mobile app can update approved reports; its `WITH CHECK (user_id = auth.uid())`
does not constrain the new status or public columns. The proposal revokes raw
table privileges from `anon`, but intentionally leaves authenticated mobile access
and does not narrow UPDATE columns. See [PostgreSQL CREATE VIEW](https://www.postgresql.org/docs/current/sql-createview.html),
[PostgreSQL Row Security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html),
and [Supabase Column Level Security](https://supabase.com/docs/guides/database/postgres/column-level-security).

`CREATE OR REPLACE VIEW` also preserves existing ownership and permissions. A
same-name remote object therefore cannot be treated as cleanly replaced without
preflight/backup. Function return-type/signature conflicts and same-name trigger
ownership must also be checked.

## Mobile Compatibility Analysis

Current mobile calls:

- `update_report_status(id, 'approved', note)` without public fields;
- `create_admin_report(...)` inserts `status = 'approved'` without public fields;
- `updateReport()` allows owners to edit approved source fields;
- mobile `ReportStatus` still excludes `archived`.

After applying `001`, both approval paths that enter `approved` would raise
`Public fields wajib direview...`. This is a direct mobile regression, not a
theoretical concern. Archive cron remains correctly excluded, but the public
visibility view alone does not solve mobile moderation compatibility.

Required sequence before a future apply:

1. approve a mobile/backend change design;
2. protect status transitions and every projected/publication field;
3. add mobile admin inputs and preview for public category, general location,
   public description, photo treatment, and derivative;
4. make approval atomic through one reviewed RPC/transaction;
5. define approved-owner-edit behavior;
6. add `archived` support before any status automation;
7. run mobile regression/device tests;
8. back up schema/grants/data and run expanded read-only preflight;
9. apply in staging/synthetic environment and run role-impersonation tests;
10. request explicit user permission for production apply.

## Search, Filter, and Pagination Review

SQL contains no dynamic SQL, so classic SQL injection is not present. Trigram and
filter indexes match title, public description, location label, type/category,
location type, event date, and visibility sorting.

However, granting anon SELECT on a Data API view means clients can call it
directly, bypassing web validation for page size, page depth, date range, and PII-
shaped search. Supabase/project API row caps and edge rate limiting must be
reviewed without breaking mobile. A PostgREST `.or(...)` string is filter grammar,
so W4 must escape grammar/wildcards even though it is not raw SQL.

Offset pagination remains correct for MVP, but final query must add a deterministic
tie-breaker (safe `public_id` is available) and test concurrent row/status changes.

## Idempotency and Rollback Review

Positive points:

- additive columns use `IF NOT EXISTS`;
- named constraints are guarded by name and relation;
- functions/views are schema-qualified;
- security-definer trigger uses empty `search_path` and qualified relations;
- indexes use `IF NOT EXISTS`;
- destructive rollback is clearly labeled.

Open concerns:

- guarding only by object name cannot prove equivalent definition;
- existing view columns/types cannot always be changed by `CREATE OR REPLACE`;
- existing function return type can block replacement;
- `pgcrypto`/`pg_trgm` may already exist in a different schema;
- rollback cannot reconstruct pre-existing object definitions/owners/grants;
- `003` revokes grants on private tables but rollback does not restore a captured
  pre-apply grant state;
- no dependency/lock/statement-timeout check exists.

## Findings

## W3A-002 — Projection Trigger Breaks Current Mobile Approval Paths

**Severity:** High  
**Area:** SQL / Architecture  
**Location:** `database/001-public-report-projection.sql`; mobile `src/services/report.service.ts`; synced approval/admin-create functions  
**Evidence:** The trigger requires public category/location/treatment when entering approved. Current admin approval passes only report ID/status/note, and admin-created reports insert approved without the new fields.  
**Impact:** Applying the first proposal file would make core mobile admin approval and walk-in report creation fail.  
**Recommendation:** Do not apply. Design and regression-test an atomic mobile moderation RPC/UI before revising the trigger. This is a separate mobile/backend change requiring explicit permission.  
**Required Before W4:** Yes

## W3A-003 — Preflight, Compatibility, and Rollback Coverage Is Incomplete

**Severity:** Medium  
**Area:** SQL  
**Location:** `database/PRE_APPLY_CHECKS.sql`, all proposal files, `database/ROLLBACK.sql`  
**Evidence:** Preflight does not inventory constraint definitions, functions, triggers, owners, column privileges, extensions, dependencies, RLS definitions, or storage; rollback drops/revokes without a restoration snapshot.  
**Impact:** An apply may collide with remote objects or an attempted rollback may lose data/security state and fail to restore the exact baseline.  
**Recommendation:** Expand read-only preflight, capture schema/data/grants, verify signatures/dependency order, and rehearse a staged rollback before requesting apply permission.  
**Required Before W4:** Yes

## Apply Decision

```text
SQL proposal safe for apply: NO
PRE_APPLY_CHECKS run remotely: NO
Rollback run: NO
Remote schema changed: NO
```
