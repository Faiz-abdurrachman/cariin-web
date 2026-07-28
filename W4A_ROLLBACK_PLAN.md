# W4A Rollback Plan — Cari.In

> Design only — no rollback was run  
> Current `database/ROLLBACK.sql`: **NOT READY / DESTRUCTIVE**  
> Remote state changed in W4A: **No**

## Rollback objective

The primary rollback objective is containment of public exposure while
preserving moderated/private data. It is not automatic deletion of every new
column.

The safest default is a forward-disable rollback:

```text
revoke public access
→ disable web data service
→ preserve additive data for investigation/forward fix
```

Do not describe the future migration as fully reversible.

## Current rollback gaps

The existing local `database/ROLLBACK.sql`:

- drops all eight public columns and their moderation/backfill data;
- may drop same-name objects that existed before the migration;
- cannot restore prior function/view/trigger definitions;
- cannot restore owners, table/column/routine/default ACLs, or RLS policies;
- cannot restore mobile RPC compatibility or an already distributed mobile app;
- does not restore storage configuration, objects, derivatives, or CDN caches;
- cannot reverse public URLs already indexed, shared, or cached;
- does not account for conversation/message cascades or notifications;
- does not prove extension/dependency restoration.

It remains a destructive proposal and must not be run casually.

## Required backup and restore artifacts

Before any future apply, capture in restricted storage:

| Artifact | Purpose |
|---|---|
| Schema-only backup | Exact tables, views, functions, triggers, constraints, indexes |
| `reports` and dependent-data backup | Preserve source, moderation state, and cascade-sensitive rows |
| `pg_get_functiondef`/view definitions | Restore replaced routines/views exactly |
| Object owners | Restore execution/security semantics |
| Table, column, routine, and default ACLs | Restore exact reachability |
| RLS flags and policy definitions | Restore row boundary |
| Extension schema/version | Avoid namespace/function resolution drift |
| Public-ID/moderation mapping | Preserve manual privacy work |
| Storage bucket config/policies | Restore private/public object boundary |
| Restricted object manifest and backup policy | Identify derivative/source cleanup/restoration |
| Mobile/RPC version matrix | Select a compatible application boundary |
| Environment ID, timestamp, checksums | Prevent restoring to the wrong target |
| Staging restore log | Evidence that recovery actually works |

Do not place raw rows, private object URLs, credentials, user identities, or
sensitive function output in public Markdown.

## Rollback levels

### Level 1 — Emergency public containment

Use for suspected raw/private exposure, moderation bypass, bad view definition,
or takedown failure.

1. Revoke anon SELECT on `public_reports`.
2. Revoke anon EXECUTE on public stats.
3. Disable the web data service/feature and return explicit unavailable state.
4. Purge web/API/page/search/sitemap/metadata caches.
5. Disable/delete exposed derivatives as required by incident response.
6. Confirm anon cannot read raw tables or call mutation routines.
7. Preserve minimal restricted evidence and investigate.

This level does not restore legacy mobile writes and does not drop data.

### Level 2 — Compatibility rollback

Only after Level 1 proves the public projection is unreachable:

1. Select the mobile version/RPC contract to support.
2. Assemble one exact compatibility checkpoint containing the matching prior
   function bodies/owners, routine and table/column ACLs, RLS flags/policies,
   triggers, and constraints from captured artifacts.
3. Validate that complete set in staging; do not restore RPC grants or direct DML
   ahead of the policies/triggers/constraints they require.
4. Restore the checkpoint atomically in one transaction where PostgreSQL permits;
   coordinate any non-transactional object separately while writes remain off.
5. Restore legacy direct writes only if unavoidable and explicitly authorized.
6. Run mobile create/edit/delete/approve/reject/resolve/walk-in and role tests.
7. Re-run anon raw-table denial tests.
8. Keep public web disabled until the hardened write boundary is restored.

Restoring broad authenticated writes while anon projection access remains active
is prohibited.

### Level 3 — Object/schema restoration

Prefer a forward fix and preserve additive columns. If exact object rollback is
required:

1. export new moderation/publication data first;
2. identify objects proven to be created or replaced by the approved migration;
3. restore only remaining schema objects not already restored by the Level 2
   compatibility checkpoint, in captured dependency order;
4. remove only new objects that are safe to remove;
5. retain additive columns unless their deletion has separate approval;
6. validate constraints, function signatures, and mobile behavior;
7. verify no anon raw/private access exists.

`CREATE OR REPLACE` does not imply rollback knows the previous definition.
Captured object identity and definitions are mandatory.

### Level 4 — Destructive data cleanup

Dropping columns/tables, hard-deleting reports, deleting source/derivative
objects, or undoing real status history requires separate explicit approval.

Before destructive cleanup:

- confirm legal/product retention behavior;
- inspect conversation/message/notification dependencies;
- export moderation history that must be retained;
- verify object backups and restoration limits;
- define exactly which identifiers/content must remain taken down.

