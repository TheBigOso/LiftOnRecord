import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, type } from '@/constants/theme';

/** The round profile mark: the first letter of the profile name until a picture is uploaded. */
export function Avatar({ name }: { name: string }) {
  return (
    <View style={styles.avatar}>
      <Text style={type.bodyBold}>{name.trim().charAt(0).toUpperCase() || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
