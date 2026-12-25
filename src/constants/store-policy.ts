import { Platform } from 'react-native';

/**
 * Google Play doesn't let an app sell digital courses outside Play Billing, or
 * point to another way to pay (buttons, links and messages all count). Watching
 * courses bought elsewhere is allowed. So on Android paid courses show no price
 * and no contact button, only a note that they aren't sold in the app.
 */
export const SHOWS_PURCHASE_INFO = Platform.OS !== 'android';
