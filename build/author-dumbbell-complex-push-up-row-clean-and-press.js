// Dumbbell Complex Push-up Row Clean and Press.
// One rep: high plank with each hand on a dumbbell resting on the floor (neutral grip, hands wide) ->
// push-up -> renegade row right, then left -> jump the feet in to a squat-hinge with the hands still on the dumbbells ->
// power clean both dumbbells to the shoulders (quarter-squat catch) -> stand and press them overhead -> lower to the
// shoulders and back to the floor -> jump the feet back out to the plank. Plank, push-up and rows as
// author-dumbbell-deep-push-up-and-renegade-row.js (push.js makePush, b3-back rowArm, b4-hinges alternate); the clean
// and press as the dumbbell power clean / clean and press (b4-power chain). The plank part is moved so its hands sit on
// the dumbbells where the clean starts; plank feet and hands and the clean's feet are separate contacts, each at weight 0
// when it is not in use. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makePush } = require('./families/push');
const BK = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const P = require('./families/b4-power');
const B = require('./families/b8-43');
const { S, H } = B;

const meta = B.meta({
  id: 'dumbbell-complex-push-up-row-clean-and-press', name: 'Dumbbell Complex Push-up Row Clean and Press', url: '',
  aliases: ['Dumbbell man maker (no thruster)', 'Push-up, renegade row, clean and press complex', 'Dumbbell push-up row clean press'],
  bodyPart: 'Full body (back, chest, hips, shoulders, thighs, waist)', secondary: ['Back (lats)', 'Chest', 'Hips (glutes)', 'Shoulders', 'Thighs', 'Waist (core)'], equipment: ['Dumbbell'],
  difficulty: 'Advanced', mechanics: 'Compound complex', plane: 'Multiplanar', laterality: 'Bilateral (rows alternate)', side: 'bilateral',
  muscles: { target: ['pec*', 'lats*', 'glute_max*', 'quads*', 'ant_deltoid*'], synergist: ['triceps*', 'rhomboids_midtrap*', 'hamstrings*', 'upper_traps*', 'biceps*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'serratus*'] },
  notes: { 'pec*': 'Push-up: lowers and presses the body (Marcolin 2015 push-up variants).', 'lats*': 'Renegade row: pulls the dumbbell to the ribs.', 'glute_max*': 'Explosive hip extension in the clean (Suchomel 2014).', 'quads*': 'Extend the knees in the clean and stand up from the catch.',
    'ant_deltoid*': 'Push-up and overhead press (Saeterbakken 2013).', 'triceps*': 'Lock out the push-up and the press.', 'rhomboids_midtrap*': 'Squeeze the shoulder blade back at the top of each row.', 'hamstrings*': 'Load in the floor start of the clean.',
    'upper_traps*': 'Shrug in the clean and upward rotation overhead.', 'biceps*': 'Bend the elbow in the rows.', 'calves*': 'Rise onto the balls in the clean.', core: 'Holds the plank still through the push-up and the rows; braces overhead.',
    'obliques*': 'Resist rotation while one hand rows (anti-rotation).', 'spinal_extensors*': 'Flat back in the clean start.', 'serratus*': 'Plank support and upward rotation overhead.' },
  breathing: ['Breathe out on each effort (press up, row, clean, press), breathe in on each return; brace before the clean.', 'About 14 s per rep; keep it smooth rather than fast'],
  rx: ['3-4', '4-6 complexes', 'Controlled push-up and rows, explosive clean, strict press', '1-2 times a week', 'Heavier dumbbells, then more complexes per set'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.6, 'natural', 0.4, 'High plank, each hand on a dumbbell under the shoulder, hands wide, feet a little apart, body in one line.'],
    ['pushup', 'Push-up', 0.6, 2.6, 'exhale', 0.85, 'Lower the chest between the dumbbells, then press back up to straight arms.'],
    ['rowR', 'Row right', 2.6, 4.1, 'exhale', 0.8, 'Row the right dumbbell to the ribs while the left hand presses its dumbbell into the floor; set it down.'],
    ['rowL', 'Row left', 4.1, 5.6, 'exhale', 0.8, 'Now row the left dumbbell; hips stay square.'],
    ['jumpIn', 'Feet in', 5.6, 6.5, 'inhale', 0.6, 'Jump or step the feet in beside the dumbbells into a flat-back squat-hinge, hands still on the handles.'],
    ['clean', 'Clean', 6.5, 8.0, 'exhale', 1, 'Drive through the floor, pull the elbows high and turn them under to catch the dumbbells on the shoulders in a quarter squat.'],
    ['press', 'Press', 8.0, 10.0, 'exhale', 0.9, 'Stand tall and press both dumbbells overhead to straight arms.'],
    ['lower', 'Back to the floor', 10.0, 12.8, 'inhale', 0.4, 'Lower to the shoulders, then to the sides and to the floor with a flat back.'],
    ['jumpOut', 'Feet out', 12.8, 13.8, 'natural', 0.5, 'Hands on the dumbbells, jump or step the feet back to the plank.']],
  mistakes: [['Hips sagging or twisting in the rows', 'Feet wider and brace; keep the hips square to the floor.'], ['Rounding the back when the feet come in or the dumbbells go back down', 'Sit the hips back and keep the chest proud.'],
    ['Curling the clean', 'Drive with the legs and hips; the arms only guide the dumbbells.'], ['Arching the low back in the press', 'Ribs down, glutes on.']],
  kin: [['Push-up', 'Chest down between the dumbbells, elbows about 45 degrees from the trunk (Marcolin 2015)', ['marcolin2015']], ['Row', 'Elbow to the ribs, body still (clinical opinion)'], ['Clean', 'Floor start, quarter-squat catch (NSCA clean coaching)', ['nsca_clean']], ['Press', 'Straight arms overhead (Saeterbakken 2013)', ['saeterbakken2013']]],
  sources: ['marcolin2015', 'nsca_clean', 'suchomel2014', 'saeterbakken2013'],
  safety: { cautions: ['Use hex dumbbells that do not roll for the plank part.', 'Learn each move on its own first; fatigue in a complex hurts the clean and the press most.'], modify: ['Step the feet in and out instead of jumping.', 'Drop the push-up.'], regressions: ['Dumbbell renegade row.', 'Dumbbell clean and press.'], progressions: ['Heavier dumbbells.', 'Add a squat thruster (man maker).'] },
  camera: 'side', cameraOver: { side: { yaw: 10, pitch: 8, label: 'Side' } }, planted: ['pk_r', 'pk_l', 'hold_r', 'hold_l', 'leg_r', 'leg_l'],
});
const SIZE = [30, 20, 20]; // hex dumbbells big enough that the open rig hand stays off the floor in the plank (as the renegade row)
// ---------------- clean and press part (feet at x = 0) ----------------
const F = P.makeFamily({ toe: 10, half: 12 });
for (const c of F.contacts) c.pole = [1, 0, (c.id.endsWith('_r') ? 1 : -1) * 0.6];
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
Object.assign(A, { stand: P.hangKey(1, 12, 5), hang: P.hangKey(0, 13, 5), ext: P.hangKey(10, 15, 5), low2: P.hangKey(8, 15, 15) }); // wider than the 12 cm dumbbell defaults: 20 cm hex heads
A.floor = P.hangKey(0, 16, 4); A.knee = P.hangKey(0, 16, 4);
const flat = Bd.stand.feet;
const floorCfg = (pitch) => ({ feet: flat, knee: 110, pitch, shX: 9, spine: { l5: -2, t12: 4, t6: 5 }, sc: { protract: 10, elevate: -9 }, neck: [-14, -12] });
let pa = -20, pb = -85;
for (let i = 0; i < 20; i++) { const pm = (pa + pb) / 2, q = P.handArm(P.body(F, floorCfg(pm)), A.floor, {}); if (P.B.dbFloor(L.fk(q, F.contacts), 'r', 'handle', { length: SIZE[0], diameter: SIZE[1] }) > 0.6) pa = pm; else pb = pm; }
Bd.floor = floorCfg(r1((pa + pb) / 2));
Bd.knee = { feet: flat, knee: 42, shX: 9, pitch: r1(Bd.floor.pitch * 0.95), spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 7, elevate: -5 }, neck: [-10, -8] };
Bd.p50 = { feet: flat, knee: 4, pitch: 1, sc: { protract: 2, elevate: 10 } }; Bd.top = { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } };
{ const RK2 = Object.assign({}, P.RACK, { c: (W) => V.add(W.shoulder_r.p, [20, 8, 4]) }); for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = RK2; }
A.p50 = P.NEUTRAL_UP([15, 21, 22], [17, -3, 27]); A.top = P.OVERHEAD; // press path a little wider: the big hex heads clear the face
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const T0 = 6.5;
const ck = [K('floor', T0), { same: 'floor', t: T0 + 0.15 }, K('knee', T0 + 0.6, 1), K('hang', T0 + 0.8), K('ext', T0 + 0.97, 2), K('pull', T0 + 1.1, 2), K('turn', T0 + 1.21, 1), K('catch', T0 + 1.32, 1), K('absorb', T0 + 1.5),
  K('rise', 8.4), K('rack', 8.75), K('p50', 9.2, 1), K('top', 9.65, 1), { same: 'top', t: 10.0 }, { ref: 'p50', t: 10.5, n: 1 }, { ref: 'rack', t: 10.95, n: 1 }, { same: 'rack', t: 11.1 },
  K('low1', 11.5, 1), K('low2', 11.85, 1), { ref: 'knee', t: 12.35, n: 1 }, { ref: 'floor', t: 12.8, n: 1 }];
