import { Env } from '@/constants/env';

/**
 * External links. ENROLL_CONTACT matches the web app's course page
 * (app/(course)/courses/[courseId]/page.tsx on the web): paid enrollment is
 * handled by the team over Instagram DMs, not in the app.
 */
export const ENROLL_CONTACT = 'https://ig.me/m/almrzoq.academy';

/**
 * The Journal (articles) lives only on the website; the app links out to it.
 * Built from the API URL so a dev build opens the local web app. `app=1` makes
 * the website hide its links to the course pages (see store-policy.ts).
 */
export function journalUrl(): string {
  return `${Env.apiUrl}/journal?app=1`;
}

/** Public pages the stores require: privacy policy and account deletion. */
export function privacyUrl(): string {
  return `${Env.apiUrl}/privacy`;
}

export const SOCIAL = {
  instagram: 'https://www.instagram.com/almrzoq.academy',
  tiktok: 'https://www.tiktok.com/@almrzoq.academy',
  facebook: 'https://www.facebook.com/share/16hnmTECfW/?mibextid=wwXIfr',
  youtube: 'https://youtube.com/@almrzoq.academy',
} as const;

/** Team links from the web's About page. */
export const TEAM_LINKS = {
  hasaninInstagram: 'https://www.instagram.com/hasanin_art',
  hasaninFacebook: 'https://www.facebook.com/share/1BhfVPtcWs/?mibextid=wwXIfr',
  dev: 'https://www.instagram.com/fiqrtech',
} as const;
