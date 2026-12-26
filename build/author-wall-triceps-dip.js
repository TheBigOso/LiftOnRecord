// Wall Triceps Dip: a standing
// "reverse wall push-up". Stand with the back to a wall, feet about 70 cm out from it, and put the palms flat on the wall
// behind at about hip height, fingers pointing down, arms straight, body in one line leaning back. Bend the elbows so the
// body tips back toward the wall as one piece (pivoting at the ankles, heels down), then press with the triceps back to
// straight arms. Bilateral. Palms planted on the wall (arm contacts: constant targets, palm toward the wall, fingers
// down); feet flat (leg contacts). Each key is solved for root x / y / pitch with straight legs to the planted ankles,
// the trunk in line with the legs and the shoulder-to-wrist distance for the asked elbow angle.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');

const ID = 'wall-triceps-dip';
const meta = F.meta({
  id: ID, name: 'Wall Triceps Dip', url: '',
  aliases: ['Reverse wall push-up', 'Standing wall dip', 'Back-to-wall triceps dip'], bodyPart: 'Upper arms (triceps)', secondary: ['Front shoulders', 'Chest', 'Core'],
  equipment: ['Wall'], difficulty: 'Beginner', mechanics: 'Compound (elbow extension with the shoulders extended)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: F.both('triceps'), synergist: F.both('ant_deltoid', 'pec'), stabilizer: [...F.both('rhomboids_midtrap', 'glute_max', 'calves'), 'core'], lengthened: [] },
  notes: F.notes2({ triceps: 'Straighten the elbows to push the body away from the wall (clinical opinion).', ant_deltoid: 'Works with the arms behind the body, as in a dip (clinical opinion).', pec: 'Helps from the extended shoulder position (clinical opinion).', rhomboids_midtrap: 'Keep the shoulders back and down (clinical opinion).', glute_max: 'Keeps the hips in line (clinical opinion).', calves: 'Hold the lean at the ankles (clinical opinion).', core: 'Keeps the body in one line (clinical opinion).' }),
  breathing: { pattern: 'Breathe in as you lean back to the wall, breathe out as you press away.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '2-3', reps: '10-20', tempo: '2-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Feet further from the wall, then bench dips' },
  phases: [
    { id: 'setup', label: 'Lean', end: 0.6, cue: 'Back to the wall, palms on the wall behind at hip height, fingers down, arms straight, body in one line.', w: 0.2 },
    { id: 'lower', label: 'Lower', end: 2.4, breath: 'inhale', cue: 'Bend the elbows straight back and tip toward the wall as one piece.', w: 0.7 },
    { id: 'bottom', label: 'Bottom', end: 2.7, breath: 'hold', cue: 'Elbows about 90 degrees, shoulders down.', w: 1 },
    { id: 'press', label: 'Press', end: 3.9, breath: 'exhale', cue: 'Press through the palms back to straight arms.', w: 1 },
    { id: 'reset', label: 'Top', end: 4.6, cue: 'Arms straight, body still in line.', w: 0.2 },
  ],
  mistakes: [['Bending at the hips', 'Keep one line from the head to the heels.'], ['Shoulders rolling forward', 'Chest up, shoulders back and down.'], ['Elbows flaring wide', 'Elbows point back and slightly out.'], ['Heels lifting', 'Keep the feet flat.']],
  kin: [['Elbow flexion', 'Straight to about 80-100 degrees (clinical opinion)', []], ['Body lean', 'Leaning back about 10-25 degrees from vertical (clinical opinion)', []], ['Hand position', 'Palms on the wall behind at about hip height, fingers down (clinical opinion)', []], ['Ankle', 'Heels down, ankles plantarflexed a little as the body tips back (clinical opinion)', []]],
  safety: { cautions: ['Wear shoes or stand on a non-slip surface so the feet cannot slide.', 'Shoulder pain at the front: smaller range (clinical opinion).'], modify: ['Feet closer to the wall.'], regressions: ['Standing triceps kickback without load.'], progressions: ['Bench dip.', 'Bench dip on floor.'] },
  act: F.act2({ triceps: [0.1, 0.55], ant_deltoid: [0.1, 0.35], pec: [0.05, 0.25], rhomboids_midtrap: [0.1, 0.2], glute_max: [0.1, 0.15], calves: [0.1, 0.15], core: [0.1, 0.2] }),
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.4, label: 'Body tips back' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const PALM = 2.6, WALL_X = 0, HAND_Y = +(process.env.HAND_Y || 96), HZ = 20, FOOT_X = +(process.env.FOOT_X || 66), FOOT_Z = 10;
const handQ = (s) => Q.mul(Q.axis([0, 0, 1], -90), s === 'r' ? L.handRotR : L.handRotL);   // palm toward the wall (-X), fingers down
const POLE = [-0.4, -0.7, 0.6];
const contacts = [Object.assign(H.handC('r', POLE), { handRot: H.qArr(handQ('r')) }), Object.assign(H.handC('l', [POLE[0], POLE[1], -POLE[2]]), { handRot: H.qArr(handQ('l')) }), H.legC('r', { rot: H.footQ(0, 0) }), H.legC('l', { rot: H.footQ(0, 0) })];
const HAND = { r: [WALL_X + PALM, HAND_Y, HZ], l: [WALL_X + PALM, HAND_Y, -HZ] };
const AR = [FOOT_X, L.ANKLE_H, FOOT_Z], AL = [FOOT_X, L.ANKLE_H, -FOOT_Z];
const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const LEG_D = legLen(4);
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
const st = L.POSES.standing({ stance: FOOT_Z });
const base = clone(st.pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 4 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
base.ch.sc_r = { protract: -12, elevate: -4 }; base.ch.sc_l = clone(base.ch.sc_r);
const BEND0 = (() => { const W = L.fk(base); return sag(V.sub(W.hip_l.p, W.ankle_l.p), trunkDir(W)); })();
const legsObj = (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG_D) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG_D) * 4, (sag(V.sub(W.hip_l.p, AL), trunkDir(W)) - BEND0) * 0.6];
const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AR, AL), 0.5)), [0, 1, 0]);
const ARM_GUESS = (s) => [{ [`shoulder_${s}`]: { plane: -30, elev: 40, axial: 20 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 0, flex: -60, dev: 0 } }, { [`shoulder_${s}`]: { plane: -50, elev: 50, axial: 40 }, [`elbow_${s}`]: { flex: 80 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } }];
function key(flex) {
  const p = clone(base); p.root.rot = { pitch: 15 };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legsObj, (W) => [(V.len(V.sub(W.shoulder_r.p, HAND.r)) - L.reach(flex)) * 4]], { iters: 400 });
  let q = s.pose; const cost = s.cost;
  q.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 }, arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, contacts.find((c) => c.id === `leg_${sd}`), sd === 'r' ? AR : AL); delete q.__cost; q = H.fitArm(q, sd, contacts.find((c) => c.id === `arm_${sd}`), HAND[sd], ARM_GUESS(sd)); delete q.__cost; }
  for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  q.__solve = cost; return q;
}
const ease = (f) => f * f * (3 - 2 * f);
const TOP = 8, BOT = +(process.env.BOT || 92);
const poses = {}, keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }];
const costs = {};
const mk = (n, fl) => { const q = key(fl); costs[n] = +q.__solve.toFixed(4); delete q.__solve; poses[n] = q; };
mk('top', TOP); mk('bottom', BOT); mk('bottomHold', BOT + 1.5);
for (let i = 1; i < 5; i++) { mk(`d${i}`, TOP + (BOT - TOP) * ease(i / 5)); keyframes.push({ t: +(0.6 + 1.8 * i / 5).toFixed(3), pose: `d${i}` }); }
keyframes.push({ t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'bottomHold' }, { t: 2.7, pose: 'bottom' });
for (let i = 1; i < 4; i++) keyframes.push({ t: +(2.7 + 1.2 * i / 4).toFixed(3), pose: `d${5 - Math.round(i * 5 / 4)}` });
keyframes.push({ t: 3.9, pose: 'top' }, { t: 4.6, pose: 'top' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [WALL_X - 5, 0, 0], size: [10, 220, 140] }];
let wallPen = { d: 1e9 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
// wall clearance: rearmost point of each body shape vs the wall plane (hands skipped; forearms may touch near the wrists)
const B5 = require('./families/b5-cablepull');
const tl = R.buildTimeline(ex);
for (let i = 0; i <= 400; i++) { const t = i / 400 * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), contacts);
  for (const sh of rig.shapes) { if (/^(hand|thumb|eye|brow|nose|ear|jaw)/.test(sh.id)) continue; const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id];
    for (const id of ids) { let x; try { x = B5.extreme(W, id, [-1, 0, 0])[0]; } catch (e) { continue; } const d = x - WALL_X - (/^forearm_/.test(id) ? -1 : 0); if (d < wallPen.d) wallPen = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; } } }
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const el = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${F.deg(el(Wt))} (arms straight)`); set('Elbow flexion', 'peak', `${F.deg(el(Wb))} at the bottom`);
set('Body lean', 'setup', `${F.deg(leanOf(Wt))} back from vertical (ankles to C7)`); set('Body lean', 'peak', `${F.deg(leanOf(Wb))} at the bottom`);
set('Hand position', 'setup', `Wrists ${HAND_Y} cm up, ${2 * HZ} cm apart; feet ${FOOT_X} cm from the wall`); set('Hand position', 'peak', 'Unchanged (hands planted)');
set('Ankle', 'setup', `Dorsiflexion ${F.deg(H.dorsiOf(Wt, 'r'))}`); set('Ankle', 'peak', `${F.deg(H.dorsiOf(Wb, 'r'))} at the bottom`);
F.setRootTravel(ex, 2);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${JSON.stringify(costs)} ${JSON.stringify(rep)} wall ${JSON.stringify(wallPen)} lean ${leanOf(Wt).toFixed(1)}-${leanOf(Wb).toFixed(1)} elbow ${el(Wt).toFixed(0)}-${el(Wb).toFixed(0)}`);
F.gate(ID, [rep.slide > 0.05 && `planted slide ${rep.slide}`, rep.floor < -0.5 && 'below floor', wallPen.d < -0.5 && `body into the wall ${JSON.stringify(wallPen)}`, Math.max(...Object.values(costs)) > 0.05 && 'body solve', ...F.limits(poses).map((v) => `limit ${v}`)]);
