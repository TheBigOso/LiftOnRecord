/**
 * The first thing the app shows: agree to the terms of service (GYM-467, issue 1218). Nothing of the app is drawn behind
 * it, so a workout waiting on the phone is not touched. The two texts open right here and not as pages, because the
 * router has not started yet. Without agreeing the person can read both, and the phone's back button leaves the app.
 */

import { usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { colors, fonts, spacing, type } from '@/constants/theme';
import { screens } from '@/shell/routes';

import { acceptTerms, useTermsAnswer } from './accepted';
import { LegalHeader } from './legal-header';
import { DraftNote, LegalText } from './legal-text';
import { legalDocs, otherDoc, whatChanged, type LegalKey } from './text';

export function TermsGate({ children }: { children: ReactNode }) {
  const answer = useTermsAnswer();
  if (answer === 'accepted') return children;
  if (answer === 'reading') return null;
  return <AskTerms changed={answer === 'changed'} />;
}

function AskTerms({ changed }: { changed: boolean }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  // Somebody who opened the address of one of the texts gets to read it first.
  const [reading, setReading] = useState<LegalKey | null>(
    pathname === screens.terms.path ? 'terms' : pathname === screens.privacy.path ? 'privacy' : null
  );

  useEffect(() => {
    if (Platform.OS !== 'android' || !reading) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setReading(null);
      return true;
    });
    return () => sub.remove();
  }, [reading]);

  if (reading) {
    return (
      <View style={styles.root} testID="terms-reading">
        <LegalHeader title={legalDocs[reading].title} onBack={() => setReading(null)} />
        <LegalText which={reading} onOther={() => setReading(otherDoc(reading))} />
      </View>
    );
  }
  return (
    <View style={styles.root} testID="terms-ask">
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.body, { paddingTop: insets.top + spacing.xl }]}>
        <View style={styles.column}>
          <Text style={styles.wordmark}>Lift On Record</Text>
          <Text accessibilityRole="header" style={type.title}>
            {changed ? 'Our terms have changed' : 'Before you start'}
          </Text>
          {changed && whatChanged ? <Text style={styles.para}>{whatChanged}</Text> : null}
          <Text style={styles.para}>
            To use the app, you need to be 13 or older and agree to our terms of service. The privacy policy says what the app keeps about you.
          </Text>
          <DraftNote />
          <Button label="Read the terms of service" testID="read-terms" lines={2} onPress={() => setReading('terms')} />
          <Button label="Read the privacy policy" testID="read-privacy" lines={2} onPress={() => setReading('privacy')} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label="I agree" variant="primary" testID="terms-agree" onPress={acceptTerms} style={styles.column} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  body: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  column: { width: '100%', maxWidth: 480, gap: spacing.lg },
  wordmark: { fontSize: 40, fontFamily: fonts.displayBold, color: colors.accent },
  para: { ...type.body, lineHeight: 23 },
  foot: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.line },
});
