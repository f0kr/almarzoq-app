/**
 * Typed access to build-time environment variables.
 *
 * Expo inlines any `EXPO_PUBLIC_*` var (from .env / .env.local) into the
 * bundle at build time — see .env / .env.example. These are NOT secrets.
 */

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and set it.`,
    );
  }
  return value.replace(/\/+$/, ''); // strip trailing slashes
}

export const Env = {
  /** Base URL of the Almarzoq backend, e.g. http://192.168.1.20:3000 */
  apiUrl: required('EXPO_PUBLIC_API_URL', process.env.EXPO_PUBLIC_API_URL),
} as const;
