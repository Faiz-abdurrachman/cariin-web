# W4A Status Transition Matrix — Cari.In

> Documentation only — no SQL or mobile implementation  
> Recommendation status: **Needs User Approval**

## Frozen status model

The only allowed values of `reports.status` are:

```text
pending
approved
resolved
rejected
archived
```

W4A does not introduce `draft`, `needs_review`, `revision_pending`, or any other
report status. A future revision workflow must keep its state separate and pass a
change request.

Public DTO status remains only:

```text
approved | resolved
```

## Recommended actor/action matrix

`Allowed` describes the recommended final RPC boundary, not current remote
behavior.

| Actor | Current status | Action | Next status | Allowed | Public effect |
|---|---|---|---|:---:|---|
| Student | None | Submit report | `pending` | Yes | Never public |
| Admin | None | Create complete moderated walk-in report | `approved` | Yes | Appears after atomic validation |
| Admin legacy client | None | Create walk-in without moderation payload | `pending` or fail closed during rollout | Temporary only | Never public |
| Student owner | `pending` | Edit allowed source fields | `pending` | Yes | None |
| Student owner | `approved` | Edit any allowed source field, including `custody_point` | `pending` | Yes | Removed atomically; custody is still shared by current mobile raw reads |
| Student owner | `resolved` | Edit content | `resolved` | No | No change |
| Student owner | `rejected` | Edit content | `rejected` | No | No change |
| Student owner | `archived` | Edit content | `archived` | No | No change |
| Admin | `pending` | Edit source/private moderation draft | `pending` | Yes | None |
| Admin | `pending` | Approve complete reviewed payload | `approved` | Yes | New publication |
| Admin | `pending` | Reject with nonblank reason | `rejected` | Yes | Never public |
| Admin | `approved` | Approve again | `approved` | No | No duplicate publication |
| Admin | `approved` | Edit source plus complete moderated payload | `approved` | Yes | Atomic replacement; preserve original `published_at` |
| Admin | `approved` | Edit source without matching moderation payload | `approved` | No | No partial public update |
| Admin | `resolved` | Edit content/publication | `resolved` | No by default | Use takedown or separate approved workflow |
| Admin | `rejected` | Edit content/publication | `rejected` | No by default | No change |
| Admin | `archived` | Edit content/publication | `archived` | No by default | No change |
| Student owner | `approved` | Mark own report resolved | `resolved` | Yes | Remains public for 30-day window |
| Admin | `approved` | Resolve report | `resolved` | Yes | Remains public for 30-day window |
| Any actor | non-`approved` | Resolve | Unchanged | No | No change |
| Admin | `approved` | Takedown/archive | `archived` | Yes | Removed immediately |
| Admin | `resolved` | Takedown/archive | `archived` | Yes | Removed immediately |
| Student owner | `approved` | Withdraw/delete public report | `archived` | Recommended | Removed immediately |
| Student owner | `resolved` | Withdraw/delete public report | `archived` | Recommended | Removed immediately |
| Student owner | `pending` | Delete private report | Physical delete | Conditional | No public row |
| Student owner | `rejected` | Delete private report | Physical delete | Conditional | No public row |
| Student owner | `archived` | Delete again | `archived` | No ordinary UI action | Already non-public; maintenance purge only |
| Admin | `pending` | Delete from review UI | `pending` | No | Reject or use separately authorized maintenance purge |
| Admin | `rejected`/`archived` | Delete from review UI | Unchanged | No | Separately authorized retention purge only |
| Admin | Any | Routine hard delete | N/A | No | Use archive/takedown by default |
| Retention operator | `archived` | Physical purge | Row removed | Separate approval | Already non-public |

Conditional physical delete requires a retention decision, dependency check, and
reliable source-storage cleanup. `reports` deletion may cascade conversations and
messages, so it is not treated as an ordinary UI action.

## Owner approved-edit decision

### Options considered

| Option | UX | Security | Complexity | Decision |
|---|---|---|---|---|
| A — Approved edit becomes pending | Temporary public downtime | Strong and easy to reason about | Low–medium | **Recommended** |
| B — Keep old approved version and create pending revision | Best continuity | Strong | High; needs revision storage/state/UI | Deferred |
| C — Prohibit all approved edits | Predictable but restrictive | Strong | Low | Not recommended |

Option A is proportional to the current campus MVP. It uses only frozen statuses
and the existing same-row proposal.

## Owner field-effect matrix

| Field | Owner edit allowed | Public effect when current status is approved | Moderation required | Status result |
|---|:---:|---|:---:|---|
| `type` | Yes, RPC only | Public type could change | Yes | `pending` |
| `title` | Yes, RPC only | Public title could contain new PII/content | Yes | `pending` |
| `description` | Yes, RPC only | Public description snapshot may be stale | Yes | `pending` |
| `category` | Yes, RPC only | Public taxonomy mapping may be stale | Yes | `pending` |
| `location` | Yes, RPC only | General public location must be reviewed again | Yes | `pending` |
| `photo_url` | Dedicated replacement path | Old derivative is no longer current | Yes | `pending` |
| `event_time` | Yes, RPC only | Derived public event date changes | Yes | `pending` |
| `custody_point` | Yes, RPC only | Current authenticated mobile readers can observe the raw change | Yes while that read boundary remains | `pending` |
| `id` | No | N/A | N/A | Unchanged |
| `user_id` | No | Ownership protection | N/A | Unchanged |
| `status` | No generic edit | Business transition only | N/A | Action-specific |
| `admin_note` | No | Private admin content | N/A | Unchanged |
| `created_by_admin` | No | Protected provenance | N/A | Unchanged |
| reporter identity fields | No | Private identity | N/A | Unchanged |
| `resolved_at` | No | Public lifecycle | N/A | Resolve RPC only |
| `created_at`, `updated_at` | No | System integrity | N/A | DB/trigger only |
| all eight W3 public/publication fields | No | Direct publication integrity | Admin moderation | Approval/takedown only |

