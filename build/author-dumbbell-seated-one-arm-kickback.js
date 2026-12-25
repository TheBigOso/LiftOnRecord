// Dumbbell Seated One Arm Kickback.
// Sitting on the end of a flat 45 cm bench, feet flat, leaning well forward from the hips with a long back.
// The right upper arm is held back along the side of the trunk, elbow bent about 90 degrees with the dumbbell hanging
// below it, palm facing in; only the elbow moves: straighten back, squeeze, lower slowly. The left hand rests on the left
// thigh near the knee for support. Authored right. Copied from the seated (two-arm) kickback author.
const B8 = require('./families/b8-44');
const meta = B8.meta({
  id: 'dumbbell-seated-one-arm-kickback', name: 'Dumbbell Seated One Arm Kickback', url: '',
  aliases: ['Seated single-arm triceps kickback', 'One-arm bench-seated kickback', 'Seated bent-over one-arm kickback'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Rear deltoid (holds the arm back)'], equipment: ['Dumbbell', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow extension)', plane: 'Sagittal',
  muscles: { target: ['triceps_r'], synergist: ['post_deltoid_r'], stabilizer: ['lats_r', 'forearm_flexors_r', 'spinal_extensors_r', 'spinal_extensors_l', 'core'] },
  notes: { triceps_r: 'Prime mover: straightens the elbow against the dumbbell; the load peaks with the arm straight back (Boehler 2011 found high triceps activity in the kickback).', post_deltoid_r: 'Holds the upper arm back along the trunk.', lats_r: 'Help hold the upper arm back.', forearm_flexors_r: 'Grip the dumbbell.', spinal_extensors_r: 'Hold the long, forward-leaning back.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as the arm straightens, breathe in as it bends.', 'About 1 s back, short squeeze, about 1.8 s down'],
  rx: ['2-3 each arm', '10-15', '1.8-0.7-1-0.5 (down-pause-out-squeeze, seconds)', '1-2 times a week', 'Add reps, then the smallest weight step'],
  phases: [['setup', 'Lean forward, elbow bent', 0, 0.6, 'natural', 0.2, 'Sit on the end of a bench, feet flat, and lean forward with a long back; left hand on the left knee. Hold the right upper arm back along the side, elbow bent about 90 degrees, dumbbell hanging below it, palm in.'],
    ['extend', 'Straighten back', 0.6, 1.6, 'exhale', 1, 'Breathe out and straighten the elbow, swinging the dumbbell back until the arm is straight; the upper arm stays still.'],
    ['squeeze', 'Squeeze', 1.6, 2.1, 'hold', 0.9, 'Squeeze the triceps with the arm straight back.'],
    ['lower', 'Lower slowly', 2.1, 3.9, 'inhale', 0.5, 'Breathe in and bend the elbow slowly back to 90 degrees.'],
    ['reset', 'Elbow bent', 3.9, 4.6, 'natural', 0.2, 'Short pause; finish the set, then switch arms.']],
  mistakes: [['Letting the upper arm drop as the elbow bends', 'Keep the elbow up at back level the whole set.'], ['Swinging the dumbbell', 'Slow lowering; use a lighter dumbbell.'], ['Rounding the back', 'Lean from the hips with a long back.']],
  kin: [['Elbow flexion', 'From about 90 degrees to straight (clinical opinion)'], ['Upper arm to trunk', 'Upper arm held back along the trunk, still (clinical opinion)'], ['Trunk lean', 'Leaning well forward from the hips (clinical opinion)'], ['Dumbbell clearance', 'Dumbbell clear of the thigh and the bench (clinical opinion)'], ['Tempo', 'About 1 s out, 1.8 s back (clinical opinion; Boehler 2011 measured kickback EMG)', ['boehler2011']]],
  sources: ['boehler2011'],
  safety: { cautions: ['Keep the back long; support the trunk with the free hand on the knee.'], modify: ['Elbow pain: lighter dumbbell, smaller range.'], regressions: ['Lighter dumbbell.', 'Band kickback.'], progressions: ['Pause 2 s with the arm straight.', 'Slower 3 s lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['pelvis'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Forearm swings back to straight' }],
});
meta.props = [{ id: 'dbR', kind: 'dumbbell', size: [28, 11, 11], attach: { joint: 'wrist_r', grip: 'handle' } }];
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const K = require('./families/b4-shoulders3');
const DBF = require('./families/dumbbell');
const G = require('./families/b6-06');
const ID = meta.exercise.id;

const LEAN = +(process.env.LEAN || 50), UP = +(process.env.UP || 18), OUT = +(process.env.OUT || 0.26);
const SZ = { length: meta.props[0].size[0], diameter: meta.props[0].size[1] };
const s0 = K.seatedFlat({ lean: -LEAN, hipFlex: 88 + LEAN, stance: +(process.env.ST || 10), footAhead: +(process.env.FA || 12) });
const contacts = s0.contacts;
let base = clone(s0.pose);
base.ch.spine_l5 = { rot: 0, flex: 12, latFlex: 0 }; base.ch.spine_t12 = { rot: 0, flex: 8, latFlex: 0 }; base.ch.spine_t6 = { rot: 0, flex: 4, latFlex: 0 };
base.ch.neck_c7 = { rot: 0, flex: -10 }; base.ch.head_c1 = { rot: 0, flex: -8 };
base.ch.sc_r = { protract: -4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
// Upper arm: along the trunk toward the hips, tipped UP degrees toward the back and a little out to the side
const W0 = L.fk(base, contacts);
const down = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p));            // trunk axis, pointing to the hips
const back = V.norm(V.sub([0, 1, 0], V.scale(down, V.dot([0, 1, 0], down)))); // perpendicular to the trunk, toward the back (up)
const u = Math.PI / 180 * UP;
const uaDir = V.norm(V.add(V.add(V.scale(down, Math.cos(u)), V.scale(back, Math.sin(u))), [0, 0, OUT]));
const ua = G.upperArm(base, 'r', uaDir, [0, -1, 0], [[0, 10, 0], [90, 10, 0], [-60, 20, 0], [0, 20, 90], [0, 20, -90]]);
base.ch.shoulder_r = ua.ch; base.ch.elbow_r = { flex: 90 };
{ const W = L.fk(base), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(base, 'r', fa, [0, 0, -1]); base.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 }; }
function LEFT_HAND() {
  const C = require('./families/b3-curls'), F4 = require('./families/b4-forearms'), { Q } = L;
  const W0 = L.fk(base, contacts), tgt = V.add(W0.knee_l.p, [+(process.env.KX ?? 8), +(process.env.KY ?? 4), -2]), ax = V.norm(V.sub(W0.knee_l.p, W0.hip_l.p)), up = V.norm(V.sub([0, 1, 0], V.scale(ax, ax[1])));
  C.setArm(base, 'l', { plane: 60, elev: 50, axial: 0, flex: 20, pron: 120 });
  const paths = ['ch.shoulder_l.plane', 'ch.shoulder_l.elev', 'ch.shoulder_l.axial', 'ch.elbow_l.flex', 'ch.wrist_l.pron', 'ch.wrist_l.flex', 'ch.wrist_l.dev'];
  const objs = [(W) => V.sub(W.wrist_l.p, tgt).map((v) => v * 3), (W) => V.sub(C.palmDir(W, 'l'), V.norm([-1, -0.6, 0])).map((v) => v * 3),
    (W, q) => [q.ch.wrist_l.flex * 0.05, q.ch.wrist_l.dev * 0.05, q.ch.shoulder_l.axial * 0.01, Math.max(0, q.ch.wrist_l.flex - 70) * 3, Math.min(0, q.ch.wrist_l.flex + 85) * 3, Math.max(0, Math.abs(q.ch.wrist_l.dev) - 18) * 3, Math.min(0, q.ch.shoulder_l.plane + 58) * 3, Math.max(0, q.ch.elbow_l.flex - 140) * 3, Math.min(0, q.ch.shoulder_l.elev - 3) * 3]];
  base = L.solvePose(base, paths, objs, { iters: 500, contacts }).pose;
  console.log('  left hand err', +V.len(V.sub(L.fk(base, contacts).wrist_l.p, tgt)).toFixed(2));
}
LEFT_HAND();
const armAt = (flex) => { const q = clone(base); q.ch.elbow_r = { flex: r1(flex) }; return q; };
const BOT = +(process.env.BOT || 92), TOP = 4;
const poses = { bent: armAt(BOT), straight: armAt(TOP), squeeze: armAt(TOP - 1.5) };
const keyframes = [{ t: 0, pose: 'bent' }, { t: 0.6, pose: 'bent' }, { t: 1.6, pose: 'straight' }, { t: 1.85, pose: 'squeeze' }, { t: 2.1, pose: 'straight' }, { t: 3.9, pose: 'bent' }, { t: 4.6, pose: 'bent' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [s0.bench.prop, ...ex.props];
const bb = s0.bench.prop, benchBox = { center: [bb.center[0] - 40, 0, 0], size: [120, bb.size[1], 30] };

const BODY = /^(ribcage|abdomen|pelvis|buttock_[rl]|thigh_[rl]|quad_[rl]|chest|pecs_[rl]|knee_[rl]|shank_[rl]|calf_[rl])$/;
const pr = { body: 1e9, bench: 1e9, floor: 1e9, onBench: 1e9 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, _p, t) => {
  for (const s of ['r']) {
    const b = T.dumbbellBody(W, s, 'handle', BODY, SZ); if (b.d < pr.body) { pr.body = b.d; pr.bodyId = b.id; pr.bodyAt = +t.toFixed(2); }
    pr.bench = Math.min(pr.bench, DBF.dumbbellBoxClearance(W, s, benchBox, 'handle', SZ)); pr.floor = Math.min(pr.floor, DBF.dumbbellMinY(W, s, 'handle', SZ));
  }
} });
const Wb = L.fk(poses.bent, contacts), Ws = L.fk(poses.straight, contacts);
const trunkFromV = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const uaTrunk = V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), V.sub(Wb.pelvis.p, Wb.neck_c7.p));
const set = H.setKin(ex), d = G.deg;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wb, 'r'))} (forearm hanging)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Ws, 'r'))} (arm straight back)`);
set('Upper arm to trunk', 'setup', `${d(uaTrunk)} from the trunk line, elbows at back level`); set('Upper arm to trunk', 'peak', 'Unchanged (shoulder channels constant)');
set('Trunk lean', 'setup', `${d(trunkFromV(Wb))} forward from vertical (pelvis to C7), hips ${d(base.ch.hip_r.flex)}`); set('Trunk lean', 'peak', 'Unchanged');
set('Dumbbell clearance', 'setup', 'Dumbbells under the elbows'); set('Dumbbell clearance', 'peak', `${r1(pr.body)} cm from the body at the closest (rig shapes), ${r1(pr.bench)} cm from the bench`);
set('Tempo', 'setup', 'Elbows bent 0.6 s'); set('Tempo', 'peak', '1.0 s out, 0.5 s squeeze, 1.8 s back, 0.7 s reset');
B8.M.setMeasure(ex, 'trunkFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  trunk ${r1(trunkFromV(Wb))} shoulder ${JSON.stringify(ua.ch)} cost ${ua.cost.toExponential(1)} err ${ua.err} wrist ${JSON.stringify(base.ch.wrist_r)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
G.fail(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below floor', pr.body < 0.5 && `dumbbell in the body ${pr.body}`, pr.bench < 0 && 'dumbbell in the bench', pr.floor < 0 && 'dumbbell below floor', ...G.limits(poses)]);
