// Machine T-Bar Wide Grip Delt Row:
// standing bent over a plate-loaded T-bar row (prop kind 'lever_machine', type seated_row re-fitted: twin lever arms (moving together) from a
// floor pivot behind the athlete running forward between the feet to a pair of wide horizontal handles, plates on a horn behind
// the legs). Feet about hip width (planted leg contacts), knees bent about 25 degrees, hinged with a flat
// back (trunk about 40 degrees above horizontal, still). From the arms hanging straight, the handles (overhand, hands
// about 60 cm apart) are rowed up along the lever arc toward the upper chest with the elbows flared out to the sides,
// about square to the trunk (a rear-delt row), short squeeze, and lowered under control. Bilateral (right arm solved on the arc, left mirrored). Family
// build/families/b8-30.js tbarRow (gear-g3m arcPress).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const K = require('./families/b7-06');
const P = require('./families/b8-30');

const ID = 'lever-t-bar-wide-grip-delt-row';
const meta = K.writeMeta({
  id: ID, name: 'Machine T-Bar Wide Grip Delt Row', url: '', noCable: true,
  aliases: ['Wide-grip T-bar rear delt row', 'Plate-loaded T-bar row, wide overhand grip', 'Lever T-bar row with flared elbows'],
  bodyPart: 'Shoulders (rear deltoid)', secondary: ['Upper back', 'Biceps', 'Lower back'], equipment: ['Plate-loaded T-bar row machine', 'Weight plates'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Sagittal',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'lats*', 'biceps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'glute_max*', 'hamstrings*', 'core', 'upper_traps*'], lengthened: ['post_deltoid*'] },
  notes: { post_deltoid: 'Prime mover: with the elbows flared the upper arms move back in the horizontal plane, where the rear deltoid works hardest (Schoenfeld et al. 2013).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Ekstrom et al. 2003).', infraspinatus: 'Helps take the arms back and out.', lats: 'Assist the pull.', biceps: 'Bend the elbows.', upper_traps: 'Keep the shoulders down; do not shrug.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'Hold the flat-back hinge against the load (Fenwick et al. 2009).', glute_max: 'Holds the hips in the hinge.', hamstrings: 'Hold the hinge.', core: 'Braces the trunk.' },
  breathing: ['Brace, breathe out as you row, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2 s down'],
  rx: ['3-4', '8-12', '1.2-0.4-2-0.5 (row-hold-lower-pause, seconds)', '1-2 times a week', 'Add reps, then plates'],
  phases: [
    ['setup', 'Arms hanging', 0.5, 'Stand over the T-bar with the feet planted, hinge with a flat back, hands overhand on the wide handles, arms straight.'],
    ['row', 'Row, elbows wide', 1.2, 'Breathe out and row the handles toward the upper chest, elbows flared out to the sides.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the shoulder blades together; back flat.'],
    ['lower', 'Lower slowly', 2.0, 'Lower the handles until the arms are straight again.'],
    ['reset', 'Arms long', 0.5, 'Let the shoulder blades reach without rounding the back, then repeat.'],
  ],
  mistakes: [['Rounding the lower back', 'Hinge from the hips with a flat back; lighten the plates.'], ['Standing up to lift the load', 'Keep the trunk angle still; only the arms move.'], ['Tucking the elbows', 'Keep the elbows out, about square to the trunk, to work the rear delts.'], ['Short range', 'Let the arms go straight each rep.']],
  kin: [['Elbow flexion', 'From straight arms to about 90 degrees at the top (clinical opinion)'], ['Shoulder horizontal abduction', 'Elbows flared about square to the trunk and travelling back to the trunk line (clinical opinion)', ['schoenfeld2013']], ['Grip', 'Wide overhand on horizontal handles (clinical opinion)'], ['Lever', 'The handles ride an arc about the floor pivot behind (machine design)'], ['Trunk', 'Hinged about 40 degrees above horizontal, flat back; bent-over rows load the spine (Fenwick et al. 2009)', ['fenwick2009']], ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)']],
  sources: ['schoenfeld2013', 'ekstrom2003', 'fenwick2009'],
  safety: { cautions: ['Plate load is user-chosen: start light and keep the back flat.', 'Low-back pain: use a chest-supported row instead.', 'Set the bar down on its stop between sets.'], modify: ['More upright trunk.'], regressions: ['Lighter plates.', 'Cable seated rear delt row.'], progressions: ['Heavier plates.', 'Pause 1 s at the top.'] },
  measure: ['hipFlexion', 40, 90], camera: 'side',
});
const R = P.tbarRow({ meta, hz: 30, handles: 'over', trunk: 40, knee: 25, G1: [4, -56], G0: [-6, -24], elbow1: [0.07, -1, 0.18], elbow0: [-0.35, 0.05, 0.94],
  g1: { plane: 40, elev: 30, axial: 0, pron: 170, flex: 10 }, g0: { plane: -10, elev: 90, axial: -20, pron: 170, flex: 95 } });
const { Wt, Wb, M, rep } = R, d = G3.deg;
K.fill(R.ex, {
  'Elbow flexion': [`${d(C.elbowAng(Wt))} with the arms hanging`, `${d(C.elbowAng(Wb))} at the top of the row`],
  'Shoulder horizontal abduction': ['Arms hanging below the shoulders', `Elbow ${r1(Wb.elbow_r.p[2] - R.S[2])} cm out from the shoulder, ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind it`],
  Grip: ['Overhand on wide handles, 60 cm apart', 'Unchanged'],
  Lever: [`Pivot ${M.P.pivot[1]} cm high, ${r1(R.S[0] - M.P.pivot[0])} cm behind the shoulders`, `Lever swings ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`],
  Trunk: [`${K.deg(90 - Math.abs(require('./families/b5-cablepull').trunkDeg(Wt)))} above horizontal, flat back`, 'Unchanged'], Tempo: ['Pause 0.5 s with the arms long', '1.2 s up, 0.4 s squeeze, 2 s down'],
});
G3.fillDash(R.ex);
console.log(G3.summary('Machine T-Bar Wide Grip Delt Row', R));
