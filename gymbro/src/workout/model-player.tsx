/**
 * The 3D exercise player (GYM-238): loads the exercise's model (a glb from the library), plays its animation on a loop
 * and draws it with three.js through @react-three/fiber (a canvas on the web, expo-gl on phones).
 * The controls stay in model-box.tsx: Play and Pause, Front, Side and Back, 0.5x and 1x, and the How to do it time
 * stamps, which arrive here as a new `at`.
 *
 * Drag to turn (GYM-52.1): dragging left or right on the model turns it all the way around (360 degrees) and it
 * keeps playing; dragging up and down still scrolls the page. A see-through layer over the canvas (testID model-drag)
 * takes the drag, so the canvas never holds the touch the page needs to scroll. The angle maths is in turn.ts.
 *
 * Low power: it draws only while playing, on screen and in the foreground; paused, it draws once per change. The pixel
 * ratio is capped at 1.5.
 *
 * The model file comes from src/exercises/model-source.ts (GYM-241): bundled in test builds; in server builds
 * downloaded from Supabase Storage the first time the exercise is opened (with progress shown), checked, saved on the
 * device and played from the saved copy after that, with no network. Not saved and offline shows a clear message
 * with Try again. Every exercise in the library is in Storage this way (GYM-266), as a small file with only its own
 * movement and equipment; the Studio clay body they share ships with the app and is put back before parsing.
 */

/* eslint-disable react/no-unknown-property -- the three.js elements of @react-three/fiber take attach, args, position and object */

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, AppState, Platform, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { bodyBytes, savedModelBytes } from '@/exercises/body';
import { bodiesNeeded, joinBody, UnknownBody } from '@/exercises/body-join';
import { KEY_LIGHT, placeCamera, SCENE_BACKGROUND, SKY_LIGHT } from '@/exercises/scene';
import { ModelError, sizeText, type ModelFile, type Progress } from '@/exercises/model-core';
import { models, refreshUsage } from '@/exercises/model-source';
import type { ModelFrame } from '@/exercises/top50';

import type { ModelState } from './model-box';
import { cameraYaw, isSidewaysDrag, nearestView, turnAfterDrag } from './turn';

/** A loaded model: the scene graph and its one animation clip (both from three.js, typed loosely). */
type Loaded = { scene: object; clip: unknown; duration: number };

type Props = {
  slug: string;
  name: string;
  picture?: number;
  frame: ModelFrame;
  model: ModelState;
  /** The time in the clip, sent about twice a second while playing, for the time shown and the suggestion box. */
  onTime: (at: number) => void;
  /** The new turn in degrees when a drag ends (GYM-52.1); while dragging, the player turns the model by itself. */
  onTurn: (turn: number) => void;
  /**
   * Told true when Storage has no file for this exercise yet (the "Model not ready yet" notice), and false again when
   * that no longer holds (Try again), so the panel can turn off its status line and controls meanwhile.
   */
  onNotReady?: (notReady: boolean) => void;
};

/**
 * The model's bytes when it came from Storage: the browser already holds them, a phone reads its saved file. A model
 * from Storage holds only the exercise's own movement and equipment (issue 928 part A, GYM-266); the Studio clay
 * body it names ships with the app and is put back here (src/exercises/body-join.ts), which gives the loader one
 * ordinary, complete model. A file that is already whole comes back as it is.
 */
async function wholeModel(file: Exclude<ModelFile, { kind: 'module' }>): Promise<ArrayBuffer> {
  const data = file.kind === 'bytes' ? file.data : await savedModelBytes(file.uri);
  const names = bodiesNeeded(data);
  if (names.length === 0) return data;
  const bodies = new Map<string, ArrayBuffer>();
  for (const name of names) {
    const body = bodyBytes(name);
    if (!body) throw new UnknownBody(name);
    bodies.set(name, await body);
  }
  return joinBody(data, (name) => bodies.get(name));
}

/**
 * Reads the glb. A bundled model: a web address from the bundle on the web; on phones fiber's loader reads the
 * bundled file itself. A model from Storage (saved on a phone, or the checked bytes in the browser): made whole
 * with the shared body, then parsed directly.
 */
