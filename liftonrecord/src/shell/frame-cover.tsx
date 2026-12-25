/**
 * One way for any screen to cover the frame (GYM-02, GYM-130).
 * Sheet routes are covered by the shell itself. A sheet that is not its own route,
 * for example the Leaderboard exercise picker, calls useCoverFrame(true) while it is open.
 */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type FrameCover = { covered: boolean; setCovered: (covered: boolean) => void };

const FrameCoverContext = createContext<FrameCover>({ covered: false, setCovered: () => {} });

export function FrameCoverProvider({ children }: { children: ReactNode }) {
  const [covered, setCovered] = useState(false);
  const value = useMemo(() => ({ covered, setCovered }), [covered]);
  return <FrameCoverContext.Provider value={value}>{children}</FrameCoverContext.Provider>;
}

export function useFrameCovered(): boolean {
  return useContext(FrameCoverContext).covered;
}

/** Covers the bottom bar, rail, side menu, top bar and Resume bar while `open` is true. */
export function useCoverFrame(open: boolean) {
  const { setCovered } = useContext(FrameCoverContext);
  useEffect(() => {
    if (!open) return;
    setCovered(true);
    return () => setCovered(false);
  }, [open, setCovered]);
}
