/**
 * The nine muscle group tiles, and the seven extra categories behind More categories (GYM-418) (GYM-86, GYM-87, GYM-123, GYM-92):
 * after an All tile in the upper left (Ryan, 2026-12-30, GYM-396), on until a group is picked unless the gear on Pick exercises says otherwise (GYM-495); tapping it takes the picked ones off.
 * Its star keeps it there; without the star it goes to the very end (GYM-445).
 * Tap to select, tap again to unselect, star to move a group to the top. Nothing opens until Next.
 * Each tile shows its group's picture (GYM-236): an original body outline with the group's area in orange.
 */

import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Star } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { dayInUse } from '@/pick/start-day';
import { getSession, setSession, useSession } from '@/state/session';

import { everyGroupPicture, groupPictures } from './group-pictures';
import { allOn, orderedGroups, toggled } from './groups';
import { dayOnOpen, startGroupsFor } from './start-groups';

/** A tile is a tick box: on the web, Space toggles it. */
function keyboardToggle(toggle: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      // Enter already presses the tile on the web; handling it here too would toggle it twice.
      if (key.key === ' ') {
        key.preventDefault();
        toggle();
      }
    },
  };
}

/** The narrowest a tile may be, so a name such as Stretching never breaks across lines. */
const minTileWidth = 120;

type TileProps = { label: string; on: boolean; picture: number; testID: string; pictureTestID: string; onToggle: () => void };

function Tile({ label, on, picture, testID, pictureTestID, onToggle }: TileProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      // react-native-web needs aria-checked written out for a role of checkbox.
      aria-checked={on}
      testID={testID}
      onPress={onToggle}
      {...keyboardToggle(onToggle)}
      style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && styles.pressed]}>
      {/* Decoration only: the tile's name is its accessible name. */}
      <View aria-hidden style={styles.picture} testID={pictureTestID}>
        <Image source={picture} style={styles.pictureImage} contentFit="contain" accessible={false} />
      </View>
      <Text style={styles.tileName}>{label}</Text>
      {on ? (
        <View style={styles.tick}>
          <Text style={styles.tickMark}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** Starring moves a tile and never changes what is selected. */
function StarButton({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={on ? `Unstar ${label}` : `Star ${label}`} testID={`star-${label}`} hitSlop={4} onPress={onPress} style={styles.starButton}>
      <Star on={on} size={20} offColor={colors.text} />
    </Pressable>
  );
}

const pick = (selectedGroups: string[], allOff = false) => setSession({ selectedGroups, allOff, todayMessage: '', addExercisesAsk: false });

export function MuscleGroups({ maxColumns }: { maxColumns: number }) {
  const session = useSession();
  const [more, setMore] = useState(false);
  const { tiles: groups, folded } = orderedGroups(session.starredGroups, session.selectedGroups, more);
  // Two or three tiles per row, as many as fit at the narrowest width. Each tile is the measured width, less the gaps, divided by the columns.
  const [width, setWidth] = useState(0);
  const columns = width > 0 ? Math.max(2, Math.min(maxColumns, Math.floor((width + spacing.md) / (minTileWidth + spacing.md)))) : maxColumns;
  const tileWidth = width > 0 ? Math.floor((width - spacing.md * (columns - 1)) / columns) : undefined;

  // With nothing selected, what the person starts with is selected again each time the page opens (GYM-445, GYM-495).
  useFocusEffect(
    useCallback(() => {
      const now = getSession();
      const day = dayOnOpen(now, startGroupsFor(now.startGroups), dayInUse());
      if (day) setSession(day);
    }, [])
  );

  const all = allOn(session.selectedGroups, session.allOff);
  // Starred, as it is from the start, All is the first tile whatever else is starred; unstarred it is the very last (GYM-445).
  const allTile = (
    <View key="all" style={[styles.tileWrap, { width: tileWidth }]}>
      <Tile label="All" on={all} picture={everyGroupPicture} testID="all-groups" pictureTestID="muscle-picture-all" onToggle={() => pick([], all)} />
      <StarButton label="All" on={session.allStarred} onPress={() => setSession({ allStarred: !session.allStarred })} />
    </View>
  );

  return (
    <View style={styles.section} testID="muscle-groups">
      <View style={styles.headRow}>
        <Text accessibilityRole="header" style={type.title}>
          Muscle groups
        </Text>
        <Text style={type.small}>Starred first</Text>
      </View>
      <Text style={type.small}>Tap one muscle group or several. Nothing opens until you press Next.</Text>
      <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {session.allStarred ? allTile : null}
        {groups.map((group) => {
          const on = session.selectedGroups.includes(group);
          const starred = session.starredGroups.includes(group);
          const toggle = () => {
            const next = toggled(session.selectedGroups, group);
            // The last one taken off leaves All on, or nothing for someone who starts with none (GYM-495).
            pick(next, next.length === 0 && session.startGroups === 'none');
          };
          return (
            <View key={group} style={[styles.tileWrap, { width: tileWidth }]}>
              <Tile label={group} on={on} picture={groupPictures[group]} testID={`group-${group}`} pictureTestID={`muscle-picture-${group}`} onToggle={toggle} />
              <StarButton label={group} on={starred} onPress={() => setSession({ starredGroups: toggled(session.starredGroups, group) })} />
            </View>
          );
        })}
        {session.allStarred ? null : allTile}
      </View>
      {folded.length > 0 ? (
        <Button label={more ? 'Fewer categories' : `More categories (${folded.length})`} variant="secondary" testID="more-categories" onPress={() => setMore(!more)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'flex-start' },
  tileWrap: { position: 'relative' },
  tile: {
    minHeight: 104,
    justifyContent: 'flex-end',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    ...Platform.select({ web: { cursor: 'pointer' as const }, default: {} }),
  },
  // Between the tick (top left) and the star (top right), so neither covers it.
  picture: { alignSelf: 'center', width: 52, height: 84 },
  pictureImage: { width: '100%', height: '100%' },
  tileOn: { borderColor: colors.accent, borderWidth: 2, backgroundColor: colors.accentSoft },
  pressed: { opacity: 0.8 },
  tileName: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text },
  tick: {
    position: 'absolute',
    left: spacing.md,
    top: spacing.md,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickMark: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.onAccent },
  starButton: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
