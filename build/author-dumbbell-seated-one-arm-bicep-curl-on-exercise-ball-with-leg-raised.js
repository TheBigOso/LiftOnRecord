// Dumbbell Seated One Arm Bicep Curl on Exercise Ball with Leg Raised.
// Sitting tall on a stability ball, the right foot flat on the floor, the left leg
// raised straight out in front at about seat height (balance challenge). One dumbbell in the right hand hanging outside
// the thigh, palm in; the left hand rests on the hip. Curl the dumbbell to the shoulder, turning the palm up, elbow by the
// side, then lower slowly; the raised leg stays up and the trunk stays tall. Authored with the right arm working and the
// left leg raised.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-43');
const { F, S, H } = B;

const meta = B.meta({
  id: 'dumbbell-seated-one-arm-bicep-curl-on-exercise-ball-with-leg-raised', name: 'Dumbbell Seated One Arm Bicep Curl on Exercise Ball with Leg Raised',
  url: '',
  aliases: ['Stability ball one-arm curl, leg raised', 'Single-leg seated ball dumbbell curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Core (obliques)', 'Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Dumbbell (one)', 'Stability ball'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow flexion) with a balance hold', plane: 'Sagittal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r', 'ant_deltoid_r'], stabilizer: ['core', 'obliques*', 'hip_flexors_l', 'quads_l', 'glute_med*', 'spinal_extensors*'] },
  notes: { biceps_r: 'Curls the dumbbell with the palm turning up (Oliveira 2009).', forearm_flexors_r: 'Grip and elbow flexion support (brachioradialis; Marcolin 2018).', ant_deltoid_r: 'Keeps the upper arm from drifting back.',
    core: 'Keeps the trunk tall on the ball with only one foot down.', 'obliques*': 'Resist the side lean of the one-arm load on the unstable seat.', hip_flexors_l: 'Hold the left leg raised.', quads_l: 'Keep the raised knee straight.', 'glute_med*': 'Steady the pelvis on the ball.', 'spinal_extensors*': 'Upright trunk.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.3 s up, short squeeze, about 2 s down'],
  rx: ['2-3', '8-12 each arm', 'Controlled, about 1.5 s up and 2 s down', '1-2 times a week', 'Add reps, then weight; switch the raised leg with the arm'],
  phases: [['setup', 'Leg up, arm long', 0, 0.8, 'inhale', 0.3, 'Sit tall on the ball, right foot flat, left leg raised straight in front. Dumbbell in the right hand outside the thigh, palm in; left hand on the hip.'],
    ['curl', 'Curl', 0.8, 2.1, 'exhale', 1, 'Curl the dumbbell to the shoulder, turning the palm up, elbow by your side.'],
    ['top', 'Squeeze', 2.1, 2.4, 'hold', 0.85, 'Squeeze the biceps; the raised leg stays up and the trunk tall.'],
    ['lower', 'Lower', 2.4, 4.4, 'inhale', 0.45, 'Lower slowly until the arm is straight.'],
    ['reset', 'Reset', 4.4, 5.0, 'hold', 0.3, 'Brief pause and repeat; switch sides after the set.']],
  mistakes: [['Leaning back to swing the dumbbell', 'Use a lighter dumbbell and keep the trunk tall.'], ['Dropping the raised leg', 'Keep the knee straight and the leg at seat height; lower it between sets if needed.'], ['Elbow drifting forward', 'Keep the elbow beside the ribs.']],
  kin: [['Elbow flexion', 'From nearly straight to fully bent (Oliveira 2009)', ['oliveira2009']], ['Raised leg', 'Straight, at about seat height (clinical opinion)'], ['Trunk', 'Upright on the ball (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Use a ball that lets the hips sit level with or a little above the knees; set up near a wall or rack for balance at first.'], modify: ['Keep both feet down.'], regressions: ['Seated one-arm curl on a bench.', 'Seated ball curl with both feet down.'], progressions: ['Eyes on a fixed point, slower lowering.', 'Alternate arms and legs.'] },
  camera: 'threeQuarter', planted: ['leg_r'],
});
const base = B.ballSeat({ d: 65, stance: 18, toe: 8 });
// raise the left leg: hip flexed (thigh about level), knee straight, foot relaxed; the left foot contact is released (weight 0)
const p0 = clone(base.pose);
p0.ch.hip_l = { flex: 92, abd: 6, rot: -4 }; p0.ch.knee_l = { flex: 4 }; p0.ch.ankle_l = { dorsi: -15 };
p0.ik.leg_l.weight = 0;
{ const W = L.fk(p0, base.contacts); p0.ik.leg_l.target = W.ankle_l.p.map((v) => +v.toFixed(2)); }
base.pose = p0;
const nrm = V.norm, D = Math.PI / 180;
const curl = (f) => (W, Sh) => {
  const a = (8 + 128 * B.ss(f)) * D, fa = nrm([Math.sin(a), -Math.cos(a), 0.06]);
  const e = V.add(Sh, V.scale(nrm([0.2, -1, 0.54]), L.UA)), w = V.add(e, V.scale(fa, L.FA));
  let th = B.arc([1, 0, 0.05], [0.05, 0.1, 1], Math.min(1, Math.max(0, (f - 0.45) / 0.5))); th = nrm(V.sub(th, V.scale(fa, V.dot(th, fa))));
  return { wrist: w, elbow: e, wElbow: 2, thumb: th, wThumb: 4 };
};
const FS = [0, 0.25, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const names = FS.map((f) => `c${Math.round(f * 100)}`);
const sol = B.armSeq(base.pose, names.map((n, i) => [n, curl(FS[i]), { protract: 2, elevate: 0 }]), { plane: 20, elev: 25, axial: 0, flex: 10, pron: 60 });
{ const p50 = sol.P.c50.ch.wrist_r.pron; FS.forEach((f, i) => { if (f > 0.5) sol.P[names[i]].ch.wrist_r.pron = r1(p50 + (-15 - p50) * B.ss((f - 0.5) / 0.45)); }); }
const poses = {}; for (const n of names) poses[n] = B.one(base.pose, sol.P[n]);
const keyframes = B.kf([[0, 'c0'], [0.8, 'c0'], ...B.run(names.slice(1), 0.8, 2.1), [2.4, 'c100'], ...B.run([...names].reverse().slice(1), 2.4, 4.4), [5.0, 'c0']]);
const ball = B.ballProbe(base.ball, { restOn: /^(buttock_[rl])$/, skip: /^(pelvis|thigh_[rl]|quad_[rl]|buttock_[rl])$/, sides: ['r'] });
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: [base.ball.prop, ...S.handProps(['r'])], sides: ['r'], planted: ['leg_r'], measure: 'hipFlexion', measurePad: 2, ball, info: { armErr: sol.maxErr },
  kin: (set) => {
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('c0')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(W('c100')))}°`);
    const Wl = W('c0');
    set('Raised leg', 'setup', `left knee ≈${Math.round(H.kneeOf(Wl, 'l'))}°, ankle ${Math.round(Wl.ankle_l.p[1])} cm off the floor`); set('Raised leg', 'peak', 'held');
    set('Trunk', 'setup', `upright, sitting ${Math.round(base.ball.c[1] + base.ball.ry)} cm high on a ${base.ball.prop.size[0]} cm ball`); set('Trunk', 'peak', 'unchanged');
  },
});
