// Glute Bridge Hold with Kick:
// lift into a glute bridge (knees, hips and shoulders in one line) and hold it; keeping the pelvis high and level, kick
// the right leg out straight and up (knee extends, the leg rises above the line of the other thigh), set the foot down,
// then kick the left. Alternating, one kick per leg per loop, then lower. Hands planted beside the hips. Bridge solve:
// b6-14 makeBridge (as author-glute-bridge-march.js); the kicking leg hands over to FK on an identical-looking key.
const B = require('./families/b8-57');
const { L, H, X, r1, deg, keys } = B;

const meta = B.bm({
  id: 'glute-bridge-hold-with-kick', name: 'Glute Bridge Hold with Kick', url: '',
  aliases: ['Glute bridge kick', 'Bridge hold alternating leg kicks', 'Hip bridge with leg kicks'],
  difficulty: 'Intermediate', mechanics: 'Isometric hip extension with alternating single-leg support', laterality: 'Bilateral, alternating',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'glute_med*'], stabilizer: ['core', 'obliques*', 'quads*', 'hip_flexors*', 'spinal_extensors*'] },
  notes: { 'glute_max*': 'Hold the bridge; each side carries it alone during the opposite kick (Lehecka 2017).', 'hamstrings*': 'Assist hip extension (Lehecka 2017).', 'glute_med*': 'Keep the pelvis level on one leg (Distefano 2009).', core: 'Stops the pelvis dropping as the legs swap (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', 'quads*': 'Straighten the kicking knee (clinical opinion).', 'hip_flexors*': 'Lift the kicking leg (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).' },
  breathing: ['Exhale up, breathe steadily through the kicks, inhale down.', 'About 1.2 s up, 1.2 s per kick, 1.2 s down'],
  rx: ['2-3', '6-10 kicks per side', 'Hold the bridge throughout', '2-3 times a week', 'More kicks per hold, then single-leg bridges'],
  phases: [['setup', 'Lie back', 0, 0.8, 'natural', 0.2, 'Lie on your back, knees bent, feet flat hip width, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 0.8, 'Press through the heels and lift the hips until knees, hips and shoulders line up.'],
    ['kickR', 'Kick right', 2.0, 3.2, 'natural', 1, 'Keep the hips high and kick the right leg out straight, then set it down.'],
    ['kickL', 'Kick left', 3.2, 4.4, 'natural', 1, 'Now the left; pelvis level, no hip drop.'],
    ['down', 'Lower', 4.4, 5.6, 'inhale', 0.25, 'Breathe in and lower the hips.'],
    ['reset', 'Reset', 5.6, 6.2, 'natural', 0.2, 'Touch down; repeat.']],
  mistakes: [['Hips dropping on each kick', 'Drive through the planted heel before the other leg leaves the floor.'], ['Twisting the pelvis', 'Keep both hip bones level and facing up.'], ['Swinging the leg wildly', 'A controlled kick: straighten the knee and lift a little above the thigh line.']],
  kin: [['Hip height', 'Knees, hips and shoulders in one line, held (clinical opinion)', ['lehecka2017']], ['Knee flexion', 'Planted knee about 90 degrees (clinical opinion)'], ['Kicking leg', 'Knee straight, the leg a little above the line of the other thigh (clinical opinion)'], ['Tempo', 'Controlled kicks (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the feet a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge march.'], progressions: ['Single-leg glute bridge.'] },
  planted: ['arm_r', 'arm_l'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const top = Bq.poseAt(1), T = top.ch.hip_r.flex;
const KICK = { hip: { flex: r1(T + 28), abd: 2, rot: 0 }, knee: { flex: 3 }, ankle: { dorsi: -15 } };
const kick = (s, f) => B.setLeg(top, s, B.lerpCh(B.legCh(top, s), KICK, f));
const poses = { lie: Bq.poseAt(0), u25: Bq.poseAt(0.25), u50: Bq.poseAt(0.5), u75: Bq.poseAt(0.75), top, touch: Bq.poseAt(0.03) };
for (const s of ['r', 'l']) { poses[`rel_${s}`] = kick(s, 0); poses[`${s}1`] = kick(s, 0.25); poses[`${s}2`] = kick(s, 0.65); poses[`${s}3`] = kick(s, 1); }
const seq = [['lie', 0], ['lie', 0.8], ['u25', 1.15], ['u50', 1.45], ['u75', 1.75], ['top', 2.0]];
const kickSeq = (s, t0) => [[`rel_${s}`, t0 + 0.06], [`${s}1`, t0 + 0.25], [`${s}2`, t0 + 0.42], [`${s}3`, t0 + 0.6], [`${s}2`, t0 + 0.8], [`${s}1`, t0 + 0.98], [`rel_${s}`, t0 + 1.12], ['top', t0 + 1.2]];
seq.push(...kickSeq('r', 2.0), ...kickSeq('l', 3.2), ['u75', 4.7], ['u50', 5.0], ['u25', 5.3], ['touch', 5.6], ['lie', 5.9], ['lie', 6.2]);
const keyframes = keys(seq);
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(top, Bq.contacts), Wk = L.fk(poses.r3, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip height': [`Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor, lying`, `${r1(Wt.hip_r.p[1])} cm (line ${Math.round(Bq.lineAt(Wt))}°), held through the kicks`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'r')), `${deg(H.kneeOf(Wt, 'l'))} on the planted leg`],
    'Kicking leg': ['Both feet planted', `Knee ${KICK.knee.flex}°, hip ${KICK.hip.flex}° (about 28° above the other thigh); foot ${Math.round(H.bottomOf(Wk, 'foot_r'))} cm up`],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 1.2 s per kick, 1.2 s down'],
  },
  extra: (rep, ex) => { const m = Math.min(B.freeFootMin(ex, 'r'), B.freeFootMin(ex, 'l')); return [m < -0.3 && `free foot drags ${m}`]; },
});
