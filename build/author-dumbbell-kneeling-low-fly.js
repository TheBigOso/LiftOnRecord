// Dumbbell Kneeling Low Fly:
// tall kneeling on a mat (both knees down under the hips, toes tucked), a dumbbell in each hand held low and a little out
// to the sides with the palms forward and the elbows soft. Both arms sweep forward, up and in (a low-to-high fly) until the
// dumbbells nearly meet in front of the upper chest, palms up, then open back down along the same arc: 1.8 s up, 0.4 s
// squeeze, 2 s down. Bilateral. Family b8-21-arms.js raise on the b5-misc tallKneel base.
const { V, r1 } = require('./lib');
const A = require('./families/b8-21-arms');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-kneeling-low-fly.json');
const dirOf = (plane, elev) => { const e = elev * A.D2R, p = plane * A.D2R; return [Math.sin(e) * Math.sin(p), -Math.cos(e), Math.sin(e) * Math.cos(p)]; };
const P0 = 18, P1 = +(process.env.P1 ?? 76), E0 = 26, E1 = 78;
const at = (f) => [P0 + (P1 - P0) * f, E0 + (E1 - E0) * f];
const key = (name, f) => { const [plane, elev] = at(f), [pn, en] = at(Math.min(1, f + 0.02)), [pp, ep] = at(Math.max(0, f - 0.02));
  const tan = V.norm(V.sub(dirOf(pn, en), dirOf(pp, ep)));
  return { name, plane, elev, axial: 30, flex: 16, pron: 10, palm: tan, sc: { protract: r1(2 + 6 * f), elevate: r1(3 * f * f) } }; };
A.raise(meta, { base: 'tall', keys: [key('bottom', 0), key('r25', 0.25), key('r50', 0.5), key('r75', 0.75), key('top', 1)],
  measure: (W) => { const k = Math.max(H.kneeOf(W, 'r'), H.kneeOf(W, 'l')); return { name: 'kneeFlexion', min: Math.floor(k - 6), max: Math.ceil(k + 6) }; },
  kf: [[0, 'bottom'], [0.6, 'bottom'], [1.05, 'r25'], [1.5, 'r50'], [1.95, 'r75'], [2.4, 'top'], [2.8, 'top'], [3.3, 'r75'], [3.8, 'r50'], [4.3, 'r25'], [4.8, 'bottom'], [5.4, 'bottom']],
  rows: (set, W) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder flexion', 'setup', `${d(A.humElev(b))}, arms low and ${d(90 - A.planeDeg(b))} out from straight ahead`); set('Shoulder flexion', 'peak', `${d(A.humElev(t))}, hands together in front of the upper chest`);
    set('Elbow flexion', 'setup', d(A.elbowAng(b))); set('Elbow flexion', 'peak', d(A.elbowAng(t)));
    set('Grip', 'setup', 'palms forward'); set('Grip', 'peak', 'palms up and facing in');
    set('Trunk', 'setup', `tall kneeling, knees ${d(H.kneeOf(b, 'r'))}`); set('Trunk', 'peak', 'unchanged (no lean back)');
    set('Tempo', 'setup', 'Pause 0.6 s low'); set('Tempo', 'peak', '1.8 s up, 0.4 s squeeze, 2.0 s down'); } });
