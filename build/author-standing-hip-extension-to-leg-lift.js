// Standing Hip Extension to Leg Lift:
// stand tall on the left leg (planted), hands on the hips. The straight right leg sweeps back into hip extension
// (about 18 degrees, trunk tipping forward only a little), pauses, then swings through and lifts forward to about 55
// degrees of hip flexion with the knee straight, pauses, and returns under the hip with the toes just off the floor.
// Authored on the right leg. Standing pose: gear-g3attach standLeg (left leg planted, hands on the hips).
const F = require('./families/b7-29');
const { L, r1, H } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'standing-hip-extension-to-leg-lift', name: 'Standing Hip Extension to Leg Lift', url: '',
  aliases: ['Standing leg swing back and front raise', 'Kickback to front leg lift', 'Standing hip extension and flexion'],
  bodyPart: 'Hips (glutes and hip flexors)', secondary: ['Thighs (quadriceps, hamstrings)', 'Core', 'Balance'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension and flexion)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r', 'hip_flexors_r'], synergist: ['hamstrings_r', 'quads_r'], stabilizer: ['glute_med_l', 'core', 'spinal_extensors*', 'calves_l', 'quads_l'] },
  notes: { glute_max_r: 'Extends the hip for the backward sweep; body-weight hip extension recruits gluteus maximus (Macadam 2019).', hip_flexors_r: 'Iliopsoas and rectus femoris lift the straight leg forward (clinical opinion).', hamstrings_r: 'Assist hip extension.', quads_r: 'Keep the knee straight; rectus femoris also flexes the hip.', glute_med_l: 'Holds the pelvis level over the standing leg (clinical opinion).', core: 'Keeps the trunk tall and stops the low back arching or rounding.', 'spinal_extensors*': 'Hold the trunk upright.', calves_l: 'Balance on the standing foot.', quads_l: 'Keep the standing knee soft but firm.' },
  breathing: ['Breathe out on each sweep, breathe in as the leg passes under the hip.', 'About 1 s per sweep'],
  rx: ['2-3', '8-12 per side', '1 s back, short pause, 1.2 s forward, short pause', '2-3 times a week', 'Slower sweeps, longer pauses, then a light ankle weight'],
  phases: [['setup', 'Stand on the left leg', 0, 0.6, 'natural', 0.2, 'Stand tall on the left leg, hands on the hips, right toes just off the floor.'],
    ['back', 'Sweep back', 0.6, 1.9, 'exhale', 0.9, 'Sweep the straight right leg back, squeezing the glute; the trunk tips forward only a little.'],
    ['front', 'Lift forward', 1.9, 3.7, 'exhale', 1, 'Swing the leg through and lift it forward, knee straight, to about hip height minus a hand; pause.'],
    ['return', 'Return', 3.7, 4.6, 'inhale', 0.35, 'Lower the leg back under the hip with control.'],
    ['reset', 'Reset', 4.6, 5.2, 'natural', 0.2, 'Stay tall and repeat; switch legs after the set.']],
  mistakes: [['Arching the low back on the backward sweep', 'Move only from the hip; keep the ribs down.'], ['Leaning back as the leg lifts forward', 'Keep the trunk tall; lift only as high as you can with a straight back.'], ['Swinging with momentum', 'Pause at each end of the sweep.']],
  kin: [['Hip extension', 'About 15-20 degrees without arching the back (clinical opinion; body-weight hip extension, Macadam 2019)', ['macadam2019']], ['Hip flexion', 'Straight-leg lift to about 50-60 degrees (clinical opinion)'], ['Trunk', 'Tall; a slight forward tip on the backward sweep only (clinical opinion)'], ['Tempo', 'About 1 s per sweep with short pauses (clinical opinion)']],
  sources: ['macadam2019'],
  safety: { cautions: ['Hold a wall or chair if balance is shaky.'], modify: ['Lightly touch a wall with one hand.'], regressions: ['Smaller sweeps.', 'Hand on a wall.'], progressions: ['Light ankle weight.', 'Longer pauses at each end.'] },
  camera: 'side', planted: ['leg_l'], props: [],
});

const LEGS = {
  under: { hip: { flex: 4 }, knee: 10, ankle: 10 }, b50: { hip: { flex: -8, abd: 1 }, knee: 12, ankle: 0 }, back: { hip: { flex: -18, abd: 1 }, knee: 3, ankle: -20 }, backH: { hip: { flex: -19, abd: 1 }, knee: 3, ankle: -21 },
  f10: { hip: { flex: 10 }, knee: 22, ankle: 8 }, f20: { hip: { flex: 22 }, knee: 28, ankle: 4 }, f40: { hip: { flex: 40 }, knee: 4, ankle: -6 }, front: { hip: { flex: 55 }, knee: 3, ankle: -2 }, frontH: { hip: { flex: 57 }, knee: 3, ankle: -2 },
};
const HINGE = { back: 6, backH: 6.5, b50: 3 };
const S = G.standLeg({ leg: (k) => LEGS[k], hinge: (k) => HINGE[k] || 0, lean: 4, lift: 2 });
const poses = {}; for (const k of Object.keys(LEGS)) poses[k] = S.poseAt(k);
const keyframes = F.keys([['under', 0], ['under', 0.6], ['b50', 1.0], ['back', 1.45], ['backH', 1.9], ['b50', 2.3], ['under', 2.5], ['f10', 2.65], ['f20', 2.82], ['f40', 3.05], ['front', 3.35], ['frontH', 3.7], ['f40', 4.0], ['f20', 4.25], ['f10', 4.43], ['under', 4.6], ['under', 5.2]]);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { foot: (W) => H.bottomOf(W, 'foot_r') });
const Wb = L.fk(poses.back, S.contacts), Wf = L.fk(poses.front, S.contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', `Leg under the hip (${poses.under.ch.hip_r.flex}°)`); set('Hip extension', 'peak', `${-poses.backH.ch.hip_r.flex}° (leg ${Math.round(-G.legFwd(Wb))}° behind vertical)`);
set('Hip flexion', 'setup', '—'); set('Hip flexion', 'peak', `${poses.frontH.ch.hip_r.flex}° (leg ${Math.round(G.legFwd(Wf))}° in front of vertical, foot ${Math.round(H.bottomOf(Wf, 'foot_r'))} cm up)`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', `Tips ${Math.round(G.trunkLean(Wb))}° forward on the backward sweep`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '0.85 s back, 0.45 s pause, 1.45 s through and up, 0.35 s pause, 0.9 s down');
F.finish(ex, rep, { extra: [rep.foot[0] < 0.3 && `free foot scrapes the floor ${rep.foot[0]}`] });
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const W = L.fk(p, S.contacts); console.log(n, r1(H.bottomOf(W, 'foot_r')), JSON.stringify(p.ch.hip_r), p.ch.knee_r.flex, p.ch.ankle_r.dorsi, p.root.pos.map(r1)); }
