/** Bundles picture.ts for make-pictures.py: node build.mjs OUT_DIR. Needs esbuild, which is not one of the app's packages: ESBUILD=<folder with node_modules/esbuild>. */
import path from 'node:path';
import { createRequire } from 'node:module';

const { build } = createRequire(path.join(process.env.ESBUILD ?? process.cwd(), 'x.js'))('esbuild');
const app = path.resolve(import.meta.dirname, '../..');
const stubs = { 'react-native': "export const Platform = { OS: 'web' };", 'expo-asset': 'export const Asset = { fromModule: (uri) => ({ uri }) };' };
await build({
  entryPoints: [path.join(import.meta.dirname, 'picture.ts')],
  bundle: true,
  outfile: path.join(process.argv[2], 'app.js'),
  nodePaths: [path.join(app, 'node_modules')],
  loader: { '.glb': 'file', '.jpg': 'file' },
  publicPath: '/',
  logLevel: 'error',
  plugins: [
    {
      name: 'app',
      setup(on) {
        on.onResolve({ filter: /^(react-native|expo-asset)$/ }, ({ path: name }) => ({ path: name, namespace: 'stub' }));
        on.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path: name }) => ({ contents: stubs[name] }));
        on.onResolve({ filter: /^@\/data\/exercise-models\.json$/ }, () => ({ path: process.env.MODELS_JSON }));
        on.onResolve({ filter: /^@\// }, ({ path: name, kind }) =>
          on.resolve(name.startsWith('@/assets/') ? `./${name.slice(2)}` : `./src/${name.slice(2)}`, { resolveDir: app, kind })
        );
      },
    },
  ],
});
