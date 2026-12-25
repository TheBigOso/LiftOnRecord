// Machine Reverse Grip Preacher Curl: two-arm curl on a
// lever preacher machine (prop kind 'lever_machine', type chest_press re-fitted: no back pad, an arm pad under each upper arm sloping 50
// degrees, one lever per arm with a horizontal handle). Seated, armpits over the top of the pad, the upper arms straight
// down it; the lever pivots are lined up with the elbows, so each handle swings about its elbow. Overhand (pronated) grip,
// palms down at the start; the hands curl up to just short of vertical forearms and lower to nearly straight. Feet flat.
// Bilateral: right arm solved on the arc, left mirrored. Family build/families/gear-g3m.js (arcPress), after
// author-lever-preacher-curl-turned-torso.js.
const L = require('./lib');
const { V, r1 } = L;
const G3 = require('./families/gear-g3m');
const GL = require('./families/gear-lever');
const meta = require('./meta/lever-reverse-grip-preacher-curl.json');

const SLOPE = 50, R33 = 32.97, D2R = Math.PI / 180;
const ud = V.norm([Math.cos(SLOPE * D2R), -Math.sin(SLOPE * D2R), 0.12]); // upper arm down the pad, a little out
const rotUp = (d, a) => { const h = V.norm([d[0], 0, d[2]]), c = Math.cos(a * D2R), s = Math.sin(a * D2R), dh = V.dot(d, h); const x = dh * c - d[1] * s, y = dh * s + d[1] * c; return V.norm(V.add(V.scale(h, x), [0, y, 0])); };
let E = null;
const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: 10, ease: (f) => f, params: { back: null, stack: null, load: 'stack' },
  base: () => { const s = GL.seated(GL.machine('chest_press', { back: null }), { feet: 'floor', knee: 95, stance: 18, footAhead: 4, lean: -10 }); return { pose: s.pose, contacts: s.contacts, planted: ['leg_r', 'leg_l'] }; },
  prep: (b) => { b.ch.neck_c7 = { rot: 0, flex: 4 }; b.ch.head_c1 = { rot: 0, flex: 8 }; const W = L.fk(b); E = V.add(W.shoulder_r.p, V.scale(ud, L.UA)); },
  arc: () => ({ pivot: [E[0], E[1], 0], G0: V.add(E, V.scale(rotUp(ud, 130), R33)).map(r1), G1: V.add(E, V.scale(rotUp(ud, 20), R33)).map(r1) }),
  extra: (W0, S) => { const n = rotUp(ud, 90), c = V.sub(V.add(S, V.scale(ud, L.UA * 0.78)), V.scale(n, 4.6 + 3)); const M0 = GL.machine('chest_press', {}), lc = M0.toLocal(c); return { pads: [1, -1].map((sg) => ({ c: [r1(lc[0]), r1(lc[1]), r1(sg * (Math.abs(lc[2]) + 3))], size: [14, 6, 13], rot: [0, 0, -SLOPE], kind: 'box', post: true })), endSize: [12, 1.8] }; },
  palm: () => rotUp(ud, -20), wPalm: 0.3,
  g0: { plane: 60, elev: 50, axial: -80, pron: 180, flex: 125 }, g1: { plane: 60, elev: 50, axial: -80, pron: 180, flex: 20 },
  elbow0: () => E, elbow1: () => E, wElbow: 4,
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|triceps|biceps|elbow)_(r|l)$/, pad1: /^(hand|thumb|forearm|upperarm|triceps|biceps|elbow)_(r|l)$/ },
});
G3.kinPress(R, { grip: 'Overhand, palms down on both handles', top: 'with the arms nearly straight', bottom: 'at the top of the curl', rows: { 'Upper arm': [`Down the pad, sloping ${SLOPE}°`, `Elbows within ${r1(V.len(V.sub(R.Wb.elbow_r.p, E)))} cm of the pivot`] }, tempo: ['Pause 0.5 s with the arms long', '1.3 s up, 0.4 s squeeze, 2 s down'] });
console.log(G3.summary('Machine Reverse Grip Preacher Curl', R));
