const EMAIL_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/i;
const NIM_PATTERN = /(?:^|\D)\d{9}(?:\D|$)/;
const PHONE_PATTERN = /(?:\+?62|0)8[\d\s().-]{7,15}\d/;
const POSTGREST_SAFE_SEARCH_CHARACTER_PATTERN = /[^\p{L}\p{N}\s-]+/gu;

export function normalizePublicSearchQuery(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/gu, " ");
}

export function containsPotentialPersonalData(value: string): boolean {
  const normalizedValue = normalizePublicSearchQuery(value);

  return (
    EMAIL_PATTERN.test(normalizedValue) ||
    NIM_PATTERN.test(normalizedValue) ||
    PHONE_PATTERN.test(normalizedValue)
  );
}

/**
 * Produces a value that is safe to interpolate into a PostgREST `.or()`
 * expression. Structural filter characters are converted to spaces instead
 * of being passed through to the raw filter grammar.
 */
export function toPostgrestSafeSearchTerm(value: string): string {
  return normalizePublicSearchQuery(value)
    .replace(POSTGREST_SAFE_SEARCH_CHARACTER_PATTERN, " ")
    .replace(/\s+/gu, " ")
    .trim();
}