function loadModel(file: ModelFile): Promise<Loaded> {
  return new Promise((resolve, reject) => {
    const done = (gltf: { scene: object; animations: { duration: number }[] }) => {
      seeThroughWalls(gltf.scene);
      const clip = gltf.animations[0];
      if (!clip) reject(new Error('The model has no animation.'));
      else resolve({ scene: gltf.scene, clip, duration: clip.duration });
    };
    const failed = (error: unknown) => reject(error instanceof Error ? error : new Error('The model could not be loaded.'));
    const loader = new GLTFLoader();
    if (file.kind !== 'module') {
      wholeModel(file).then((data) => loader.parse(data, '', done, failed), failed);
      return;
    }
    loader.load(Platform.OS === 'web' ? Asset.fromModule(file.module).uri : file.module, done, undefined, failed);
  });
}

/**
 * A wall the body leans on (standing calf raise) would hide the body from the front, so it is always drawn see-through.
 * scripts/thumbs/render.html does the same. Other parts turn see-through only in the angles they block (showSeeThrough).
 */
function seeThroughWalls(scene: object) {
  const wall = (scene as { getObjectByName: (name: string) => { traverse: (visit: (o: never) => void) => void } | undefined }).getObjectByName('wall');
  wall?.traverse((part: { isMesh?: boolean; material?: object }) => {
    if (!part.isMesh || !part.material) return;
    const material = (part.material as { clone: () => object }).clone() as { transparent: boolean; opacity: number; depthWrite: boolean };
    material.transparent = true;
    material.opacity = 0.25;
    material.depthWrite = false;
    part.material = material;
  });
}

/** A three.js mesh as the see-through rule needs it (typed loosely, like the rest of the scene graph here). */
type Part = {
  isMesh?: boolean;
  isSkinnedMesh?: boolean;
  name: string;
  parent: Part | null;
  material?: { clone: () => object };
  userData: { solid?: object; ghost?: object };
  traverse: (visit: (o: Part) => void) => void;
};

/**
 * The id scripts/thumbs/render.html gives a part (meshIds there): its own name, or the nearest named group and its
 * place among that group's unnamed meshes.
 */
function seeThroughId(part: Part): string {
  if (part.name) return part.name;
  let group = part.parent;
  while (group && !group.name) group = group.parent;
  if (!group) return '';
  const list: Part[] = [];
  group.traverse((m) => {
    if (m.isMesh && !m.isSkinnedMesh && !m.name) list.push(m);
  });
  return `${group.name}.${list.indexOf(part)}`;
}

/**
 * Draws the parts that stand between the camera and the body in this angle see-through (frame.seeThrough, worked out
 * by scripts/render-thumbs.py: a cable tower in front, a pull-up upright or a barbell plate in the Side view) and every
 * other part solid again.
 */
function showSeeThrough(scene: object, ids: readonly string[]) {
  (scene as Part).traverse((part) => {
    if (!part.isMesh || part.isSkinnedMesh || !part.material) return;
    const data = part.userData;
    data.solid ??= part.material;
    if (ids.includes(seeThroughId(part))) {
      if (!data.ghost) {
        const ghost = (data.solid as { clone: () => object }).clone() as { transparent: boolean; opacity: number; depthWrite: boolean };
        ghost.transparent = true;
        ghost.opacity = 0.25;
        ghost.depthWrite = false;
        data.ghost = ghost;
      }
      part.material = data.ghost as Part['material'];
    } else {
      part.material = data.solid as Part['material'];
    }
  });
}

/**
 * Frees a model's geometries, materials (with their see-through copies) and textures when it is no longer shown.
 * On the web the canvas's lost WebGL context frees them anyway; expo-gl on phones cannot force a lost context, so
 * without this every exercise opened would keep its model in GPU memory.
 */
