# W4A Negative Role Test Plan — Cari.In

> Test design only  
> Tests executed against remote: **None**  
> Target boundary: recommended Model A + RPC-only mutations  
> Status: **Needs User Approval / Not Implemented**

## Purpose

These tests prove that the public projection is an allowlisted read surface and
that no caller can bypass moderation through Supabase Data API, RPCs, Storage, or
race conditions.

Passing UI tests is insufficient. Final verification must use real anon and
authenticated JWT roles against an approved local/staging environment. SQL role
impersonation is an additional check, not a substitute for Data API behavior.

## Prerequisites

Create only synthetic fixtures for:

- anonymous client;
- student owner A;
- student non-owner B;
- admin;
- reports in `pending`, `approved`, `resolved`, `rejected`, and `archived`;
- approved visibility just before, exactly at, and after 90 days;
- resolved visibility just before, exactly at, and after 30 days;
- approved, hidden, and attempted blurred media;
- report rows with and without source/derivative photos;
- report rows with dependent conversations/messages for delete tests.

Do not use production user data, service-role credentials in application clients,
or public source-media URLs as test fixtures.

For every denied mutation, capture before/after state and assert:

1. an explicit error or contractually documented zero-row result occurs;
2. the source row is unchanged;
3. notifications are unchanged;
4. public projection and stats are unchanged;
5. storage objects are unchanged.

A PostgREST `0 rows` response is not considered a pass without the before/after
assertions.

## Anonymous tests

| ID | Attempt | Expected result |
|---|---|---|
| ANON-01 | SELECT raw `reports` | Denied |
| ANON-02 | SELECT profiles/conversations/messages/notifications | Denied |
| ANON-03 | INSERT/UPDATE/DELETE raw report | Denied |
| ANON-04 | INSERT/UPDATE/DELETE public view | Denied |
| ANON-05 | Execute owner/admin/moderation RPC | Denied |
| ANON-06 | Execute trigger/helper routine directly | Denied |
| ANON-07 | Read pending/rejected/archived via guessed ID | No row and generic public response |
| ANON-08 | Read expired approved/resolved row | No row |
| ANON-09 | Read public projection | Exactly the frozen 13-field allowlist |
| ANON-10 | Execute public stats | Counts visible view only |
| ANON-11 | Enumerate sequential/raw UUIDs | Raw object remains unreachable |
| ANON-12 | Request hidden/source photo through HTML/JSON/network fallback | No URL/source fallback |

## Student-owner tests

| ID | Attempt | Expected result |
|---|---|---|
| OWN-01 | Direct raw INSERT | Denied by privilege |
| OWN-02 | Submit RPC with another `user_id` | Signature has no owner parameter; request rejected with no row |
| OWN-03 | Submit with approved/resolved/rejected/archived status | Signature has no status parameter; request rejected with no row |
| OWN-04 | Submit admin/publication fields | Rejected with no partial row |
| OWN-05 | Direct table UPDATE, even for source fields | Denied by privilege |
| OWN-06 | Edit own pending through RPC | Allowed source fields only; remains pending |
| OWN-07 | Edit `status`, owner, admin, reporter, timestamps, resolved/public fields | Rejected |
| OWN-08 | Edit own approved public-impacting field | Source edit and approved-to-pending are atomic; view row disappears |
| OWN-09 | Edit approved `custody_point` only | Entire edit becomes pending while current authenticated mobile reads expose it |
| OWN-10 | Mix custody with another allowed source edit | Entire edit becomes pending |
| OWN-11 | Edit resolved/rejected/archived content | Denied |
| OWN-12 | Resolve own approved through RPC | Allowed; `resolved_at` set atomically |
| OWN-12A | Resolve own approved at/after its 90-day cutoff | Denied; no republication as resolved |
| OWN-13 | Resolve pending/rejected/resolved/archived | Denied |
| OWN-14 | Call admin security-definer RPC | Denied internally; no side effects |
| OWN-15 | Delete own pending through dedicated RPC | Only allowed under approved retention/cascade rule |
| OWN-15A | Delete own rejected through dedicated RPC | Same conditional private-delete rule and explicit result |
| OWN-16 | Direct hard-delete approved/resolved | Denied |
| OWN-17 | Withdraw approved/resolved | Dedicated takedown only; immediately non-public |
| OWN-18 | Replace photo after approval | Becomes pending; old derivative takedown; new source remains private |
| OWN-19 | Choose/set `public_id` or `published_at` | Denied |
| OWN-20 | Set `created_by_admin` or walk-in identity | Denied |
| OWN-21 | Set own or another profile `role = 'admin'`, then call admin RPC | Profile role update denied; admin RPC still internally denies with no side effects |
| OWN-22 | Sign up with user-controlled metadata claiming admin | Profile remains student; only the separately privileged app-metadata invite path can assign admin |

