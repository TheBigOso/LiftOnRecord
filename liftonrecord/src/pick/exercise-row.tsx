/**
 * One exercise on Pick exercises, as a row or as a tile (GYM-448). Workout settings chooses which: thin, small,
 * medium and large are rows, each with a bigger picture than the one before (thin has none), and tiles stand side by side.
 * In every size a tap picks it for today, the star favorites it and never picks it, and Details opens it over the list.
 */

import { Image } from 'expo-image';
import { Keyboard, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon, Star } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useDownload } from '@/exercises/model-source';
import { usePictureState } from '@/exercises/stills';
import { getSession, setSession } from '@/state/session';

import { numberedLine, numberLabel, spokenLine, type Exercise } from './library';
import { pictureSide, type ListSize } from './list-size';
import { togglePick, toggleStarred } from './picks';

type Props = { exercise: Exercise; picked: boolean; starred: boolean; onDetails: (exercise: Exercise) => void };

/** What a screen reader and a keyboard need to pick an exercise, the same in every size. */
function pickProps(exercise: Exercise, picked: boolean) {
  // Picking puts the keyboard away, so the rest of the results can be seen and scrolled (GYM-428).
  const toggle = () => {
    Keyboard.dismiss();
    togglePick(getSession().pickedExercises, exercise.id);
  };
  return {
    accessibilityRole: 'checkbox',
    accessibilityLabel: `${exercise.name}. ${spokenLine(exercise)}`,
    accessibilityState: { checked: picked },
    'aria-checked': picked,
    testID: `ex-pick-${exercise.id}`,
    onPress: toggle,
    // react-native-web presses on Enter already; Space needs to be handled here.
    ...({
      onKeyDown: (event: { key: string; preventDefault: () => void }) => {
        if (event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      },
    } as object),
  } as const;
}

/** How the download of a selected exercise is going (GYM-435), or null when there is nothing to say. */
function statusOf({ state, percent }: ReturnType<typeof useDownload>): string | null {
  if (state === 'waiting' || state === 'downloading') return `${percent}%`;
  return state === 'failed' ? 'Not saved' : null;
}

/** A thin row has no picture to show it on, so it stands before the star. */
function ThinStatus({ id }: { id: string }) {
  const status = statusOf(useDownload(id));
  return status === null ? null : (
    <Text style={[type.small, styles.thinStatus]} testID={`ex-status-${id}`}>
      {status}
    </Text>
  );
}

/** The exercise's picture (GYM-446), with how its download is going over its bottom edge (GYM-435). */
export function Picture({ id, side }: { id: string; side: number | 'tile' }) {
  const picture = usePictureState(id);
  const status = statusOf(useDownload(id));
  return (
    <View aria-hidden style={side === 'tile' ? styles.tilePicture : [styles.picture, { width: side, height: side }]} testID={`ex-picture-${id}`}>
      {picture ? <Image source={picture} style={styles.pictureImage} contentFit="cover" accessible={false} /> : null}
      {picture === null ? (
        <View style={styles.noPicture}>
          <Text style={type.small}>Icon</Text>
        </View>
      ) : null}
      {status ? (
        <Text numberOfLines={1} style={styles.status} testID={`ex-status-${id}`}>
          {status}
        </Text>
      ) : null}
    </View>
  );
}

function PickedBand() {
  return (
    <View style={styles.band}>
      <Text style={styles.bandText}>Picked for today</Text>
    </View>
  );
}

function StarButton({ exercise, starred, tile = false }: { exercise: Exercise; starred: boolean; tile?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={starred ? `Remove ${exercise.name} from favorites` : `Add ${exercise.name} to favorites`}
      testID={`ex-star-${exercise.id}`}
      onPress={() => setSession({ starredExercises: toggleStarred(getSession().starredExercises, exercise.id) })}
      style={({ pressed }) => [tile ? [styles.corner, styles.cornerRight] : styles.star, pressed && styles.pressed]}>
      <View style={tile && styles.badge}>
        <Star on={starred} size={22} />
      </View>
    </Pressable>
  );
}

/** Details with its word, or in a thin row and on a tile only its icon. In a large row the word sits under the icon. */
function DetailsButton({ exercise, onDetails, look }: Pick<Props, 'exercise' | 'onDetails'> & { look: 'beside' | 'under' | 'icon' | 'tile' }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Details of ${exercise.name}`}
      testID={`ex-details-${exercise.id}`}
      onPress={() => onDetails(exercise)}
      style={({ pressed }) => [look === 'tile' ? [styles.corner, styles.cornerLeft] : styles.how, look === 'under' && styles.howUnder, pressed && styles.pressed]}>
      <View style={look === 'tile' && styles.badge}>
        <Icon name="expand" size={18} color={colors.accent} />
      </View>
      {look === 'beside' || look === 'under' ? <Text style={styles.howText}>Details</Text> : null}
    </Pressable>
  );
}

export function ExerciseRow({ size, exercise, picked, starred, onDetails }: Props & { size: Exclude<ListSize, 'tiles'> }) {
  const { width } = useWindowDimensions();
  const thin = size === 'thin';
  return (
    <View style={[styles.row, picked && styles.rowPicked]} testID={`ex-row-${exercise.id}`}>
      <Pressable {...pickProps(exercise, picked)} style={({ pressed }) => [styles.main, thin && styles.mainThin, pressed && styles.pressed]}>
        {thin ? null : <Picture id={exercise.id} side={pictureSide(size, width)} />}
        <View style={styles.words}>
          {picked && !thin ? <PickedBand /> : null}
          <Text style={styles.name}>
            {exercise.name}
          </Text>
          {thin ? null : (
            <Text style={type.small}>
              {numberedLine(exercise)}
            </Text>
          )}
        </View>
        {thin ? <Text style={[type.small, styles.thinStatus]}>{numberLabel(exercise)}</Text> : null}
        {thin ? <ThinStatus id={exercise.id} /> : null}
      </Pressable>
      <View style={[styles.side, thin && styles.sideThin]}>
        <StarButton exercise={exercise} starred={starred} />
        <DetailsButton exercise={exercise} onDetails={onDetails} look={thin ? 'icon' : size === 'large' ? 'under' : 'beside'} />
      </View>
    </View>
  );
}

export function ExerciseTile({ exercise, picked, starred, onDetails }: Props) {
  return (
    <View style={[styles.tile, picked && styles.rowPicked]} testID={`ex-row-${exercise.id}`}>
      <Pressable {...pickProps(exercise, picked)} style={({ pressed }) => [styles.tileMain, pressed && styles.pressed]}>
        <Picture id={exercise.id} side="tile" />
        <View style={styles.tileWords}>
          {picked ? <PickedBand /> : null}
          <Text style={styles.name}>
            {exercise.name}
          </Text>
          <Text style={type.small}>{numberLabel(exercise)}</Text>
        </View>
      </Pressable>
      <DetailsButton exercise={exercise} onDetails={onDetails} look="tile" />
      <StarButton exercise={exercise} starred={starred} tile />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  rowPicked: { borderColor: colors.accent, borderWidth: 2 },
  main: { flex: 1, minWidth: 0, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, paddingRight: spacing.md, paddingLeft: spacing.sm },
  picture: { borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surface },
  status: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 1, textAlign: 'center', fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text, backgroundColor: 'rgba(10, 10, 10, 0.75)' },
  noPicture: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pictureImage: { width: '100%', height: '100%' },
  words: { flex: 1, minWidth: 0, gap: 2 },
  band: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accent, marginBottom: 2 },
  bandText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  side: { alignItems: 'center', justifyContent: 'center', paddingRight: spacing.xs },
  star: { width: touchTarget + 4, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  how: { flexDirection: 'row', gap: spacing.xs, minHeight: touchTarget, minWidth: touchTarget + 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
  howText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.accent, textAlign: 'center' },
  howUnder: { flexDirection: 'column' },
  mainThin: { minHeight: touchTarget + 4, paddingVertical: spacing.xs, paddingLeft: spacing.md },
  thinStatus: { flexShrink: 0 },
  sideThin: { flexDirection: 'row' },
  tile: {
    flex: 1,
    minWidth: 0,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  tileMain: { flex: 1 },
  tilePicture: { width: '100%', aspectRatio: 1, overflow: 'hidden' },
  tileWords: { gap: 2, paddingHorizontal: spacing.sm + 2, paddingTop: spacing.sm, paddingBottom: spacing.md },
  corner: { position: 'absolute', top: 0, width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  cornerLeft: { left: 0 },
  cornerRight: { right: 0 },
  /** Dark behind an icon on a tile, so it reads on any picture. */
  badge: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.scrim },
  pressed: { opacity: 0.7 },
});
