/**
 * A sheet that is not its own route (Coach or Stats over a workout, GYM-251) gives its Close here, so any button
 * inside it that moves to another screen (Go Pro, a suggestion card, Privacy settings) closes the sheet first and
 * the sheet never stays over another screen. useGoTo and useOpenGoPro in ./navigate call it before they move.
 */

import { createContext, useContext } from 'react';

export const SheetLeaveContext = createContext<(() => void) | undefined>(undefined);

/** The Close of the sheet this component is shown in, or undefined outside a sheet. */
export function useSheetLeave(): (() => void) | undefined {
  return useContext(SheetLeaveContext);
}
