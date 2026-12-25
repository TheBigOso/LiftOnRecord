// Machine Alternating Narrow Grip Seated Row (plate loaded):
// seated on a plate-loaded iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted as in
// author-lever-seated-single-arm-row.js: arms hanging from a pivot high above, chest pad), feet flat, chest against the
// pad, palms facing in on narrow vertical handles a little inside shoulder width. One arm at a time: the right handle is
// rowed back along its arc to beside the lower ribs and returned while the left arm stays long holding its handle, then
// the left arm does the same. The right arm is solved on the arc (sequential keys) and mirrored for the left rep.
// Families build/families/gear-g3m.js (arcPress) and build/families/b8-02.js (alternate).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/eq-cable');
const H = require('./families/hips');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const F = require('./families/b8-02');
const base0 = require('./meta/lever-lying-t-bar-row.json');
const PH = [['setup', 'Arms long', 0, 0.5, 'natural'], ['pullR', 'Right arm rows', 0.5, 1.8, 'exhale'], ['squeezeR', 'Squeeze (right)', 1.8, 2.2, 'hold'], ['returnR', 'Right handle forward', 2.2, 4.0, 'inhale'],
  ['pullL', 'Left arm rows', 4.0, 5.3, 'exhale'], ['squeezeL', 'Squeeze (left)', 5.3, 5.7, 'hold'], ['returnL', 'Left handle forward', 5.7, 7.5, 'inhale'], ['reset', 'Stretch', 7.5, 8.0, 'natural']];
