// Jab Crosses: shadow boxing
// one-two. Standing, feet planted about hip width, knees soft, fists up at the chin in a guard, elbows in. Jab: the left
// fist punches straight forward at shoulder height (palm turning down), the left shoulder coming forward with a small
// trunk turn, and snaps back to the guard; cross: the right fist punches straight forward with the trunk turning the
// other way, and returns. Two one-twos per loop. Arms solved per key with b7-31 armKey (right-arm solver; the left arm
// is the mirrored right-arm solution), trunk turn on the thoracic spine channels; feet planted (b3-shoulders standing).
const L = require('./lib');
const { clone } = L;
const B = require('./families/b7-31');
const F = require('./families/b7-22');

const ID = 'jab-crosses';
const meta = F.meta({
  id: ID, name: 'Jab Crosses', url: '',
  aliases: ['Jab-cross', 'One-two punches', 'Shadow boxing jab and cross'], bodyPart: 'Chest and shoulders', secondary: ['Shoulders (front deltoids, serratus)', 'Triceps', 'Core (obliques)'],
  equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (shoulder flexion, elbow extension, trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: F.both('ant_deltoid', 'pec', 'serratus'), synergist: [...F.both('triceps', 'obliques'), 'core'], stabilizer: F.both('rhomboids_midtrap', 'glute_med', 'quads'), lengthened: [] },
  notes: Object.assign(F.notes2({ ant_deltoid: 'Drives the fist forward (clinical opinion).', pec: 'Helps throw the punch across the front (clinical opinion).', serratus: 'Reaches the shoulder blade forward at full extension (clinical opinion).', triceps: 'Straightens the elbow (clinical opinion).', obliques: 'Turn the trunk into each punch (clinical opinion).', rhomboids_midtrap: 'Snap the arm back to the guard (clinical opinion).', glute_med: 'Steady the hips over the feet (clinical opinion).', quads: 'Hold the soft knees (clinical opinion).' }), { core: 'Transfers the turn from the hips to the arm (clinical opinion).' }),
  breathing: { pattern: 'Short sharp breath out on each punch.', cadence: 'About 0.35 s out and 0.35 s back per punch' },
  rx: { sets: '3-5', reps: '30-60 s rounds', tempo: 'Fast and snappy', rest: '30-60 s', load: 'Bodyweight', progression: 'Faster rounds, then light gloves or small dumbbells' },
  phases: [
    { id: 'guard', label: 'Guard', end: 0.6, cue: 'Left foot forward, right foot back, fists at the chin.', w: 0.2 },
    { id: 'jab', label: 'Jab', end: 1.25, breath: 'exhale', cue: 'Punch the left fist straight forward, then snap it back to the chin.', w: 1 },
    { id: 'cross', label: 'Cross', end: 2.0, breath: 'exhale', cue: 'Pivot on the back foot, turn the hips and punch the right fist straight forward, then back.', w: 1 },
    { id: 'jab2', label: 'Jab', end: 2.65, breath: 'exhale', cue: 'Jab again.', w: 1 },
    { id: 'cross2', label: 'Cross', end: 3.4, breath: 'exhale', cue: 'Cross again.', w: 1 },
    { id: 'reset', label: 'Guard', end: 3.8, cue: 'Hands back up at the chin.', w: 0.2 },
  ],
  mistakes: [['Dropping the other hand', 'Keep the non-punching fist at the chin.'], ['Locking the elbow hard', 'Extend fully but stop short of snapping the elbow straight.'], ['Arms only', 'Turn the trunk into each punch.'], ['Leaning forward', 'Stay tall over the feet.']],
  kin: [['Shoulder elevation', 'Fist at shoulder height at full extension (clinical opinion)', []], ['Elbow flexion', 'Fully bent at the guard, nearly straight on the punch (clinical opinion)', []], ['Trunk rotation', 'Small turn toward the punching side (clinical opinion)', []], ['Tempo', 'Fast out, fast back (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Elbow pain: do not snap the elbow straight; punch to about 95 percent (clinical opinion).', 'Shoulder pain: slower punches.'] }, { modify: ['Slower punches.'], regressions: ['Alternating straight-arm front raises.'], progressions: ['Hooks and uppercuts added.', 'Light dumbbells.'] }),
  act: F.act2({ ant_deltoid: [0.1, 0.45], pec: [0.05, 0.3], serratus: [0.05, 0.35], triceps: [0.05, 0.35], obliques: [0.1, 0.35], core: [0.1, 0.3], rhomboids_midtrap: [0.1, 0.25], glute_med: [0.1, 0.15], quads: [0.1, 0.15] }),
  cite: [],
  guides: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
// GYM-242: boxing stance (left foot about 30 cm ahead of the right, right foot turned out 45 degrees, hip width), fists closed
// for the whole clip (grip helper prop, as on the bars), and on the cross the back heel lifts and the right foot pivots in
// 30 degrees on its ball while the hips turn with it. Trunk turn T: + = left shoulder forward (thoracic rot +, root yaw -).
const H = B.H, { V, R, r1 } = L;
const STAG = 15, HALF_W = 11, AH = L.ANKLE_H, BACK_YAW = -45, FRONT_YAW = 5, KNEE = 10;
const contacts = [H.legC('r', { pole: [Math.cos(-15 * Math.PI / 180), 0, -Math.sin(-15 * Math.PI / 180)].map((v) => +v.toFixed(4)), rot: L.footRot(BACK_YAW) }),
  H.legC('l', { pole: [Math.cos(8 * Math.PI / 180), 0, -Math.sin(8 * Math.PI / 180)].map((v) => +v.toFixed(4)), rot: L.footRot(FRONT_YAW) })];
const st0 = L.POSES.standing({ stance: HALF_W, toeOut: 8 }).pose;
st0.ik.leg_r.target = [-STAG, AH, HALF_W]; st0.ik.leg_l.target = [STAG, AH, -HALF_W];
st0.ch.hip_r.rot = -30; st0.ch.sc_r = { protract: 2, elevate: 0 }; st0.ch.sc_l = { protract: 2, elevate: 0 };
// pelvis between the feet, lowered until the front knee bends KNEE degrees
{ let a = st0.root.pos[1] - 15, b = st0.root.pos[1] + 1;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2, q = clone(st0); q.root.pos[1] = y; if (H.kneeOf(L.fk(q, contacts), 'l') > KNEE) a = y; else b = y; }
  st0.root.pos[1] = r1((a + b) / 2); }