All allowed source edits on an approved report follow `approved → pending`.
The custody-only exception is deferred unless a separate mobile read-boundary
change proves it is no longer shared and receives user approval.

## Transition invariants

### Submit

- DB derives `user_id = auth.uid()`;
- DB sets `pending` regardless of client input;
- no public/publication field is accepted from a student;
- insert and source upload compensation are explicitly handled.

### Approved owner edit

- row is locked;
- owner and `updated_at` are checked;
- source edit and demotion are atomic;
- `published_at` becomes null;
- `public_id` remains immutable;
- no public view row exists after commit;
- next approval overwrites every public field.

### Approval

- current status must be pending;
- admin preview version must match the locked row;
- all required moderated fields are nonblank and valid;
- media invariant is valid;
- public ID generation, public payload, status, timestamp, and notification are
  committed together.

### Rejection

- current status must be pending;
- admin reason is nonblank;
- no generic status setter can reject an approved/resolved/archived report;
- notification is atomic with the transition.

### Approved moderator correction

- source and complete corresponding moderated fields change atomically;
- current status remains approved;
- the original `published_at` is preserved so a correction cannot extend the
  90-day publication window;
- a deliberately reopened pending report uses the normal reapproval path and a
  new `published_at`.

### Resolution

- current status must be approved;
- the approved publication must still be inside its 90-day eligibility window;
- owner may resolve only their own row;
- admin uses one canonical admin function;
- `resolved_at` is set exactly once;
- repeated resolution does not create duplicate effects.

### Archive/takedown

- current status must be approved or resolved for a public takedown;
- status changes before storage/cache cleanup;
- public view/detail/stats immediately exclude the row;
- physical purge is a separate retention operation.

## Delete and media-transition matrix

| Scenario | Database/publication action | Storage action | Required verification |
|---|---|---|---|
| Owner deletes pending report | Controlled private delete after dependency decision | Delete own source; compensate/retry on failure | Row and object outcome agree |
| Owner deletes approved report | `approved → archived` | Delete derivative; purge cache; retain/private-source per policy | List/detail/stats gone; old URL handled |
| Owner deletes resolved report | `resolved → archived` | Same | Same |
| Owner deletes rejected report | Conditional private delete only after dependency/retention approval | Source cleanup or compensation | Explicit deleted/denied result |
| Owner deletes archived report | No ordinary action; maintenance purge only | No automatic cleanup | Explicit denial in UI/RPC |
| Admin deletes approved/resolved report | Admin archive/takedown | Admin cleanup workflow | No false-success zero-row result |
| Admin deletes pending/rejected/archived report | Ordinary UI action denied | Retention maintenance only | Buttons hidden and RPC rejects |
| Photo replacement after approval | Source replacement + `approved → pending` | Old derivative takedown; new source private | No automatic new public URL |
| Public snapshot takedown | Projection-ineligible transaction first | Derivative/CDN cleanup second | Five-minute target |
| Derivative cleanup failure | Keep row non-public | Retry/escalate; never fall back to source | Old URL checked explicitly |

Storage and database operations cannot be atomic. Public visibility is always
disabled first.

## Visibility without new status

The view computes visibility independently of status materialization:

| Status | Public eligibility |
|---|---|
| `pending` | Never |
| `approved` | Before 90 days from `published_at` |
| `resolved` | Before 30 days from `resolved_at` |
| `rejected` | Never |
| `archived` | Never |

Archived rows remain available to their owner and admins through the mobile
history/filter behavior frozen in W2, after mobile compatibility is implemented.

No scheduler is run in W4A. The recommended MVP uses the computed windows while
a later approved job may transition expired rows to `archived` after mobile
supports that status.

This computed rule alone covers only the anonymous web projection. Public
activation is gated until the mobile feed and active-count queries enforce the
same windows or expiry is materialized. Approved rows outside the 90-day window
cannot be resolved directly, preventing accidental republication for 30 days.

If an expiring row has a public derivative, an approved cleanup mechanism must
remove it at the boundary and verify the old URL/cache is gone; otherwise the
row must use hidden media.

## Invalid transitions that must fail

- client-selected status on create;
- owner pending/approved direct status update;
- owner self-approval or self-rejection;
- owner mutation of another report;
- owner edit of resolved/rejected/archived content;
- admin approve from approved/rejected/resolved/archived;
- reject without reason or from a non-pending state;
- resolve from a non-approved state;
- direct public-field update by any Data API caller;
- generic status transition outside the matrix;
- use of a sixth report status.

## Current-to-target compatibility warning

Current mobile behavior differs materially:

- owner approved edits remain approved;
- owner delete is offered for all four mobile statuses;
- walk-in creation immediately inserts approved without public fields;
- approval/rejection use generic `update_report_status`;
- mobile does not know `archived`.

The recommended matrix therefore cannot be applied before the coordinated mobile
plan is implemented and tested.
