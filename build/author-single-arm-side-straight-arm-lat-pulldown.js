// Single Arm Side Straight Arm Lat Pulldown: standing tall
// beside a cable tower with the pulley high up and out to the right, feet about hip width (planted leg contacts), knees
// soft, left hand on the hip. The right hand holds a D-handle (cable attachment 'handle') with the arm straight (elbow
// fixed at a soft 10 degrees), reaching up and out to the side toward the pulley. The straight arm sweeps down in the
// frontal plane, palm leading, until the hand is beside the thigh, the shoulder blade drawing down; then the arm rises back
// out to the side under control. The trunk stays upright (no side bend). authoredSide 'right' (the player mirrors it).
// Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'single-arm-side-straight-arm-lat-pulldown';
const meta = M.meta({
  id: ID, name: 'Single Arm Side Straight Arm Lat Pulldown', aliases: ['One-arm lateral straight-arm pulldown', 'Standing single-arm side pulldown', 'Cable straight-arm shoulder adduction'],
  ref: M.gv(14667, 'single-arm-side-straight-arm-lat-pulldown-male', 'Single Arm Side Straight Arm Lat Pulldown'),
  bodyPart: 'Back (lats)', secondary: ['Shoulders (rear deltoid)', 'Chest (lower pectoral)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder adduction in the frontal plane with a straight arm, scapular depression)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (high pulley)', 'D-handle'],
  muscles: { target: ['lats_r'], synergist: ['pec_r', 'post_deltoid_r', 'rhomboids_midtrap_r', 'triceps_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'glute_med*'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: pulls the arm down to the side (adduction).', pec_r: 'The lower chest helps adduct the arm.', post_deltoid_r: 'Helps adduct and steady the arm.', rhomboids_midtrap_r: 'Draw the shoulder blade down.', triceps_r: 'The long head helps adduct and keeps the elbow straight.', core: 'Braces the trunk.', obliques: 'Stop the trunk side bending toward the cable.', forearm_flexors_r: 'Grip the handle.', glute_med: 'Steady the pelvis.' },
  breathing: ['Breathe out as the arm sweeps down, breathe in as it rises.', 'About 1.3 s down, short pause, about 2 s up'],
  rx: ['2-4', '10-15 per side', '1.3-0.4-2-0.5 (down-pause-up-stretch, seconds)', '1-3 times a week', 'Add reps, then load'],
  sources: ['lehman2004'],
  phases: M.PULL([
    'Stand side-on to the high pulley, feet hip width, knees soft; hold the handle in the right hand with the arm straight, reaching up and out toward the pulley; left hand on the hip.',
    'Breathe out; set the shoulder blade down and sweep the straight arm down to the side, palm leading.',
    'Hand beside the thigh, shoulder down, trunk upright.',
    'Breathe in and let the arm rise back out to the side under control.',
    'Feel the stretch along the side of the trunk, then pull again.',
  ], { labels: ['Arm up and out', 'Sweep down', 'Hand at the thigh', 'Rise under control', 'Stretch'] }),
  mistakes: [['Bending the elbow', 'Keep the arm straight; only the shoulder moves.'], ['Side bending toward the pulley', 'Keep the trunk upright and the hips level.'], ['Shrugging as the arm rises', 'Keep the shoulder down.'], ['Swinging the arm down', 'Sweep down under control and pause.']],
  kin: [['Shoulder abduction', 'From about 150 degrees down to the arm beside the body (clinical opinion)'], ['Elbow flexion', 'Straight and still (clinical opinion)'], ['Trunk', 'Upright, no side bend (clinical opinion)'], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain at the top of the arc: start lower.'], modify: ['Start with the arm at shoulder height for a shorter arc.'], regressions: ['Band version.', 'Lighter load.'], progressions: ['Pause 1 s at the thigh.', 'Slower 3 s rise.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Straight arm sweeps down to the side' }],
});

const ENV = (k, v) => +(process.env[k] ?? v);
const FLEX = 10, E0 = ENV('E0', 145), E1 = ENV('E1', 14), PL = 8;
const st = F.standing({ stance: 12, knee: 6 }), contacts = st.contacts;
let base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -2 };
base = B.leftHandOnHip(base);
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: 2, elevate: r1(18 - 24 * k) }; return p; };
const R0 = L.reach(FLEX) + 7.2;
const dirAt = (k) => B.armDir(PL, E0 + (E1 - E0) * k);
const gripAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(dirAt(k), R0));
// palm leading the motion (facing down / in across the arc)
const palmAt = (f, k) => { const e = (E0 + (E1 - E0) * k) * Math.PI / 180, p = PL * Math.PI / 180; return V.norm([-Math.cos(e) * Math.sin(p), -Math.sin(e), -Math.cos(e) * Math.cos(p)]); };
const { poses, err, names } = X.pullKeys2({ reverse: false, mirror: false, N: 10,
  contacts, trunkAt, guess: { plane: PL, elev: E0, axial: 0, pron: 90, flex: FLEX }, flexAt: () => FLEX,
  gripAt, palmAt, wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
const Ws = L.fk(poses.start, contacts), g0 = EQ.gripPoint(Ws, 'r').p, S = Ws.shoulder_r.p;
const ANCHOR = V.add(g0, V.scale(V.norm(V.sub(g0, S)), (225 - g0[1]) / V.norm(V.sub(g0, S))[1])).map(r1);
ex.props = [EQ.cableTower(ANCHOR, { offset: [0, 10], height: 235 }), M.handle(ANCHOR)];
let hb = { d: 1e9 }, elb = [1e9, -1e9];
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'rootTravel', probe: (W) => {
  const c = M.gripClear(W, 'r', ['thigh_r', 'quad_r', 'buttock_r', 'pelvis', 'head', 'ear_r']); if (c.d < hb.d) hb = c;
  const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)];
} });
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (elb[1] - elb[0] > 3) fail(`elbow angle changes ${elb.map(r1)}`);

const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
set('Shoulder abduction', 'setup', `${d(abd(Wt))} (up and out toward the pulley)`); set('Shoulder abduction', 'peak', `${d(abd(Wb))} (hand beside the thigh)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Trunk', 'setup', 'Upright, left hand on the hip'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.3 s down, 0.4 s hold, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} elbow ${elb.map(r1)}`);
