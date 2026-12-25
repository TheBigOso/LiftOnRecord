// Machine T bar Close grip Row (plate loaded):
// standing bent over a plate-loaded T-bar row (prop kind 'lever_machine', type seated_row re-fitted: twin lever arms (moving together) from a
// floor pivot behind the athlete running forward between the feet to a pair of close neutral handles, plates on a horn behind
// the legs). Feet about hip width (planted leg contacts), knees bent about 25 degrees, hinged with a flat
// back (trunk about 40 degrees above horizontal, still). From the arms hanging straight, the handles (palms facing,
// hands about 18 cm apart) are rowed up along the lever arc to the lower chest, elbows travelling back close to the body,
// short squeeze, and lowered under control. Bilateral (right arm solved on the arc, left mirrored). Family
// build/families/b8-30.js tbarRow (gear-g3m arcPress).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const K = require('./families/b7-06');
const P = require('./families/b8-30');

const ID = 'lever-t-bar-close-grip-row-plate-loaded';
const meta = K.writeMeta({
  id: ID, name: 'Machine T bar Close grip Row (plate loaded)', url: '', noCable: true,
  aliases: ['Close-grip T-bar row machine', 'Plate-loaded T-bar row, neutral close grip', 'Standing lever T-bar row (V-grip)'],
  bodyPart: 'Back (lats, mid-back)', secondary: ['Biceps', 'Rear shoulders', 'Lower back'], equipment: ['Plate-loaded T-bar row machine', 'Weight plates'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Sagittal',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'glute_max*', 'hamstrings*', 'core'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the arms back close to the body (Lehman et al. 2004).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top.', biceps: 'Bend the elbows; the neutral grip shares the work with the brachialis.', post_deltoid: 'Takes the upper arms back.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'Hold the flat-back hinge against the load (Fenwick et al. 2009).', glute_max: 'Holds the hips in the hinge.', hamstrings: 'Hold the hinge.', core: 'Braces the trunk.' },
  breathing: ['Brace, breathe out as you row, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2 s down'],
  rx: ['3-4', '8-12', '1.2-0.4-2-0.5 (row-hold-lower-pause, seconds)', '1-2 times a week', 'Add reps, then plates'],
  phases: [
    ['setup', 'Arms hanging', 0.5, 'Stand over the T-bar with the feet planted, hinge with a flat back, hands on the close handles with palms facing, arms straight.'],
    ['row', 'Row to the chest', 1.2, 'Breathe out and row the handles to the lower chest, elbows close to the body.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the shoulder blades together; back flat.'],
    ['lower', 'Lower slowly', 2.0, 'Lower the handles until the arms are straight again.'],
    ['reset', 'Arms long', 0.5, 'Let the shoulder blades reach without rounding the back, then repeat.'],
  ],
  mistakes: [['Rounding the lower back', 'Hinge from the hips with a flat back; lighten the plates.'], ['Standing up to lift the load', 'Keep the trunk angle still; only the arms move.'], ['Shrugging the handles up', 'Drive the elbows back, shoulders down.'], ['Short range', 'Let the arms go straight each rep.']],
  kin: [['Elbow flexion', 'From straight arms to well bent at the lower chest (clinical opinion)', ['lehman2004']], ['Shoulder extension', 'Elbows travel back past the trunk (clinical opinion)'], ['Grip', 'Neutral close grip, palms facing (clinical opinion)'], ['Lever', 'The handles ride an arc about the floor pivot behind (machine design)'], ['Trunk', 'Hinged about 40 degrees above horizontal, flat back; bent-over rows load the spine (Fenwick et al. 2009)', ['fenwick2009']], ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)']],
  sources: ['lehman2004', 'fenwick2009', 'mcgill1998'],
  safety: { cautions: ['Plate load is user-chosen: start light and keep the back flat.', 'Low-back pain: use a chest-supported row instead.', 'Set the bar down on its stop between sets.'], modify: ['More upright trunk.'], regressions: ['Lighter plates.', 'Chest-supported lever row.'], progressions: ['Heavier plates.', 'Pause 1 s at the top.'] },
  measure: ['hipFlexion', 40, 90], camera: 'side',
});
const R = P.tbarRow({ meta, hz: 9, handles: 'neutral', trunk: 40, knee: 25, G1: [4, -57], G0: [-16, -26], elbow1: [0.1, -1, 0.15], elbow0: [-0.75, -0.3, 0.3],
  g1: { plane: 60, elev: 20, axial: 0, pron: 90, flex: 10 }, g0: { plane: -40, elev: 60, axial: 20, pron: 90, flex: 110 } });
const { Wt, Wb, M, rep } = R, d = G3.deg;
K.fill(R.ex, {
  'Elbow flexion': [`${d(C.elbowAng(Wt))} with the arms hanging`, `${d(C.elbowAng(Wb))} at the top of the row`],
  'Shoulder extension': ['Arms hanging below the shoulders', `Elbow ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulder`],
  Grip: ['Neutral close handles, 18 cm apart', 'Unchanged'],
  Lever: [`Pivot ${M.P.pivot[1]} cm high, ${r1(R.S[0] - M.P.pivot[0])} cm behind the shoulders`, `Lever swings ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`],
  Trunk: [`${K.deg(90 - Math.abs(require('./families/b5-cablepull').trunkDeg(Wt)))} above horizontal, flat back`, 'Unchanged'], Tempo: ['Pause 0.5 s with the arms long', '1.2 s up, 0.4 s squeeze, 2 s down'],
});
G3.fillDash(R.ex);
console.log(G3.summary('Machine T bar Close grip Row (plate loaded)', R));
