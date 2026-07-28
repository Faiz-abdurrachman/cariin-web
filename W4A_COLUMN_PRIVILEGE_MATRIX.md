# W4A Column Privilege Matrix — Cari.In

> Scope: recommended future boundary; documentation only  
> Remote privilege inspection: **NOT RUN**  
> Design status: **Needs User Approval**  
> Implementation status: **Open / Not Implemented**

## Current known state and preflight unknowns

The local schema snapshot proves that RLS is enabled and defines owner/admin row
policies. It lists report-RPC `EXECUTE` grants, but it does not contain a complete
snapshot of table grants, column grants, default ACLs, function owners, or every
`PUBLIC EXECUTE` privilege.

Current mobile direct `INSERT`, `UPDATE`, and `DELETE` demonstrate that the
`authenticated` role can reach report mutations. The exact breadth of that
remote privilege is deliberately **unknown until an approved preflight**.

Current RLS controls rows only:

- owner insert checks only `user_id = auth.uid()`;
- owner update selects old pending/approved rows but checks only the resulting
  `user_id`;
- owner delete permits own rows regardless of status;
- admin access is a logical profile role, not a separate PostgreSQL role.

The local snapshot's own-profile update policy checks that `role` remains equal
to its stored value, and `handle_new_user` reads privileged app metadata for admin
invites. Those are useful controls but not assumed sufficient: exact effective
profile-column grants, trigger/function ownership, metadata write authority, and
negative self-promotion behavior remain mandatory preflight/staging evidence.

That cannot protect columns or business transitions.

## Recommended object-level matrix

`admin` below means an authenticated user whose profile passes the internal
admin check. It is not a database role and receives no direct table-write grant.

| Object | anon SELECT | authenticated SELECT | authenticated direct DML | Admin operation |
|---|:---:|:---:|:---:|---|
| `public.reports` | No | Yes, only through final mobile RLS | **No INSERT/UPDATE/DELETE** | RPC only |
| `public.public_reports` | Yes | No grant required | No | Read only through public contract if needed |
| `public.profiles` | No public access | Existing scoped mobile read only | Safe profile fields only; `role` never client-writable | Existing/profile RPC only; admin assignment is separately privileged |
| `public.conversations` | No | Participant RLS | Existing chat boundary, outside W4A | Existing chat boundary |
| `public.messages` | No | Participant RLS | Existing chat boundary, outside W4A | Existing chat boundary |
| `public.notifications` | No | Own-row RLS | Existing notification boundary | Existing/admin function internals |
| source storage bucket | No public object access after hardening | Signed/authenticated access by policy | Owner/admin upload through approved flow | Moderation/cleanup workflow |
| derivative bucket | Object URL only for approved derivative | Same public object URL | No client write | Approved moderation/cleanup path |

`service_role` remains a Supabase platform bypass role. It is not granted to or
used by web/mobile clients, is not placed in this repository, and is not the
application authorization model.

The protected `profiles.role` column is an authorization trust root because all
admin RPCs call `is_admin()`. Authorized preflight and negative tests must prove
a student cannot insert/update themselves or anyone else to `admin`; otherwise
the entire admin-RPC design fails closed and cannot activate.

## Recommended `reports` column groups

Direct table writes are revoked for all groups. The matrix describes which RPC
may write a group.