function disposeModel(scene: object) {
  type Disposable = { dispose?: () => void };
  const done = new Set<unknown>();
  const free = (thing: unknown) => {
    if (!thing || done.has(thing)) return;
    done.add(thing);
    (thing as Disposable).dispose?.();
  };
  const freeMaterial = (material: unknown) => {
    if (!material || done.has(material)) return;
    for (const value of Object.values(material as Record<string, unknown>)) {
      if (value && (value as { isTexture?: boolean }).isTexture) free(value);
    }
    free(material);
  };
  (scene as Part).traverse((part) => {
    const mesh = part as Part & { geometry?: unknown };
    if (!mesh.isMesh) return;
    free(mesh.geometry);
    for (const material of [mesh.material, mesh.userData.solid, mesh.userData.ghost].flat()) freeMaterial(material);
  });
}

/** Stops a drawing problem (for example no WebGL in this browser) from breaking the whole exercise page. */
class DrawingError extends Component<{ onError: (message: string) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error.message || 'The 3D animation could not be drawn.');
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Everything inside the canvas: the lights, the model, its animation clock and the camera. */
function Scene({
  loaded,
  frame,
  model,
  turn,
  seek,
  onTime,
}: {
  loaded: Loaded;
  frame: ModelFrame;
  model: ModelState;
  /** Degrees turned by dragging, live while the finger moves. */
  turn: number;
  seek: { at: number; count: number };
  onTime: (at: number) => void;
}) {
  const camera = useThree((state: { camera: unknown }) => state.camera);
  const size = useThree((state: { size: { width: number; height: number } }) => state.size);
  const invalidate = useThree((state: { invalidate: () => void }) => state.invalidate);
  const mixer = useRef<{ mixer: { update: (s: number) => void; setTime: (s: number) => void }; action: { time: number } } | null>(null);
  const lastSent = useRef(-1);

  // The animation mixer, once per model.
  useEffect(() => {
    const animation = new THREE.AnimationMixer(loaded.scene);
    const action = animation.clipAction(loaded.clip);
    action.play();
    mixer.current = { mixer: animation, action };
    invalidate();
    return () => {
      animation.stopAllAction();
      mixer.current = null;
    };
  }, [loaded, invalidate]);

  // A time stamp from How to do it jumps the clip.
  useEffect(() => {
    if (seek.count === 0 || !mixer.current) return;
    mixer.current.mixer.setTime(Math.min(seek.at, loaded.duration - 0.001));
    invalidate();
  }, [seek, loaded, invalidate]);

  // Front, Side or Back turned by the drag (GYM-52.1), refitted whenever the box changes size, with the parts that hide
  // the body from the nearest library angle see-through.
  useEffect(() => {
    const key = model.angle === 'Front' ? 'front' : model.angle === 'Side' ? 'side' : 'back';
    const view = { ...frame.views[key], yaw: cameraYaw(frame.views[key].yaw, turn) };
    const near = turn === 0 ? key : nearestView(view.yaw, frame.views, ['front', 'side', 'back'] as const);
    showSeeThrough(loaded.scene, frame.seeThrough?.[near] ?? []);
    placeCamera(camera as Parameters<typeof placeCamera>[0], frame, view, size.width / Math.max(1, size.height));
    invalidate();
  }, [camera, frame, loaded, model.angle, turn, size.width, size.height, invalidate]);

  useFrame((_state: unknown, delta: number) => {
    const current = mixer.current;
    if (!current || !model.playing) return;
    // A long pause (a hidden tab, a slow phone) never jumps the clip by more than a tenth of a second.
    current.mixer.update(Math.min(delta, 0.1) * (model.speed === '0.5x' ? 0.5 : 1));
    const at = Math.floor(current.action.time * 2) / 2;
    if (at !== lastSent.current) {
      lastSent.current = at;
      onTime(at);
    }
  });
  return (
    <>
      <color attach="background" args={[SCENE_BACKGROUND]} />
      <hemisphereLight args={[SKY_LIGHT.sky, SKY_LIGHT.ground, SKY_LIGHT.intensity]} />
      <directionalLight args={[0xffffff, KEY_LIGHT.intensity]} position={KEY_LIGHT.position} />
      <primitive object={loaded.scene} />
    </>
  );
}

