// Leg Climb Crunch. Unilateral
// (authored right; the player mirrors): supine on a mat, left leg long on the mat, right leg raised straight up to about
// vertical, both hands holding the back of the right thigh. Curl the head, shoulders and shoulder blades off the mat while
// the hands climb up the leg hand over hand toward the ankle (the raised leg stays still), pause, then climb back down as
// the trunk lowers. Built on core-a / b4-core2 (supine lie, spine curl) and b6-17 armReach (each hand placed on the
// head-facing side of the raised leg at a fraction of its length); legs held in channels (no leg contacts).
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');
const F6 = require('./families/b6-17');
const F = require('./families/b7-22');

const ID = 'leg-climb-crunch';
const meta = F.meta({
  id: ID, name: 'Leg Climb Crunch', url: '',
  aliases: ['Leg climb', 'Climbing the leg crunch', 'Rope climb crunch on the leg'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques', 'Hip flexors', 'Hamstrings (stretch)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Isolation (trunk flexion with an isometric straight-leg hold)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['core'], synergist: F.both('obliques'), stabilizer: ['hip_flexors_r', 'quads_r', 'biceps_r', 'biceps_l'], lengthened: ['hamstrings_r'] },
  notes: { core: 'Rectus abdominis curls the trunk up the leg (Escamilla 2016).', obliques_r: 'Assist trunk flexion (Escamilla 2016).', obliques_l: 'Assist trunk flexion (Escamilla 2016).', hip_flexors_r: 'Hold the raised leg up (clinical opinion).', quads_r: 'Keep the raised knee straight (clinical opinion).', biceps_r: 'The hands only guide the climb; do not pull up with the arms (clinical opinion).', biceps_l: 'The hands only guide the climb; do not pull up with the arms (clinical opinion).', hamstrings_r: 'Lengthened by the straight raised leg (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you climb up, breathe in as you climb down.', cadence: 'About 1.6 s up, 0.5 s pause, 1.6 s down' },
  rx: { sets: '2-3', reps: '8-12 each leg', tempo: '1.5-0.5-1.5-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Reach higher up the leg' },
  phases: [
    { id: 'setup', label: 'Leg up', end: 0.8, cue: 'Lie on your back, left leg long, right leg straight up, hands on the back of the right thigh.', w: 0.3 },
    { id: 'climb', label: 'Climb up', end: 2.4, breath: 'exhale', cue: 'Curl up and walk the hands up the leg, hand over hand, toward the ankle.', w: 1 },
    { id: 'top', label: 'Top', end: 2.9, breath: 'hold', cue: 'Pause with the shoulder blades off the mat.', w: 1 },
    { id: 'down', label: 'Climb down', end: 4.5, breath: 'inhale', cue: 'Walk the hands back down as you lower.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 5.1, cue: 'Head down, leg still up; repeat, then switch legs.', w: 0.3 },
  ],
  mistakes: [['Pulling up with the arms', 'The hands only guide; lift with the abs.'], ['Bending the raised knee', 'Keep it as straight as the hamstrings allow.'], ['Leg drifting toward the face', 'Keep the raised leg still at vertical.'], ['Jerking the neck', 'Keep a fist of space under the chin.']],
  kin: [['Upper trunk (T12 to C7) from the floor', 'Head, shoulders and shoulder blades clear the mat (clinical opinion)', []], ['Lumbar flexion', 'Small: about 3 degrees in a crunch, cited by Escamilla 2016', ['escamilla2016']], ['Raised leg', 'Straight, about vertical, held still (clinical opinion)', []], ['Hands', 'Climb from the thigh toward the ankle (from the exercise name)', []], ['Tempo', 'About 1.6 s up, 1.6 s down (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Tight hamstrings: bend the raised knee a little (clinical opinion).', 'Neck strain: rest the head between reps (clinical opinion).'] }, { modify: ['Raised knee slightly bent.', 'Left knee bent with the foot flat.'], regressions: ['Knee touch crunch.'], progressions: ['Climb to the ankle and touch the toes.'] }),
  act: { core: [0.15, 0.6], obliques_r: [0.1, 0.3], obliques_l: [0.1, 0.3], hip_flexors_r: [0.25, 0.3], quads_r: [0.15, 0.18], biceps_r: [0.05, 0.12], biceps_l: [0.05, 0.12] },
  cite: ['escamilla2016'],
  guides: [{ id: 'hand', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'Hands climb the leg' }],
  checks: { stillJoints: ['pelvis', 'hip_r', 'knee_r', 'ankle_r', 'hip_l', 'knee_l', 'ankle_l'] },
});
meta.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }];
require('fs').writeFileSync(require('path').join(__dirname, `meta/${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));

const lie0 = M.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = clone(lie0); delete lie.ik;
lie = CA.setLeg(lie, 'l', { heel: 0.3, knee: 3, dorsi: -20, abd: -2 });
lie = CA.setLeg(lie, 'r', { deg: +(process.env.LEGD || 84), knee: 4, dorsi: 0, abd: 0 });
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const LEG_IDS = ['thigh_r', 'quad_r', 'shank_r', 'calf_r', 'hamstring_r'].filter((id) => L.rig.shapes.some((s) => s.id === id));
// point on the head-facing side of the raised leg at fraction u (hip -> ankle), offset sideways by side (+1 right/out)
function legPt(W, u, side) {
  const h = W.hip_r.p, a = W.ankle_r.p, ax = V.norm(V.sub(a, h)), base = V.add(h, V.scale(V.sub(a, h), u));
  const n = V.norm(V.add(V.sub([-1, 0, 0], V.scale(ax, -ax[0])), [0, 0, 0.7 * side]));
  return { p: V.add(base, V.scale(n, F6.surfaceUp(W, base, n, LEG_IDS, 0.6))), n, ax };
}
function curl(k, ref) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  const W = L.fk(p);
  let q = p;
  for (const s of ['r', 'l']) {
    const T = legPt(W, k[s], s === 'r' ? 1 : -1);
    q = F6.armReach(q, s, { wrist: V.add(T.p, V.scale(T.n, 3)), palm: V.scale(T.n, -1), palmW: 0.8, fingers: V.scale(T.ax, -1), fingersW: 0.3, elbow: k.elbow ?? 20, elbowW: 0.04, floor: 0.5, guess: ref && ref[s], ref: ref && ref[s], protract: k.pro ?? 0 });
    delete q.__cost;
  }
  return q;
}
const U = +(process.env.UTOP || 0.66);
const KEYS = {
  lie: { l5: 0, t12: 0, t6: 0, neck: null, r: 0.36, l: 0.3, elbow: 40 },
  c1: { l5: 0.5, t12: 6, t6: 8, neck: 18, r: 0.48, l: 0.36 },
  c2: { l5: 1, t12: 12, t6: 12, neck: 24, r: 0.5, l: U - 0.1 },
  c3: { l5: 1.8, t12: 18, t6: 15, neck: 28, r: U - 0.04, l: U - 0.08 },
  top: { l5: 2.3, t12: 21, t6: 17, neck: 30, r: U, l: U - 0.06, pro: 10 },
  topH: { l5: 2.5, t12: 21.5, t6: 17.5, neck: 30, r: U + 0.01, l: U - 0.05, pro: 11 },
};
const poses = {}; let prev = null;
for (const n of ['top', 'topH', 'c3', 'c2', 'c1', 'lie']) { poses[n] = curl(KEYS[n], prev); prev = { r: F6.armOf(poses[n], 'r'), l: F6.armOf(poses[n], 'l') }; }
const keyframes = F.kf([['lie', 0], ['lie', 0.8], ['c1', 1.2], ['c2', 1.6], ['c3', 2.0], ['top', 2.4], ['topH', 2.9], ['c3', 3.3], ['c2', 3.7], ['c1', 4.1], ['lie', 4.5], ['lie', 5.1]]);
const ex = CA.buildModule(meta, poses, keyframes, []);
F.setMeasure(ex, 'trunkFlexion', 4);
const legGap = (W) => Math.min(...LEG_IDS.map((id) => Math.min(...['r', 'l'].flatMap((s) => [F6.gapTo(W, id, W[`wrist_${s}`].p)]))));
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), legGap });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topH), pk = poses.topH, d = F.deg;
const err = Object.fromEntries(Object.entries(KEYS).map(([n, k]) => { const W = L.fk(poses[n]); return [n, ['r', 'l'].map((s) => r1(V.len(V.sub(W[`wrist_${s}`].p, V.add(legPt(W, k[s], s === 'r' ? 1 : -1).p, V.scale(legPt(W, k[s], s === 'r' ? 1 : -1).n, 3)))))).join('/')]; }));
const set = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(m)); k.setup = a; k.peak = b; };
set('Upper trunk', d(CA.upperFromFloor(Wl)), `${d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Lumbar flexion', `${d(lie.ch.spine_l5.flex)} (slight lordosis)`, `${d(pk.ch.spine_l5.flex)} (low back stays on the mat)`);
set('Raised leg', `${d(CA.legFromFloor(Wl, 'r'))} from the floor, knee straight`, 'Held');
set('Hands', `Back of the thigh (about ${Math.round(KEYS.lie.r * 100)}% of the leg length from the hip)`, `Right hand about ${Math.round(U * 100)}% up the leg, near the top of the calf`);
set('Tempo', 'Leg up 0.8 s', '1.6 s up, 0.5 s pause, 1.6 s down, 0.6 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} wristErr ${JSON.stringify(err)} measure ${JSON.stringify(ex.checks.measure)}`);
M.guard(ID, ex, rep, [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', rep.legGap[0] < -1.5 && 'hand through the leg', Object.values(err).some((e) => e.split('/').some((v) => +v > 4)) && 'hands off the leg']);