| Column group | Columns | anon | Owner business RPC | Admin business RPC | Public view |
|---|---|---|---|---|---|
| Row identity | `id` | None | Read result only; DB generated | Read result only | Excluded |
| Ownership | `user_id` | None | DB derives `auth.uid()` on create; never update | Walk-in function derives admin; never accepts arbitrary owner | Excluded |
| Direct public-impacting source | `type`, `title`, `event_time` | None | Create/edit allowlist; approved edit demotes | Create/update/approve with moderation validation | `type`, `title`, derived `event_date` |
| Private source requiring re-review | `description`, `category`, `location`, `photo_url` | None | Create/edit allowlist; approved edit demotes | Create/update/moderate | Excluded; reviewed counterparts only |
| Operational but currently shared in mobile | `custody_point` | None | Create/edit allowlist; approved edit demotes while raw mobile feed exposes it | Create/update | Excluded |
| Lifecycle | `status`, `resolved_at` | None | Dedicated resolve/edit/remove actions only | Dedicated approve/reject/resolve/archive actions | Approved/resolved only |
| Admin/private identity | `admin_note`, `created_by_admin`, `reporter_name`, `reporter_nim`, `reporter_faculty` | None | Never | Narrow admin create/update/moderation actions | Excluded |
| System timestamps | `created_at`, `updated_at` | None | Never | Never directly; trigger/function managed | Excluded |
| Public identity | `public_id` | None | Never | Approval generates/preserves | Included |
| Moderated taxonomy/location | `public_category`, `public_location_label`, `public_location_type` | None | Never | Approval/update moderation only | Included |
| Moderated text/media | `public_description`, `public_photo_url`, `photo_treatment` | None | Never | Approval/takedown only | Included with media invariant |
| Publication time | `published_at` | None | Never | Approval/demotion/takedown function only | Included |

No `public_title`, `public_status`, `media_visibility`, or `archived_at` column is
assumed. The approved row locks `title`, `type`, `event_time`, lifecycle fields,
and all eight W3 proposal fields against direct owner writes.

## Recommended routine reachability and authorization matrix

Names are conceptual final canonical names. Exact signatures require user
approval and an SQL design/implementation sprint.

| RPC/function | anon ACL | authenticated ACL | Student business authorization | Admin business authorization | Rules |
|---|:---:|:---:|---|---|---|
| `get_public_stats` | Execute | Optional | Public aggregate only | Public aggregate only | Counts eligible view only |
| `submit_report` | No | Execute | Allowed for own new row | Reuse only if deliberately supported | Owner/status derived internally |
| `edit_own_report` | No | Execute | Own eligible row only | No admin reuse; internal path rejects | Field allowlist and transition rule |
| `remove_own_report` | No | Execute | Own eligible row/action only | No admin reuse; internal path rejects | Private delete or public takedown |
| `mark_report_resolved` | No | Execute | Own eligible approved row only | No admin reuse; internal path rejects | In-window approved to resolved only |
| `approve_report` | No | Execute | **Reachable; internally denied** | Allowed | Admin check, pending-only, complete payload |
| `reject_report` | No | Execute | **Reachable; internally denied** | Allowed | Admin check, pending-only, note required |
| `create_admin_report` | No | Execute | **Reachable; internally denied** | Allowed | Atomic source + publication |
| `update_admin_report` | No | Execute | **Reachable; internally denied** | Allowed | Atomic source/moderated update |
| `admin_mark_report_resolved` | No | Execute | **Reachable; internally denied** | Allowed | In-window approved to resolved only |
| `admin_archive_report` | No | Execute | **Reachable; internally denied** | Allowed | Explicit takedown |
| obsolete `approve_report`/`create_admin_report`/`update_admin_report` overloads | No | **Revoked/dropped** | Unreachable | Unreachable | No incomplete legacy signature remains |
| `update_report_status` legacy | No | **Revoked/retired** | Unreachable | Unreachable | Generic transition prohibited |
| `admin_resolve_report` duplicate | No | **Revoked/retired** | Unreachable | Unreachable | One canonical resolve function |
| trigger/helper routines | No | No direct execute | Unreachable | Unreachable | Trigger/internal invocation only |

PostgreSQL does not support function execution grants based on a profile-table
role. Student and admin JWTs both assume `authenticated`, so every admin function
granted to that role is physically callable by a student. Every security-definer
admin RPC must reject non-admins internally without side effects or existence
leakage; a `No` business decision cannot be represented as a different ACL.

## RLS design

### Read policies retained for mobile compatibility

Conceptual policies:

