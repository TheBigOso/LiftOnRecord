import { Redirect } from 'expo-router';

import { paidPlanScreensGoHome } from '@/plan/hidden-plan-screens';
import { GoProScreen } from '@/plan/go-pro-screen';
import { href, screens } from '@/shell/routes';
import { useSession } from '@/state/session';

/** Screen 2a, Go Pro (GYM-75). Built in src/plan/. While everyone is Pro the address opens Home instead (GYM-289.1). */
export default function Screen() {
  const session = useSession();
  if (paidPlanScreensGoHome(session)) return <Redirect href={href(screens.home.path)} />;
  return <GoProScreen />;
}
