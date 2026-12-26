// Machine Assisted Triceps Pushdown: standing tall
// at a selectorized lever pushdown station (prop kind 'lever_machine', type pulldown re-fitted: iso-lateral lever arms
// pivoting low in front of the athlete, a horizontal handle on each arm, weight stack; no seat), feet about
// hip width (planted leg contacts), knees soft. Hands overhand on the handles at chest height with the elbows bent and
// pinned at the sides; the handles are pressed down along the lever arc until the arms are straight beside the thighs,
// short squeeze, and return under control. The machine guides the path (the "assisted" part of the name: the lever
// carries the handles on a fixed arc). Bilateral (right arm solved on the arc, left mirrored). Family
// build/families/gear-g3m.js (arcPress).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const K = require('./families/b7-06');
const F = require('./families/b3-shoulders');

const ID = 'lever-assisted-triceps-pushdown';
const meta = K.writeMeta({
  id: ID, name: 'Machine Assisted Triceps Pushdown', url: '', noCable: true,
  aliases: ['Machine triceps pushdown', 'Lever pushdown, standing', 'Selectorized triceps press-down'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders'], equipment: ['Lever triceps pushdown machine (weight stack)'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow)', plane: 'Sagittal', camera: 'threeQuarter',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['lats*', 'post_deltoid*', 'core', 'forearm_flexors*'], lengthened: [] },
  notes: { triceps: 'Prime mover: straightens the elbows against the lever (Boehler 2011).', forearm_extensors: 'Keep the wrists firm.', lats: 'Hold the upper arms pinned to the sides.', post_deltoid: 'Keeps the elbows from drifting forward.', core: 'Keeps the trunk tall.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you press down, breathe in as the handles rise.', 'About 1.2 s down, short squeeze, 2 s up'],
  rx: ['3', '10-15', '1.2-0.4-2-0.5 (press-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Handles at the chest', 0.5, 'Stand tall facing the machine, hands overhand on the handles at chest height, elbows bent and pinned at your sides.'],
    ['press', 'Press down', 1.2, 'Breathe out and press the handles down until the arms are straight.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the triceps with the arms straight; elbows still at your sides.'],
    ['return', 'Let them rise', 2.0, 'Let the handles rise slowly until the forearms pass parallel to the floor.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Elbows drifting forward', 'Keep the elbows pinned at your sides.'], ['Leaning over the handles', 'Stand tall; lighten the stack.'], ['Wrists bending back', 'Keep the wrists straight.'], ['Letting the stack slam', 'Control the return.']],
  kin: [['Elbow flexion', 'From about 90-100 degrees to straight (clinical opinion)', ['boehler2011']], ['Upper arm', 'Pinned at the sides, held still (clinical opinion)'], ['Grip', 'Overhand on the lever handles (clinical opinion)'], ['Lever', 'The handles ride an arc about a pivot in front (machine design)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018'],
  safety: { cautions: ['Set the pin securely in the stack.', 'Elbow pain: lighten the load or shorten the range.'], modify: ['Neutral handles if available.'], regressions: ['Lighter stack.', 'Band pushdown.'], progressions: ['Heavier stack.', 'Pause with the arms straight.'] },
  measure: ['kneeFlexion', 2, 14],
});
const R = G3.arcPress(meta, {
  type: 'pulldown', seq: true, keepHead: true, NK: 10, params: { seat: null, back: null, pads: [], endRot: [0, 0, 0] },
  base: () => { const b = F.standing({ stance: 12, knee: 5 }); return { pose: b.pose, contacts: b.contacts, planted: ['leg_r', 'leg_l'], props: [] }; },
  arc: (W0, S) => ({ G1: [r1(S[0] + 24), r1(S[1] - 32), 13], G0: [r1(S[0] + 11), r1(S[1] - 56), 13], radius: 75, side: -1 }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => V.norm([-0.7, -0.7, 0]), wPalm: 1.5,
  g0: { plane: 30, elev: 8, axial: -10, pron: 170, flex: 8 }, g1: { plane: 30, elev: 10, axial: -20, pron: 170, flex: 95 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.06, -1, 0.1]), L.UA)),
  elbow1: (W0, S) => V.add(S, V.scale(V.norm([0.06, -1, 0.1]), L.UA)), wElbow: 3,
  partSkip: { arm_r: /^(hand|thumb|forearm)_/, arm_l: /^(hand|thumb|forearm)_/ },
});
const { Wt, Wb, M, rep } = R, d = G3.deg;
K.fill(R.ex, {
  'Elbow flexion': [`${d(C.elbowAng(Wt))} with the handles at the chest`, `${d(C.elbowAng(Wb))} with the arms straight`],
  'Upper arm': [`${d(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]))} from vertical, elbows at the sides`, `Elbows move ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`],
  Grip: ['Overhand on the handles', 'Unchanged'],
  Lever: [`Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ${M.P.pivot[0] > R.S[0] ? 'ahead of' : 'behind'} the shoulders`, `Lever swings ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`],
  Tempo: ['Pause 0.5 s at the chest', '1.2 s down, 0.4 s squeeze, 2 s up'],
});
G3.fillDash(R.ex);
console.log(G3.summary('Machine Assisted Triceps Pushdown', R));