const W00 = L.fk(st0, contacts), BALL = [0, 0, 0];
{ const A = W00.ankle_r.p, T = W00.toe_r.p; BALL[0] = A[0] + 0.72 * (T[0] - A[0]); BALL[2] = A[2] + 0.72 * (T[2] - A[2]); }
// right foot on its ball: ankle target and foot orientation that keep the lowest point of the foot at BALL
function backFoot(pitch, yaw) {
  const rot = H.footQ(pitch, yaw), c = H.legC('r', { rot, id: 'bf_r' });
  if (pitch === 0) return { target: [-STAG, AH, HALF_W], handRot: H.qArr(rot) };
  const res = (x) => { const q = clone(st0); q.ik = { bf_r: { target: x, weight: 1 } }; const lp = H.lowPoint(L.fk(q, [c]), 'foot_r'); return [(lp[0] - BALL[0]) * 3, (lp[1] - 0.1) * 3, (lp[2] - BALL[2]) * 3]; };
  const x = R.solveLM([-STAG, AH + pitch / 6, HALF_W], res, { iters: 300 }).x;
  return { target: x.map((v) => +v.toFixed(2)), handRot: H.qArr(rot) };
}
// trunk: pelvis part tp and thoracic part ts of the turn (deg), weight shift dx (cm, + = toward the front foot, the pelvis
// sinking a little with it); the head turns back so the eyes stay on the target
function trunk(tp, ts, dx = 0, foot) {
  const p = clone(st0);
  p.root.rot = { yaw: r1(-tp) }; p.root.pos[0] = r1(p.root.pos[0] + dx); p.root.pos[1] = r1(p.root.pos[1] - Math.abs(dx) * 0.4);
  for (const j of ['spine_t12', 'spine_t6']) p.ch[j] = Object.assign({ flex: 0, latFlex: 0 }, p.ch[j] || {}, { rot: r1(ts * 0.5) });
  const t = tp + ts; p.ch.neck_c7 = { flex: 0, rot: r1(-t * 0.4) }; p.ch.head_c1 = { flex: 0, rot: r1(-t * 0.5) };
  const bf = foot || backFoot(0, BACK_YAW);
  p.ik.leg_r = { target: bf.target, weight: 1, handRot: bf.handRot }; p.ik.leg_l = { target: [STAG, AH, -HALF_W], weight: 1 };
  p.ik.leg_r.target = p.ik.leg_r.target.map((v) => +v.toFixed(2));
  p.ch.hip_r = p.ch.hip_r || {};
  let q = H.fitLeg(p, 'r', contacts[0], bf.target, { handRot: bf.handRot, rot: -25 });
  q = H.fitLeg(q, 'l', contacts[1], [STAG, AH, -HALF_W]);
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
}
const BLADE = 10, TURN = 25;
const DX = 4;
const T = { guard: [BLADE, 0, 0], jabH: [BLADE + 2, 3, 0], jab: [BLADE + 4, 6, 0], crossH: [BLADE - 11, -6, DX / 2], cross: [BLADE - 22, -13, DX] }; // [pelvis, thoracic, weight shift]
const FOOT = { crossH: backFoot(14, BACK_YAW + 15), cross: backFoot(28, BACK_YAW + 30) };
const base = { pose: trunk(...T.guard), contacts };
const mir = (k) => [-T[k][0], -T[k][1], T[k][2]];
const keyDefs = {
  guard: { ua: [0.45, -1, 0.32], fa: [0.25, 1, -0.4], palm: [0, 0, -1], sc: { protract: 2, elevate: 4 } },
  half: { ua: [0.95, -0.35, 0.2], fa: [0.85, 0.35, -0.2], palm: [0.3, -0.5, -1], sc: { protract: 8, elevate: 4 } },
  punch: { dir: [1, 0.06, -0.1], flex: 6, palm: [0, -1, 0], sc: { protract: 14, elevate: 6 } },
};
// right arm keys on the right trunk; left arm keys are right-arm solutions on the mirrored trunk, copied across
const keys = [
  Object.assign({ name: 'guardR', base: trunk(...T.guard) }, keyDefs.guard), Object.assign({ name: 'halfR', base: trunk(...T.crossH) }, keyDefs.half), Object.assign({ name: 'punchR', base: trunk(...T.cross) }, keyDefs.punch),
  Object.assign({ name: 'guardL', base: trunk(...mir('guard')) }, keyDefs.guard), Object.assign({ name: 'halfL', base: trunk(...mir('jabH')) }, keyDefs.half), Object.assign({ name: 'punchL', base: trunk(...mir('jab')) }, keyDefs.punch),
];
const { poses: K, err } = B.chain(base.pose, contacts, keys, { mirror: false, guess: { plane: 60, elev: 25, axial: 0, flex: 140, pron: 90 } });
const armOf = (p) => { const o = {}; for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) o[j] = clone(p.ch[`${j}_r`]); return o; };
function compose(name, a, b) {
  const p = trunk(...T[name], FOOT[name]), A = armOf(K[a]), Bm = armOf(K[b]);
  for (const j in A) p.ch[`${j}_r`] = A[j];
  for (const j in Bm) p.ch[`${j}_l`] = clone(Bm[j]);
  delete p.__err; return p;
}
const poses = { guard: compose('guard', 'guardR', 'guardL'), jabH: compose('jabH', 'guardR', 'halfL'), jab: compose('jab', 'guardR', 'punchL'), crossH: compose('crossH', 'halfR', 'guardL'), cross: compose('cross', 'punchR', 'guardL') };
const kf = F.kf([['guard', 0], ['guard', 0.6], ['jabH', 0.72], ['jab', 0.85], ['jab', 0.92], ['jabH', 1.06], ['guard', 1.25], ['crossH', 1.4], ['cross', 1.55], ['cross', 1.63], ['crossH', 1.8], ['guard', 2.0],
  ['jabH', 2.12], ['jab', 2.25], ['jab', 2.32], ['jabH', 2.46], ['guard', 2.65], ['crossH', 2.8], ['cross', 2.95], ['cross', 3.03], ['crossH', 3.2], ['guard', 3.4], ['guard', 3.8]]);
