/**
 * Takes the pictures of exercises that were downloaded without being opened (GYM-435), one at a time, in a small canvas
 * under the screen where nobody sees it. It is there only while a picture is wanted. An opened exercise's picture is taken
 * by the player itself (model-player.tsx).
 */

import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import * as THREE from 'three';

import { disposeModel, DrawingError, loadModel, showSeeThrough } from '@/workout/model-player';

import { models, refreshUsage } from './model-source';
import { KEY_LIGHT, SCENE_BACKGROUND, SKY_LIGHT } from './scene';
import { takeStill } from './still-picture';
import { doneWithStill, keepStill } from './stills';
import { modelFor } from './top50';

// three.js is typed loosely in this app (src/types/three.d.ts).
const three = THREE as any;

async function make(id: string, gl: unknown, live: () => boolean) {
  const frame = modelFor(id)?.frame;
  // Never a download from here: only exercises already on the device are asked for.
  if (!frame || !(await models.isSaved(id))) return;
  const loaded = await loadModel(id, await models.get(id));
  try {
    if (!live() || !loaded.needsPicture) return;
    const scene = new three.Scene();
    scene.background = new three.Color(SCENE_BACKGROUND);
    const key = new three.DirectionalLight(0xffffff, KEY_LIGHT.intensity);
    key.position.set(...KEY_LIGHT.position);
    scene.add(new three.HemisphereLight(SKY_LIGHT.sky, SKY_LIGHT.ground, SKY_LIGHT.intensity), key, loaded.scene);
    const mixer = new three.AnimationMixer(loaded.scene);
    mixer.clipAction(loaded.clip).play();
    mixer.setTime(loaded.duration / 2);
    showSeeThrough(loaded.scene, frame.seeThrough?.front ?? []);
    await keepStill(loaded.needsPicture, takeStill(gl, scene, frame));
    await refreshUsage();
  } finally {
    disposeModel(loaded.scene);
  }
}

function Maker({ id }: { id: string }) {
  const gl = useThree((state: { gl: unknown }) => state.gl);
  useEffect(() => {
    let live = true;
    make(id, gl, () => live)
      .catch(() => undefined) // No picture this time; opening the exercise tries again.
      .finally(() => live && doneWithStill(id));
    return () => {
      live = false;
    };
  }, [id, gl]);
  return null;
}

export function StillMaker({ id }: { id: string }) {
  return (
    <View style={styles.box} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <DrawingError onError={() => doneWithStill(id)}>
        <Canvas style={styles.canvas} flat frameloop="never" dpr={1}>
          <Maker id={id} />
        </Canvas>
      </DrawingError>
    </View>
  );
}

const styles = StyleSheet.create({
  // Under the screen, not off it: a phone does not draw what is off the screen.
  box: { position: 'absolute', top: 0, left: 0, width: 64, height: 64, zIndex: -1 },
  canvas: { flex: 1 },
});
