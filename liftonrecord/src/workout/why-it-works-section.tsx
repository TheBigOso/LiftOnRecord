/**
 * The Exercise page's "Why it works" section (GYM-58.4, GYM-39.6; mockup: design-source/mockup/gen/screens.py, why_one).
 * The exercise's name, its short summary, how close the research is, a "Not yet reviewed by a physical therapist"
 * note until the review is done, and the numbered sources in two lists: Studies and journals, then Articles and
 * websites. Tapping a source opens it. The section changes with the exercise on screen.
 * Exercises with no checked research yet say "No good research found yet" instead of padding the list (GYM-39).
 */

import { Linking, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

import { LinkButton, Section, styles as ui } from './ui';
import { checkedText, linkHost, sourceLine, whyItWorksFor, type NumberedSource } from './why-it-works';

export function WhyItWorks({ id, name, onLayout }: { id: string; name: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  const info = whyItWorksFor(id);
  if (!info) {
    return (
      <Section title="Why it works" testID="why-it-works" onLayout={onLayout}>
        <Text style={styles.name} testID="why-exercise">
          {name}
        </Text>
        <Text style={type.body} testID="why-none">
          No good research found yet.
        </Text>
        <Text style={type.small}>
          Each exercise is looked up in turn. Checked studies and articles show here once they are found, with a short summary reviewed by a physical therapist. We look at the American College of Sports Medicine first:
        </Text>
        <LinkButton label="American College of Sports Medicine (acsm.org)" testID="source-link" onPress={() => Linking.openURL('https://acsm.org/')} />
      </Section>
    );
  }
  return (
    <Section title="Why it works" testID="why-it-works" onLayout={onLayout}>
      <Text style={styles.name} testID="why-exercise">
        {name}
      </Text>
      <Text style={styles.summary} testID="why-summary">
        {info.summary}
      </Text>
      <Text style={type.small} testID="why-closeness">
        <Text style={styles.bold}>How close the research is: </Text>
        {info.closeness}
      </Text>
      {info.reviewed ? null : (
        <Text style={ui.note} testID="why-not-reviewed">
          Not yet reviewed by a physical therapist.
        </Text>
      )}
      <View style={styles.lists}>
        <SourceList title="Studies and journals" testID="why-studies" sources={info.studies} />
        <SourceList title="Articles and websites" testID="why-websites" sources={info.websites} />
      </View>
      <Text style={type.small} testID="why-checked">
        Each link opens the source. These are real sources, found and opened on {checkedText(info.checked)}. Not medical advice.
      </Text>
    </Section>
  );
}

function SourceList({ title, testID, sources }: { title: string; testID: string; sources: NumberedSource[] }) {
  return (
    <View style={styles.list} testID={testID}>
      <Text accessibilityRole="header" style={styles.listTitle}>
        {title}
      </Text>
      {sources.length === 0 ? <Text style={type.small}>None found yet.</Text> : sources.map((source) => <SourceRow key={source.number} source={source} />)}
    </View>
  );
}

function SourceRow({ source }: { source: NumberedSource }) {
  const line = sourceLine(source);
  const host = linkHost(source.link);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Source ${source.number}: ${source.title}. ${line}. Opens ${host}.`}
      accessibilityHint="Opens the source in your browser"
      testID={`why-source-${source.number}`}
      onPress={() => Linking.openURL(source.link)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{source.number}</Text>
      </View>
      <View style={styles.rowText}>
        <Text style={type.bodyBold}>{source.title}</Text>
        {line ? <Text style={type.small}>{line}</Text> : null}
        <Text style={styles.host} numberOfLines={1}>
          {host} ↗
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: fonts.bodyBold, fontSize: textSize.body, color: '#FFA35C', marginTop: -spacing.sm },
  summary: { ...type.body, color: '#D6D6D6', lineHeight: 23 },
  bold: { fontFamily: fonts.bodyBold, color: colors.text },
  lists: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  list: { flexGrow: 1, flexBasis: 300, minWidth: 0, gap: spacing.sm },
  listTitle: { ...type.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    minHeight: touchTarget,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.7 },
  badge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.accent },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  host: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.accent },
});
