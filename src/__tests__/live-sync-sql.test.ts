import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

function readDatabaseFile(name: string): string {
  return readFileSync(join(process.cwd(), "database", name), "utf8");
}

const migration = readDatabaseFile("004-web-mvp-live-sync.sql");
const preflight = readDatabaseFile("004-web-mvp-live-sync-preflight.sql");
const verification = readDatabaseFile(
  "004-web-mvp-live-sync-verification.sql",
);
const rollback = readDatabaseFile("004-web-mvp-live-sync-rollback.sql");

describe("Web MVP live-sync SQL boundary", () => {
  it("uses a private snapshot and existing mobile status transitions", () => {
    expect(migration).toContain(
      "cariin_web_private.public_report_publications",
    );
    expect(migration).toContain("trg_guard_web_publication_boundary");
    expect(migration).toContain("trg_sync_web_publication");
    expect(migration).toContain("after insert or update of status");
    expect(migration).not.toMatch(
      /create\s+or\s+replace\s+function\s+public\.(?:update_report_status|approve_report|create_admin_report)/i,
    );
  });

  it("creates the frozen allowlist view without raw/private columns", () => {
    const viewStart = migration.indexOf("create or replace view public.public_reports");
    const viewEnd = migration.indexOf(
      "comment on view public.public_reports",
      viewStart,
    );
    const viewDefinition = migration.slice(viewStart, viewEnd);

    expect(viewDefinition).toContain("security_barrier = true");
    expect(viewDefinition).toContain("publication.public_id");
    expect(viewDefinition).toContain("publication.public_description");
    expect(viewDefinition).toContain("publication.photo_treatment");

    for (const deniedColumn of [
      "user_id",
      "admin_note",
      "custody_point",
      "reporter_name",
      "reporter_nim",
      "reporter_faculty",
      "source_report_id",
      "photo_url",
    ]) {
      expect(viewDefinition).not.toMatch(
        new RegExp(`publication\\.${deniedColumn}\\b`),
      );
    }
  });

  it("keeps media and description fail-closed in automatic snapshots", () => {
    expect(migration).toContain("public_description = null");
    expect(migration).toContain("public_photo_url = null");
    expect(migration).toContain("photo_treatment = 'hidden'");
    expect(migration).toContain(
      "photo_treatment <> 'hidden' or public_photo_url is null",
    );
  });

  it("grants anon only the view and aggregate function", () => {
    expect(migration).toContain(
      "revoke all on table public.reports from anon",
    );
    expect(migration).toContain(
      "grant select on table public.public_reports to anon",
    );
    expect(migration).toContain(
      "grant execute on function public.get_public_stats() to anon",
    );
    expect(migration).not.toMatch(/service[_-]?role/i);
  });

  it("keeps preflight and verification read-only", () => {
    const withoutComments = `${preflight}\n${verification}`
      .replace(/--.*$/gm, "")
      .replace(/'(?:''|[^'])*'/g, "''")
      .trim();

    expect(withoutComments).not.toMatch(
      /\b(?:insert|update|delete|alter|create|drop|grant|revoke|truncate)\b/i,
    );
    expect(preflight).toContain("mobile_status_function");
    expect(verification).toContain("anon_can_select_raw_reports");
    expect(verification).toContain("denied_column_count");
  });

  it("limits rollback to bridge-owned objects", () => {
    expect(rollback).toContain("DESTRUCTIVE ROLLBACK");
    expect(rollback).toContain("drop schema if exists cariin_web_private cascade");
    expect(rollback).not.toMatch(/drop\s+table\s+(?:if\s+exists\s+)?public\.reports/i);
    expect(rollback).not.toMatch(/drop\s+function\s+(?:if\s+exists\s+)?public\.update_report_status/i);
  });
});
