# Database Proposal — Cari.In Web

Status seluruh file di direktori ini: **NOT APPLIED**.

## Web MVP presentation bridge (004)

`004-web-mvp-live-sync.sql` is a new standalone compatibility candidate. It
does not change mobile source or replace mobile RPC signatures. Instead, an
admin approval snapshots a minimum-safe publication into the dedicated
`cariin_web_private` schema and exposes only the frozen 13-field view.

The bridge exists because the Web MVP now needs same-database presentation data
without making raw `reports` anonymous or applying the incompatible historical
approval trigger. It deliberately publishes no raw description or photo and
reduces location to a general campus label.

Apply package:

1. `004-web-mvp-live-sync-preflight.sql` (read-only);
2. `004-web-mvp-live-sync.sql` (transactional mutation; explicit permission);
3. `004-web-mvp-live-sync-verification.sql` (read-only);
4. `004-web-mvp-live-sync-rollback.sql` (destructive; separate permission).

Do not apply 001/002/003 together with 004. See
`../WEB_MVP_LIVE_SYNC_RUNBOOK.md` and ADR-009.

Proposal ini menambahkan field publik secara additive ke `public.reports`, membuat view allowlist `public.public_reports`, statistik agregat, indeks pencarian/filter, dan grant minimum untuk role `anon`. Tidak ada file yang dijalankan ke remote pada Sprint W3.

## Historical W3 review order — superseded for apply

The sequence below records the W3 proposal. `PRE_APPLY_CHECKS.sql` by itself is
not sufficient for the W4A threat model and must not be treated as current apply
authorization. The future read-only preflight is the expanded proposal in
`../W4A_MIGRATION_PLAN.md`, and even that may run only after separate permission.

1. Jalankan `PRE_APPLY_CHECKS.sql` secara read-only pada environment yang disetujui.
2. Review dampak mobile, khususnya admin approval dan dukungan status `archived`.
3. Update alur moderasi mobile agar seluruh public field tersedia sebelum approval.
4. Review `001-public-report-projection.sql` dan lakukan manual privacy backfill.
5. Review `002-public-report-indexes.sql` dengan `EXPLAIN` pada data non-production.
6. Review `003-public-report-security.sql` dan jalankan negative grant/RLS tests.
7. Apply hanya setelah izin eksplisit user, backup, serta rollback drill.

`ROLLBACK.sql` bersifat destruktif karena menghapus kolom dan data backfill. File tersebut hanya proposal dan tidak boleh dijalankan tanpa izin terpisah.

## Important boundaries

- View memakai allowlist 13 field dari W2 freeze.
- View default berjalan dengan privilege owner dan `security_barrier`; `anon` tidak diberi akses ke raw `reports`. Mengubah view menjadi `security_invoker` tanpa merancang policy/grant baru akan memutus akses atau membuka boundary yang salah.
- `photo_treatment = hidden` selalu menghasilkan `public_photo_url = NULL`.
- Tanggal kejadian diturunkan ke date-only dengan zona `Asia/Jakarta`.
- Approved tampil maksimal 90 hari; resolved maksimal 30 hari.
- Trigger approval tidak boleh diaktifkan sebelum admin mobile mengirim public fields yang sudah dimoderasi.
- Archive cron sengaja tidak termasuk proposal W3 dan menunggu mobile mendukung `archived`.
- Source bucket hardening dan pembuatan bucket derivative memerlukan change set serta izin tersendiri.

## Backfill policy

Backfill `published_at` dan field publik dilakukan manual bersamaan dengan privacy review. Keputusan `created_at` sebagai backfill otomatis sudah superseded oleh `W2_SPEC_FREEZE.md`.

## W4A design status

W4A completed a documentation-only moderation design review. No SQL file in this
directory was modified or executed, and no remote preflight was run.

The historical W3 proposal remains:

```text
NOT APPLIED
NOT READY FOR APPLY
```

The design package recommends, subject to explicit user approval:

- hardening the current same-row hybrid rather than adding a publication or
  revision table;
- revoking authenticated direct report INSERT/UPDATE/DELETE and moving all
  business mutations behind narrow RPCs;
- changing an approved owner content edit atomically to pending;
- making admin approval and walk-in creation write the complete moderated public
  payload atomically;
- retiring generic/duplicate transition RPCs after coordinated mobile rollout;
- using only approved/hidden operational media until permanent blur is verified;
- granting anon projection access only after the legacy write boundary is gone
  and negative role tests pass;
- treating public removal as takedown/archive before any physical purge.

See:

- `../W4A_MODERATION_ARCHITECTURE.md`
- `../W4A_COLUMN_PRIVILEGE_MATRIX.md`
- `../W4A_STATUS_TRANSITION_MATRIX.md`
- `../W4A_MOBILE_COMPATIBILITY_PLAN.md`
- `../W4A_NEGATIVE_TEST_PLAN.md`
- `../W4A_MIGRATION_PLAN.md`
- `../W4A_ROLLBACK_PLAN.md`
- `../W4A_DECISION_LOG.md`

### Revised future review order

1. Obtain user approval for the W4A recommendations and exact RPC/mobile
   contracts.
2. Revise the SQL implementation locally; do not apply the current files as-is.
3. Implement/test mobile moderation, mutation, delete/takedown, and archived
   compatibility in an authorized sprint.
4. Obtain separate permission for the read-only remote preflight proposed in
   `W4A_MIGRATION_PLAN.md`.
5. Capture and rehearse exact backup/restore state in approved staging.
6. Stop and obtain separate explicit permission for the exact remote migration
   changes; preflight/design approval does not authorize mutation.
7. Revoke legacy broad writes and pass anon/owner/non-owner/admin negative tests.
8. Perform manual privacy backfill and verified derivative/storage work.
9. Create/test the projection without anon grants.
10. Request a separate explicit public/anon activation permission; grant anon
    access last.

W3A-001 and W3A-002 both remain **Open / Not Implemented**. Their design
disposition is **Needs User Approval**.

The local 004 bridge provides a narrower presentation compatibility path. It
does not mark either broader W3A finding closed until a remote apply and role
verification pass.
