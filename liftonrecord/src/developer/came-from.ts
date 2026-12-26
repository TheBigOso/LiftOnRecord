/**
 * The name of the screen the developer came from, for "Attach the screen I was on" (GYM-77 function 6).
 * The shell keeps `session.lastScreen`, the last screen shown that is not the Menu or the Developer panel
 * (src/shell/trail.ts). Opened straight from its address there is none, and the panel itself is named.
 */

import { screenForPath, screens } from '@/shell/routes';
import { useSession } from '@/state/session';

export function cameFromName(lastScreen: string): string {
  const screen = lastScreen ? screenForPath(lastScreen) : undefined;
  if (!screen || screen.path === screens.menu.path || screen.path === screens.developer.path) {
    return `${screens.developer.number} ${screens.developer.name}`;
  }
  return `${screen.number} ${screen.name}`;
}

export function useCameFrom(): string {
  const { lastScreen } = useSession();
  return cameFromName(lastScreen);
}
