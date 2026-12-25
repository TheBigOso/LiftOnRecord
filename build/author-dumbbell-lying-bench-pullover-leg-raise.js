// Dumbbell Lying Bench Pullover Leg Raise:
// lying along a flat bench, glutes on the seat, head at the end of the pad, one dumbbell held in both palms by
// the top plate with the arms overhead (pullover stretch) and the legs straight, heels hovering. Pull the dumbbell up over
// the chest on nearly straight arms while raising both straight legs to vertical; pause; lower the dumbbell back behind
// the head and the legs back down together, under control. Bilateral. Bench, grip and pullover arc exactly as
// author-dumbbell-pullover.js (b3-chest); the legs leave the floor (no leg contacts used) and are set by joint channels.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-lying-bench-pullover-leg-raise', name: 'Dumbbell Lying Bench Pullover Leg Raise', url: '',
  aliases: ['Bench pullover with leg raise', 'Dumbbell pullover leg lift', 'Lying pullover and straight-leg raise'],
  bodyPart: 'Back (lats), waist (abdominals)', secondary: ['Chest', 'Hip flexors', 'Upper arms (triceps, long head)'], equipment: ['Dumbbell (one)', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder extension plus hip flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['lats*', 'core', 'hip_flexors*'], synergist: ['pec*', 'triceps*', 'obliques*', 'quads*'], stabilizer: ['serratus*', 'forearm_flexors*', 'post_deltoid*'], lengthened: ['lats*'] },
  notes: { lats: 'Pull the arms from overhead back over the chest (Campos 2014 on the pullover).', core: 'Rectus abdominis holds the pelvis down as the legs rise and lower (clinical opinion).', hip_flexors: 'Lift the straight legs (clinical opinion).', pec: 'Sternal fibres help bring the arms over the chest (clinical opinion).', triceps: 'Long head helps extend the shoulder.', obliques: 'Brace the trunk.', quads: 'Keep the knees straight (rectus femoris also flexes the hip).', serratus: 'Steadies the shoulder blades.', forearm_flexors: 'Hold the dumbbell plate.', post_deltoid: 'Assists shoulder extension.' },
  breathing: ['Breathe out as you pull the dumbbell over and raise the legs, in as you lower both.', 'About 1.6 s up, short pause, 2 s down'],
  rx: ['2-3', '8-12', '2-0.4-2-0.6', '2 times a week', 'Bent knees first; then straight legs, then a heavier dumbbell.'],
  phases: [['setup', 'Arms overhead, legs long', 0, 0.6, 'inhale', 0.35, 'Lie along a flat bench, head at the end, holding one dumbbell by the top plate in both palms with the arms overhead. Legs straight, heels just off the floor.'],
    ['pull', 'Pull over and raise the legs', 0.6, 2.2, 'exhale', 0.9, 'Pull the dumbbell up over the chest on nearly straight arms while raising both straight legs to vertical.'],
    ['top', 'Top', 2.2, 2.6, 'hold', 0.85, 'Pause with the dumbbell over the chest and the legs pointing up; low back on the bench.'],
    ['lower', 'Lower both', 2.6, 4.6, 'inhale', 0.6, 'Lower the dumbbell back behind the head and the legs back down together, slowly.'],
    ['reset', 'Stretch', 4.6, 5.2, 'natural', 0.35, 'Brief stretch with the arms overhead and the legs long, then repeat.']],
  mistakes: [['Low back arching off the bench as the legs lower', 'Stop the legs higher, or bend the knees.'], ['Bending the elbows into a press', 'Keep the elbows softly bent and fixed.'], ['Dropping the dumbbell too far behind the head', 'Stop when the arms are about in line with the body.'], ['Swinging the legs up', 'Raise and lower them under control.']],
  kin: [['Shoulder flexion', 'Arms from about in line with the body overhead to vertical over the chest (Campos 2014)', ['campos2014']], ['Hip flexion', 'Legs from nearly flat to vertical, about 90 degrees (clinical opinion)', []], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)', []], ['Bench position', 'Head at the end of the pad, glutes on the seat (clinical opinion)', []], ['Tempo', 'About 2 s each way (clinical opinion)', []]],
  sources: ['campos2014'],
  safety: { cautions: ['Low back pain: bend the knees or skip the leg raise.', 'Shoulder pain overhead: shorten the arc.'], modify: ['Bent-knee raise instead of straight legs.'], regressions: ['Dumbbell pullover with the feet on the floor.', 'Lying bent-knee raise.'], progressions: ['Heavier dumbbell.', 'Slower lowering (3 s).'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Dumbbell arcs over the chest' }],
  planted: [], still: ['pelvis'], measure: 'hipFlexion',
});
const meta = m;
const GRIP = 'end', OFF = [-7, 6.5, 0]; // player offset [toward fingers, out of palm, t]: the top plate sits against the palm with the
// fingers hooked over its face and the dumbbell hanging along the forearms; palms face each other so the plate is held between them
const ELBOW = 10, DIP = -14, HIP_X = 2, N = 7; // DIP < 0: the bottom stops a little above the line of the back (the drawn arm is shorter than the rig arm, so this keeps the plate clear of the head)
const { B, base, contacts, foot } = C.benchBase(0, { hipX: HIP_X });
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0), mid = F.mid;
const dTop = [0, 1, 0], dBot = V.norm(V.sub(F.u, V.scale(F.v, Math.tan(DIP * R.DEG)))); // overhead, a little below the back plane
const HEAD_RE = [/^(?!(head|hair|ear|jaw|nose|brow|eye))/]; // the dumbbell keeps 1.5 cm off the head shapes as it passes behind the head
function key(f, prev) {
  const d = C.slerpV(dTop, dBot, f);
  const p = clone(base); const e = r1(4 + 32 * f); p.ch.sc_r = { protract: r1(SC0.protract + 6 * (1 - f)), elevate: e }; // blades glide up as the arms go overhead
  const prevCh = prev && clone(prev.ch);
  const extra = (W, q) => {
    const db = C.dbAt(W, 'r', GRIP, OFF), rel = V.sub(db.c, mid), off = V.sub(rel, V.scale(d, V.dot(rel, d)));
    const palm = V.norm(Q.rot(W.wrist_r.q, [1, 0, 0]));
    const a2 = V.norm([db.ax[0], db.ax[1], 0]); // dumbbell along the arc direction in side view (it may lean in a little)
    return [db.c[2] * 3, ...off.map((v) => v * 2), ...V.sub(a2, d).map((v) => v * 15), db.ax[2] * 10, (V.dot(palm, V.scale(F.w, -1)) - 1) * 4, Math.max(0, C.dbBodyPen(W, db, HEAD_RE).depth + 1.5) * 4].concat(prev ? [(q.ch.wrist_r.pron - prevCh.wrist_r.pron) * 0.01, (q.ch.shoulder_r.axial - prevCh.shoulder_r.axial) * 0.01] : []);
  };
  const seeds = prev ? [{ shoulder_r: prevCh.shoulder_r, elbow_r: prevCh.elbow_r, wrist_r: prevCh.wrist_r }] : [{ shoulder_r: { plane: 90, elev: 90, axial: 0 }, elbow_r: { flex: ELBOW }, wrist_r: { pron: 0, flex: 0, dev: 0 } }, { shoulder_r: { plane: 80, elev: 90, axial: 30 }, elbow_r: { flex: ELBOW }, wrist_r: { pron: -30, flex: 0, dev: 0 } }, { shoulder_r: { plane: 100, elev: 90, axial: -30 }, elbow_r: { flex: ELBOW }, wrist_r: { pron: 30, flex: 0, dev: 0 } }];
  const q = C.solveArmDB(p, { c: null, ax: null, grip: GRIP, off: OFF, elbowFlex: ELBOW, seeds, extra: (W, q) => [...extra(W, q), (q.ch.shoulder_r.axial || 0) * 0.02, (q.ch.wrist_r.pron || 0) * 0.02], wristW: 0.03 });
  return q;
}
const { Q } = L;
const SC0 = C.SC;
const path = []; let prev = null;
for (let i = 0; i <= N; i++) { const q = key(i / N, prev); path.push({ f: 1 - i / N, pose: C.mirrorArm(C.strip(q)), cost: q.__cost }); prev = q; }
path.reverse(); // f: 0 bottom .. 1 top
// legs: straight, together, hovering (hip flexion HIP0) to vertical (HIP1); no leg contacts are used
const HIP0 = +(process.env.HIP0 ?? 6), HIP1 = 90, KNEE = 4;
const legs = (p, f) => { const q = clone(p); delete q.ik; const h = r1(HIP0 + (HIP1 - HIP0) * f); for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = { flex: h, abd: 3, rot: 0 }; q.ch[`knee_${s}`] = { flex: KNEE }; q.ch[`ankle_${s}`] = { dorsi: -20 }; } return q; };
const poses = {}, nm = [];
path.forEach((k, i) => { const f = i / N; poses[`k${i}`] = legs(k.pose, f); nm.push(`k${i}`); });
poses.hold = clone(poses[`k${N}`]);
const up = nm.slice(1).map((n, i) => ({ t: X.easeT(0.6, 2.2, (i + 1) / N), pose: n }));
const dn = nm.slice(0, N).reverse().map((n, i) => ({ t: X.easeT(2.6, 4.6, (i + 1) / N), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, { t: 0.6, pose: 'k0' }, ...up, { t: 2.4, pose: 'hold' }, { t: 2.6, pose: `k${N}` }, ...dn, { t: 5.2, pose: 'k0' }];
const ex = X.H.assemble(m, { contacts, poses, keyframes, props: [Object.assign({ id: 'bench', kind: 'bench' }, { center: B.prop.center, size: B.prop.size, backAngle: B.prop.backAngle, backLength: B.prop.backLength, backSide: B.prop.backSide }), { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: GRIP, offset: OFF } }] });
const both = [/^(hand|thumb|forearm)_[rl]$/];
let shR = [999, -999];
const flexOf = (W) => { const F2 = C.trunkFrame(W), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.atan2(V.dot(ua, F2.u), V.dot(ua, F2.v)) / R.DEG + 90; };
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: GRIP, off: OFF, skip: both }], probe: (W) => { const s = flexOf(W); shR = [Math.min(shR[0], s), Math.max(shR[1], s)]; } });
const Wt = L.fk(poses[`k${N}`], contacts), Wb = L.fk(poses.k0, contacts), dd = (v) => `≈${Math.round(v)}°`;
X.H.kin(ex, {
  'Shoulder flexion': [`${dd(flexOf(Wb))} (arms overhead, about in line with the body)`, `${dd(flexOf(Wt))} (arms over the chest)`],
  'Hip flexion': [`${HIP0}° (legs straight, heels hovering, feet ${r1(Math.min(Wb.toe_r.p[1], Wb.ankle_r.p[1]))} cm off the floor)`, `${HIP1}° (legs vertical)`],
  'Elbow flexion': [`${dd(C.elbowFlexOf(Wb))}`, 'Unchanged through the arc'],
  'Bench position': ['Along the bench, head at the end of the pad, glutes on the seat', 'Unchanged'],
  Tempo: ['Stretch 0.6 s', '1.6 s up, 0.4 s pause, 2 s down'],
});
const fails = [];
if (sw.dbBody > 0.5 || sw.dbBench > 0 || sw.dbFloor < 0) fails.push(`dumbbell collision ${JSON.stringify(sw)}`);
if (sw.bodyBench > 2.5) fails.push(`body into the bench ${sw.bodyBench}`);
X.H.finish(ex, m, { pad: 4, extra: { sw, shR: shR.map(r1), costs: path.map((k) => +k.cost.toFixed(3)) }, fails });
