// three.js ships no TypeScript types of its own, and @types/three is not an approved package yet (GYM-238).
// Until it is, three and the glTF loader are typed loosely here; src/exercises/scene.ts keeps the use small.
declare module 'three';
declare module 'three/examples/jsm/loaders/GLTFLoader.js';
