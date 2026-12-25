// Split Squat against Wall:
// stand side-on to a wall in a hip-width split stance, right foot forward, left foot back on its ball;
// the left palm rests on the wall at about shoulder height for balance, the right hand on the hip. Lower straight down
// until the front knee is about 90 degrees and the back knee is just above the floor, then drive back up. Feet and the
// wall hand stay planted. Authored right leg in front (the player mirrors). Built from
// author-narrow-lunge-with-wall-supported.js (single.js split stance) with a side wall and one hand on it.
const K = require('./families/b8-24');
const { L, V, Q, r1, clone, both } = K;
const M = require('./families/b7-32');
const { makeSingle } = require('./families/single');
const ID = 'split-squat-against-wall';
const meta = K.meta({
  id: ID, name: 'Split Squat against Wall', url: '',
  aliases: ['Wall-supported split squat', 'Split squat with one hand on the wall', 'Side-on wall split squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Thighs (adductors, hamstrings)'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (hip, knee and ankle)', side: 'right', laterality: 'Unilateral bias (both feet down; right leg in front)', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 45, pitch: 12, label: '3/4' } },
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'quads_l'], stabilizer: ['glute_med_r', 'core', 'calves_l'] },
  act: { quads_r: [0.1, 0.85], glute_max_r: [0.08, 0.7], adductors_r: [0.08, 0.4], hamstrings_r: [0.06, 0.35], calves_r: [0.1, 0.3], quads_l: [0.08, 0.35], glute_med_r: [0.1, 0.4], core: [0.1, 0.25], calves_l: [0.12, 0.3] },
  notes: { quads_r: 'Front-leg knee extensors lower and raise the body (Song 2023).', glute_max_r: 'Front-leg hip extensor out of the bottom.', adductors_r: 'Help extend the front hip.', hamstrings_r: 'Steady the front knee.', calves_r: 'Steady the front shin.', quads_l: 'The back leg helps a little as its knee bends and straightens.', glute_med_r: 'Keeps the pelvis level; the wall hand takes some of the balance demand.', core: 'Keeps the trunk tall.', calves_l: 'The back calf holds the heel up.' },
  breathing: { pattern: 'Breathe in as you lower, out as you drive up.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { reps: '8-12 per leg', tempo: '2-0-1-0', progression: 'Lighter touch on the wall, then no wall, then hold a dumbbell in the free hand' },
  phases: [
    { id: 'setup', label: 'Split stance by the wall', end: 0.8, cue: 'Stand side-on to the wall, right foot forward, left foot back on its ball, left hand on the wall, right hand on the hip.', w: 0.12 },
    { id: 'lower', label: 'Lower', end: 2.8, breath: 'inhale', cue: 'Lower straight down, front knee over the foot, back knee toward the floor.', w: 0.7 },
    { id: 'hold', label: 'Bottom', end: 3.1, cue: 'Back knee just above the floor; the hand only steadies you.', w: 0.8 },
    { id: 'rise', label: 'Drive up', end: 4.6, breath: 'exhale', cue: 'Drive through the front foot back to the top.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Stay in the stance; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Leaning on the wall', 'Keep the hand light; stand tall.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Front heel lifting', 'Weight through the whole front foot.'], ['Stance too short', 'About one leg length front to back so the front shin stays near vertical.']],
  kin: [['Stance length', 'About one leg length front to back, feet hip width (Song 2023)', ['song2023']], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Just above the floor (clinical opinion)'], ['Wall hand', 'Palm on the wall for balance only (clinical opinion)'], ['Tempo', 'About 2 s down, 1.5 s up (clinical opinion)']],
  sources: ['song2023', 'helme2022'],
  safety: { cautions: ['Knee pain: shorten the depth.'], modify: ['Shallower range.'], regressions: ['Split squat holding the wall with both hands.'], progressions: ['No wall.', 'Hold a dumbbell.', 'Rear-foot-elevated split squat.'] },
  checks: { stillJoints: ['toe_l'], plantedContacts: ['leg_r', 'ball_l', 'arm_l'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});
const HALF = 10;
const F = makeSingle({ toe: 5, half: HALF });
const FRONT = 42, BACK = -42;
const S = F.split('r', FRONT, BACK, { kneeTop: 18, pitchTop: -4, pitchBottom: -6 });
// left palm on a wall to the left (palm normal -Z, fingers up)
const XL = [0, 0, -1], YL = [0, -1, 0];
const handRotL = Q.fromBasis(XL, YL, V.cross(XL, YL));
const armL = Object.assign(L.handContact('l'), { label: 'Left hand (side wall)', pole: [-0.2, -1, 0.2], handRot: K.H.qArr(handRotL) });
const contacts = [...F.contacts, armL];
const Wm = F.fk(F.pose(S.at(0.5)));
const SL = Wm.shoulder_l.p;
// hand: out to the side from the half-depth shoulder, elbow soft at the top and bent more at the bottom
const HAND = [r1(SL[0] + 4), r1(SL[1] + 2), r1(SL[2] - 44)];
function P(s) {
  let q = F.pose(clone(s));
  q = K.H.handsOnHips(q);
  q.ch.sc_l = { protract: 4, elevate: 4 };
  q = K.H.fitArm(q, 'l', armL, HAND, [{ shoulder_l: { plane: 10, elev: 75, axial: 0 }, elbow_l: { flex: 20 }, wrist_l: { pron: 0, flex: -60, dev: 0 } }, { shoulder_l: { plane: 0, elev: 85, axial: -60 }, elbow_l: { flex: 30 }, wrist_l: { pron: 80, flex: -60, dev: 0 } }]); delete q.__cost;
  q.ik.arm_l = { target: HAND.slice(), weight: 1 };
  return q;
}
const poses = { top: P(S.top), d25: P(S.at(0.25)), d50: P(S.at(0.5)), d75: P(S.at(0.75)), bottom: P(S.bottom), settle: P(S.at(0.98)), r50: P(S.at(0.5)) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.3, pose: 'd25' }, { t: 1.8, pose: 'd50' }, { t: 2.3, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
  { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' }, { t: 3.85, pose: 'r50' }, { t: 4.6, pose: 'top' }, { t: 5.4, pose: 'top' }];
const ex = M.module_(meta, contacts, poses, keyframes);
// wall face: the most -Z point of the left hand over the loop keys
const zMin = (W, id) => { const g = L.R.shapeWorld(W, L.rig.shapes.find((x) => x.id === id)); return g.kind === 'capsule' ? Math.min(g.a[2] - g.r[0], g.b[2] - g.r[1]) : g.c[2] - Math.hypot(g.axes[0][2], g.axes[1][2], g.axes[2][2]); };
const face = Math.min(...Object.values(poses).map((p) => { const W = L.fk(p, contacts); return Math.min(zMin(W, 'hand_l'), zMin(W, 'thumb_l')); }));
ex.props = [{ id: 'wall', kind: 'wall', center: [0, 0, r1(face - 5)], size: [200, 220, 10], params: {} }];
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const set = K.F39.setKin(ex);
set('Stance length', `${FRONT - BACK} cm front to back, ankle centres ${2 * HALF} cm apart side to side`, 'Unchanged');
set('Front knee', K.deg(K.H.kneeOf(Wt, 'r')), K.deg(K.H.kneeOf(Wb, 'r')));
set('Back knee', K.deg(K.H.kneeOf(Wt, 'l')), `${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Wall hand', `Palm on the wall ${r1(HAND[1])} cm up, wall ${Math.round(-face)} cm to the left of the midline`, `Elbow ${K.deg(poses.top.ch.elbow_l.flex)} at the top, ${K.deg(poses.bottom.ch.elbow_l.flex)} at the bottom`);
set('Tempo', 'Hold 0.8 s', '2.0 s down, 0.3 s pause, 1.5 s up');
K.done(ex, ID, { measure: 'kneeFlexion', fns: { wallGap: (W) => Math.min(...['shoulder_l', 'hip_l', 'knee_l', 'elbow_l'].map((j) => W[j].p[2])) - face } });
console.log('  hand', HAND, 'face', r1(face), 'elbow', poses.top.ch.elbow_l.flex, poses.bottom.ch.elbow_l.flex);
