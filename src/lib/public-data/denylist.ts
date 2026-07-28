import { isRecord } from "@/lib/utils/is-record";

export const PUBLIC_DATA_DENIED_KEYS = [
  "id",
  "user_id",
  "user_uuid",
  "profile_id",
  "profile_uuid",
  "email",
  "nim",
  "phone",
  "phone_number",
  "mobile_number",
  "admin_note",
  "admin_notes",
  "verification_notes",
  "private_location",
  "private_location_note",
  "private_notes",
  "reporter_name",
  "reporter_nim",
  "reporter_faculty",
  "custody_point",
  "location",
  "description",
  "photo_url",
  "created_at",
  "updated_at",
  "conversation_id",
  "conversation_metadata",
  "chat_metadata",
  "message",
  "messages",
  "notification",
  "notifications",
  "storage_path",
  "source_storage_path",
  "identity_number",
  "bank_number",
  "bank_account_number",
  "account_number",
  "card_number",
  "serial_number",
  "__proto__",
  "prototype",
  "constructor",
] as const;

function normalizeDataKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

const deniedKeySet = new Set<string>(
  PUBLIC_DATA_DENIED_KEYS.map(normalizeDataKey),
);

function findDeniedPaths(
  value: unknown,
  currentPath: string,
  visited: WeakSet<object>,
): string[] {
  if (typeof value === "object" && value !== null) {
    if (visited.has(value)) {
      return [];
    }

    visited.add(value);
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      findDeniedPaths(item, `${currentPath}[${index}]`, visited),
    );
  }

  if (!isRecord(value)) {
    return [];
  }

  const deniedPaths: string[] = [];

  // `for...in` intentionally includes enumerable inherited keys. Supabase
  // responses should be plain JSON, but the security test must fail closed for
  // prototype-backed aliases as well as own properties.
  for (const key in value) {
    const nestedValue = value[key];
    const path = `${currentPath}.${key}`;

    if (deniedKeySet.has(normalizeDataKey(key))) {
      deniedPaths.push(path);
    }

    deniedPaths.push(...findDeniedPaths(nestedValue, path, visited));
  }

  return deniedPaths;
}

export function findDeniedPublicDataPaths(
  value: unknown,
  currentPath = "$",
): string[] {
  return findDeniedPaths(value, currentPath, new WeakSet<object>());
}

export function assertNoDeniedPublicData(value: unknown): void {
  const deniedPaths = findDeniedPublicDataPaths(value);

  if (deniedPaths.length > 0) {
    throw new Error(
      `Public data contract rejected denied fields: ${deniedPaths.join(", ")}`,
    );
  }
}