const D = 8.0, TT = { D, r: [0.5, 1.8, 2.2, 4.0], l: [4.0, 5.3, 5.7, 7.5] };
const meta = B7.metaFrom({
  id: 'lever-alternating-narrow-grip-seated-row-plate-loaded', name: 'Machine Alternating Narrow Grip Seated Row (plate loaded)', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Alternating iso-lateral seated row, narrow grip', 'Plate-loaded alternating machine row', 'One-arm-at-a-time seated lever row'],
  addStab: ['obliques_r', 'obliques_l', 'core'],
  set: {
    'exercise.equipment': ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, narrow vertical handles)', 'Weight plates'],
    'exercise.laterality': 'Bilateral, alternating',
    'exercise.muscles.stabilizer': ['forearm_flexors_r', 'forearm_flexors_l', 'obliques_r', 'obliques_l', 'core'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square while one side pulls.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square while one side pulls.', 'exercise.muscleNotes.core': 'Holds the trunk upright against the pad.',
    'exercise.prescription.tempo': '1.3-0.4-1.8 per arm, arms alternating (pull-squeeze-return, seconds)',
    'exercise.prescription.reps': '8-12 per arm',
    'exercise.prescription.load': 'Plate load is user-chosen: row without the chest leaving the pad.',
    timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: PH.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })) },
    activation: Object.assign(B7.altActivation(base0.activation, [0, 0.5, 1.8, 2.2, 4.2, 4.7], [0, 0.5, 1.8, 2.2, 4.0, 4.0], [3.5, 4.0, 5.3, 5.7, 7.5, 7.5], D)),
    'exercise.cues': [
      { id: 'c1', phase: 'setup', text: 'Sit with the chest against the pad and the feet flat; take both narrow handles with the palms facing in, arms long.' },
      { id: 'c2', phase: 'pullR', text: 'Breathe out and row the right handle back to beside the lower ribs, elbow close to the body; the left arm stays long.' },
      { id: 'c3', phase: 'squeezeR', text: 'Squeeze the right shoulder blade back with the chest still on the pad; trunk square.' },
      { id: 'c4', phase: 'returnR', text: 'Breathe in and let the right handle go forward along its arc until the arm is long.' },
      { id: 'c5', phase: 'pullL', text: 'Breathe out and row the left handle back while the right arm stays long.' },
      { id: 'c6', phase: 'squeezeL', text: 'Squeeze the left shoulder blade back without twisting off the pad.' },
      { id: 'c7', phase: 'returnL', text: 'Breathe in and let the left handle go forward until the arm is long.' },
      { id: 'c8', phase: 'reset', text: 'Let both shoulder blades reach forward a little with the arms long.' },
    ],
    'checks.measure': { name: 'hipFlexion', min: 70, max: 100 },
  },
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square to the pad; lighten the plates.'], ['Resting arm going slack', 'Keep holding the idle handle with the arm long.'], ['Shrugging the handle back', 'Drive the elbow back, shoulder down.'], ['Chest leaving the pad', 'Keep the chest on the pad through every rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to well bent at the lower ribs (clinical opinion)'],
    ['Shoulder extension', 'Elbow travels from in front of the shoulder to beside the trunk (clinical opinion)'],
    ['Grip', 'Neutral and narrow: palms facing in, hands a little inside shoulder width (clinical opinion)'],
    ['Lever', 'Each handle rides its own arc about a pivot high above the athlete (machine design)'],
    ['Alternation', 'One arm rows while the other holds its handle with the arm long (clinical opinion)'],
    ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.3 s back and 1.8 s forward per arm (clinical opinion)'],
  ],
});
// trunk stabilisers: a lighter copy of the lats curve (both windows)
meta.activation.core = B7.altActivation({ c: base0.activation.lats_r }, [0, 0.5, 1.8, 2.2, 4.2, 4.7], [0, 0.5, 1.8, 2.2, 4.0, 4.0], [3.5, 4.0, 5.3, 5.7, 7.5, 7.5], D).c.map(([t, v]) => [t, +(0.1 + 0.3 * v).toFixed(3)]);
meta.activation.obliques_r = meta.activation.core; meta.activation.obliques_l = meta.activation.core;
require('fs').writeFileSync(require('path').join(__dirname, 'meta', `${meta.exercise.id}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
let padX = 0;
const R = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 14, params: { load: 'plates', endRot: [90, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
  prep: (b) => { const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
  arc: (W0, S) => { const z = r1(S[2] - 5); return { G0: [r1(S[0] + 10), r1(S[1] - 20), z], G1: [r1(S[0] + 58), r1(S[1] - 10), z], radius: 110, side: 1 }; },
  extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - 14), 0], size: [8, 28, 30], kind: 'box', post: false }] }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => [0, 0, -1], wPalm: 2, g0: { plane: -40, elev: 30, axial: 20, pron: 90, flex: 110 }, g1: { plane: 80, elev: 80, axial: 0, pron: 90, flex: 10 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.6, -0.75, 0.2]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
});
const top = R.poses.top, bot = R.poses.bottom;
F.alternate(R, TT);
const rep = GL.track(R.ex, R.M, { planted: R.st.planted, partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ } });
GL.gate(meta.exercise.id, rep, { maxOffArc: 0.8 });
C.limits(R.ex.poses);
const set = H.setKin(R.ex), d = G3.deg, Wt = L.fk(top, R.st.contacts), Wb = L.fk(bot, R.st.contacts);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arms long`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of each row`);
set('Shoulder extension', 'setup', 'Arms reaching forward below chest height'); set('Shoulder extension', 'peak', `Working elbow ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulder, beside the trunk`);
set('Grip', 'setup', `Palms facing in, handles ${r1(2 * R.arc.G0[2])} cm apart`); set('Grip', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${R.M.P.pivot[1]} cm high, ${r1(R.M.P.pivot[0] - R.S[0])} cm ahead of the shoulders`); set('Lever', 'peak', `Each lever swings ${Math.abs(R.A1)}° in turn; hands within ${G3.offArcOf(rep)} cm of the arc`);
set('Alternation', 'setup', 'Both arms long'); set('Alternation', 'peak', 'Right rep, then left rep; the idle arm holds its handle forward');
set('Trunk', 'setup', 'Upright, chest on the pad'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the arms long'); set('Tempo', 'peak', 'Each arm: 1.3 s back, 0.4 s squeeze, 1.8 s forward');
G3.fillDash(R.ex);
console.log(`Machine Alternating Narrow Grip Seated Row (plate loaded): wrote ${L.write(R.ex)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
