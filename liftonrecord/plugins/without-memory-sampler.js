// The app closed by itself two seconds after starting, about once in 40 starts on an emulator.
//
// Android watches a random few memory blocks of some app starts (GWP-ASan). When such a block is freed it writes down who
// freed it by walking the stack. Hermes, which runs the app's JavaScript, runs it on a small stack of its own, and the
// walk goes past the end of it: a crash inside Android's own checker (android_unsafe_frame_pointer_chase, called from
// libhermesvm.so), not a fault in the app's memory. The checker is only a debugging help, so it is switched off.
const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

module.exports = function withoutMemorySampler(config) {
  return withAndroidManifest(config, (mod) => {
    AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults).$['android:gwpAsanMode'] = 'never';
    return mod;
  });
};
