import { Image } from 'expo-image';

import { colors } from '@/constants/theme';

const sources = {
  back: require('@/assets/icons/back.svg'),
  backDouble: require('@/assets/icons/back-double.svg'),
  change: require('@/assets/icons/change.svg'),
  chart: require('@/assets/icons/chart.svg'),
  close: require('@/assets/icons/close.svg'),
  coach: require('@/assets/icons/coach.svg'),
  download: require('@/assets/icons/download.svg'),
  expand: require('@/assets/icons/expand.svg'),
  gear: require('@/assets/icons/gear.svg'),
  home: require('@/assets/icons/home.svg'),
  list: require('@/assets/icons/list.svg'),
  lock: require('@/assets/icons/lock.svg'),
  menu: require('@/assets/icons/menu.svg'),
  out: require('@/assets/icons/out.svg'),
  save: require('@/assets/icons/save.svg'),
  search: require('@/assets/icons/search.svg'),
  shield: require('@/assets/icons/shield.svg'),
  sliders: require('@/assets/icons/sliders.svg'),
  social: require('@/assets/icons/social.svg'),
  star: require('@/assets/icons/star.svg'),
  starOn: require('@/assets/icons/star-on.svg'),
  trophy: require('@/assets/icons/trophy.svg'),
  user: require('@/assets/icons/user.svg'),
  workout: require('@/assets/icons/workout.svg'),
} as const;

export type IconName = keyof typeof sources;

/** The star of something you can star: solid orange when it is on (Ryan, 2026-12-25, GYM-353), an outline when not. */
export function Star({ on, size, offColor = colors.textMuted }: { on: boolean; size: number; offColor?: string }) {
  return <Icon name={on ? 'starOn' : 'star'} size={size} color={on ? colors.accent : offColor} />;
}

export function Icon({
  name,
  size = 24,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    // A new image for each color: on Android a drawn icon may keep its old color when only the tint changes.
    // A precaution from reading expo-image; build 1.1's star worked on the emulator (GYM-353).
    <Image
      key={color}
      source={sources[name]}
      style={{ width: size, height: size }}
      tintColor={color}
      contentFit="contain"
      accessible={false}
    />
  );
}