const ex = B.H.module_(meta, contacts, poses, kf);
ex.props = (ex.props || []).concat([{ id: 'fists', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }]); // closes both hands into fists (no mesh)
ex.checks.plantedContacts = ['leg_l']; // the back foot pivots on its ball on the cross
const Wg = L.fk(poses.guard, contacts), Wc = L.fk(poses.cross, contacts), Wj = L.fk(poses.jab, contacts);
const shTurn = (W) => Math.atan2(W.shoulder_l.p[0] - W.shoulder_r.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / R.DEG;
const set = B.H.setKin(ex);
set('Shoulder elevation', 'setup', 'Fists at the chin, elbows down'); set('Shoulder elevation', 'peak', `Cross ${B.deg(B.humElev(Wc))} (fist ${Math.round(Wc.wrist_r.p[1] - Wc.shoulder_r.p[1])} cm from shoulder height)`);
set('Elbow flexion', 'setup', `${B.deg(B.elbowAng(Wg))} at the guard`); set('Elbow flexion', 'peak', `${B.deg(B.elbowAng(Wc))} on the punch`);
set('Trunk rotation', 'setup', `Left side ${Math.round(shTurn(Wg))}° forward (boxing stance)`); set('Trunk rotation', 'peak', `Cross: shoulders ${Math.round(shTurn(Wg) - shTurn(Wc))}° round toward the punch, hips turning with the back foot`);
set('Tempo', 'setup', 'Guard 0.6 s'); set('Tempo', 'peak', 'About 0.25 s out, 0.07 s hold, 0.33 s back per punch');
F.setMeasure(ex, 'shoulderLineIncl', 3);
const legErr = (W, pz) => V.len(V.sub(W.ankle_r.p, pz.ik.leg_r.target));
B.finish2(ID, ex, { planted: ['leg_l'], probe: B.armProbe(), log: { err, jabReach: +(Wj.wrist_l.p[0] - Wj.shoulder_l.p[0]).toFixed(1), crossReach: +(Wc.wrist_r.p[0] - Wc.shoulder_r.p[0]).toFixed(1), turnG: r1(shTurn(Wg)), turnC: r1(shTurn(Wc)), backFootErr: r1(legErr(Wc, poses.cross)), heel: FOOT.cross.target } });
