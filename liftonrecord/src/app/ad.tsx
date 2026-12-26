import { Redirect } from 'expo-router';

import { AdScreen } from '@/plan/ad-screen';
import { paidPlanScreensGoHome } from '@/plan/hidden-plan-screens';
import { href, screens } from '@/shell/routes';
import { useSession } from '@/state/session';

/** Screen 2, Free plan ad (GYM-74, GYM-82). Built in src/plan/. While everyone is Pro the address opens Home instead (GYM-289.1). */
export default function Screen() {
  const session = useSession();
  if (paidPlanScreensGoHome(session)) return <Redirect href={href(screens.home.path)} />;
  return <AdScreen />;
}
