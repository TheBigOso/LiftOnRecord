// Machine Seated Single Arm Triceps Extension (plate loaded):
// seated triceps extension machine (prop kind 'lever_machine', type chest_press re-fitted as in
// author-lever-bicep-curl.js: no back pad, a sloped arm pad in front of the chest, plates on the lever). The back of the
// right upper arm rests on the pad sloping about 40 degrees down and forward; the lever pivot is put on the elbow joint,
// so the handle swings about the elbow with the forearm. Palm facing in. From the arm straight the elbow bends until the
// hand is near the shoulder, then the athlete extends against the handle to a straight arm; the left hand rests on the
// left thigh. Authored on the right side (the player mirrors it). Family build/families/gear-g3m.js (arcPress, elbow pivot).
const L = require('./lib');
const { V, r1, clone } = L;
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-seated-single-arm-triceps-extension-plate-loaded', name: 'Machine Seated Single Arm Triceps Extension (plate loaded)', base: 'single-arm-dumbbell-triceps-extension',
  url: '',
  aliases: ['One-arm machine triceps extension', 'Plate-loaded seated triceps extension, one arm', 'Iso-lateral triceps extension machine'],
  set: {
    'exercise.equipment': ['Plate-loaded triceps extension machine (sloped arm pad, lever pivot at the elbow)', 'Weight plates'],
    'exercise.muscleNotes.ant_deltoid_r': 'Keeps the upper arm on the pad.', 'exercise.muscleNotes.post_deltoid_r': 'Keeps the upper arm on the pad.', 'exercise.muscleNotes.core': 'Keeps the trunk still on the seat.',
    'exercise.muscleNotes.triceps_r': 'Only mover: straightens the elbow against the handle while the upper arm rests on the pad. Long and lateral head activity differs between triceps extension set-ups (Boehler 2011).',
    'exercise.prescription.reps': '10-15 per arm',
    'checks.measure': { name: 'hipFlexion', min: 60, max: 100 },
    'camera.default': 'front',
    'timeline.phases.0.label': 'Arm straight on the pad', 'timeline.phases.1.label': 'Let the handle bend the elbow', 'timeline.phases.2.label': 'Elbow bent', 'timeline.phases.3.label': 'Extend', 'timeline.phases.4.label': 'Squeeze with the arm straight',
  },
  cues: ['Sit tall with the back of the right upper arm on the sloped pad and the elbow lined up with the machine pivot; palm facing in on the handle, arm straight; left hand on the left thigh.', 'Breathe in and let the handle bend the elbow until the hand is near the shoulder, upper arm staying on the pad.', 'Pause with the elbow bent and the triceps stretched.', 'Breathe out and push the handle until the arm is straight.', 'Squeeze the back of the arm with the elbow straight; switch sides after the set.'],
  mistakes: [['Upper arm lifting off the pad', 'Keep the whole upper arm on the pad; only the forearm moves.'], ['Elbow not lined up with the pivot', 'Adjust the seat so the elbow sits at the machine axis.'], ['Leaning into the handle', 'Sit tall; let the arm do the work.'], ['Rushing the return', 'Take about 2 s to let the elbow bend.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to well bent (clinical opinion)'],
    ['Upper arm', 'Rests on the pad, about 40 degrees below horizontal; the elbow stays on the machine axis (machine design)'],
    ['Grip', 'Neutral: palm facing in on the handle (clinical opinion)'],
    ['Lever', 'The handle swings about a pivot at the elbow (machine design)'],
    ['Tempo', 'Controlled, about 2 s bending and 1-1.5 s extending (clinical opinion)'],
  ],
});
const SLOPE = 40, R33 = 32.97, D2R = Math.PI / 180;
const ud = V.norm([Math.cos(SLOPE * D2R), -Math.sin(SLOPE * D2R), 0.14]);
const rotUp = (d, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return V.norm([d[0] * c - d[1] * s, d[0] * s + d[1] * c, 0]); };
let E = null, rest = null;
const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: 20, ease: (f) => f, params: { back: null, stack: null, load: 'plates' },
  seat: { lean: -6, knee: 95, footAhead: 4 },
  prep: (b) => { rest = G3.restHandOnThigh(b); const W = L.fk(b); E = V.add(W.shoulder_r.p, V.scale(ud, L.UA)); },
  arc: (W0, S) => ({ pivot: E, G0: V.add(E, V.scale(rotUp(ud, 128), R33)).map(r1), G1: V.add(E, V.scale(rotUp(ud, 20), R33)).map(r1) }),
  extra: (W0, S) => { const n = [Math.sin(SLOPE * D2R), Math.cos(SLOPE * D2R), 0]; const c = V.sub(V.add(S, V.scale(ud, L.UA * 0.66)), V.scale(n, 4.6 + 3)); const zc = r1((S[2] + E[2]) / 2 + 3); return { pads: [{ c: [r1(c[0]), r1(c[1]), zc], size: [18, 6, 15], rot: [0, 0, -SLOPE], kind: 'box', post: true }], endSize: [12, 1.8], endRot: [90, 0, 0] }; },
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => [0, 0, -1], wPalm: 0.1,
  g0: { plane: 80, elev: 55, axial: -80, pron: 90, flex: 125 }, g1: { plane: 80, elev: 55, axial: -80, pron: 90, flex: 15 },
  elbow0: () => E, elbow1: () => E, wElbow: 4,
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|triceps|biceps|elbow)_/ },
});
const { Wb } = R;
G3.kinPress(R, { grip: 'Right palm facing in on the handle; left hand on the left thigh', top: 'with the arm straight', bottom: 'with the elbow bent', rows: { 'Upper arm': [`On the pad, sloping ${SLOPE}° down and forward`, `Elbow within ${r1(V.len(V.sub(Wb.elbow_r.p, E)))} cm of the pivot`] }, tempo: ['Pause 0.5 s with the arm straight', '2 s bending, 0.3 s pause, 1.3 s extending'] });
console.log(G3.summary('Machine Seated Single Arm Triceps Extension (plate loaded)', R));
