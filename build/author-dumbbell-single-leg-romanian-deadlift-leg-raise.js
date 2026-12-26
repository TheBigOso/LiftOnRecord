// Dumbbell Single Leg Romanian Deadlift Leg Raise:
// standing on the right leg with a dumbbell in the left hand. Hinge at the right hip with a flat back while the left leg
// reaches back in line with the trunk; drive the hip forward to stand tall, then keep going: drive the left knee up in
// front to hip height (a knee raise / leg raise on the standing leg) as the loaded left arm swings back, hold, and lower it back behind. Authored on the right
// standing leg (the player mirrors). The hinge keys, dumbbell and balance are the library's single-leg dumbbell RDL
// (src/exercises/single-leg-dumbbell-romanian-deadlift.json, built by author-single-leg-dumbbell-romanian-deadlift.js);
// the knee raise adds keys on the free left leg (hip and knee flexion, free-leg IK off) at the top, with the pelvis
// shifted a little back over the right mid-foot to balance the raised thigh.
const B = require('./families/b8-20');
const { L, H, D } = B;
const { V, R, rig, r1, clone } = L;
const b = B.base('single-leg-dumbbell-romanian-deadlift');

const m = B.meta({
  id: 'dumbbell-single-leg-romanian-deadlift-leg-raise', name: 'Dumbbell Single Leg Romanian Deadlift Leg Raise', url: '',
  aliases: ['Single-leg RDL to knee drive', 'Single-leg dumbbell RDL with knee raise', 'One-leg RDL to high knee'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Hip flexors', 'Core (balance)'], equipment: ['Dumbbell (one)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip hinge plus hip flexion of the free leg)', plane: 'Sagittal', laterality: 'Unilateral (switch legs)', side: 'right',
  muscles: { target: ['glute_max_r', 'hamstrings_r'], synergist: ['hip_flexors_l', 'glute_med_r', 'adductors_r', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'calves_r', 'forearm_flexors_l'], lengthened: ['hamstrings_r'] },
  notes: { glute_max_r: 'Extends the standing hip out of the hinge (McAllister 2014 on RDL-type hinges).', hamstrings_r: 'Lengthen under load in the hinge and extend the hip (McAllister 2014).',
    hip_flexors_l: 'Drive the free knee up to hip height (clinical opinion).', glute_med_r: 'Keeps the pelvis level on one leg; the contralateral dumbbell raises its demand (Mo 2023).', core: 'Holds the trunk square through the hinge and the knee drive (clinical opinion).' },
  breathing: ['Breathe in on the way down, out as you stand and drive the knee.', 'About 2 s down, 1.6 s up, 1 s knee raise'],
  rx: ['3', '6-8 each leg', '2-0-1-1', '2 times a week', 'Heavier dumbbell, or a longer knee hold.'],
  phases: [['setup', 'Balance on the right leg', 0, 0.8, 'inhale', 0.15, 'Stand on the right leg, knee soft, a dumbbell in the left hand, left foot just off the floor.'],
    ['lower', 'Hinge, leg reaches back', 0.8, 3.0, 'hold', 0.7, 'Hinge at the right hip with a flat back; the left leg reaches back in line with the trunk.'],
    ['bottom', 'Trunk about level', 3.0, 3.4, 'hold', 0.8, 'Trunk close to level, dumbbell hanging by the standing shin.'],
    ['rise', 'Stand', 3.4, 5.0, 'exhale', 0.85, 'Drive the hip forward and stand tall.'],
    ['raise', 'Knee up', 5.0, 6.2, 'exhale', 0.6, 'Keep going: drive the left knee up in front to hip height as the dumbbell arm swings back; hold.'],
    ['reset', 'Lower the leg', 6.2, 7.2, 'natural', 0.15, 'Lower the left foot back behind, just off the floor.']],
  mistakes: [['Rounding the back in the hinge', 'Keep the chest long; hinge only as far as the back stays flat.'], ['Opening the hip', 'Keep the pelvis square and the back toes pointing down.'], ['Leaning back on the knee raise', 'Stand tall; the knee comes up, the trunk does not drop back.'], ['Rushing the transition', 'Stand fully before the knee comes up.']],
  kin: [['Hip flexion', 'Standing hip to about 80-100 degrees in the hinge (McAllister 2014)', ['mcallister2014']], ['Knee flexion', 'Standing knee soft, about 15-25 degrees (common coaching)', []], ['Free leg', 'In line with the trunk in the hinge; thigh about level in the knee raise (common coaching)', []], ['Load position', 'Contralateral dumbbell hanging by the standing shin (Mo 2023)', ['mo2023']], ['Tempo', 'About 2 s down, 1.6 s up, 1 s knee raise (clinical opinion)', []]],
  sources: ['mcallister2014', 'mo2023'],
  safety: { cautions: ['Balance: stand near a wall or rack and touch it if needed.'], regressions: ['Single-leg RDL without the knee raise.', 'Toes of the free foot touching down.'], progressions: ['Heavier dumbbell.', 'Pause with the knee up.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [], planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'hipFlexion',
});

const poses = clone(b.poses);
const AP = +(process.env.AP ?? -45), AE = +(process.env.AE ?? 24);
const knee = (f) => { const p = clone(b.poses.h0); const hip = 12 + (92 - 12) * f, kn = 65 + (90 - 65) * f; p.ch.hip_l = { flex: r1(hip), abd: 0, rot: 0 }; p.ch.knee_l = { flex: r1(kn) }; p.ch.ankle_l = { dorsi: r1(-25 + 20 * f) }; p.root.pos[0] = r1(p.root.pos[0] - 3.5 * f);
  // the loaded left arm swings back as the left knee comes up (running pattern), so the dumbbell clears the thigh
  const sh = b.poses.h0.ch.shoulder_l; p.ch.shoulder_l = { plane: r1(sh.plane + (AP - sh.plane) * f), elev: r1(sh.elev + (AE - sh.elev) * f), axial: r1(sh.axial * (1 - f)) }; return p; };
poses.k50 = knee(0.5); poses.kUp = knee(1); poses.kHold = clone(poses.kUp); poses.kHold.ch.hip_l.flex = r1(poses.kUp.ch.hip_l.flex + 2);
// standing hip held by the leg IK (constant right foot target); the root moved back a little with the knee up
const kf = clone(b.keyframes).filter((k) => k.t <= 5.0 + 1e-6);
kf.push({ t: 5.5, pose: 'k50' }, { t: 5.85, pose: 'kUp' }, { t: 6.2, pose: 'kHold' }, { t: 6.7, pose: 'k50' }, { t: 7.2, pose: 'h0' });
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: kf, props: clone(b.props) });
const body = B.dbBody(ex, 'l');
const Wb = L.fk(poses.h7, ex.contacts), Wk = L.fk(poses.kHold, ex.contacts), W0 = L.fk(poses.h0, ex.contacts);
const thighLevel = (W) => V.angle(V.sub(W.knee_l.p, W.hip_l.p), [0, -1, 0]);
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.h0.ch.hip_r.flex)}° standing`, `≈${Math.round(poses.h7.ch.hip_r.flex)}° at the bottom of the hinge`],
  'Knee flexion': [`≈${Math.round(poses.h0.ch.knee_r.flex)}°`, `≈${Math.round(poses.h7.ch.knee_r.flex)}°`],
  'Free leg': ['Foot just off the floor behind', `In line with the trunk in the hinge; thigh ${B.dg(thighLevel(Wk))} from vertical in the knee raise`],
  'Load position': ['Left hand, hanging', 'Hangs by the standing shin at the bottom'],
  Tempo: ['0.8 s', '2.2 s down, 0.4 s bottom, 1.6 s up, 1.2 s knee up and hold, 1 s down'],
});
H.finish(ex, m, { pad: 4, extra: { body }, fails: body.d < -0.3 ? [`dumbbell into the body ${JSON.stringify(body)}`] : [] });
