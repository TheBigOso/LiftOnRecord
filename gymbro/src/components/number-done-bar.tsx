/**
 * The Done key for number boxes (GYM-917). iPhone number keypads have no Done or return key, so on iOS a bar with
 * Done sits on top of the keypad (number-done-bar.ios.tsx). Android and the web already show a Done or Enter key
 * (number boxes set returnKeyType="done"), so here the bar draws nothing.
 *
 * Use: put <NumberDoneBar id={...} /> on the screen and give each number box inputAccessoryViewID with the same id.
 */

export const numberDoneIds = { body: 'gym-917-done-body', sets: 'gym-917-done-sets', yourWorkout: 'gym-917-done-your-workout' } as const;

export function NumberDoneBar(props: { id: string }): null {
  void props;
  return null;
}
