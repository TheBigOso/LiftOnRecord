// GYM-370: the 3D figure closed the installed Android app.
//
// Installable Android builds run R8, which removes or renames code it thinks nobody uses. expo-gl, which draws the 3D
// figure, ships no rules telling R8 what to leave alone, and two of its parts are only ever found by name:
//  1. GLView's constructor. Expo's own rule keeps it for views built on ExpoView, but GLView is built on Android's
//     TextureView. Opening the Exercise page closed the app with "Didn't find a correct constructor".
//  2. GLContext.flush(), which expo-gl's C++ code calls by name (EXGLJniApi.cpp). The app closed a moment later.
// Expo Go does not run R8, so neither showed there. This keeps all of expo-gl as it is written.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const RULE = `
# GYM-370 (plugins/with-3d-view-kept.js): Expo and expo-gl's C++ code find these by name, so R8 must leave them alone.
-keep class expo.modules.gl.** { *; }
`;

module.exports = function with3dViewKept(config) {
  return withDangerousMod(config, [
    'android',
    (mod) => {
      const file = path.join(mod.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const now = fs.readFileSync(file, 'utf8');
      if (!now.includes('GYM-370')) fs.writeFileSync(file, now + RULE);
      return mod;
    },
  ]);
};
