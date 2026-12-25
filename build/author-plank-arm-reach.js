// Plank Arm Reach:
// high plank on a mat (hands under the shoulders, arms straight, feet a little wider than hip width). Reach the
// right arm straight forward to about shoulder level, thumb up, hold, return the hand; then the left arm. The pelvis and
// trunk stay still and square (no rotation), feet planted. Built from author-bird-dog-plank.js (b7-36 high plank, the
// reaching arm released with its contact weight at 0 and its channels fitted) without the leg lift. Both sides in a loop.
const K = require('./families/b8-24');
const { L, V, clone, both } = K;
const P = require('./families/prone');
const B = require('./families/b6-18');
const B36 = require('./families/b7-36');
const ID = 'plank-arm-reach';
const meta = K.meta({
  id: ID, name: 'Plank Arm Reach', url: '',
  aliases: ['High plank arm reach', 'Plank alternating arm raise', 'Plank reach-out'], bodyPart: 'Waist (abdominals, anti-rotation)', secondary: ['Shoulders (front delts, serratus)', 'Chest'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (anti-rotation plank with a shoulder flexion)', side: 'bilateral', laterality: 'Bilateral, alternating', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  muscles: { target: ['core', ...both('obliques')], synergist: both('ant_deltoid', 'serratus'), stabilizer: both('pec', 'triceps', 'glute_max', 'glute_med', 'quads') },
  act: { core: [0.3, 0.6], obliques: [0.2, 0.55], ant_deltoid: [0.2, 0.4], serratus: [0.25, 0.45], pec: [0.15, 0.3], triceps: [0.15, 0.3], glute_max: [0.12, 0.25], glute_med: [0.1, 0.3], quads: [0.1, 0.2] },
  notes: { core: 'Holds the plank line; demand rises when one hand leaves the floor (Escamilla 2016; Oliva-Lozano 2020).', obliques: 'Stop the trunk turning toward the lifted arm (anti-rotation).', ant_deltoid: 'Lifts the reaching arm forward; on the support side holds the body up.', serratus: 'Holds the supporting shoulder blade on the ribs.', pec: 'Steadies the supporting shoulder.', triceps: 'Keeps the supporting elbow straight.', glute_max: 'Keeps the hips in line.', glute_med: 'Keeps the pelvis level.', quads: 'Keep the knees straight.' },
  breathing: { pattern: 'Breathe out as the arm reaches, breathe in as it returns; never hold the breath for long.', cadence: 'About 1 s out, 0.5 s hold, 1 s back' },
  rx: { reps: '6-10 each side', tempo: '1-1-1-0', progression: 'Feet closer together, then add a 1 kg weight, then bird dog plank' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.8, cue: 'High plank: hands under the shoulders, arms straight, feet a little wider than hip width, body in one line.', w: 0.3 },
    { id: 'reachR', label: 'Right arm forward', end: 1.8, breath: 'exhale', cue: 'Shift a touch onto the left hand and reach the right arm straight forward, thumb up.', w: { c: 0.9, r: 0.7, l: 1 } },
    { id: 'holdR', label: 'Hold', end: 2.3, breath: 'hold', cue: 'Long arm, hips level, no twisting.', w: { c: 0.95, r: 0.7, l: 1 } },
    { id: 'backR', label: 'Hand down', end: 3.3, breath: 'inhale', cue: 'Bring the hand back under the shoulder.', w: 0.35 },
    { id: 'switch', label: 'Plank', end: 4.0, cue: 'Plank for a moment.', w: 0.3 },
    { id: 'reachL', label: 'Left arm forward', end: 5.0, breath: 'exhale', cue: 'Reach the left arm forward.', w: { c: 0.9, l: 0.7, r: 1 } },
    { id: 'holdL', label: 'Hold', end: 5.5, breath: 'hold', cue: 'Hold; hips square.', w: { c: 0.95, l: 0.7, r: 1 } },
    { id: 'backL', label: 'Hand down', end: 6.5, breath: 'inhale', cue: 'Hand back down.', w: 0.35 },
    { id: 'reset', label: 'Plank', end: 7.3, cue: 'Plank; repeat.', w: 0.3 },
  ],
  mistakes: [['Hips rotating toward the lifted arm', 'Squeeze the glutes and brace; widen the feet if needed.'], ['Hips piking or sagging', 'Keep one line from the head to the heels.'], ['Shrugging the supporting shoulder', 'Push the floor away.'], ['Reaching up instead of forward', 'Reach long at shoulder height.']],
  kin: [['Arm elevation', 'Straight forward at about shoulder height (clinical opinion)'], ['Body line', 'Straight from head to heels (clinical opinion)', ['schoenfeld2014']], ['Pelvis', 'Level and square (anti-rotation; clinical opinion)'], ['Tempo', 'About 1 s out, 0.5 s hold, 1 s back (clinical opinion)']],
  sources: ['escamilla2016', 'oliva2020', 'schoenfeld2014'],
  safety: { cautions: ['Wrist pain: hands on dumbbell handles or push-up bars keep the wrists straight.', 'Shoulder pain: shorten the reach or do it from the knees.'], modify: ['Feet wider.', 'Knees down.'], regressions: ['High plank hold.', 'Kneeling plank arm reach.'], progressions: ['Feet together.', 'Bird dog plank.'] },
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const F = B36.highPlank();
const { contacts } = F, plank0 = F.hp;
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const S0 = W0.shoulder_r.p, d0 = V.sub(W0.wrist_r.p, S0), L0 = V.len(d0), FWD = V.norm([1, 0.06, 0.05]);
function armR(f, guess) {
  const g = Math.min(1, f);
  const dir = V.norm(V.add(V.scale(V.norm(d0), 1 - B.ease(g)), V.scale(FWD, B.ease(g))));
  const len = L0 + (L.reach(6) - L0) * Math.min(1, g / 0.7);
  const tgt = V.add(V.add(S0, V.scale(dir, len)), [0, 4 * Math.sin(Math.PI * Math.min(1, g / 0.5)) * (g < 0.5 ? 1 : 0), 0]);
  const w0 = plank0.ch.wrist_r, h = Math.min(1, g / 0.6), p0 = w0.pron + 360 * Math.round((90 - w0.pron) / 360);
  const wrist = { pron: B.r3(p0 + (90 - p0) * h), flex: B.r3(w0.flex * (1 - h)), dev: B.r3(w0.dev * (1 - h)) };
  return L.armToTarget(plank0, tgt, { wrist, axial: plank0.ch.shoulder_r.axial, axialW: 0.05, guess });
}
const ARM = {}; { let g = [plank0.ch.shoulder_r.plane, plank0.ch.shoulder_r.elev, plank0.ch.shoulder_r.axial || 0]; for (const f of [0.12, 0.55, 1, 1.03]) { const q = armR(f, g); ARM[f] = q; g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial]; } }
function reach(arm, af) {
  const q = clone(plank0), a = ARM[af];
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_${arm}`] = clone(a.ch[`${j}_r`]);
  if (arm === 'l') { const m = a.ch; q.ch.shoulder_l = clone(m.shoulder_r); q.ch.elbow_l = clone(m.elbow_r); q.ch.wrist_l = clone(m.wrist_r); }
  q.ik[`arm_${arm}`].weight = 0;
  return q;
}
const poses = { plank: plank0, aPeel: reach('r', 0.12), aMid: reach('r', 0.55), aTop: reach('r', 1), aHold: reach('r', 1.03), bPeel: reach('l', 0.12), bMid: reach('l', 0.55), bTop: reach('l', 1), bHold: reach('l', 1.03) };
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const list = [['plank', 0], ['plank', ph.setup[1]]];
for (const [r, h, b, x] of [['reachR', 'holdR', 'backR', 'a'], ['reachL', 'holdL', 'backL', 'b']]) list.push([x + 'Peel', at(r, 0.2)], [x + 'Mid', at(r, 0.6)], [x + 'Top', ph[r][1]], [x + 'Hold', ph[h][1]], [x + 'Top', at(b, 0.2)], [x + 'Mid', at(b, 0.6)], [x + 'Peel', at(b, 0.85)], ['plank', ph[b][1]]);
list.push(['plank', ph.switch[1]]); list.sort((a, b) => a[1] - b[1]); list.push(['plank', ph.reset[1]]);
const keyframes = K.F39.seq(list);
const ex = K.H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.aTop, contacts);
const armAng = (W) => Math.atan2(W.wrist_r.p[1] - W.shoulder_r.p[1], W.wrist_r.p[0] - W.shoulder_r.p[0]) / (Math.PI / 180);
const set = K.F39.setKin(ex);
set('Arm elevation', 'Hand on the mat under the shoulder, arm straight', `Straight forward, ${K.deg(armAng(Wt))} from level (hand ${Math.round(Wt.wrist_r.p[1])} cm above the mat)`);
set('Body line', `${K.deg(B.bodyLine(W0))} off straight`, 'Unchanged (pelvis fixed)');
set('Pelvis', 'Level, square to the mat', 'Unchanged (no rotation)');
set('Tempo', '0.8 s plank', '1 s out, 0.5 s hold, 1 s back per side');
let handMin = 1e9;
K.done(ex, ID, { measure: 'trunkFlexion', fns: { hand: (W, pz) => Math.min(...['r', 'l'].map((s) => ((pz.ik[`arm_${s}`].weight ?? 1) < 0.999 ? K.H.bottomOf(W, `hand_${s}`) : 99))) }, bad: (rep) => [rep.hand[0] < -0.3 && 'reaching hand through the mat'] });
