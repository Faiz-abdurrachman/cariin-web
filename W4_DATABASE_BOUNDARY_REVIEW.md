# W4 Database Boundary Review — Cari.In Web

> Review type: documentation only  
> SQL proposal: **NOT MODIFIED / NOT APPLIED**  
> Remote database and storage: **NOT ACCESSED**

## Current issue

### W3A-001 — Authenticated owner writes can bypass public moderation

Existing `reports_update_self` controls which row an owner may update, but does
not constrain columns or safe status transitions. If the proposed public fields
and owner-executed view were applied unchanged, an authenticated owner could
modify approved source/publication values without a new admin moderation decision.

### W3A-002 — Proposed approval trigger breaks current mobile flows

The proposal requires moderated public fields whenever a row enters `approved`.
Current mobile approval sends only report ID, status, and note. The admin walk-in
RPC also inserts approved rows without the proposed public fields. Applying the
trigger would therefore break both core mobile paths.

## Why SQL is blocked

These findings are coupled. Making the trigger stricter without redesigning
writes breaks mobile; relaxing the trigger permits unreviewed data to feed the
public projection. W4 static UI cannot resolve this by hiding fields in React,
moving code into a Server Component, or falling back to raw reports. The database
write and moderation boundary must be safe before the read view is activated.

## Required design changes

1. Define allowed status transitions for owner and admin roles.
2. Protect `public_id`, publication timestamps, public category/location/
   description, media treatment, and derivative URL from owner-controlled writes.
3. Choose column-level grants plus RLS or an RPC-only write boundary after a full
   privilege matrix review.
4. Define how owner edits to an approved report behave: return to pending, update
   only a private source row, or create a separately moderated public snapshot.
5. Make approval atomic with all required public fields and validation.
6. Add positive and negative role tests for anon, owner, other user, and admin.
7. Expand preflight, backup/grant capture, compatibility checks, and staged
   rollback rehearsal before any apply request.

## Mobile compatibility constraints

- Existing approval currently calls `update_report_status` without public fields.
- Existing admin walk-in creation enters `approved` immediately.
- Owners can edit approved source fields through current mobile behavior.
- Mobile `ReportStatus` does not yet include `archived`.
- Feed, My Posts, admin reports/review/edit, create walk-in, resolve, notification,
  upload, and delete paths require regression/device tests after a design change.
- Source photo hardening cannot precede a compatible signed/private mobile media
  flow.

## Possible options

### Option A — RPC-only moderated writes

Revoke broad table updates and expose narrowly-scoped RPCs for owner edits and
atomic admin approval. This gives the clearest status/column rules, but requires
coordinated mobile service changes and comprehensive RPC role tests.

### Option B — Column grants plus constrained RLS/triggers

Retain direct table operations for approved mobile-editable columns while
revoking all publication fields and enforcing status transitions. This may reduce
mobile changes, but the combined grant/RLS/trigger matrix is easier to misread and
must be tested carefully.

### Option C — Separate moderated projection table

Keep private report editing separate from immutable/moderated publication rows.
This produces a strong boundary and explicit republish workflow, but adds sync,
takedown, reconciliation, and migration complexity and changes the accepted view
architecture.

No option is selected in W4. Selection requires a named database/mobile change
request and explicit user approval.

## Recommended next database-only sprint

Run a dedicated Database & Mobile Moderation Design Sprint before any public-data
connection:

1. Freeze current mobile RPC/direct-write behavior.
2. Produce an owner/admin column and transition matrix.
3. Decide the approved-owner-edit lifecycle and atomic moderation contract.
4. Prototype the chosen approach only in local/synthetic or approved staging data.
5. Update mobile design and regression plan without applying production SQL.
6. Expand preflight/rollback and role-impersonation tests.
7. Request separate permission for mobile changes and, later, for remote apply.

Until that sprint is approved and passes its gates, `getPublicReports()` and
`getPublicReportDetail()` must continue returning the explicit unavailable error.

## W4A design addendum

Sprint W4A has now produced the requested local documentation package. It did
not modify or apply SQL, access the remote database/storage, or change web/mobile
runtime source.

### Recommended target

W4A recommends:

1. **Harden current same-row hybrid model**, retaining the frozen 13-field DTO
   and eight W3 proposal fields.
2. **RPC-only report mutations**, with authenticated direct INSERT/UPDATE/DELETE
   revoked and RLS-governed mobile SELECT retained.
3. Any allowed owner source edit on an approved report, including
   `custody_point`, atomically changes it to `pending` while current mobile raw
   reads can expose that field.
4. Dedicated atomic approval/rejection/resolve actions; retire generic and
   duplicate transition functions after coordinated mobile cutover.
5. Atomic admin walk-in creation with complete source, private identity, and
   moderated public payload.
6. Operational media states `approved | hidden` for MVP, with `blurred` reserved
   and rejected until a permanent derivative workflow is verified.
7. Computed 90/30-day anonymous visibility, gated on matching mobile feed/count
   behavior and expiry-media cleanup; no scheduler is created in W4A.
8. Public delete as archive/takedown first; physical purge is a separate
   retention action because delete can cascade conversations/messages.

These are recommendations, not accepted architecture decisions. Every item that
changes database architecture, mobile contract, write boundary, delete behavior,
media operation, or archive mechanism is **Needs User Approval**.

### W3A High status after design

| Finding | Design disposition | Implementation status |
|---|---|---|
| W3A-001 | Needs User Approval | Open / Not Implemented |
| W3A-002 | Needs User Approval | Open / Not Implemented |

The two Highs now have one concrete design path, but neither is Closed. They
remain implementation blockers until approved SQL/mobile changes are applied and
negative role tests pass.

### W4A documents

- `W4A_MODERATION_ARCHITECTURE.md`
- `W4A_COLUMN_PRIVILEGE_MATRIX.md`
- `W4A_STATUS_TRANSITION_MATRIX.md`
- `W4A_MOBILE_COMPATIBILITY_PLAN.md`
- `W4A_NEGATIVE_TEST_PLAN.md`
- `W4A_MIGRATION_PLAN.md`
- `W4A_ROLLBACK_PLAN.md`
- `W4A_DECISION_LOG.md`

The production service boundary remains unchanged and explicitly unavailable.
