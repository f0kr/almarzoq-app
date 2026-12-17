import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';

import { journalUrl, privacyUrl } from '@/constants/links';
import { Colors } from '@/constants/theme';

/**
 * Opens a page of the website in an in-app browser sheet, so the student
 * comes straight back to the app when they close it. The page uses the
 * browser's language (the web keeps its own locale cookie).
 */
export function openWebPage(url: string, scheme: 'light' | 'dark' = 'light') {
  const c = Colors[scheme];
  return openBrowserAsync(url, {
    toolbarColor: c.background,
    controlsColor: c.tint,
    presentationStyle: WebBrowserPresentationStyle.PAGE_SHEET,
  }).catch(() => {});
}

export function openJournal(scheme: 'light' | 'dark' = 'light') {
  return openWebPage(journalUrl(), scheme);
}

export function openPrivacy(scheme: 'light' | 'dark' = 'light') {
  return openWebPage(privacyUrl(), scheme);
}
