# Web MVP Live Sync Runbook

Status: **local implementation complete; remote apply not authorized**.

## Outcome

The bridge keeps the installed mobile application unchanged while making an
admin approval publish a minimum-safe, immutable web snapshot:

```text
mobile pending report
  → existing admin update_report_status(..., 'approved', ...)
  → database trigger
  → cariin_web_private.public_report_publications
  → public.public_reports (13-field allowlist)
  → Next.js dashboard/detail through anon key
```

No polling, duplicate database, service-role key, or mobile source change is
required. The web service is already dynamic and reads the view on every page
request, so a newly approved report appears after refresh.

## Presentation-safe publication policy

| Source value | Web publication |
|---|---|
| Raw UUID, owner/profile, reporter identity | Never exposed |
| `type` | Snapshotted on approval |
| `title` | Snapshotted; email/phone/NIM-shaped titles become a generic category title |
| Mobile category | Mapped to the frozen web category enum |
| Raw location | Reduced to a general campus-area label and location type |
| `event_time` | Reduced to an Asia/Jakarta date only |
| Raw description | Not published in the bridge (`NULL`) |
| Source photo | Always hidden; no URL is copied |
| Custody point/admin note | Never copied |
| `published_at` | Set when the approval snapshot is created |
| Resolve transition | Updates only public status/resolved time; approved snapshot is retained |

Owner edits after approval do not mutate the web snapshot. A later admin
reapproval replaces the snapshot. Delete of the source report cascades to its
publication so the web cannot retain an orphan.

## Compatibility and hardening

- Student `pending` inserts remain compatible.
- Existing mobile admin approval and rejection RPC calls remain unchanged.
- Existing admin walk-in creation remains compatible and immediately snapshots
  because it inserts an approved row as an admin.
- Existing owner resolve remains compatible.
- Non-admin attempts to assign approved/resolved, admin notes, owner identity,
  or walk-in identity fields are rejected by a database trigger.
- Anonymous access to raw reports/profiles/chat/notifications is revoked.
- Anonymous access is limited to `SELECT public.public_reports` and
  `EXECUTE public.get_public_stats()`.

This is a deliberately narrow presentation bridge, not the final W4A moderation
workflow. It does not publish descriptions or photos and does not claim to close
future media, archive, takedown, or full moderation-product work.

## Files and order

1. `database/004-web-mvp-live-sync-preflight.sql` — read-only schema/data-shape
   inspection.
2. `database/004-web-mvp-live-sync.sql` — one transactional standalone apply.
3. `database/004-web-mvp-live-sync-verification.sql` — read-only post-apply
   contract/grant/count verification.
4. `database/004-web-mvp-live-sync-rollback.sql` — destructive rollback;
   separate permission required.

The historical 001/002/003 proposal remains not ready and must not be combined
with 004. The bridge creates its own private table, triggers, view, indexes, and
grants.

## Remote apply gate

Before any remote mutation:

1. Run the preflight in Supabase SQL Editor and retain the result.
2. Confirm all expected `reports` columns and mobile functions exist.
3. Confirm unknown visible types/categories and blank approved titles are zero.
4. Confirm `public.public_reports`, `get_public_stats`, and the bridge table do
   not predate this migration, or stop for conflict review.
5. Create a Supabase backup/restore point.
6. Obtain explicit approval for the exact 004 apply.
7. Apply the migration once in SQL Editor.
8. Run the verification file and review every expected boolean/count.
9. Approve one disposable pending report in mobile, refresh `/laporan`, open its
   detail, resolve it, and verify the public status change.
10. Verify anon raw-table access remains denied before using the site in the
    presentation.

## Expected presentation behavior

- Existing approved and resolved reports are backfilled once using the minimum
  publication policy above.
- Future admin approvals appear automatically after a web refresh.
- Owner edits after approval stay private and do not silently rewrite the web.
- Rejected/pending rows are absent.
- Photos and descriptions remain hidden until a separately reviewed moderation
  release exists.

## Rollback limitation

Rollback removes the public view, stats function, bridge triggers, and the
dedicated private publication schema. It permanently deletes generated public
IDs and snapshots. It does not modify/delete source `reports`, mobile functions,
profiles, conversations, messages, notifications, or storage objects.