Destructive cleanup is not a routine rollback step.

## Rollback order by object area

| Area | Containment/restore order | Verification |
|---|---|---|
| Anon projection | Revoke view/stats first | Anon raw/view/RPC denial |
| Web service | Switch to explicit unavailable | No raw or fixture fallback |
| Public view | Restore prior definition or remove only after grant revoke | Exact 13-field/no-row exposure tests |
| Stats function | Revoke, restore definition/owner/grant | Counts inaccessible or correct |
| Mutation RPCs | Restore exact definitions/grants after public disable | Mobile and role tests |
| Table DML grants | Restore only if approved/needed | Public remains disabled; owner/non-owner tests |
| RLS policies | Restore captured definitions/flags | Row-positive and negative tests |
| Triggers/constraints | Restore in dependency order | Writes behave as selected mobile contract |
| Indexes | Drop only proven new index; recreate prior definition as needed | Valid/ready flags and query behavior |
| Public columns | Preserve by default | No public grants; data retained |
| Storage | Disable derivative access, restore policy/config/object as possible | Old/public/source URL tests |
| Cache/SEO | Purge independently | Detail/list/sitemap/OG no stale content |

## Data that cannot be cleanly rolled back

- public IDs/content already shared, indexed, or cached externally;
- notifications already delivered;
- mobile versions already distributed;
- deleted storage objects without a verified backup;
- real status and publication timestamps representing user/admin actions;
- conversations/messages removed through cascade;
- manual moderation work lost by dropping columns;
- privacy takedowns that must remain unavailable even if old state is restored;
- external browser, social, search, and CDN caches outside immediate control.

Rollback must not republish a privacy incident merely to recreate a prior
technical state.

## Storage and media rollback

Database and Storage/CDN are separate systems; no SQL rollback can restore their
state atomically.

For a bad public-media release:

1. make the report/view unavailable first;
2. remove or disable the derivative;
3. purge CDN and web metadata/cache;
4. verify the old URL and guessed paths;
5. preserve the private source only according to retention policy;
6. record/retry cleanup failures without exposing the path in public logs.

The same containment applies to a natural 90/30-day expiry: if a public
derivative remains reachable after its row leaves the projection, disable media
or the entire public surface and verify the old URL is gone. A known public
source URL may be retained only after the source bucket has been hardened and
denial-tested.

For a failed source-bucket hardening rollout, do not simply make the bucket
public again while the web is active. Disable public web/media first, restore the
compatible mobile access method, and repeat source URL denial tests.

## Mobile rollback constraints

- new mobile clients may call new RPCs that an old database lacks;
- old clients may depend on direct DML that the hardened database revokes;
- app-store/device rollout cannot be atomically rolled back with SQL;
- `archived` support cannot be removed while archived rows are returned;
- moderation UI payloads and function signatures must match during every phase.

The release plan must define minimum supported mobile version, compatibility
window, clear errors, and an emergency public-disable switch before apply.

## Rollback triggers

Invoke containment review for:

- any anon raw/private access;
- any owner self-approval/protected-column update;
- approved unmoderated source edit;
- current mobile create/approval/walk-in regression;
- public payload outside the 13-field allowlist;
- hidden/source/invalid derivative URL exposure;
- failed visibility boundaries;
- expired derivative/source URL still reachable or mobile/web expiry divergence;
- duplicate/incorrect notifications or status race;
- inability to take down content within the five-minute target;
- unrecoverable backup/restore mismatch.

## Rollback test plan

Before production permission:

1. apply the exact candidate migration to approved staging;
2. create synthetic moderated/source rows and dependencies;
3. perform Level 1 containment and prove immediate denial;
4. restore the prior RPC/grant/RLS baseline from captured artifacts;
5. run old/new mobile compatibility smoke tests as planned;
6. restore/disable storage and verify source/derivative access;
7. confirm moderation data is preserved after the preferred forward-disable path;
8. rehearse destructive cleanup only on disposable synthetic data;
9. document limitations and recovery time.

## Rollback authorization gates

| Action | Required authorization |
|---|---|
| Revoke public access during incident | Pre-approved emergency containment path |
| Disable web data service | Pre-approved emergency containment path |
| Restore old RPC/grants/direct writes | Explicit compatibility rollback approval |
| Restore policies/triggers/functions | Approved exact restore plan |
| Drop public columns/table | Separate destructive approval |
| Hard-delete reports/dependencies | Separate retention/data-loss approval |
| Delete source/derivative objects | Explicit scoped storage/takedown authority |

## Current verdict

```text
Containment-first rollback design: documented
Exact restore artifacts captured: NO — requires authorized preflight
Staging rehearsal: NO
Current ROLLBACK.sql safe to run: NO
Remote rollback performed: NO
```