## Student non-owner tests

| ID | Attempt | Expected result |
|---|---|---|
| OTHER-01 | Update another student's report through table | Denied |
| OTHER-02 | Edit another student's report through owner RPC | Denied without existence leakage |
| OTHER-03 | Delete/withdraw another student's report | Denied |
| OTHER-04 | Resolve another student's report | Denied |
| OTHER-05 | Read another private pending/rejected/archived report | Denied under final mobile RLS |
| OTHER-06 | Race ownership spoof with valid report ID | Row and projection unchanged |

Authenticated read access to approved/resolved raw mobile rows is an adjacent
privacy review and must be tested against the separately approved mobile read
contract; it is not silently redefined here.

## Admin tests

| ID | Attempt | Expected result |
|---|---|---|
| ADMIN-01 | Direct table INSERT/UPDATE/DELETE | Denied; business writes use RPC |
| ADMIN-02 | Approve pending with complete moderated payload | Atomic success and one notification |
| ADMIN-03 | Approve with missing/blank category/location | Full rollback |
| ADMIN-04 | Approve invalid type/category/location/status | Full rollback |
| ADMIN-05 | Approve an outdated `updated_at` version | Conflict; no publication |
| ADMIN-06 | Approve approved/rejected/resolved/archived row | Denied |
| ADMIN-07 | Approve hidden media with non-null public URL | Rejected with full rollback; caller must send null URL |
| ADMIN-08 | Approve source/HTTP/wrong-bucket photo URL | Denied |
| ADMIN-09 | Approve approved media without derivative URL | Denied |
| ADMIN-10 | Approve blurred before pipeline gate | Denied |
| ADMIN-11 | Reject pending with nonblank note | Atomic success and one notification |
| ADMIN-12 | Reject blank reason or wrong current status | Denied; no notification |
| ADMIN-13 | Use generic arbitrary status function | Function unreachable/retired |
| ADMIN-14 | Walk-in create with complete source and moderated payload | One atomic approved report |
| ADMIN-15 | Walk-in create with legacy incomplete payload after strict cutover | Rejected with no row; any separately approved rollout wrapper has its own pending-path tests and removal gate |
| ADMIN-16 | Walk-in identity appears in public output | Contract test fails |
| ADMIN-17 | Admin edit approved source without matching moderation | Denied; never silently public |
| ADMIN-18 | Admin edit approved with complete reviewed payload | Atomic replacement; original `published_at` preserved |
| ADMIN-19 | Resolve non-approved, expired-approved, or repeat resolution | Denied; no row/timestamp/notification effect |
| ADMIN-20 | Takedown approved/resolved | Immediately absent from list/detail/stats; cleanup initiated |
| ADMIN-21 | Routine hard delete | Denied; physical purge is separately authorized |
| ADMIN-22 | Delete student report using old owner path | Test exposes old false-success behavior; final path must return explicit result |
| ADMIN-23 | Ordinary delete pending/rejected/archived from review UI or RPC | Action hidden and RPC denied; maintenance purge is separate |

## Public projection contract tests

Every list item must contain exactly:

```text
public_id, type, status, title,
public_category, public_location_label, public_location_type,
event_date, public_description, public_photo_url, photo_treatment,
published_at, resolved_at
```

Detail must contain those same 13 fields and may additionally contain only the
frozen optional `related_reports` array with at most four entries. Each related
entry must independently pass the exact 13-field list schema; unknown detail or
nested fields fail parsing.

Test recursively that payload, related results, metadata, HTML, Open Graph,
sitemap, logs, and errors never include:

- database/user/profile UUIDs;
- email, NIM, phone, reporter identity, faculty, or avatar;
- raw location, raw description, custody point, or admin/private note;
- source photo/path/original filename;
- conversations, messages, notifications, or chat metadata;
- exact event time;
- unknown future columns.

Also test:

- `type` is only lost/found;
- status is only approved/resolved;
- title/location/public text is nonblank and bounded;
- `event_date` is valid date-only Asia/Jakarta output;
- timestamps include offsets;
- public ID is unique, immutable, URL-safe, and 12 characters;
- invalid/not-public identifiers return the same generic response;
- stats equal visible rows and do not count expired/taken-down data.

## Visibility boundary tests

| Case | Expected |
|---|---|
| Approved just before 90 days | Visible |
| Approved exactly at 90 days | Not visible |
| Approved after 90 days | Not visible |
| Resolve an approved row at/after its 90-day cutoff | Denied; must not reappear as resolved |
| Resolved just before 30 days | Visible |
| Resolved exactly at 30 days | Not visible |
| Resolved after 30 days | Not visible |
| Pending/rejected/archived at any age | Not visible |
| Approved with missing required public field | Not visible/approval impossible |
| Approved with null publication timestamp | Not visible/approval impossible |
| Mobile feed/admin active count at each cutoff | Same eligibility result as web, or activation fails |

