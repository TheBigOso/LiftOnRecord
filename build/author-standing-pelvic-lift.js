// Standing Pelvic Lift:
// stand tall on the left leg (planted), hands on the hips, right leg long and relaxed with the
// toes just off the floor. Lift the right side of the pelvis toward the ribs (about 10 degrees of pelvic tilt in the
// frontal plane) so the right foot rises a few centimetres with the knee straight, pause, and lower back to level. The
// trunk stays upright (the spine side-bends against the pelvis). Works the standing hip's gluteus medius and the lifting
// side's quadratus lumborum and obliques. Authored on the right (lifting) side. Standing pose: gear-g3attach standLeg.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'standing-pelvic-lift', name: 'Standing Pelvic Lift', url: '',
  aliases: ['Standing hip hike', 'Pelvic hike', 'Standing hip hitch'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Core (quadratus lumborum, obliques)', 'Balance'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isolation (pelvic elevation)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_l', 'obliques_r'], synergist: ['spinal_extensors_r', 'glute_med_r'], stabilizer: ['core', 'quads_l', 'calves_l'] },
  notes: { glute_med_l: 'The standing hip abductors lift the opposite side of the pelvis; the hip hike is a classic gluteus medius drill (Boren 2011; Distefano 2009).', obliques_r: 'With quadratus lumborum, hitch the right side of the pelvis toward the ribs (clinical opinion).', spinal_extensors_r: 'Lateral fibres help side-bend the trunk against the pelvis (clinical opinion).', glute_med_r: 'Keeps the hanging leg in line (clinical opinion).', core: 'Keeps the trunk upright and still.', quads_l: 'Keep the standing knee straight but not locked.', calves_l: 'Balance on the standing foot.' },
  breathing: ['Breathe out as the pelvis lifts, breathe in as it lowers.', 'About 1 s up, short pause, 1.5 s down'],
  rx: ['2-3', '10-15 per side', '1-1-2 (up, pause, down)', '2-3 times a week', 'Stand on a step with the free leg hanging, then add a light dumbbell in the opposite hand'],
  phases: [['setup', 'Stand on the left leg', 0, 0.7, 'natural', 0.25, 'Stand tall on the left leg, hands on the hips, right leg long and relaxed, toes just off the floor.'],
    ['lift', 'Lift the pelvis', 0.7, 1.9, 'exhale', 1, 'Lift the right side of the pelvis toward the ribs; the right leg stays straight and rises a little.'],
    ['hold', 'Pause', 1.9, 2.5, 'hold', 1, 'Pause; trunk upright, shoulders level.'],
    ['lower', 'Lower', 2.5, 4.0, 'inhale', 0.3, 'Lower the pelvis back to level slowly.'],
    ['reset', 'Reset', 4.0, 4.6, 'natural', 0.25, 'Repeat; switch sides after the set.']],
  mistakes: [['Leaning the trunk sideways instead of lifting the pelvis', 'Keep the shoulders level; the movement is in the hips.'], ['Bending the knee to lift the foot', 'Keep the leg straight; the pelvis lifts it.'], ['Locking the standing knee', 'Keep it straight but soft.']],
  kin: [['Pelvic tilt', 'About 8-12 degrees of lift on the free side (clinical opinion; hip hike, Boren 2011)', ['boren2011']], ['Foot lift', 'A few centimetres with a straight leg (clinical opinion)'], ['Trunk', 'Upright; the spine side-bends against the pelvis (clinical opinion)'], ['Tempo', 'About 1 s up, 0.5 s pause, 1.5 s down (clinical opinion)']],
  sources: ['boren2011', 'distefano2009'],
  safety: { cautions: ['Hold a wall or chair if balance is shaky.'], modify: ['One hand on a wall.'], regressions: ['Hand on a wall.', 'Smaller lift.'], progressions: ['Stand on a step so the free leg can drop below level first.', 'Light dumbbell in the left hand.'] },
  camera: 'front', planted: ['leg_l'], props: [],
});

const LEAN0 = 3, LEAN1 = 13;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: 3, abd: r1(-(LEAN0 + (LEAN1 - LEAN0) * f) * 0.9) }, knee: 6, ankle: 10 }), lean: (f) => LEAN0 + (LEAN1 - LEAN0) * f, lift: 1.2, shiftZ: -4 });
// trunk upright: lumbar and lower thoracic side-bend against the pelvis roll, then the hands go back onto the hips
function poseAt(f) {
  let p = S.poseAt(f);
  p = L.solvePose(p, ['ch.spine_l5.latFlex', 'ch.spine_t12.latFlex'], [(W) => { const d = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)); return [d[2] * 20]; }, (W, q) => [(q.ch.spine_l5.latFlex - q.ch.spine_t12.latFlex * 1.2) * 0.1]]).pose;
  for (const j of ['spine_l5', 'spine_t12']) p.ch[j].latFlex = r1(p.ch[j].latFlex);
  const ph = H.handsOnHips(p); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l', 'sc_r', 'sc_l']) p.ch[j] = ph.ch[j];
  return p;
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.7, top: 1.9, hold: 2.5, back: 4.0, end: 4.6 });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { foot: (W) => H.bottomOf(W, 'foot_r') });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
const tilt = (W) => Math.atan2(W.hip_r.p[1] - W.hip_l.p[1], W.hip_r.p[2] - W.hip_l.p[2]) / F.R.DEG;
const set = H.setKin(ex);
set('Pelvic tilt', 'setup', `Right hip ${r1(tilt(Wr))}° up (level, toes just off the floor)`); set('Pelvic tilt', 'peak', `Right hip ${r1(tilt(Wt))}° up`);
set('Foot lift', 'setup', `${r1(H.bottomOf(Wr, 'foot_r'))} cm`); set('Foot lift', 'peak', `${r1(H.bottomOf(Wt, 'foot_r'))} cm, knee ${poses.top.ch.knee_r.flex}°`);
set('Trunk', 'setup', `${r1(G.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `${r1(G.trunkLean(Wt))}° from vertical (spine side-bend ${r1(poses.top.ch.spine_l5.latFlex + poses.top.ch.spine_t12.latFlex)}°)`);
set('Tempo', 'setup', 'Stand 0.7 s'); set('Tempo', 'peak', '1.2 s up, 0.6 s pause, 1.5 s down');
F.finish(ex, rep, { measure: 'rootTravel', pad: 1, extra: [rep.foot[0] < 0.3 && `free foot scrapes ${rep.foot[0]}`] });
