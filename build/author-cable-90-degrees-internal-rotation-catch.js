// Cable 90 degrees Internal Rotation Catch: standing tall
// with the back to a cable tower, feet about hip width (planted leg contacts), knees soft, left hand on the hip. The right
// arm is held out to the side at shoulder height (upper arm about 10 degrees forward of the frontal plane, elbow bent 90
// degrees) holding a D-handle on the cable from a pulley behind at about head height, which pulls the forearm back into
// external rotation (forearm pointing up). From there the shoulder rotates in quickly, the forearm dropping forward to
// level, and the hand is "caught" and held there; then the forearm returns slowly to pointing up (the eccentric part).
// The elbow stays at shoulder height, out to the side, through the whole rep. A 90/90 internal-rotation drill for the
// pectoral and the internal rotators. authoredSide 'right' (the player mirrors it). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-90-degrees-internal-rotation-catch';
const meta = M.meta({
  id: ID, name: 'Cable 90 degrees Internal Rotation Catch', aliases: ['Cable 90/90 internal rotation', 'Standing cable internal rotation at 90 degrees abduction', 'Cable shoulder internal rotation catch'],
  ref: M.gv(23110, 'cable-90-degrees-internal-rotation-catch-male', 'Cable 90 degrees Internal Rotation Catch'),
  bodyPart: 'Chest (pectoral) and shoulders (internal rotators)', secondary: ['Back (lats)', 'Shoulders (front deltoid)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder internal rotation at 90 degrees of abduction)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (pulley at about head height)', 'D-handle'],
  muscles: { target: ['pec_r', 'lats_r'], synergist: ['ant_deltoid_r'], stabilizer: ['infraspinatus_r', 'lat_deltoid_r', 'serratus_r', 'rhomboids_midtrap_r', 'core', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Rotates the arm in (internal rotation) with the arm out at shoulder height.', lats_r: 'Rotates the arm in.', ant_deltoid_r: 'Helps rotate the arm in.', infraspinatus_r: 'Brakes the return into external rotation (eccentric) and centres the shoulder.', lat_deltoid_r: 'Holds the arm out at shoulder height.', serratus_r: 'Steadies the shoulder blade.', rhomboids_midtrap_r: 'Steady the shoulder blade.', core: 'Holds the trunk still.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as you rotate in, breathe in on the slow return.', 'Quick rotation in (about 0.6 s), a 0.6 s hold, about 2 s back'],
  rx: ['2-3', '8-12 per side', '0.6-0.6-2-0.6 (in-hold-back-pause, seconds)', '2-3 times a week (shoulder preparation, throwing athletes)', 'Faster catch with the same control, then a little more load'],
  sources: ['oyama2010', 'impinge2014'],
  phases: M.PULL([
    'Stand with your back to the pulley, left hand on the hip; right arm out at shoulder height, elbow bent 90 degrees, forearm pointing up, the cable pulling it back.',
    'Breathe out; rotate the shoulder in quickly so the forearm drops forward to level.',
    'Catch and hold the forearm level, elbow still at shoulder height.',
    'Breathe in and let the forearm rotate back up slowly against the cable.',
    'Pause with the forearm pointing up, shoulder blade set, then rotate in again.',
  ], { t: [0.6, 0.6, 0.6, 2.0, 0.6], labels: ['Forearm up (90/90)', 'Rotate in', 'Catch', 'Slow return', 'Pause'], effort: [0.35, 1, 0.8, 0.7, 0.35] }),
  mistakes: [['Dropping the elbow below shoulder height', 'Keep the upper arm level and out to the side.'], ['Moving the elbow forward and back', 'Only the forearm moves; the elbow stays put.'], ['Letting the cable snap the arm back', 'Return slowly; the slow return is the point.'], ['Arching the low back', 'Brace the trunk and keep the ribs down.']],
  kin: [['Shoulder rotation', 'From about 80-90 degrees of external rotation to neutral (forearm level) at 90 degrees of abduction (clinical opinion)'], ['Elbow flexion', 'Fixed at about 90 degrees (clinical opinion)'], ['Shoulder abduction', 'Upper arm level, out to the side (clinical opinion)'], ['Tempo', 'Quick rotation in, slow return (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder instability or pain at the front of the shoulder in the 90/90 position: skip it or start with the arm lower (shoulder impingement is common in recreational weight trainers, J Strength Cond Res 2014).', 'Use a light load; this is control work, not a strength lift.'], modify: ['Start with the upper arm at 45 degrees of abduction.'], regressions: ['Band version.', 'Slower rotation in.'], progressions: ['Faster catch.', 'Kneeling version.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.2, label: 'Forearm rotates forward' }],
});

const ENV = (k, v) => +(process.env[k] ?? v);
const FLEX = 90, PLANE = 10;
const st = F.standing({ stance: 14, knee: 8 }), contacts = st.contacts;
let base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -2 };
base = B.leftHandOnHip(base);
base.ch.sc_r = { protract: 2, elevate: 2 };
const trunkAt = () => clone(base);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const UAD = B.armDir(PLANE, 90), E = V.add(S, V.scale(UAD, L.UA));
// elbow-to-grip distance with the elbow at 90 degrees (from a test pose)
const t0 = C.armR(base, contacts, { flex: FLEX, elbow: E, wElbow: 5, palm: [1, 0, 0], guess: { plane: PLANE, elev: 90, axial: 80, pron: 90, flex: FLEX } });
const RF = V.len(V.sub(EQ.gripPoint(L.fk(t0, contacts), 'r').p, L.fk(t0, contacts).elbow_r.p));
// forearm direction: up (external rotation) to forward and level, square to the upper arm
const FWD = V.norm(V.sub([1, 0, 0], V.scale(UAD, UAD[0])));
const ang0 = 0, ang1 = ENV('A1', 88);
const fdir = (k) => { const a = (ang0 + (ang1 - ang0) * k) * Math.PI / 180; return V.norm(V.add(V.scale([0, 1, 0], Math.cos(a)), V.scale(FWD, Math.sin(a)))); };
const tang = (k) => { const a = (ang0 + (ang1 - ang0) * k) * Math.PI / 180; return V.norm(V.add(V.scale([0, 1, 0], -Math.sin(a)), V.scale(FWD, Math.cos(a)))); };
const gripAt = (f, k) => V.add(E, V.scale(fdir(k), RF));
const { poses, err, names } = X.pullKeys2({ reverse: false, mirror: false, N: 10,
  contacts, trunkAt, guess: { plane: PLANE, elev: 90, axial: 80, pron: 90, flex: FLEX }, flexAt: () => FLEX,
  gripAt, elbowAt: () => E, wElbowAt: () => 4, palmAt: (f, k) => tang(k), wPalm: 2, wAxial: 0.002,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
const g0 = EQ.gripPoint(L.fk(poses.start, contacts), 'r').p;
const ANCHOR = [r1(g0[0] - ENV('AB', 75)), r1(g0[1] + 5), r1(g0[2] + 4)];
ex.props = [EQ.cableTower(ANCHOR, { offset: [-10, 0], height: Math.max(215, ANCHOR[1] + 15) }), M.handle(ANCHOR)];
let hb = { d: 1e9 }, elbowDrift = 0;
const Es = L.fk(poses.start, contacts).elbow_r.p;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'rootTravel', probe: (W) => {
  const c = M.gripClear(W, 'r', ['head', 'ear_r', 'chest', 'pecs_r']); if (c.d < hb.d) hb = c;
  elbowDrift = Math.max(elbowDrift, V.len(V.sub(W.elbow_r.p, Es)));
} });
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (elbowDrift > 3) fail(`elbow moves ${elbowDrift.toFixed(2)} cm`);

const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
const fa = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
set('Shoulder rotation', 'setup', `Forearm ${d(fa(Wt))} from vertical (externally rotated, pointing up)`); set('Shoulder rotation', 'peak', `Forearm ${d(fa(Wb))} from vertical (about level, forward)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))}`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Shoulder abduction', 'setup', `Upper arm ${d(B.armTrunk(Wt))} from the trunk, ${PLANE} degrees forward of the frontal plane`); set('Shoulder abduction', 'peak', `Unchanged (elbow moves at most ${r1(elbowDrift)} cm)`);
set('Tempo', 'setup', 'Pause 0.6 s with the forearm up'); set('Tempo', 'peak', '0.6 s in, 0.6 s catch, 2 s back');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)} RF ${RF.toFixed(1)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} elbowDrift ${elbowDrift.toFixed(2)}`);
