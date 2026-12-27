/**
 * A page's ScrollView that brings the box being typed in above Android's keyboard (GYM-360). The app's frame makes the
 * page shorter while the keyboard is up (src/shell/shell.tsx); this scrolls the box into what is left. Android does
 * that too, but not every time: the letter keyboard comes up in two steps, the keys and then the row of suggestions,
 * and the box could be left under the second one. So it is looked at again once everything is still.
 * On the web and on an iPhone it is a plain ScrollView.
 */

import { useIsFocused } from 'expo-router';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, ScrollView, TextInput, type ScrollViewProps } from 'react-native';

import { spacing } from '@/constants/theme';

type Props = ScrollViewProps & {
  /** Room to keep under the box, for a button that belongs with it. */
  roomBelow?: number;
};

export function TypingScrollView(props: Props) {
  const { roomBelow, ...plain } = props;
  return Platform.OS === 'android' ? <AndroidScrollView {...props} /> : <ScrollView {...plain} />;
}

/** How long the keyboard and Android's own scroll take to settle. */
const settleMs = 350;

function AndroidScrollView({ roomBelow = spacing.md, onScroll, onLayout, ...rest }: Props) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const later = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Pages underneath stay drawn and get shorter too: only the one on screen may move.
  const onScreen = useIsFocused();
  useEffect(() => () => clearTimeout(later.current), []);

  const showBox = () => {
    const box = TextInput.State.currentlyFocusedInput();
    const page = scroll.current?.getNativeScrollRef();
    if (!onScreen || !box || !page) return;
    page.measureInWindow((_px, pageTop, _pw, pageHeight) => {
      box.measureInWindow((_bx, boxTop, _bw, boxHeight) => {
        if (!boxHeight || !pageHeight) return;
        // The box itself comes first: on a very short page the room under it gives way.
        const room = Math.max(0, Math.min(roomBelow, pageHeight - boxHeight));
        const under = boxTop + boxHeight + room - (pageTop + pageHeight);
        const over = pageTop - boxTop;
        if (under > 1) scroll.current?.scrollTo({ y: scrollY.current + under, animated: true });
        else if (over > 1) scroll.current?.scrollTo({ y: Math.max(0, scrollY.current - over), animated: true });
      });
    });
  };

  return (
    <ScrollView
      {...rest}
      ref={scroll}
      scrollEventThrottle={16}
      onScroll={(event) => {
        scrollY.current = event.nativeEvent.contentOffset.y;
        onScroll?.(event);
      }}
      onLayout={(event) => {
        onLayout?.(event);
        clearTimeout(later.current);
        later.current = setTimeout(showBox, settleMs);
      }}
    />
  );
}
