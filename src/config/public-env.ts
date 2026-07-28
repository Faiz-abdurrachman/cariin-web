const DEFAULT_SITE_URL = "http://localhost:3000";
const DEFAULT_MOBILE_APP_SCHEME = "cariin://";
const MOBILE_SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/$/i;

export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Konfigurasi public Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  try {
    new URL(url);
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL harus berupa URL yang valid.");
  }

  return { url, anonKey };
}

export function getSiteUrl(): URL {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL;

  try {
    return new URL(configuredUrl);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

export function getMobileAppScheme(): string {
  const configuredScheme =
    process.env.NEXT_PUBLIC_MOBILE_APP_SCHEME ?? DEFAULT_MOBILE_APP_SCHEME;

  return MOBILE_SCHEME_PATTERN.test(configuredScheme)
    ? configuredScheme
    : DEFAULT_MOBILE_APP_SCHEME;
}
