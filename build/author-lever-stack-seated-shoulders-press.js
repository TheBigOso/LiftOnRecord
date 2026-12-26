// Machine Stack Seated Shoulders Press: seated on a
// selectorized shoulder press (prop kind 'lever_machine', type shoulder_press, iso-lateral arms with a weight stack behind
// the seat), back on the 8 degree pad, feet flat. Palms forward on horizontal handles: from beside the head at about chin
// height the handles ride the lever arc up to the arms long overhead, then come back down. Bilateral, right arm solved on
// the arc and mirrored. Family build/families/gear-g3m.js (arcPress); meta from build/families/b8-06.js.
const L = require('./lib');
const { V, r1 } = L;
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-stack-seated-shoulders-press', name: 'Machine Stack Seated Shoulders Press', base: 'lever-military-press-plate-loaded', url: F.gv('videos', 23994, 'lever-stack-seated-shoulders-press-male'),
  aliases: ['Selectorized shoulder press', 'Seated shoulder press machine (weight stack)', 'Machine overhead press'],
  equipment: ['Selectorized shoulder press (weight stack, lever arms, horizontal handles)'],
  set: {
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can press for the target reps with the back on the pad and 1-3 reps in reserve.',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Load is user-chosen: start light and press without arching off the pad.', 'Let the stack come down under control before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter stack load.', 'Seated dumbbell shoulder press with light dumbbells.'], 'exercise.safety.progressions': ['Heavier stack load.', 'Standing dumbbell overhead press.'],
  },
  cues: ['Set the seat so the handles sit about level with the chin; sit tall with the back on the pad and the feet flat, palms forward on the handles, then press to the start overhead.', null, null, null, null],
});
// Closed power grip (GYM-242 review): the handle sits in the hollow of the fist (fingers round it, thumb wrapped), not
// across the heel of the palm. The arm is solved with the handle at the fist-hollow grip point ('end' in
// build/families/dumbbell.js GRIP, [8, 4] cm along the fingers / out of the palm in the player's hand frame) and the
// levers follow that same point (follow.grip 'end'), so the fingers close round the handle at every key.
const DBF = require('./families/dumbbell');
const GRIP_HANDLE = DBF.GRIP.handle.off; DBF.GRIP.handle.off = DBF.GRIP.end.off.slice();
const R = G3.arcPress(meta, {
  type: 'shoulder_press', seq: true, NK: 14, ease: (f) => f, params: { load: 'stack', stack: { x: -62, z: 0, h: 120 }, follow: { grip: 'end' } },
  arc: (W0, S) => ({ G0: [r1(S[0] + 6), r1(S[1] + 19), r1(S[2] + 16)], G1: [r1(S[0] + 2), r1(S[1] + 49), r1(S[2] + 16)], radius: 85, side: 1 }),
  palm: () => [1, 0.15, 0], wPalm: 2, g0: { plane: 8, elev: 66, axial: -80, pron: 100, flex: 120 }, g1: { plane: 20, elev: 165, axial: 30, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.2, -0.3, 1]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
});
G3.kinPress(R, { grip: 'Palms forward on horizontal handles', top: 'overhead', bottom: 'at the shoulders', rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulders`] }, tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary('Machine Stack Seated Shoulders Press', R));
DBF.GRIP.handle.off = GRIP_HANDLE;
