import { useWindowDimensions } from 'react-native';

import { breakpoints } from '@/constants/theme';

export type ScreenSize = 'phone' | 'tablet' | 'desktop';

/**
 * Which frame a window gets: phone has the bottom bar, tablet the rail, desktop the side menu.
 * A window too short for the rail, such as a phone turned sideways, keeps the bottom bar.
 */
export function screenSizeFor(width: number, height: number): ScreenSize {
  if (width < breakpoints.tablet || height < breakpoints.railMinHeight) return 'phone';
  if (width <= breakpoints.desktop) return 'tablet';
  return 'desktop';
}

/** The size of the window right now. It follows window resizes and device rotation. */
export function useScreenSize(): ScreenSize {
  const { width, height } = useWindowDimensions();
  return screenSizeFor(width, height);
}