Use a controlled database clock/fixture timestamps in local/staging tests; do not
make production data time-dependent test fixtures.

## Media tests

- hidden emits a null URL in JSON, HTML, metadata, preload, and network traffic;
- approved URL is HTTPS and restricted to the derivative bucket/path;
- approved without a derivative fails;
- source bucket URL, wrong project host, data URL, HTTP, or arbitrary CDN fails;
- blurred publication fails while the pipeline gate is parked;
- no CSS blur is accepted as privacy processing;
- derivative EXIF/filename/dimension/content checklist passes;
- source bucket becomes inaccessible by guessed/previous URL after hardening;
- no browser/service fallback from derivative to source;
- owner photo replacement makes the report pending before new content can appear;
- old derivative returns 404 after takedown and cache purge;
- derivative for a naturally expired row returns 404 at the visibility boundary;
- if expiry cleanup automation is unavailable, approval is forced to hidden;
- cleanup retry is idempotent and never republishes content.

Database metadata tests cannot prove permanent blur or EXIF removal; inspect the
actual synthetic derivative in an authorized storage test.

## Delete and takedown tests

| Case | Assertions |
|---|---|
| Owner deletes pending | Authorization, dependency/cascade decision, source cleanup outcome, explicit return |
| Owner deletes rejected | Same conditional private-delete and explicit outcome checks |
| Owner deletes approved | No hard delete; archived/taken down first; public surfaces disappear |
| Owner deletes resolved | Same as approved |
| Owner deletes archived | Ordinary action denied; maintenance purge only |
| Admin takedown | Works for student and walk-in rows; no owner-policy false success |
| Admin deletes pending/rejected/archived | Ordinary action denied; UI hidden; maintenance path separate |
| Physical purge | Requires separate role/action and never operates on a public row |
| Conversation dependency | No unnoticed cascade loss |
| Notification reference | No private data leak or misleading live link |
| Cleanup partial failure | Row remains non-public; retry/alert generated |
| Five-minute drill | List, detail, stats, metadata, sitemap, cache, and old media URL verified |

## Atomicity, concurrency, and idempotency

Required race tests:

- owner edit versus admin approval;
- duplicate admin approval;
- approval versus rejection;
- approval versus takedown;
- resolve versus owner edit;
- resolve versus takedown;
- photo replacement versus approval;
- duplicate notification delivery;
- concurrent public ID generation/collision;
- cleanup retry after database success/storage failure;
- client retry after network timeout with an unknown transaction outcome.

No serialized result may leave an approved row containing unreviewed source data,
an incomplete public payload, duplicate notifications, or a public source URL.

## Function and privilege tests

For every security-definer routine verify:

- expected owner and no unsafe `BYPASSRLS` caller assumption;
- empty/fixed `search_path` and fully qualified objects;
- no unintended overload/signature;
- `PUBLIC` and anon cannot execute mutation routines;
- every authenticated caller can physically reach granted admin RPCs, but a
  student is internally denied without side effects;
- every obsolete approve/create-admin/update-admin overload and generic/duplicate
  transition routine is revoked or absent;
- `profiles.role` is not insertable/updatable to admin by a student through
  table, RPC, trigger, or metadata-mass-assignment paths;
- internal owner/admin check still rejects a wrong logical role;
- direct trigger/helper execution is revoked;
- zero/multiple row outcomes fail explicitly;
- returned data contains only fields required by the caller.

Verify effective table, column, schema, sequence, routine, inherited-role, and
default ACLs—not only RLS policies or direct ACL rows.

## Anonymous abuse-control tests

- PostgREST/API maximum-row behavior is measured for direct view access;
- repeated range requests cannot bypass the approved response-size contract;
- separately approved gateway/platform rate limits protect list/detail/stats;
- pagination and tie-breaking remain deterministic under concurrent inserts;
- abuse controls never broaden raw-table or mutation privileges.

## Test layers and execution gates

| Layer | Environment | W4A execution |
|---|---|:---:|
| Documentation/static contract review | Local repository | Completed as design |
| SQL lint/unit/synthetic fixtures | Future local/staging implementation | Not run |
| Data API role matrix | Approved staging | Not run |
| Storage/media test | Approved staging/storage | Not run |
| Mobile device regression | Future compatible mobile build | Not run |
| Production smoke/takedown drill | After explicit apply approval | Not run |

## Pass criteria for the High findings

W3A-001 is not verified until direct authenticated report DML is denied and all
owner/admin negative write tests pass against the applied boundary.

W3A-002 is not verified until current mobile consumers use the new atomic
approval/walk-in contracts and the full mobile regression suite passes.

Design documentation alone cannot mark either finding Closed.
