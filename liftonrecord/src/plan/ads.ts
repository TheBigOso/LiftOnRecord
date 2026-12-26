/**
 * The ad layer (GYM-42, GYM-74, GYM-111), behind one small interface so the ad screen and the Home banner never
 * talk to an ad library directly.
 *
 * Ryan's answer: AdMob, non-personalized, on phones; web banners stay placeholders. Today no ad module is
 * installed (react-native-google-mobile-ads waits for Ryan's approval) and the public AdMob ids are not in the
 * app yet, so `ads` is the placeholder service: the screens keep their stand-in boxes.
 *
 * Filling it once the package is approved (the only file that changes, plus app.json's AdMob app ids):
 *   1. an AdMob service with ready: true on phones only, whose request() returns adRequest(...) below;
 *   2. the video ad loads an interstitial with request.unitId and request.options, the banner a BannerAd;
 *   3. production unit ids come from Ryan; until then test builds use Google's published test ids
 *      (ads-test-ids.ts, loaded only in test builds) and other builds get no unit id and stay placeholders.
 */

import { Platform } from 'react-native';

export type AdPlacement = 'video' | 'banner';

/** Every request asks for non-personalized ads only (Ryan's answer; no consent flow is needed for it). */
export const AD_REQUEST_OPTIONS = { requestNonPersonalizedAdsOnly: true } as const;

export type AdRequest = { placement: AdPlacement; unitId: string; options: typeof AD_REQUEST_OPTIONS };

export interface AdService {
  /** False while no ad module is installed, and always on the web: the screen shows its placeholder box. */
  readonly ready: boolean;
  /** What to ask the ad module for, or null when there is nothing to ask (no unit id in this build). */
  request(placement: AdPlacement): AdRequest | null;
}

// Test and developer builds only: Google's sample unit ids. A release build never contains them.
const testIds: typeof import('./ads-test-ids') | null =
  __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./ads-test-ids')
    : null;

/** The unit id for a placement on this platform. Null on the web and in builds with no ids. */
export function unitIdFor(placement: AdPlacement, os: string = Platform.OS): string | null {
  if (os !== 'ios' && os !== 'android') return null;
  return testIds?.testUnitIds[os][placement] ?? null;
}

export function adRequest(placement: AdPlacement, os: string = Platform.OS): AdRequest | null {
  const unitId = unitIdFor(placement, os);
  return unitId ? { placement, unitId, options: AD_REQUEST_OPTIONS } : null;
}

/** The placeholder service: the stand-in boxes stay. */
export const placeholderAds: AdService = {
  ready: false,
  request: (placement) => adRequest(placement),
};

/** The ad service the app uses. */
export const ads: AdService = placeholderAds;
