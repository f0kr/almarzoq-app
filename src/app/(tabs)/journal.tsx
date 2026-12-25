import { Redirect } from 'expo-router';

/**
 * The Journal lives on the website: its tab opens a browser sheet instead of
 * a screen (see the tabPress listener in _layout.tsx). A tab still needs a
 * route, so a direct link here just lands on Discover.
 */
export default function JournalTab() {
  return <Redirect href="/" />;
}