| Actor/read case | Row condition |
|---|---|
| Owner history | `user_id = auth.uid()` for all five frozen statuses |
| Authenticated mobile feed | Approved within 90 days of `published_at`, or resolved within 30 days of `resolved_at` |
| Admin | internal `is_admin()` check |

Exact selected columns and profile embeds are outside the two High write findings
and require a separate mobile read-boundary review. W4A does not silently change
which raw columns authenticated mobile may select, but matching the frozen
90/30-day feed/count windows is an activation compatibility requirement.

### Direct write policies

After table-level and explicit column-level DML privileges—including reachability
through `PUBLIC` or inherited roles—are revoked, direct Data API writes fail
before RLS can be used as a business boundary. Policies should still fail closed
for direct invoker access and must not recreate broad `WITH CHECK` behavior.

Security-definer RPCs may bypass RLS depending on owner and `FORCE RLS` state;
they must never treat RLS as internal authorization. They explicitly lock/select
the target row and validate:

- `auth.uid()` exists;
- owner or admin authorization;
- current status;
- allowed next status;
- expected `updated_at` for review-sensitive actions;
- allowed fields and invariant combinations.

## Function hardening rules

Every report mutation routine must:

1. use a controlled owner role that does not belong to anon/authenticated;
2. set an empty or fixed safe `search_path`;
3. schema-qualify tables, functions, extensions, and operators where needed;
4. revoke default `EXECUTE` from `PUBLIC` before granting a caller role;
5. never accept trusted identity/status/timestamps from an owner client;
6. check admin/ownership internally;
7. lock rows for state transitions;
8. fail on zero/multiple rows and return an explicit typed outcome;
9. write row state and notifications in one transaction;
10. avoid returning private fields not required by the caller.

`FORCE ROW LEVEL SECURITY`, function owner, default ACL, and `BYPASSRLS` effects
must be evaluated in authorized preflight/staging. They are not assumed from the
local snapshot.

## Column-grant alternative

An alternative would revoke table UPDATE and grant selected source columns to
`authenticated`, while protecting publication columns and using triggers for
status transitions.

It is not recommended because:

- student and admin share `authenticated`;
- allowed fields depend on owner/admin role and report status;
- an approved edit may require a multi-column atomic status transition;
- delete, resolve, approval, media, and notifications remain business actions;
- the combined grants/RLS/triggers matrix is harder to audit and test.

RPC-only mutations create one reviewable boundary and produce clearer public
errors for mobile.

## Direct API abuse cases closed by this design

| Attempt through Supabase REST/Data API | Expected result |
|---|---|
| Owner direct INSERT with `status='approved'` | Privilege denied |
| Owner direct UPDATE of source/public/admin/status fields | Privilege denied |
| Owner changes `user_id`, raw ID, public ID, or timestamps | Privilege denied |
| Owner direct DELETE of public report | Privilege denied |
| Non-owner mutates another row | Privilege/RPC authorization denied |
| Student calls admin RPC | Internal admin check rejects; no side effects |
| Student changes `profiles.role` then calls admin RPC | Role mutation denied; RPC still rejects |
| Anonymous calls report mutation or raw SELECT | Privilege denied |
| Admin uses generic arbitrary status setter | Function retired/revoked |

## Migration invariant

```text
Never permit both:

1. anon can read the public projection; and
2. legacy authenticated broad writes remain reachable.
```

Anon view/stat grants are the final activation step. In rollback, those grants
are revoked first before any legacy mobile write path could be restored.

## Approval and verification gates

This matrix becomes an approved target only after the user approves:

- RPC-only report mutation;
- exact RPC signatures and return shapes;
- owner approved-edit behavior;
- admin walk-in/approval payloads;
- delete/takedown behavior;
- the coordinated mobile cutover.

It becomes implemented only after revised SQL/mobile code exists. It becomes
verified only after Data API tests under anon, owner, non-owner, and admin roles
prove both allowed operations and denied side effects.
