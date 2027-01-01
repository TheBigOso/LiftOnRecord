/** One number of a set with its minus and plus (GYM-343, GYM-355, GYM-390, GYM-391, GYM-469). Used for weight, reps and minutes. */

import { useRef, useState, type RefObject } from 'react';
import { Keyboard, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

import { selectAgain, selectOnFocus, tapAgain } from './select-number';
import { StepButton } from './ui';

export function NumberLine({
  what,
  label,
  value,
  index,
  autoFocus,
  onEnter,
  onStep,
  parse,
  onValue,
  onMessage,
  lessLabel,
  moreLabel,
  boxRef,
  onSubmit,
  onLeave,
}: {
  what: 'weight' | 'reps' | 'minutes';
  label: string;
  value: number;
  index: number;
  autoFocus?: boolean;
  /** The cursor went into the box. */
  onEnter: () => void;
  onStep: (direction: 1 | -1) => void;
  parse: (typed: string) => { value: number } | { error: string } | null;
  onValue: (value: number) => void;
  onMessage: (text: string) => void;
  lessLabel: string;
  moreLabel: string;
  /** For putting the cursor in this box from outside. */
  boxRef?: RefObject<React.ComponentRef<typeof TextInput> | null>;
  /** The keyboard's check mark key (Enter on a computer) goes on from here, and the keyboard stays up (GYM-469).
      Without it the key closes the keyboard. */
  onSubmit?: () => void;
  /** The cursor left the box. */
  onLeave?: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  // Going into the box or typing clears the old line, so a refusal never sits over a good number (GYM-283 validation,
  // problem 1). Not on leaving it: the page then moved up under a finger already on "Set 2 done", and the tap was
  // lost (GYM-355).
  // A good number counts as it is typed: on Android neither closing the keyboard nor tapping "Set 1 done" leaves the
  // box, so a number kept until then was lost. Nothing typed, or a refused number, puts back the one before.
  const before = useRef(value);
  const typeNumber = (typed: string) => {
    if (draft === null) before.current = value;
    onMessage('');
    setDraft(typed);
    const parsed = parse(typed);
    const next = parsed && 'value' in parsed ? parsed.value : before.current;
    // Also when it equals the number on the page, which can still be the one before the last key.
    onValue(next);
  };
  const ownBox = useRef<React.ComponentRef<typeof TextInput>>(null);
  const box = boxRef ?? ownBox;
  const [entered, setEntered] = useState(false);
  const enter = () => {
    before.current = value;
    setEntered(true);
    onMessage('');
    onEnter();
  };
  // Plus and minus go on from the saved number, and one tap also closes the keyboard (Ryan, 2026-12-26, GYM-391).
  const step = (direction: 1 | -1) => {
    setDraft(null);
    onStep(direction);
    Keyboard.dismiss();
  };
  const commit = () => {
    setEntered(false);
    if (draft === null) return;
    const parsed = parse(draft);
    setDraft(null);
    if (!parsed) return;
    if ('error' in parsed) {
      onMessage(parsed.error);
      return;
    }
    // Already saved while typing. Saving it again here could undo a plus pressed just before.
    if (parsed.value !== value) onValue(parsed.value);
  };
  // A refused number keeps the cursor here, with its message and the number before it selected.
  const submit = () => {
    const parsed = draft === null ? null : parse(draft);
    setDraft(null);
    if (parsed && 'error' in parsed) {
      onMessage(parsed.error);
      setTimeout(() => selectAgain(box), 50);
      return;
    }
    onSubmit?.();
  };
  return (
    <View style={styles.numberLine} testID={`set-${what}-line-${index + 1}`}>
      <Text style={[type.label, styles.numberLabel]}>{label}</Text>
      <View style={styles.numberControls}>
        <StepButton sign="-" label={lessLabel} testID={`set-${what}-less-${index + 1}`} onPress={() => step(-1)} />
        <TextInput
          accessibilityLabel={`${label}, set ${index + 1}`}
          testID={`set-${what}-${index + 1}`}
          ref={box}
          value={draft ?? String(value)}
          autoFocus={autoFocus}
          onChangeText={typeNumber}
          onFocus={enter}
          onBlur={() => {
            commit();
            onLeave?.();
          }}
          onSubmitEditing={onSubmit ? submit : commit}
          {...(onSubmit ? staysUp : {})}
          inputMode="decimal"
          keyboardType="decimal-pad"
          selectTextOnFocus={selectOnFocus(entered)}
          {...{ [tapAgain]: () => {
            if (draft === null) selectAgain(box);
          } }}
          style={styles.numberBox}
        />
        <StepButton sign="+" label={moreLabel} testID={`set-${what}-more-${index + 1}`} onPress={() => step(1)} />
      </View>
    </View>
  );
}

/** The key must not close the keyboard before the next box has the cursor. The web version only knows the older name. */
const staysUp = Platform.OS === 'web' ? { blurOnSubmit: false } : { submitBehavior: 'submit' as const };

const styles = StyleSheet.create({
  // Wide enough that two only share a line where both fit; it still shrinks on the narrowest phone.
  numberLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.sm, rowGap: spacing.xs, flexGrow: 1, flexShrink: 1, flexBasis: 250, minWidth: 0 },
  // Where the label and the buttons do not fit on one line (a small window), the label goes above.
  numberControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexGrow: 1, flexShrink: 1, flexBasis: 184, minWidth: 0 },
  numberLabel: { color: colors.text, width: 54 },
  numberBox: {
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget + 4,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
});
