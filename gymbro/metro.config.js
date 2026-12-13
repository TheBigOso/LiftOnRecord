// Metro config (GYM-238): the defaults from Expo, plus .glb so the bundled 3D models of the top 50 exercises load as assets.
// Later the models come from server storage (Ryan's plan) and this line can go.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb');
// .bin: the Studio clay body every exercise shares, shipped once with the app (assets/models/body, GYM-266).
config.resolver.assetExts.push('bin');

// Phones: Metro picks the "require" build of three (build/three.cjs), which calls Node's process.emitWarning and
// crashes in React Native ("undefined is not a function"). Point every import of 'three' at the ES module build,
// the one the web already uses, so phones, the web and the GLTF loader share one copy of three.
const threeModule = path.join(__dirname, 'node_modules', 'three', 'build', 'three.module.js');
const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') return { type: 'sourceFile', filePath: threeModule };
  return defaultResolve ? defaultResolve(context, moduleName, platform) : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
