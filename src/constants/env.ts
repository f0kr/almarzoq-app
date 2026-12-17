/**
 * Typed access to build-time environment variables.
 *
 * Expo inlines any `EXPO_PUBLIC_*` var (from .env / .env.local, or the EAS
 * build profile) into the bundle at build time. These are NOT secrets.
 *
 * A release build must never blank-screen over a missing variable, so the API
 * URL falls back to production there; in development a missing value is a
 * loud error instead, since silently hitting production from a dev build
 * would be worse.
 */
const PRODUCTION_API_URL = 'https://www.almrzoq.academy';

function apiUrl(): string {
  const value = process.env.EXPO_PUBLIC_API_URL;
  if (!value) {
    if (__DEV__) {
      throw new Error(
        'Missing EXPO_PUBLIC_API_URL. Set it in .env.local (see .env for the options).',
      );
    }
    return PRODUCTION_API_URL;
  }
  return value.replace(/\/+$/, ''); // strip trailing slashes
}

export const Env = {
  /** Base URL of the Almarzoq backend, e.g. http://192.168.1.20:3000 */
  apiUrl: apiUrl(),
} as const;
