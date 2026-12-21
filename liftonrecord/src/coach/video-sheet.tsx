/**
 * Add a video (GYM-47, GYM-79.4): first the size and length limits, then consent before the first upload.
 * STAND-IN: the limits are not decided (GYM-47.1 research) and where the video is kept and for how long is not
 * decided either, so the copy says so. Consent follows GYM-20: three lines at most, two equal-sized buttons.
 */

import { Modal, StyleSheet, Text, View } from 'react-native';

import { useRestoreFocus } from '@/hooks/use-restore-focus';
import { Button } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';

import { cancelVideo, continueVideo, giveVideoConsent } from './actions';
import { useCoach } from './store';

export function VideoSheet() {
  const coach = useCoach();
  const visible = coach.videoStep !== 'none';
  useRestoreFocus(visible);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cancelVideo}>
      <View style={styles.scrim}>
        {coach.videoStep === 'limits' ? (
          <View style={styles.sheet} testID="coach-video-limits" accessibilityRole="alert" aria-modal>
            <Text accessibilityRole="header" style={type.title}>
              Add a video
            </Text>
            <Text style={type.body}>Up to 60 seconds and 100 MB. Film the whole lift from the side.</Text>
            <Text style={type.small}>Stand-in: the limits are not decided yet. This picks a sample clip.</Text>
            <View style={styles.buttons}>
              <View style={styles.half}><Button label="Cancel" variant="secondary" testID="coach-video-cancel" onPress={cancelVideo} style={styles.full} /></View>
              <View style={styles.half}><Button label="Choose video" variant="primary" testID="coach-video-continue" onPress={continueVideo} style={styles.full} /></View>
            </View>
          </View>
        ) : coach.videoStep === 'consent' ? (
          <View style={styles.sheet} testID="coach-consent" accessibilityRole="alert" aria-modal>
            <Text accessibilityRole="header" style={type.title}>
              Send your video?
            </Text>
            <Text style={type.body}>Only the AI coach sees it, to check your form.</Text>
            <Text style={type.body}>Where it is kept and for how long is not decided yet.</Text>
            <Text style={type.body}>You can delete it at any time.</Text>
            <View style={styles.buttons}>
              <View style={styles.half}><Button label="Not now" variant="secondary" testID="coach-consent-not-now" onPress={cancelVideo} style={styles.full} /></View>
              <View style={styles.half}><Button label="Allow" variant="primary" testID="coach-consent-allow" onPress={giveVideoConsent} style={styles.full} /></View>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  sheet: {
    width: '100%',
    maxWidth: 480,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  // Equal halves whatever the label (GYM-20: two equal-sized buttons).
  half: { width: '50%', flexShrink: 1, minWidth: 0 },
  full: { width: '100%', paddingHorizontal: spacing.sm },
});
