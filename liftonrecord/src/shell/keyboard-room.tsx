/**
 * Makes room for the keyboard on Android (GYM-360). Expo apps draw edge to edge there, so the window no longer gets
 * shorter when the keyboard opens and a box low on the page stayed under it. This shortens the whole app by the
 * keyboard's height instead, and the page then scrolls to the box being typed in.
 * Around the whole app, so every page has it. A plain View on the web and, until it has been tried there, on iPhone.
 */

import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, View, type StyleProp, type ViewStyle } from 'react-native';

export function KeyboardRoom({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  if (Platform.OS !== 'android') return <View style={style}>{children}</View>;
  return (
    <KeyboardAvoidingView behavior="padding" style={style}>
      {children}
    </KeyboardAvoidingView>
  );
}
