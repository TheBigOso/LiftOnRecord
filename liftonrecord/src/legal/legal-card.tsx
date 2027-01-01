/** Terms and privacy on Profile (GYM-466): opens either text. */

import { Card, SmallButton } from '@/profile/ui';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';

export function LegalCard() {
  return (
    <Card title="Terms and privacy" testID="card-legal">
      <SmallButton label="Terms of service" testID="open-terms" onPress={() => open(screens.terms.path)} />
      <SmallButton label="Privacy policy" testID="open-privacy" onPress={() => open(screens.privacy.path)} />
    </Card>
  );
}
