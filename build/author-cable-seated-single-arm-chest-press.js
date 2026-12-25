// Cable Seated Single Arm Chest Press: sitting tall on the
// end of a flat bench with the back to a cable tower (no back support), feet flat in front (planted leg contacts). The
// right hand holds a D-handle (pronated) on the cable from a pulley at about shoulder height behind and out to the right;
// the left hand rests on the left thigh. From the handle beside the chest (elbow back and out about 50 degrees from the
// trunk) the arm presses forward and slightly in until it is extended in front of the chest, pauses, then returns under
// control. The trunk stays square (resisting the turn toward the cable). authoredSide 'right' (the player mirrors it).
// Seat and press path as author-cable-seated-chest-press.js (b4-shoulders3 seatedFlat, b5-cablepush pressPath); family
// b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const B = require('./families/b5-cablepull');
const P = require('./families/b5-cablepush');
const M = require('./families/b7-04');

const ID = 'cable-seated-single-arm-chest-press';
const meta = M.meta({
  id: ID, name: 'Cable Seated Single Arm Chest Press', aliases: ['Seated one-arm cable chest press', 'Single-arm seated cable press', 'Unilateral seated cable press'],
  ref: M.gv(18692, 'cable-seated-single-arm-chest-press-male', 'Cable Seated Single Arm Chest Press'),
  bodyPart: 'Chest', secondary: ['Upper arms (triceps)', 'Shoulders (front deltoid)'], difficulty: 'Beginner', mechanics: 'Compound (shoulder horizontal adduction and flexion, elbow extension)', plane: 'Transverse',
  laterality: 'Unilateral', side: 'right', equipment: ['Cable machine (pulley at shoulder height)', 'D-handle', 'Flat bench'],
  muscles: { target: ['pec_r'], synergist: ['triceps_r', 'ant_deltoid_r'], stabilizer: ['serratus_r', 'core', 'obliques*', 'forearm_flexors_r', 'spinal_extensors*'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover: presses the arm forward and in.', triceps_r: 'Straighten the elbow.', ant_deltoid_r: 'Helps bring the arm forward.', serratus_r: 'Reaches the shoulder blade forward at the end of the press.', core: 'Holds the seated trunk tall.', obliques: 'Stop the trunk turning toward the cable (one-sided load; Saeterbakken 2012 found more core work in one-arm presses).', forearm_flexors_r: 'Grip the handle.', spinal_extensors: 'Keep the back tall without support.' },
  breathing: ['Breathe out as you press, breathe in as the handle returns.', 'About 1.2 s press, short pause, about 2 s back'],
  rx: ['3', '8-12 per side', '1.2-0.4-2-0.5 (press-pause-return-stretch, seconds)', '1-2 times a week', 'Add reps, then load'],
  sources: ['saeterbakken2012', 'welsch2005'],
  phases: M.PULL([
    'Sit tall on the end of the bench with your back to the pulley, feet flat; handle in the right hand beside the chest, elbow back and out, left hand on the thigh.',
    'Breathe out; press the handle forward and slightly in until the arm is extended in front of the chest.',
    'Arm extended, chest square, shoulder blade slightly forward.',
    'Breathe in and let the handle come back beside the chest under control.',
    'Feel the stretch across the chest, then press again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], ids: ['setup', 'press', 'lockout', 'return', 'reset'], labels: ['Handle at the chest', 'Press', 'Arm extended', 'Return under control', 'Stretch'] }),
  mistakes: [['Turning the trunk toward the cable', 'Keep the chest square; brace against the twist.'], ['Flaring the elbow straight out to the side', 'Keep it about 45-60 degrees from the trunk.'], ['Leaning back on the press', 'Sit tall, ribs down.'], ['Locking the elbow hard', 'Stop just short of a hard lockout.']],
  kin: [['Elbow flexion', 'From about 90-110 degrees at the chest to nearly straight (clinical opinion)'], ['Elbow flare', 'About 45-60 degrees from the trunk at the chest (clinical opinion)'], ['Trunk', 'Tall and square; one-arm pressing raises core muscle activity (Saeterbakken 2012)', ['saeterbakken2012']], ['Tempo', 'Controlled, about 1 s press and 2 s back (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain at the front with the handle back: shorten the range.'], modify: ['Smaller range at the chest.'], regressions: ['Both arms (cable seated chest press).', 'Lighter load.'], progressions: ['Standing single-arm press.', 'Pause 1 s at the chest.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Handle presses forward' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const sf = K.seatedFlat({ seatH: 45, stance: 18, hipFlex: 88 }), contacts = sf.contacts;
let base = clone(sf.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = { protract: 0, elevate: 0 };
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -2 };
// left hand on the left thigh (solved on the right thigh of the symmetric pose, copied)
const Wq = L.fk(base, contacts), thighPt = V.add(V.lerp(Wq.hip_r.p, Wq.knee_r.p, 0.6), [0, 10, 0]);
const rest = C.armR(base, contacts, { grip: thighPt, palm: [0, -1, 0], guess: { plane: 60, elev: 30, axial: 0, pron: 170, flex: 40 } });
const restErr = rest.__err; delete rest.__err;
base = M.leftFrom(base, rest); base.ch.sc_l = { protract: 0, elevate: 0 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const ANCHOR = [r1(S[0] + ENV('AX', -45)), r1(S[1] + ENV('AY', 6)), ENV('AZ', 60)];
const G0 = [r1(S[0] + 23), r1(S[1] - 8), r1(S[2] + 10)], G1 = [r1(S[0] + 55.5), r1(S[1] - 4), ENV('G1Z', 10)];
const path = P.pressPath(base, contacts, { G0, G1, n: 8 });
const poses = {}, names = [], N = path.length - 1;
path.forEach((k, i) => { const nm = i === 0 ? 'start' : i === N ? 'end' : `k${i}`; poses[nm] = M.rightFrom(base, P.strip(k.pose)); names.push(nm); });
poses.startHold = clone(poses.start); poses.endHold = clone(poses.end);
const keyframes = B.pullFrames(meta, names, { go: 'press', hold: 'lockout', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [sf.bench.prop, EQ.cableTower(ANCHOR, { offset: [-8, 10] }), M.handle(ANCHOR)];
let hb = { d: 1e9 }, benchHit = false;
const bp = sf.bench.prop, bx = [bp.center[0] - bp.size[0] / 2, bp.center[0] + bp.size[0] / 2], bz = bp.size[2] / 2;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'hipFlexion', probe: (W) => {
  const c = M.gripClear(W, 'r', ['chest', 'pecs_r', 'ribcage', 'head', 'jaw']); if (c.d < hb.d) hb = c;
  const g = EQ.gripPoint(W, 'r').p; for (let k = 0; k <= 20; k++) { const p = V.add(ANCHOR, V.scale(V.sub(g, ANCHOR), k / 20)); if (p[0] > bx[0] && p[0] < bx[1] && Math.abs(p[2]) < bz && p[1] < sf.bench.top) benchHit = true; }
} });
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (benchHit) fail('cable through the bench');
if (restErr.grip > 1.5) fail(`left hand ${restErr.grip} cm off the thigh`);
const seatGap = Math.min(H.bottomOf(W0, 'buttock_r'), H.bottomOf(W0, 'thigh_r')) - sf.bench.top;
if (Math.abs(seatGap) > 1) fail(`seat gap ${seatGap}`);

const Wb = L.fk(poses.start, contacts), Wt = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} (handle beside the chest)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} (extended)`);
set('Elbow flare', 'setup', `Upper arm ${d(CH.elbowFlare(Wb))} out from the trunk`); set('Elbow flare', 'peak', 'Arm in front of the chest');
set('Trunk', 'setup', `${P.leanText(Wb)}, left hand on the thigh`); set('Trunk', 'peak', 'Unchanged, square');
set('Tempo', 'setup', 'Stretch 0.5 s at the chest'); set('Tempo', 'peak', '1.2 s press, 0.4 s pause, 2 s back');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  worst grip ${path.worstGrip} rest ${JSON.stringify(restErr)} anchor ${ANCHOR} seat ${r1(seatGap)}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)}`);
