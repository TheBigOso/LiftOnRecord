/** Loads still-maker.tsx, and with it three.js, only when a downloaded exercise needs its picture (GYM-435). */

import { lazy, Suspense } from 'react';

import { useWantedStill } from './stills';

const StillMaker = lazy(() => import('./still-maker').then((module) => ({ default: module.StillMaker })));

export function StillMakerWhenNeeded() {
  const id = useWantedStill();
  return id ? (
    <Suspense fallback={null}>
      <StillMaker id={id} />
    </Suspense>
  ) : null;
}
