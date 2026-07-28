# Public Data Contract

Source priority: `W2_SPEC_FREEZE.md` → `PUBLIC_DATA_CONTRACT.md` → privacy rules → synced `supabase-schema.sql`.

## Projection mapping

| Public field | Source field | Transformation | Nullable | Risk/control |
|---|---|---|:---:|---|
| `public_id` | New `reports.public_id` | Random URL-safe nanoid-style 12 chars; immutable | No | Prevent raw UUID exposure/enumeration |
| `type` | `reports.type` | Allowlist `lost` or `found` | No | Reject unknown type |
| `status` | `reports.status` | Only `approved` or `resolved` inside visibility window | No | Pending/rejected/archived excluded |
| `title` | `reports.title` | Admin-moderated value | No | Free text requires review/escaping |
| `public_category` | New field | Admin-curated 7-value taxonomy | No | Never infer `dompet_tas` automatically |
| `public_location_label` | New field | General label written by admin | No | Raw location remains private |
| `public_location_type` | New field | Admin-curated 6-value taxonomy | No | Filter allowlist only |
| `event_date` | `reports.event_time` | Date-only in `Asia/Jakarta` | Yes | Exact time is never returned |
| `public_description` | New field | Separately reviewed public text | Yes | Raw description remains private |
| `public_photo_url` | New field | Safe public derivative only; hidden returns null | Yes | Never return source path |
| `photo_treatment` | New field | `approved`, `blurred`, or fallback `hidden` | No in view | Blur is permanent derivative |
| `published_at` | New field | Set at approved transition; manual legacy backfill | No | Drives sort and 90-day window |
| `resolved_at` | Existing field | Existing resolution timestamp | Yes | Drives 30-day window |

The current synced schema has `type`, `status`, `title`, `event_time`, `resolved_at`, and all private source fields. The other eight public fields are additive proposal fields and do not exist remotely according to the W3 baseline snapshot.

## TypeScript contract

The source contract is implemented in `src/types/public-report.ts`. Runtime response validation is in `src/lib/public-data/public-report.schema.ts` and rejects unknown keys.

## Filter contract

| Field | Values/rules | Default |
|---|---|---|
| `q` | 3–100 chars; email/NIM/phone patterns rejected | unset |
| `type` | `lost`, `found` | all |
| `category` | 7 frozen public categories | all |
| `date` | `today`, `7d`, `30d`, `month`, or inclusive custom range ≤365 days | all |
| `location_type` | 6 frozen general-location types | all |
| `status` | `active`, `resolved` | all visible |
| `sort` | `newest`, `event_newest`, `event_oldest`, `relevance` | `newest` |
| `page` | 1–100 | 1 |
| `pageSize` | 12–24 | 12 |

`relevance` falls back to `newest` when no search query exists. Unknown object fields are stripped during filter normalization; values are never interpolated into raw SQL.

## Explicitly denied

Raw/database ID, user/profile ID, email, NIM, phone, admin/verification notes, reporter identity, custody point, raw location, raw description, source photo URL/path, created/updated internal timestamps, conversations, messages, notifications, and sensitive nested metadata.

Contract tests scan nested responses for denied keys and fail on any field outside the 13-field allowlist.
