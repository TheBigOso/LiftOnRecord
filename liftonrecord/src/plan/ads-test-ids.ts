/**
 * Google's published sample AdMob unit ids (developers.google.com/admob, "Enable test ads"). They always serve
 * test ads and never pay out. Loaded only in test and developer builds, from ads.ts, so a release build does not
 * contain this file. Ryan's own unit ids replace them once he accepts adding them to the app.
 */

export const testUnitIds = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    video: 'ca-app-pub-3940256099942544/8691691433',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    video: 'ca-app-pub-3940256099942544/5135589807',
  },
} as const;