const C = P.chain(F, ck);
const Wf = L.fk(C.poses.floor, F.contacts), wF = Wf.wrist_r.p;
// ---------------- plank part ----------------
const HANDLE_Y = SIZE[1] / 2, ROLL = -25 * L.R.DEG;
const palm = [0, Math.sin(ROLL), -Math.cos(ROLL)], thumb = [1, 0, 0];
const WOFF = BK.wristFromHandle([0, HANDLE_Y, 0], palm, thumb);
const HZ = r1(wF[2] - WOFF[2]), CHEST = 20;
const PU = makePush({ handY: r1(WOFF[1] - 2.6), handZ: r1(HZ + WOFF[2]), ankleZ: 16, flarePole: [-1, 0.2, 0.5] });
let handX = r1(L.fk(PU.base).wrist_r.p[0]), plank;
for (let i = 0; i < 6; i++) { plank = PU.key(handX, { armD: L.reach(6), u: 0 }).pose; const e = L.fk(plank, PU.contacts).shoulder_r.p[0] - handX - 2; if (Math.abs(e) < 0.2) break; handX = r1(handX + e); }
const legs0 = PU.contacts.filter((c) => c.id.startsWith('leg_'));
const qR = HG.handQ(palm, thumb);
const PL = [-0.3, 0.2, 1], POLE = (s) => [PL[0], PL[1], s === 'r' ? PL[2] : -PL[2]];
const holds = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `hold_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand on its dumbbell`, pole: POLE(s), handRot: HG.qArr(s === 'r' ? qR : HG.mirrorQ(qR)) }));
const pkLegs = legs0.map((c) => Object.assign(clone(c), { id: `pk_${c.id.slice(-1)}`, label: `${c.id.endsWith('r') ? 'Right' : 'Left'} foot (plank)` }));
const plankContacts = legs0.concat(holds);
const toHolds = (q0) => { let q = clone(q0); q.ik = { leg_r: q0.ik.leg_r, leg_l: q0.ik.leg_l, hold_r: { target: q0.ik.arm_r.target, weight: 1 }, hold_l: { target: q0.ik.arm_l.target, weight: 1 } }; q = HG.fitArm(q, 'r', plankContacts, 'hold_r'); q = HG.fitArm(q, 'l', plankContacts, 'hold_l'); delete q.__fit; return q; };
const base = toHolds(plank);
const cTop = PU.chestMinY(L.fk(plank, PU.contacts)), ease = (f) => f * f * (3 - 2 * f), NP = 4, pk = {};
for (let i = 1; i <= NP; i++) pk[`d${i}`] = toHolds(PU.key(handX, { chestY: cTop + (CHEST - cTop) * ease(i / NP), u: ease(i / NP) }).pose);
const ROW = { top: { du: -26, dz: 10, wx: 4, wz: 4, tilt: 8 }, sc: [{ protract: 6, elevate: 0 }, { protract: -16, elevate: -1 }], hang: [2, 16], bend: 4 }; // wide hands: the hanging arm starts out at the handle
const state = { guess: [base.ch.shoulder_r.plane, base.ch.shoulder_r.elev, base.ch.shoulder_r.axial, base.ch.elbow_r.flex, base.ch.wrist_r.pron] };
const row = (f) => BK.wrapPose(BK.rowArm(base, f, ROW, state));
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], N = FS.length - 1;
Object.assign(pk, HG.alternate(base, plankContacts, row, FS));
// move the plank so the right hand sits where the clean's floor key has it
const dx = r1(wF[0] - base.ik.hold_r.target[0]);
const ALL = [...pkLegs, ...holds, ...F.contacts];
const ids = ALL.map((c) => c.id);
const shiftPlank = (q) => {
  const p = clone(q); p.root.pos[0] = r1(p.root.pos[0] + dx);
  const ik = {};
  for (const [k, v] of Object.entries(q.ik)) { const id = k.startsWith('leg_') ? `pk_${k.slice(-1)}` : k; ik[id] = { target: [r1(v.target[0] + dx), v.target[1], v.target[2]], weight: v.weight ?? 1 }; if (v.handRot) ik[id].handRot = v.handRot; }
  p.ik = ik; return p;
};
const poses = {};
for (const [n, q] of Object.entries(pk)) poses[n] = shiftPlank(q);
const holdT = { r: poses.R0.ik.hold_r.target, l: poses.R0.ik.hold_l.target }, pkT = { r: poses.R0.ik.pk_r.target, l: poses.R0.ik.pk_l.target };
// complete every pose's contact list (weights 0 where a contact is not in use; targets held so weights can blend)
const cleanFeet = C.poses.floor.ik;
const fill = (p, extra) => { for (const id of ids) if (!p.ik[id]) p.ik[id] = { target: (extra[id] || [0, 0, 0]).slice(), weight: 0 }; return p; };
const plankFill = {}; for (const id of ['leg_r', 'ball_r', 'leg_l', 'ball_l']) plankFill[id] = cleanFeet[id].target;
for (const n in poses) fill(poses[n], plankFill);
const cleanFill = { pk_r: pkT.r, pk_l: pkT.l, hold_r: holdT.r, hold_l: holdT.l };
for (const [n, q] of Object.entries(C.poses)) poses[n] = fill(clone(q), cleanFill);
for (const n in poses) for (const id of ['pk_r', 'pk_l']) if (poses[n].ik[id].weight === 0) poses[n].ik[id].target = (id === 'pk_r' ? pkT.r : pkT.l).slice();
for (const n in poses) for (const id of ['hold_r', 'hold_l']) if (poses[n].ik[id].weight === 0 && !/^[RL]\d/.test(n)) poses[n].ik[id].target = (id === 'hold_r' ? holdT.r : holdT.l).slice();
// jump keys: hands held on the dumbbells (weight 1), feet in the air (weight 0); 'land' = the floor key with the holds on
const mixCh = (a, b, f) => { const o = clone(a); for (const j in b.ch) { if (!o.ch[j]) { o.ch[j] = clone(b.ch[j]); continue; } for (const c in b.ch[j]) o.ch[j][c] = r1((a.ch[j][c] ?? b.ch[j][c]) * (1 - f) + b.ch[j][c] * f); } o.root.pos = a.root.pos.map((v, i) => r1(v * (1 - f) + b.root.pos[i] * f)); o.root.rot = { pitch: r1(a.root.rot.pitch * (1 - f) + b.root.rot.pitch * f) }; return o; };
const land = clone(poses.floor);
poses.land = land;
// jump keys: hands held on the dumbbells (weight 1); the feet travel on swing contacts (sw_*, not planted) along an arc
// from the plank foot place to the floor key's foot place; trunk pitch and spine blend between the plank and the floor key,
// and the root is placed so the shoulders follow the straight line between their plank and floor places.
const W0p = L.fk(poses.R0, ALL), W0f = L.fk(poses.floor, ALL);
const swing = F.contacts.filter((c) => c.id.startsWith('leg_')).map((c) => Object.assign(clone(c), { id: `sw_${c.id.slice(-1)}`, pole: [0.7, -0.7, c.id.endsWith('r') ? 0.3 : -0.3], label: `${c.id.endsWith('r') ? 'Right' : 'Left'} foot (jumping)` }));
ALL.push(...swing); ids.push('sw_r', 'sw_l');
const footA = { r: W0p.ankle_r.p, l: W0p.ankle_l.p }, footB = { r: poses.floor.ik.leg_r.target, l: poses.floor.ik.leg_l.target };
const qPk = (sd) => pkLegs.find((c) => c.id === `pk_${sd}`).handRot, qSw = (sd) => swing.find((c) => c.id === `sw_${sd}`).handRot;
for (const n in poses) for (const sd of ['r', 'l']) { const isPlank = n in pk; poses[n].ik[`sw_${sd}`] = { target: (isPlank ? footA[sd] : footB[sd]).map(r1), weight: 0, handRot: (isPlank ? qPk(sd) : qSw(sd)).slice() }; }
const jump = (f) => {
  const q = clone(poses.floor);
  const k = B.ss(f);
  q.root.rot = { pitch: r1(poses.R0.root.rot.pitch * (1 - k) + poses.floor.root.rot.pitch * k) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1', 'sc_r', 'sc_l']) for (const c in q.ch[j]) q.ch[j][c] = r1((poses.R0.ch[j]?.[c] ?? 0) * (1 - k) + q.ch[j][c] * k);
  const Sx = V.add(V.lerp(V.lerp(W0p.shoulder_r.p, W0p.shoulder_l.p, 0.5), V.lerp(W0f.shoulder_r.p, W0f.shoulder_l.p, 0.5), k), [0, -5 * k - (f > 0 ? 2.5 : 0), 0]);
  const pY = W0p.pelvis.p[1] * (1 - k) + W0f.pelvis.p[1] * k + 16 * Math.sin(Math.PI * f) * Math.sqrt(1 - f) + 4 * Math.sin(Math.PI * f);
  const late = f >= 0.79; // last key before landing: the floor key lifted with the feet (hands already off the floor holds)
  const out = late ? (() => { const z = clone(poses.floor); z.root.pos[1] = r1(z.root.pos[1] + 16 * Math.sin(Math.PI * f) * Math.sqrt(1 - f) + 1); return z; })() : L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(Wx) => V.sub(V.lerp(Wx.shoulder_r.p, Wx.shoulder_l.p, 0.5), Sx).map((v) => v * 3), (Wx) => [(Wx.pelvis.p[1] - pY) * 2], L.obj.reg('root.rot.pitch', q.root.rot.pitch, 1.2)], { iters: 300 }).pose;
  out.ik = clone(poses.R0.ik);
  for (const id of ['pk_r', 'pk_l', 'leg_r', 'leg_l', 'ball_r', 'ball_l']) out.ik[id].weight = 0;
  out.ik.hold_r.weight = late ? 0 : 1; out.ik.hold_l.weight = late ? 0 : 1;
  for (const sd of ['r', 'l']) {
    const t = V.add(V.lerp(footA[sd], footB[sd], k), [0, 16 * Math.sin(Math.PI * f) * Math.sqrt(1 - f), 0]); t[1] = Math.max(t[1], footB[sd][1]);
    const qa = pkLegs.find((c) => c.id === `pk_${sd}`).handRot, qb = swing.find((c) => c.id === `sw_${sd}`).handRot, sg = Q.dot ? 1 : 1;
    const dq = qa.reduce((acc, v, i) => acc + v * qb[i], 0) < 0 ? -1 : 1, k2 = k * k * k, hq = qa.map((v, i) => v * (1 - k2) + dq * qb[i] * k2), nq = Math.hypot(...hq);
    out.ik[`sw_${sd}`] = { target: t.map(r1), weight: 1, handRot: hq.map((v) => +(v / nq).toFixed(6)) }; void sg;
  }
  // legs in the air are pure FK (no contact): hip and knee place the ankle on the arc, ankle relaxed (slight plantar flexion)
  let o = out;
  for (const sd of ['r', 'l']) {
    const tg = o.ik[`sw_${sd}`].target; o.ik[`sw_${sd}`].weight = 0;
    const seed = f < 0.5 ? poses.R0 : poses.floor; for (const j of [`hip_${sd}`, `knee_${sd}`, `ankle_${sd}`]) o.ch[j] = clone(seed.ch[j]);
    const paths = [`ch.hip_${sd}.flex`, `ch.hip_${sd}.abd`, `ch.hip_${sd}.rot`, `ch.knee_${sd}.flex`, `ch.ankle_${sd}.dorsi`];
    o = L.solvePose(o, paths, [L.obj.at(`ankle_${sd}`, tg, 3), L.obj.reg(paths[2], 0, 0.05), L.obj.reg(paths[1], 10, 0.03), L.obj.reg(paths[4], f === 0 ? 8 : late ? poses.floor.ch[`ankle_${sd}`].dorsi : -5 - 20 * (1 - k), late ? 0.5 : 0.08),
      (Wx, qq) => [Math.max(0, L.getPath(qq, paths[0]) - 139) * 2, Math.max(0, -10 - L.getPath(qq, paths[0])) * 2, Math.max(0, L.getPath(qq, paths[1]) - 35) * 2, Math.max(0, -5 - L.getPath(qq, paths[1])) * 2, Math.max(0, -L.getPath(qq, paths[3])) * 2, Math.max(0, L.getPath(qq, paths[3]) - 140) * 2, Math.max(0, L.getPath(qq, paths[4]) - 30) * 2, Math.max(0, -25 - L.getPath(qq, paths[2])) * 2, Math.max(0, L.getPath(qq, paths[2]) - 25) * 2]], { iters: 300 }).pose;
  }
  if (!late) o = HG.fitArm(o, 'r', ALL, 'hold_r'); if (!late) o = HG.fitArm(o, 'l', ALL, 'hold_l'); delete o.__fit;
  return o;
};
const JF = [0, 0.2, 0.4, 0.6, 0.8];
JF.forEach((f, i) => { poses[`j${i}`] = jump(f); });
// the floor key with the swing contacts on (weight 1, same targets as its feet): the landing / take-off key
poses.land = clone(poses.floor);
for (const n of ['j0', 'j1', 'j2', 'j3', 'j4']) { const Wj = L.fk(poses[n], ALL); console.log(n, 'floor', r1(L.shapeMinY(Wj).y), L.shapeMinY(Wj).id, 'hold err', r1(V.len(V.sub(Wj.wrist_r.p, holdT.r))), 'foot err', r1(V.len(V.sub(Wj.ankle_r.p, poses[n].ik.sw_r.target)))); }
const keyframes = [{ t: 0, pose: 'R0' }, { t: 0.6, pose: 'R0' }];
for (let i = 1; i <= NP; i++) keyframes.push({ t: +(0.6 + (0.9 * i) / NP).toFixed(3), pose: `d${i}` });
keyframes.push({ t: 1.6, pose: `d${NP}` });
for (let i = NP - 1; i >= 1; i--) keyframes.push({ t: +(1.6 + (0.9 * (NP - i)) / NP).toFixed(3), pose: `d${i}` });
keyframes.push({ t: 2.6, pose: 'R0' }, ...HG.easedKeys('R', FS, 2.6, 3.2).slice(1), { t: 3.4, pose: `R${N}` }, ...HG.easedKeys('R', FS, 3.4, 4.0, true));
keyframes.push({ t: 4.1, pose: 'L0' }, ...HG.easedKeys('L', FS, 4.1, 4.7).slice(1), { t: 4.9, pose: `L${N}` }, ...HG.easedKeys('L', FS, 4.9, 5.5, true));
keyframes.push({ t: 5.6, pose: 'R0' }, { t: 5.64, pose: 'j0' }, { t: 5.77, pose: 'j1' }, { t: 5.9, pose: 'j2' }, { t: 6.05, pose: 'j3' }, { t: 6.22, pose: 'j4' }, { t: 6.38, pose: 'land' });
for (const k of C.keyframes) if (k.t >= T0) keyframes.push(k);
keyframes.push({ t: 12.95, pose: 'land' }, { t: 13.11, pose: 'j4' }, { t: 13.27, pose: 'j3' }, { t: 13.42, pose: 'j2' }, { t: 13.6, pose: 'j1' }, { t: 13.74, pose: 'j0' }, { t: 13.8, pose: 'R0' });
const kfs = HG.cleanKeys(keyframes.map((k) => ({ t: +(+k.t).toFixed(3), pose: k.pose })));
const props = [BK.heldProp('r', 'handle', SIZE), BK.heldProp('l', 'handle', SIZE)];
const ex = HG.makeEx(meta, { poses, keyframes: kfs, props, contacts: ALL });
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: { length: SIZE[0], diameter: SIZE[1] } }));
const rep = BK.sweep(ex, { held });
const km = C.poses.floor ? P.kneeOf(L.fk(C.poses.floor, F.contacts), 'r') : 0;
let kmax = 0; for (const n in poses) { const W = L.fk(poses[n], ALL); kmax = Math.max(kmax, P.kneeOf(W, 'r'), P.kneeOf(W, 'l')); }
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kmax - 3), max: Math.ceil(kmax + 3) };
const W = (n) => L.fk(poses[n], ALL), set = HG.setKin.bind(null, ex);
const Wb = W(`d${NP}`), Wr = W(`R${N}`), Wc = W('absorb'), Wt = W('top');
set('Push-up', 'setup', `Arms straight, chest ${r1(cTop)} cm above the floor`); set('Push-up', 'peak', `Chest ${CHEST} cm above the floor, elbows ≈${Math.round(P.B.elbowOf(Wb, 'r'))}°`);
set('Row', 'setup', 'Dumbbell on the floor under the shoulder'); set('Row', 'peak', `Elbow ≈${Math.round(P.B.elbowOf(Wr, 'r'))}° at the ribs`);
set('Clean', 'setup', `Knees ≈${Math.round(km)}° at the floor`); set('Clean', 'peak', `Catch: knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, dumbbells on the shoulders`);
set('Press', 'setup', 'Dumbbells on the shoulders'); set('Press', 'peak', `Elbows ≈${Math.round(P.B.elbowOf(Wt, 'r'))}° overhead`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ dx, HZ, rep, measure: ex.checks.measure, handErr: { r: r1(V.len(V.sub(W('land').wrist_r.p, holdT.r))) } })}`);
const bad = [];
if (rep.slide > 0.05) bad.push(`planted contacts slide ${rep.slide} at ${JSON.stringify(rep.slideAt)}`);
if (rep.dbFloor < -0.5 || rep.dbBody < -3) bad.push(`dumbbell through the floor or body ${rep.dbFloor} ${rep.dbBody} ${JSON.stringify(rep.dbBodyAt)}`);
if (rep.floor < -0.5) bad.push(`below the floor ${rep.floor} ${JSON.stringify(rep.floorAt)}`);
if (bad.length) { console.error(`FAIL ${meta.exercise.id}: ${bad.join('; ')}`); process.exitCode = 1; }
void S; void H; void B;
