module.exports = function (api) {
  // The test flag, the server switch and the model source (GYM-241) change the output, so Babel's config cache must vary with them.
  api.cache.using(() => `${process.env.EXPO_PUBLIC_TEST_BUILD ?? ''}|${process.env.EXPO_PUBLIC_USE_SERVER ?? ''}|${process.env.EXPO_PUBLIC_MODEL_SOURCE ?? ''}`);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['./build-tools/inline-test-flag'],
  };
};