export function ModelPlayer({ slug, name, picture, frame, model, onTime, onTurn, onNotReady }: Props) {
  const [attempt, setAttempt] = useState(0);
  // The result of the newest load; a result for another model or an older attempt counts as still loading.
  const [result, setResult] = useState<{ key: string; loaded?: Loaded; error?: string; offline?: boolean; notReady?: boolean }>({ key: '' });
  const [drawError, setDrawError] = useState('');
  // A download in progress for the newest attempt (none for a bundled or saved model).
  const [download, setDownload] = useState<{ key: string; progress: Progress } | null>(null);
  const key = `${slug}:${attempt}`;
  const loaded = result.key === key ? (result.loaded ?? null) : null;
  const error = drawError || (result.key === key ? (result.error ?? '') : '');
  const offline = !drawError && result.key === key && Boolean(result.offline);
  // Storage has no file for it yet (404 or not found): a plain notice, not the "could not load" box.
  const notReady = !drawError && result.key === key && Boolean(result.notReady);
  const progress = download?.key === key ? download.progress : null;
  const [seek, setSeek] = useState({ at: 0, count: 0 });
  const [onScreen, setOnScreen] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [focused, setFocused] = useState(true);
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const reported = useRef(model.at);

  // Drag to turn (GYM-52.1). While the finger moves the turn lives here, so only the canvas redraws; the page hears the
  // final turn when the drag ends. The handlers read the newest values through `drag`.
  const [dragTurn, setDragTurn] = useState<number | null>(null);
  const turn = dragTurn ?? model.turn;
  const dragArea = useRef<React.ComponentRef<typeof View>>(null);
  const drag = useRef({ turn: model.turn, onTurn, width: 1, x: 0, y: 0, start: 0, now: 0, turning: false });
  useEffect(() => {
    drag.current.turn = model.turn;
    drag.current.onTurn = onTurn;
  });
  /** A finger or the mouse went down at (x, y): remember it; nothing turns until it moves sideways. */
  const dragDown = (x: number, y: number) => Object.assign(drag.current, { x, y, turning: false });
  /** Starts turning once the move is sideways (up and down is left to the page, so it still scrolls). */
  const dragWants = (x: number, y: number) => isSidewaysDrag(x - drag.current.x, y - drag.current.y);
  const dragBegin = (x: number) => {
    const now = drag.current;
    now.turning = true;
    now.start = now.turn;
    now.now = turnAfterDrag(now.start, x - now.x, now.width);
    setDragTurn(now.now);
  };
  const dragMove = (x: number) => {
    const now = drag.current;
    if (!now.turning) return;
    now.now = turnAfterDrag(now.start, x - now.x, now.width);
    setDragTurn(now.now);
  };
  const dragEnd = () => {
    const now = drag.current;
    if (!now.turning) return;
    now.turning = false;
    setDragTurn(null);
    now.onTurn(now.now);
  };
  const dragRef = useRef({ dragDown, dragWants, dragBegin, dragMove, dragEnd });
  useEffect(() => {
    dragRef.current = { dragDown, dragWants, dragBegin, dragMove, dragEnd };
  });

  // On the web the responder system does not see a mouse or pen drag reliably (see shell/menu-overlay.tsx), so pointer
  // listeners do it there, for the mouse, pens and touch. The move and release are watched on the whole window, so
  // letting go outside the model still ends the turn. touch-action pan-y (styles.drag) keeps up-and-down page scrolling.
  const hasDragArea = Boolean(loaded) && !error;
  useEffect(() => {
    if (Platform.OS !== 'web' || !hasDragArea) return;
    const node = dragArea.current as unknown as HTMLElement | null;
    if (!node) return;
    const handlers = () => dragRef.current;
    const onDown = (down: PointerEvent) => {
      if (down.pointerType === 'mouse' && down.button !== 0) return;
      handlers().dragDown(down.clientX, down.clientY);
      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== down.pointerId) return;
        if (!drag.current.turning) {
          if (!handlers().dragWants(move.clientX, move.clientY)) return;
          handlers().dragBegin(move.clientX);
        } else {
          handlers().dragMove(move.clientX);
        }
        move.preventDefault();
      };
      const onUp = (up: PointerEvent) => {
        if (up.pointerId !== down.pointerId) return;
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        window.removeEventListener('pointercancel', onUp, true);
        handlers().dragEnd();
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
      window.addEventListener('pointercancel', onUp, true);
    };
    node.addEventListener('pointerdown', onDown);
    return () => node.removeEventListener('pointerdown', onDown);
  }, [hasDragArea]);
  // On phones the responder system does it: a tap or an up-and-down move is never taken, so the page scrolls.
  const phoneDrag =
    Platform.OS === 'web'
      ? {}
      : {
          onTouchStart: (event: GestureResponderEvent) => dragDown(event.nativeEvent.pageX, event.nativeEvent.pageY),
          onStartShouldSetResponder: () => false,
          onMoveShouldSetResponderCapture: (event: GestureResponderEvent) => dragWants(event.nativeEvent.pageX, event.nativeEvent.pageY),
          onMoveShouldSetResponder: (event: GestureResponderEvent) => dragWants(event.nativeEvent.pageX, event.nativeEvent.pageY),
          // Returning true keeps a scroll view from taking the touch while turning (Android).
          onResponderGrant: (event: GestureResponderEvent) => {
            dragBegin(event.nativeEvent.pageX);
            return true;
          },
          onResponderMove: (event: GestureResponderEvent) => dragMove(event.nativeEvent.pageX),
          onResponderRelease: dragEnd,
          onResponderTerminate: dragEnd,
          // Once turning, keep the drag even if the finger drifts up or down.
          onResponderTerminationRequest: () => false,
        };

  useEffect(() => {
    let live = true;
    let fetched = false;
    models
      .get(slug, (p) => {
        fetched = true;
        if (live) setDownload({ key, progress: p });
      })
      .then(loadModel)
      .then(
        (model) => {
          if (live) setResult({ key, loaded: model });
          // A new download changes the Downloaded exercises line in Profile.
          if (fetched) void refreshUsage();
        },
        (problem: Error) =>
          live &&
          setResult({
            key,
            error: problem.message || 'The model could not be loaded.',
            offline: problem instanceof ModelError && problem.kind === 'offline',
            notReady: problem instanceof ModelError && problem.kind === 'not-ready',
          })
      );
    return () => {
      live = false;
    };
  }, [slug, key]);

  // The panel turns its status line and controls off while the notice shows, and on again after Try again.
  const tellNotReady = useRef(onNotReady);
  useEffect(() => {
    tellNotReady.current = onNotReady;
  });
  useEffect(() => {
    tellNotReady.current?.(notReady);
  }, [notReady]);

  // The model's GPU memory goes when another model (or Try again) replaces it, or the player closes.
  useEffect(() => (loaded ? () => disposeModel(loaded.scene) : undefined), [loaded]);

  // `at` that the player did not send itself came from a time stamp: jump there.
  useEffect(() => {
    if (Math.abs(model.at - reported.current) > 0.01) {
      reported.current = model.at;
      setSeek((old) => ({ at: model.at, count: old.count + 1 }));
    }
  }, [model.at]);

  // Pause drawing when the app goes to the background, the screen is left, or (on the web) the box scrolls out of view.
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setForeground(state !== 'background'));
    return () => listener.remove();
  }, []);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, [])
  );
  useEffect(() => {
    const element = box.current as unknown as Element | null;
    if (Platform.OS !== 'web' || !element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => setOnScreen(entries.some((entry) => entry.isIntersecting)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const send = (at: number) => {
    reported.current = at;
    onTime(at);
  };
  const running = model.playing && onScreen && foreground && focused;
  const state = error ? (notReady ? 'not-ready' : offline ? 'offline' : 'error') : loaded ? (running ? 'playing' : 'paused') : progress ? 'downloading' : 'loading';
  const percent = progress && progress.total > 0 ? Math.min(100, Math.floor((progress.received / progress.total) * 100)) : 0;

  return (
    <View
      ref={box}
      style={styles.box}
      testID="model-player"
      accessibilityRole="image"
      accessibilityLabel={`3D animation of ${name}, ${model.angle.toLowerCase()} view`}
      {...({ dataSet: { slug, state } } as object)}>
      {notReady ? (
        <View style={styles.cover} testID="model-not-ready">
          <View style={styles.notReadyTag}>
            <Text style={styles.notReadyTagText}>3D animation</Text>
          </View>
          <Text style={styles.coverTitle} testID="model-not-ready-title" accessibilityRole="header">
            Model not ready yet
          </Text>
          <Text style={styles.notReadyText} testID="model-not-ready-text">
            {error}
          </Text>
          <Button label="Try again" variant="secondary" testID="model-retry" onPress={() => setAttempt(attempt + 1)} />
        </View>
      ) : error ? (
        <View style={styles.cover} testID="model-error">
          <Text style={styles.coverTitle} testID={offline ? 'model-offline' : undefined}>
            {offline ? 'Not saved for offline yet' : 'The 3D animation could not load'}
          </Text>
          <Text style={[type.small, styles.center]} testID="model-error-text">
            {error}
          </Text>
          <Button label="Try again" variant="secondary" testID="model-retry" onPress={() => {
              setDrawError('');
              setAttempt(attempt + 1);
            }} />
        </View>
      ) : (
        <>
          {loaded ? (
            <View style={styles.canvas}>
              <DrawingError onError={setDrawError}>
                <Canvas
                  style={styles.canvas}
                  frameloop={running ? 'always' : 'demand'}
                  dpr={[1, 1.5]}
                  gl={{ antialias: true, powerPreference: 'low-power' }}
                  camera={{ fov: 30, near: 0.05, far: 50, position: [3, 1.5, 3] }}>
                  <Scene loaded={loaded} frame={frame} model={model} turn={turn} seek={seek} onTime={send} />
                </Canvas>
              </DrawingError>
              <View
                ref={dragArea}
                style={styles.drag}
                testID="model-drag"
                accessibilityHint="Drag left or right to turn the model all the way around"
                onLayout={(event) => {
                  drag.current.width = event.nativeEvent.layout.width;
                }}
                {...({ dataSet: { turn: String(Math.round(turn)) } } as object)}
                {...phoneDrag}
              />
            </View>
          ) : (
            <View style={styles.cover} testID="model-loading">
              {picture !== undefined ? <Image source={picture} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} /> : null}
              <View style={styles.loadingTag}>
                <ActivityIndicator color={colors.accent} />
                {progress ? (
                  <Text style={styles.loadingText} testID="model-download-progress" accessibilityLiveRegion="polite">
                    Downloading the 3D animation, {percent}% of {sizeText(progress.total)}
                  </Text>
                ) : (
                  <Text style={styles.loadingText}>Loading the 3D animation</Text>
                )}
              </View>
              {progress ? (
                <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <View style={[styles.barFill, { width: `${percent}%` }]} />
                </View>
              ) : null}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 300,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: SCENE_BACKGROUND,
  },
  canvas: { flex: 1 },
  // Over the canvas. On the web: a grab hand, no text selection, and the browser keeps up-and-down page scrolling.
  drag: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    ...Platform.select({ web: { cursor: 'grab', touchAction: 'pan-y', userSelect: 'none' } as object, default: {} }),
  },
  cover: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  notReadyTag: { borderRadius: radius.sm, backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 2 },
  notReadyTagText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  notReadyText: { fontFamily: fonts.body, fontSize: 15, color: colors.text, textAlign: 'center' },
  coverTitle: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text, textAlign: 'center' },
  center: { textAlign: 'center' },
  loadingTag: {
    position: 'absolute',
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.7)',
    maxWidth: '92%',
  },
  loadingText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text, flexShrink: 1 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, backgroundColor: colors.line },
  barFill: { height: 4, backgroundColor: colors.accent },
});
