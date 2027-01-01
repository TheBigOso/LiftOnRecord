/**
 * Terms of service (screen 15, /terms) and Privacy policy (screen 16, /privacy), GYM-466. Opened from Profile, where the
 * frame gives the title and the back button. Signed out there is no frame, so the page brings its own.
 */

import { View } from 'react-native';

import { open, useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { LegalHeader } from './legal-header';
import { LegalText } from './legal-text';
import { legalDocs, otherDoc, type LegalKey } from './text';

export function LegalScreen({ which }: { which: LegalKey }) {
  const { signedIn } = useSession();
  const goTo = useGoTo();
  return (
    <View style={{ flex: 1 }} testID={`screen-${screens[which].number}`}>
      {signedIn ? null : <LegalHeader title={legalDocs[which].title} onBack={() => goTo(screens.signIn.path)} />}
      <LegalText which={which} onOther={() => open(screens[otherDoc(which)].path)} />
    </View>
  );
}
