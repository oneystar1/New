// Runtime configuration. Values come from Vite env (.env.local for dev,
// CI secrets for release builds). Everything has a safe default so the web
// build runs with no configuration at all.

import { parseCheckoutLinks } from './monetization/web';

const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env ?? {};

export const CONFIG = {
  /** Backend base URL. Empty disables cloud features (saves stay local). */
  apiUrl: env.VITE_API_URL ?? '',
  /** AdMob ad unit ids. The defaults are Google's public test ids. */
  admob: {
    rewarded: env.VITE_ADMOB_REWARDED ?? 'ca-app-pub-3940256099942544/1712485313',
    interstitial: env.VITE_ADMOB_INTERSTITIAL ?? 'ca-app-pub-3940256099942544/4411468910',
    testing: env.VITE_ADMOB_TESTING !== 'false',
  },
  /** RevenueCat public SDK key for iOS. Empty = purchases unavailable. */
  revenueCatIosKey: env.VITE_RC_IOS_KEY ?? '',
  /** RevenueCat public SDK key for Android. Empty = purchases unavailable there. */
  revenueCatAndroidKey: env.VITE_RC_ANDROID_KEY ?? '',
  /** Web purchases: JSON of product id to hosted checkout link (Stripe Payment Links). Empty keeps the simulated shop. Needs apiUrl. */
  webCheckoutLinks: parseCheckoutLinks(env.VITE_WEB_CHECKOUT_LINKS),
  /** Where feedback goes. Empty hides the mail link and points at the support page. */
  supportEmail: env.VITE_SUPPORT_EMAIL ?? '',
  /** Public web home (privacy and support pages live next to it). */
  siteUrl: (env.VITE_SITE_URL || 'https://oneystar1.github.io/New/').replace(/\/?$/, '/'),
  /** Force a season on for testing: VITE_FORCE_SEASON or ?season=<id> (or 'none'). */
  forceSeason: (typeof location !== 'undefined' && new URLSearchParams(location.search).get('season')) || env.VITE_FORCE_SEASON || '',
  /** ?tab=<id> opens on that tab (PWA shortcuts, deep links); unknown values are ignored. */
  startTab: (typeof location !== 'undefined' && new URLSearchParams(location.search).get('tab')) || '',
  /** ?quiet=1 hides toasts (screenshot runs). */
  quiet: typeof location !== 'undefined' && new URLSearchParams(location.search).get('quiet') === '1',
  /** Build label shown in settings. */
  version: env.VITE_APP_VERSION ?? '0.1.0',
};
