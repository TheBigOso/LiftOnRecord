/**
 * The 3D model panel and Working muscles (GYM-52, GYM-07, GYM-238). Every exercise plays its 3D
 * model (GYM-417) in the 3D player (model-player.tsx, loaded only when needed), which downloads it the first time. An
 * exercise the app does not know keeps the clearly labelled stand-in box. Play, the camera angle, the speed and the time stamps work on both; the state carries over
 * when the exercise changes, as GYM-52 asks. On the 3D player the user can also drag left or right to turn the model
 * all the way around (GYM-52.1); Front, Side and Back go back to that straight angle.
 */

import { Image } from 'expo-image';
import { lazy, Suspense, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useVerdict } from '@/exercises/auto-download';
import { DataWarning } from '@/exercises/data-warning';
import { isRecovery } from '@/exercises/recovery';
import { stepsFor } from '@/exercises/steps';
import { usePicture } from '@/exercises/stills';
import { modelFor } from '@/exercises/top50';

import { DownloadButton } from './download-button';
import { timeText, workingMuscles } from './stand-in';
import { tiltText, turnText, viewKey } from './turn';
import { Chip, LinkButton, Section } from './ui';

/** `turn`: degrees the user turned the model by dragging (GYM-52.1, src/workout/turn.ts); 0 is the angle as picked. */
export type ModelState = { playing: boolean; angle: 'Front' | 'Side' | 'Back'; speed: '0.5x' | '1x'; at: number; turn: number; tilt: number };
export const startingModel: ModelState = { playing: false, angle: 'Front', speed: '1x', at: 0, turn: 0, tilt: 0 };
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
  onTap,
  onChangeGroups,
  downloadButton,
}: {
  slug?: string;
  name: string;
  group?: string;
  model: ModelState;
  onModel: (change: Partial<ModelState>) => void;
  /** A tap on the 3D model (GYM-379). Missing when it is switched off in Workout settings (GYM-380). */
  onTap?: () => void;
  onChangeGroups?: () => void;
  /** Shows the down-arrow button on the 3D box (GYM-434). It always shows while exercises don't download by themselves (GYM-464). */
  downloadButton?: boolean;
}) {
  const real = slug ? modelFor(slug) : undefined;
  // Goes up when the download button tries again, so the player opens the model anew.
  const [retry, setRetry] = useState(0);
  const picture = usePicture(slug ?? '');
  const byItself = useVerdict() === 'go';
  const listed = real?.exercise;
  // The top 250 and the newer exercises list their own muscles; the rest keep the stand-in list by group until GYM-07.
  const own = listed ? undefined : stepsFor(slug)?.muscles;
  const known = Boolean(listed || own?.length);
  const muscles = listed ? { main: listed.main, helping: listed.helpers } : own?.length ? { main: own, helping: [] } : workingMuscles(group);
  // How the model was dragged away from the picked view, if it was.
  const moved = real
    ? [turnText(model.turn), tiltText(model.tilt, real.frame.views[viewKey(model.angle)].pitch)].filter(Boolean).map((words) => `${words}, `).join('')
    : '';
  // A sauna has one drawn picture: nothing to play, turn or download, and no working muscles (GYM-472).
  if (isRecovery(slug)) {
    return (
      <View style={styles.drawing} testID="model-drawing">
        <Image source={picture} style={styles.drawn} contentFit="contain" accessibilityLabel={`Drawing of ${name}`} />
      </View>
    );
  }
  const length = real ? real.frame.clipSeconds : clipLength;
  return (
    <View style={styles.wrap} testID="model-box">
      {real && slug ? (
        <View>
          <Suspense
            fallback={
              <View style={styles.waiting} testID="model-loading">
                <ActivityIndicator color={colors.accent} />
              </View>
            }>
            <ModelPlayer
              key={`${slug}-${retry}`}
              slug={slug}
              name={name}
              picture={picture}
              frame={real.frame}
              model={model}
              onTime={(at) => onModel({ at })}
              onTurn={(turn, tilt) => onModel({ turn, tilt })}
              onTap={onTap}
            />
          </Suspense>
          {downloadButton || !byItself ? (
            <View style={styles.download}>
              <DownloadButton slug={slug} name={name} onRetry={() => setRetry(retry + 1)} />
            </View>
          ) : null}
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
      <DataWarning />
      <Text style={type.small} testID="model-status" accessibilityLiveRegion="none">
        {model.angle} view, {moved}{model.speed === '0.5x' ? 'half speed' : 'normal speed'}, {model.playing ? 'playing' : 'paused'} at {timeText(model.at)} of {timeText(length)}
      </Text>
      <View style={styles.controls}>
        <Chip
          label={model.playing ? 'Pause' : 'Play'}
          accessibilityLabel={model.playing ? 'Pause the animation' : 'Play the animation'}
          testID="model-play"
          selected={model.playing}
          onPress={() => onModel({ playing: !model.playing })}
        />
        {(['Front', 'Side', 'Back'] as const).map((angle) => (
          <Chip key={angle} label={angle} accessibilityLabel={`${angle} view`} testID={`model-angle-${angle}`} selected={model.angle === angle} onPress={() => onModel({ angle, turn: 0, tilt: 0 })} />
        ))}
        {(['0.5x', '1x'] as const).map((speed) => (
          <Chip key={speed} label={speed === '0.5x' ? '0.5×' : '1×'} accessibilityLabel={`Speed ${speed === '0.5x' ? 'half' : 'normal'}`} testID={`model-speed-${speed}`} selected={model.speed === speed} onPress={() => onModel({ speed })} />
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
        {known ? null : <Text style={type.small}>Stand-in list by muscle group until each exercise has its own (GYM-07).</Text>}
        {onChangeGroups ? <LinkButton label="Change today's muscle groups" testID="change-groups" onPress={onChangeGroups} /> : null}
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  // Over the 3D box, at its upper right (GYM-434).
  download: { position: 'absolute', top: spacing.sm, right: spacing.sm },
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
  drawing: { height: 300, alignItems: 'center', borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface },
  drawn: { height: 300, aspectRatio: 1 },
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
