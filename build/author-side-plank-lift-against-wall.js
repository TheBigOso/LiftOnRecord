// Side Plank Lift against Wall:
// a standing side plank. Stand side-on to a wall, right forearm on the wall at about shoulder
// height (elbow under the shoulder's line to the wall, forearm pointing forward along it, palm flat), feet together away
// from the wall so the body leans into it in one straight line. Lift the straight left (top) leg out to the side, hold,
// lower it. Authored on the right side (the player mirrors). Right forearm and right foot planted; the left leg is released
// for the lift (contact weight 0, FK channels), its foot planted again at the bottom. Original construction: the whole
// body rolls about the planted feet (root roll), the support arm is placed elbow-on-wall by two-bone geometry.
const K = require('./families/b8-24');
const { L, R, V, Q, rig, r1, clone, both } = K;
const ID = 'side-plank-lift-against-wall';
const meta = K.meta({
  id: ID, name: 'Side Plank Lift against Wall', url: '',
  aliases: ['Standing side plank leg lift', 'Wall side plank with hip abduction', 'Wall side lean leg raise'], bodyPart: 'Waist (obliques)', secondary: ['Hips (glute medius)', 'Shoulders'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (lateral lean hold with hip abduction)', plane: 'Frontal', side: 'right', laterality: 'Unilateral (right forearm on the wall, left leg lifts; switch sides)', cam: 'front', camPresets: { front: { yaw: -90, pitch: 8, label: 'Front' }, threeQuarter: { yaw: -50, pitch: 12, label: '3/4' } },
  muscles: { target: ['obliques_r', 'glute_med_l'], synergist: ['obliques_l', 'glute_med_r', 'core'], stabilizer: ['lat_deltoid_r', 'serratus_r', 'adductors_r', 'calves_r'] },
  act: { obliques_r: [0.08, 0.4], glute_med_l: [0.05, 0.55], obliques_l: [0.05, 0.25], glute_med_r: [0.08, 0.35], core: [0.08, 0.25], lat_deltoid_r: [0.08, 0.25], serratus_r: [0.08, 0.25], adductors_r: [0.05, 0.15], calves_r: [0.05, 0.15] },
  notes: { obliques_r: 'Hold the trunk straight in the lean (a standing version of the side bridge; McGill 1998).', glute_med_l: 'Lifts the top leg out to the side (hip abduction; Distefano 2009 for side-lying abduction).', obliques_l: 'Help hold the line.', glute_med_r: 'Keeps the pelvis up over the standing foot.', core: 'Braces the trunk.', lat_deltoid_r: 'Holds the shoulder over the forearm.', serratus_r: 'Keeps the shoulder blade on the ribs.', adductors_r: 'Steady the standing leg.', calves_r: 'Steady the standing foot.' },
  breathing: { pattern: 'Breathe out as the leg lifts, in as it lowers.', cadence: 'About 1 s up, 0.5 s hold, 1 s down' },
  rx: { reps: '10-15 each side', tempo: '1-1-1-0', progression: 'Feet farther from the wall, then floor side plank leg lift' },
  phases: [
    { id: 'setup', label: 'Lean on the forearm', end: 0.8, cue: 'Stand side-on, right forearm on the wall at shoulder height, feet together away from the wall, body leaning in one line.', w: 0.2 },
    { id: 'lift', label: 'Lift the top leg', end: 1.8, breath: 'exhale', cue: 'Lift the straight left leg out to the side; hips stay forward.', w: 0.9 },
    { id: 'hold', label: 'Hold', end: 2.3, breath: 'hold', cue: 'Hold; body straight, shoulder away from the ear.', w: 1 },
    { id: 'lower', label: 'Lower', end: 3.3, breath: 'inhale', cue: 'Lower the leg back to the right foot.', w: 0.3 },
    { id: 'rest', label: 'Reset', end: 3.9, cue: 'Keep the lean; repeat, then switch sides.', w: 0.2 },
  ],
  mistakes: [['Hips sagging toward the wall', 'Keep one straight line from the head to the feet.'], ['Leg swinging forward', 'Lift straight out to the side, toes forward.'], ['Shrugging into the wall', 'Push the wall away through the forearm.'], ['Feet too close to the wall', 'Step the feet out until the body leans.']],
  kin: [['Body lean', 'Body leaning toward the wall in one line (clinical opinion)'], ['Support', 'Forearm on the wall at about shoulder height (clinical opinion)'], ['Leg lift', 'Straight top leg lifted about 30 degrees out to the side (clinical opinion)', ['distefano2009']], ['Tempo', 'About 1 s up, 1 s down (clinical opinion)']],
  sources: ['mcgill1998', 'distefano2009', 'escamilla2016'],
  safety: { cautions: ['Use a solid wall and a non-slip floor.', 'Shoulder pain on the support side: lean less.'], modify: ['Feet closer to the wall.', 'Smaller leg lift.'], regressions: ['Standing side lean hold against the wall.'], progressions: ['Feet farther from the wall.', 'Forearm side plank leg lift on the floor.'] },
  checks: { plantedContacts: ['arm_r', 'leg_r'] },
});
const LEAN = 22, HALF = 6;
const legC = ['r', 'l'].map((s) => K.H.legC(s, { rot: K.H.footQ(0, s === 'r' ? -4 : 4) }));
const AT = { r: [-5, L.ANKLE_H, 2], l: [7, L.ANKLE_H, -3] }; // feet together, left a half step forward (staggered so the leaned feet both reach the floor)
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const LEG_D = Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(3 * R.DEG));
const st = L.POSES.standing({ stance: HALF });
const base = clone(st.pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
base.root.rot = { yaw: 0, pitch: 0, roll: LEAN }; base.root.pos = [0, 88, 31];
const lean0 = L.solvePose(base, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'ch.hip_r.abd', 'ch.hip_l.abd', 'ch.hip_r.flex', 'ch.hip_l.flex'], [(W) => ['r', 'l'].flatMap((s) => V.sub(W[`ankle_${s}`].p, AT[s]).map((v) => v * 3)), (W, q) => [q.ch.hip_r.abd * 0.1, q.ch.hip_l.abd * 0.1, q.ch.hip_r.flex * 0.02, q.ch.hip_l.flex * 0.02]], { iters: 800 }).pose;
let body = clone(lean0);
body.ch.sc_r = { protract: 2, elevate: -2 }; body.ch.neck_c7 = { rot: 0, flex: 0 }; body.ch.head_c1 = { rot: 0, flex: 0 };
// head kept upright-ish: side bend of the neck away from the wall
const W0 = L.fk(body);
const S = W0.shoulder_r.p;
// support arm: elbow on the wall out from the shoulder (upper arm toward the wall, a little down), forearm forward along it
const UA = V.len(rig.byId.elbow_r.offset), FA = V.len(rig.byId.wrist_r.offset);
const u = V.norm([0.05, -0.18, 1]);
const E = V.add(S, V.scale(u, UA));
const WT = V.add(E, V.scale(V.norm([1, 0.08, 0]), FA)).map(r1);
const PALM = Q.fromBasis([0, 0, 1], [-1, 0, 0], V.cross([0, 0, 1], [-1, 0, 0]));
const armC = Object.assign(L.handContact('r'), { label: 'Right forearm (wall)', pole: [0, -0.4, 1], handRot: K.H.qArr(PALM) });
const contacts = [armC, ...legC];
const WALL_Z = r1(E[2] + 4.2);
function finish(q, leftUp) {
  q.ik = { arm_r: { target: WT.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: leftUp ? 0 : 1 } };
  q = K.H.fitArm(q, 'r', armC, WT, [{ shoulder_r: { plane: 10, elev: 80, axial: 60 }, elbow_r: { flex: 90 }, wrist_r: { pron: 0, flex: 0, dev: 0 } }, { shoulder_r: { plane: 20, elev: 70, axial: 90 }, elbow_r: { flex: 90 }, wrist_r: { pron: 90, flex: 0, dev: 0 } }]); delete q.__cost;
  q = K.H.fitLeg(q, 'r', legC[0], AT.r); delete q.__cost;
  if (!leftUp) { q = K.H.fitLeg(q, 'l', legC[1], AT.l); delete q.__cost; }
  return q;
}
// left hand on the hip (hips.js handsOnHips applies to both arms; the right is refitted to the wall)
body = K.H.handsOnHips(body);
body.ch.neck_c7 = { rot: 0, flex: 0, latFlex: undefined }; delete body.ch.neck_c7.latFlex;
const top = finish(clone(body), false);
const ABD = 30;
function lift(f) {
  const q = clone(top);
  const h = top.ch.hip_l;
  q.ch.hip_l = { flex: r1(h.flex + 2 * f), abd: r1(h.abd + ABD * f), rot: r1(h.rot) };
  q.ch.knee_l = { flex: r1(top.ch.knee_l.flex * (1 - 0.5 * f)) }; q.ch.ankle_l = { dorsi: r1(top.ch.ankle_l.dorsi - 8 * f) };
  q.ik.leg_l.weight = 0;
  return q;
}
const poses = { top, p10: lift(0.1), l50: lift(0.5), up: lift(1), upH: lift(1.04) };
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = K.F39.seq([['top', 0], ['top', ph.setup[1]], ['p10', at('lift', 0.12)], ['l50', at('lift', 0.55)], ['up', ph.lift[1]], ['upH', ph.hold[1]], ['l50', at('lower', 0.45)], ['p10', at('lower', 0.88)], ['top', ph.lower[1]], ['top', ph.rest[1]]]);
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [0, 0, r1(WALL_Z + 5)], size: [200, 230, 10] }];
const zMax = (W, id) => { const g = L.R.shapeWorld(W, rig.shapes.find((x) => x.id === id)); return g.kind === 'capsule' ? Math.max(g.a[2] + g.r[0], g.b[2] + g.r[1]) : g.c[2] + Math.hypot(g.axes[0][2], g.axes[1][2], g.axes[2][2]); };
const Wt = L.fk(top, contacts), Wu = L.fk(poses.up, contacts);
const lean = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AT.r, AT.l), 0.5)), [0, 1, 0]);
const set = K.F39.setKin(ex);
set('Body lean', `${K.deg(lean(Wt))} from vertical toward the wall (feet to C7)`, 'Held');
set('Support', `Elbow ${Math.round(Wt.elbow_r.p[1])} cm up (shoulder ${Math.round(Wt.shoulder_r.p[1])} cm), forearm ${K.deg(K.elbowOf(Wt))} at the elbow along the wall`, 'Planted');
set('Leg lift', 'Feet together', `Hip abduction ${K.deg(poses.up.ch.hip_l.abd)}; left ankle ${Math.round(Wu.ankle_l.p[1] - Wt.ankle_l.p[1])} cm up`);
set('Tempo', '0.8 s set', '1 s up, 0.5 s hold, 1 s down');
const SKIP = /^(hand|thumb|forearm)_r$/;
K.done(ex, ID, { measure: 'trunkFlexion', fns: { wall: (W) => { let m = 1e9; for (const sh of rig.shapes) { const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]; for (const id of ids) { if (SKIP.test(id)) continue; m = Math.min(m, WALL_Z - zMax(W, id)); } } return m; }, foot: (W) => K.H.bottomOf(W, 'foot_l') }, bad: (rep) => [rep.wall[0] < -0.3 && 'body into the wall'] });
console.log('  S', S.map(r1), 'E', E.map(r1), 'WT', WT, 'elbow drawn', Wt.elbow_r.p.map(r1), 'wallZ', WALL_Z, 'lean', lean(Wt).toFixed(1));
