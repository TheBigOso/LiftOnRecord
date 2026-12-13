/**
 * The 3D model panel and Working muscles (GYM-52, GYM-07, GYM-238). Every exercise in the library plays its model
 * in the 3D player (model-player.tsx, loaded only when needed): the top 50 (GYM-235) from the app in builds that
 * carry them, every other one downloaded from Storage the first time the exercise is opened and saved on the
 * device (the top 250, GYM-241; the whole library, GYM-266).
 * A build with no server address to download from (the builds made for the check scripts) keeps two stand-ins: one
 * of the next 200 (GYM-240) shows its still picture with a note, and an exercise outside the top 250 shows the
 * clearly labelled stand-in box. Play, the camera angle, the speed and the time stamps work on all of them; the
 * state carries over when the exercise changes, as GYM-52 asks. On the 3D player the user can also drag left or
 * right to turn the model all the way around (GYM-52.1); Front, Side and Back go back to that straight angle.
 */

import { Image } from 'expo-image';
import { lazy, Suspense, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { nextExercise } from '@/exercises/top250';
import { modelFor, pictureFor } from '@/exercises/top50';

import { timeText, workingMuscles } from './stand-in';
import { turnText } from './turn';
import { Chip, LinkButton, Section } from './ui';

/** `turn`: degrees the user turned the model by dragging (GYM-52.1, src/workout/turn.ts); 0 is the angle as picked. */
export type ModelState = { playing: boolean; angle: 'Front' | 'Side' | 'Back'; speed: '0.5x' | '1x'; at: number; turn: number };
export const startingModel: ModelState = { playing: false, angle: 'Front', speed: '1x', at: 0, turn: 0 };
/** The stand-in clip length in seconds. */
export const clipLength = 6;

/** The three.js player is big, so it loads only when an exercise with a model is opened. */
const ModelPlayer = lazy(() => import('./model-player').then((module) => ({ default: module.ModelPlayer })));

/** True when the exercise plays a real model (the stand-in clock in workout-screen.tsx then stays off). */
export function hasModel(slug: string | undefined): boolean {
  return Boolean(slug && modelFor(slug));
}

export function ModelBox({
  slug,
  name,
  group,
  model,
  onModel,
  onChangeGroups,
}: {
  slug?: string;
  name: string;
  group?: string;
  model: ModelState;
  onModel: (change: Partial<ModelState>) => void;
  onChangeGroups?: () => void;
}) {
  const real = slug ? modelFor(slug) : undefined;
  // One of the next 200 in a build that cannot download it (no server address): picture only.
  const later = !real && slug ? nextExercise(slug) : undefined;
  const listed = real?.exercise ?? later;
  // The top 250 list their own muscles; the rest (which have a model but no row of their own) keep the stand-in list
  // by group until GYM-07.
  const muscles = listed ? { main: listed.main, helping: listed.helpers } : workingMuscles(group);
  const still = later && slug ? pictureFor(slug) : undefined;
  const length = real ? real.frame.clipSeconds : clipLength;
  // Storage has no file for this exercise yet (the player shows "Model not ready yet"): nothing to play, so the
  // status line is hidden and Play, the angles and the speeds are turned off until Try again loads it.
  const [notReadySlug, setNotReadySlug] = useState<string | null>(null);
  const notReady = Boolean(real && slug && notReadySlug === slug);
  return (
    <View style={styles.wrap} testID="model-box">
      {real && slug ? (
        <Suspense
          fallback={
            <View style={styles.waiting} testID="model-loading">
              <ActivityIndicator color={colors.accent} />
            </View>
          }>
          <ModelPlayer
            key={slug}
            slug={slug}
            name={name}
            picture={pictureFor(slug)}
            frame={real.frame}
            model={model}
            onTime={(at) => onModel({ at })}
            onTurn={(turn) => onModel({ turn })}
            onNotReady={(now) => setNotReadySlug((old) => (now ? slug : old === slug ? null : old))}
          />
        </Suspense>
      ) : later ? (
        <View style={styles.later} testID="model-picture-only" accessibilityLabel={`${name}. This build cannot download the 3D model; the app downloads it when you open the exercise.`}>
          {still !== undefined ? (
            <View aria-hidden style={styles.laterPicture} testID="model-picture-only-picture">
              <Image source={still} style={styles.laterImage} contentFit="contain" accessible={false} />
            </View>
          ) : null}
          <Text style={[type.small, styles.center]}>3D model downloads when you open it in the app (this build has no server to download from)</Text>
        </View>
      ) : (
      <View
        style={styles.box}
        testID="model-stand-in"
        accessibilityLabel={`Stand-in for the ${name} animation. The exercise animation player is not built yet.`}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Stand-in</Text>
        </View>
        <Text style={styles.boxTitle}>Exercise animation goes here</Text>
        <Text style={[type.small, styles.center]}>
          The 3D player is not in the app yet. {name}, {model.angle.toLowerCase()} view, {model.speed}, {model.playing ? 'playing' : 'paused'} at {timeText(model.at)}.
        </Text>
        <View style={styles.progress} accessibilityLabel={`Time ${timeText(model.at)} of ${timeText(clipLength)}`}>
          <View style={[styles.progressFill, { width: `${(model.at / clipLength) * 100}%` }]} />
        </View>
      </View>
      )}
      {notReady ? null : (
      <Text style={type.small} testID="model-status" accessibilityLiveRegion="none">
        {model.angle} view, {real && turnText(model.turn) ? `${turnText(model.turn)}, ` : ''}{model.speed === '0.5x' ? 'half speed' : 'normal speed'}, {model.playing ? 'playing' : 'paused'} at {timeText(model.at)} of {timeText(length)}
      </Text>
      )}
      <View style={styles.controls}>
        <Chip
          label={model.playing && !notReady ? 'Pause' : 'Play'}
          accessibilityLabel={notReady ? 'Play, off until the 3D animation is uploaded' : model.playing ? 'Pause the animation' : 'Play the animation'}
          testID="model-play"
          selected={notReady ? false : model.playing}
          disabled={notReady}
          onPress={() => onModel({ playing: !model.playing })}
        />
        {(['Front', 'Side', 'Back'] as const).map((angle) => (
          <Chip key={angle} label={angle} accessibilityLabel={`${angle} view`} testID={`model-angle-${angle}`} selected={!notReady && model.angle === angle} disabled={notReady} onPress={() => onModel({ angle, turn: 0 })} />
        ))}
        {(['0.5x', '1x'] as const).map((speed) => (
          <Chip key={speed} label={speed === '0.5x' ? '0.5×' : '1×'} accessibilityLabel={`Speed ${speed === '0.5x' ? 'half' : 'normal'}`} testID={`model-speed-${speed}`} selected={!notReady && model.speed === speed} disabled={notReady} onPress={() => onModel({ speed })} />
        ))}
      </View>
      <Section title="Working muscles" testID="working-muscles">
        <Text style={type.body} testID="muscles-main">
          <Text style={styles.main}>Main: </Text>
          {muscles.main.join(', ')}
        </Text>
        {muscles.helping.length > 0 ? (
          <Text style={type.body} testID="muscles-helping">
            <Text style={styles.helping}>Helping: </Text>
            {muscles.helping.join(', ')}
          </Text>
        ) : null}
        {listed ? null : <Text style={type.small}>Stand-in list by muscle group until each exercise has its own (GYM-07).</Text>}
        {onChangeGroups ? <LinkButton label="Change today's muscle groups" testID="change-groups" onPress={onChangeGroups} /> : null}
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  box: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: '#161616',
  },
  later: { alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface },
  laterPicture: { width: '100%', maxWidth: 300, aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden' },
  laterImage: { width: '100%', height: '100%' },
  waiting: { height: 300, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.surface },
  tag: { borderRadius: radius.sm, backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  boxTitle: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text, textAlign: 'center' },
  center: { textAlign: 'center' },
  progress: { alignSelf: 'stretch', height: 6, borderRadius: 3, backgroundColor: colors.line, marginTop: spacing.sm, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.accent },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  main: { fontFamily: fonts.bodyBold, color: '#FF5A4E' },
  helping: { fontFamily: fonts.bodyBold, color: '#FFB547' },
});
