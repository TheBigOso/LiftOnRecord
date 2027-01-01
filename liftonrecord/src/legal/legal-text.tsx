/** The words of the terms of service or the privacy policy (GYM-466), for the page and for the first-open screen. */

import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextLink } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';

import { draftNote, legalDocs, legalDraft, otherDoc, type LegalKey } from './text';

export function DraftNote() {
  if (!legalDraft) return null;
  return (
    <View style={styles.draft} testID="legal-draft">
      <Text style={type.bodyBold}>{draftNote}</Text>
    </View>
  );
}

/** `onOther` opens the other of the two texts. */
export function LegalText({ which, onOther }: { which: LegalKey; onOther: () => void }) {
  const doc = legalDocs[which];
  const insets = useSafeAreaInsets();
  return (
    // A new key starts the other text at its top.
    <ScrollView key={which} style={styles.scroll} contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 64 }]} testID={`legal-${which}`}>
      <View style={styles.column}>
        <DraftNote />
        <Text style={type.small}>{doc.updated}</Text>
        <Text style={styles.para}>{doc.intro}</Text>
        {doc.sections.map((section) => (
          <View key={section.id} style={styles.section}>
            <Text accessibilityRole="header" aria-level={2} style={type.heading}>
              {section.heading}
            </Text>
            {section.body.map((line) =>
              line.startsWith('- ') ? (
                <View key={line} style={styles.bulletRow}>
                  <Text style={styles.para} aria-hidden>
                    {'\u2022'}
                  </Text>
                  <Text style={[styles.para, styles.grow]}>{line.slice(2)}</Text>
                </View>
              ) : (
                <Text key={line} style={styles.para}>
                  {line}
                </Text>
              )
            )}
          </View>
        ))}
        <TextLink label={`Read the ${legalDocs[otherDoc(which)].title.toLowerCase()}`} testID="legal-other" onPress={onOther} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  body: { padding: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: 720, gap: spacing.md },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  para: { ...type.body, lineHeight: 23 },
  bulletRow: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1, minWidth: 0 },
  draft: { borderWidth: 1, borderColor: colors.accent, borderRadius: radius.md, backgroundColor: colors.accentSoft, padding: spacing.md },
});
