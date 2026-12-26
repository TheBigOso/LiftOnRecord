// Resistance Band Kneeling Cross Body Single Straight Arm Supinated Pulldown:
// tall kneeling facing a rack, both knees on the floor about hip width, toes tucked, hips over the
// knees (planted leg contacts, b5-cablepush tallKneel), left hand on the hip. Kneeling version of
// author-resistance-band-cross-body-single-straight-arm-supinated-pulldown.js (the band anchor sits lower).
// The band is looped round the left rack upright high up, in front and to the left. The right hand holds it underhand
// (supinated: palm turned up, away from the line of pull), the arm straight (elbow fixed at a soft 10 degrees) reaching
// up and across the body toward the anchor. The straight arm sweeps diagonally down across the front of the body to
// beside the right thigh, the shoulder blade drawing down; then it rises back across under control. The trunk stays square
// (no twist). authoredSide 'right' (the player mirrors it). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const B5 = require('./families/b5-bandpush');
const BP = require('./families/b5-bandpull');
const G6 = require('./families/b6-10');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'resistance-band-kneeling-cross-body-single-straight-arm-supinated-pulldown';
const P = require('./families/b5-cablepush');
const meta = M.meta({
  id: ID, name: 'Resistance Band Kneeling Cross Body Single Straight Arm Supinated Pulldown', aliases: ['Kneeling band one-arm diagonal straight-arm pulldown', 'Tall-kneeling cross-body band lat sweep, underhand', 'Kneeling single-arm supinated band pulldown'],
  ref: M.gv(16149, 'resistance-band-kneeling-cross-body-single-straight-arm-supinated-pulldown-male', 'Resistance Band Kneeling Cross Body Single Straight Arm Supinated Pulldown'),
  bodyPart: 'Back (lats)', secondary: ['Upper arms (triceps long head)', 'Chest (lower pectoral)'], difficulty: 'Beginner',
  mechanics: 'Isolation (diagonal shoulder extension and adduction with a straight arm, scapular depression)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  equipment: ['Resistance band', 'Rack upright or high anchor'],
  muscles: { target: ['lats_r'], synergist: ['triceps_r', 'post_deltoid_r', 'pec_r', 'rhomboids_midtrap_r', 'biceps_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'glute_max*'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: sweeps the straight arm down and out across the body.', triceps_r: 'The long head helps extend the shoulder and keeps the elbow straight.', post_deltoid_r: 'Helps draw the arm down and back.', pec_r: 'The lower chest helps early in the diagonal.', rhomboids_midtrap_r: 'Set the shoulder blade down.', biceps_r: 'Holds the forearm turned up (supinated).', core: 'Holds the trunk square.', obliques: 'Stop the trunk twisting toward the band.', forearm_flexors_r: 'Grip the band.', glute_max: 'Hold the hips tall over the knees.' },
  breathing: ['Breathe out as the arm sweeps down, breathe in as it rises.', 'About 1.2 s down, short pause, about 2 s up'],
  rx: ['2-3', '12-15 per side', '1.2-0.4-2-0.5 (down-pause-up-stretch, seconds)', '1-3 times a week', 'Heavier band, then a pause at the thigh'],
  sources: ['andersen2010'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Check the band for nicks and anchor it securely; a snapping band can hit the face.'], modify: ['Shoulder discomfort at the top: anchor the band lower.'], regressions: ['Lighter band.'], progressions: ['Heavier band.', 'Cable version.'] },
  phases: M.PULL([
    'Kneel tall facing the rack, knees hip width, toes tucked, hips over the knees, left hand on the hip; hold the band in the right hand with the palm turned up, arm straight, reaching up and across toward the anchor.',
    'Breathe out; set the shoulder blade down and sweep the straight arm down across the body to beside the right thigh.',
    'Hand beside the thigh, shoulder down, chest square.',
    'Breathe in and let the arm rise back up and across under control.',
    'Feel the stretch along the side of the trunk, then sweep down again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], labels: ['Arm up and across', 'Sweep down', 'Hand at the thigh', 'Rise across', 'Stretch'] }),
  mistakes: [['Twisting the trunk to pull', 'Keep the chest square to the front.'], ['Sitting back toward the heels', 'Squeeze the glutes and keep the hips over the knees.'], ['Bending the elbow', 'Keep the arm straight.'], ['Letting the palm turn down', 'Keep the forearm turned up the whole way.'], ['Shrugging as the arm rises', 'Keep the shoulder down.']],
  kin: [['Arm path', 'Diagonal: from up and across the body to beside the thigh (clinical opinion)'], ['Elbow flexion', 'Soft and fixed (clinical opinion)'], ['Grip', 'Supinated (palm up) (clinical opinion)'], ['Band', 'Elastic resistance rises as the band stretches (Andersen 2010)', ['andersen2010']]],
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Diagonal sweep across the body' }],
});

const ENV = (k, v) => +(process.env[k] ?? v);
const FLEX = 10;
const st = P.tallKneel({ toePitch: 78 }), contacts = st.contacts;
let base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
base = B.leftHandOnHip(base);
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: r1(10 - 10 * k), elevate: r1(16 - 22 * k) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p;
const RK = G6.rackAt({ x: r1(S0[0] + ENV('AX', 75)), z: ENV('AZ', -45), y: ENV('AY', 150) }), ANCHOR = RK.anchor;
const R0 = L.reach(FLEX) + 7.2;
const dA = V.norm(V.sub(ANCHOR, S0)), dB = V.norm([ENV('BX', 0.3), -0.94, ENV('BZ', 0.16)]);
const dirAt = (k) => BP.slerp(dA, dB, k);
const gripAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(dirAt(k), R0));
// palm turned away from the line of the sweep (supinated): minus the sweep tangent
const palmAt = (f, k) => { const a = dirAt(Math.min(1, k + 0.01)), b = dirAt(Math.max(0, k - 0.01)), d = dirAt(k), t = V.norm(V.sub(a, b)); return V.norm(V.sub(V.scale(t, -1), V.scale(d, -V.dot(t, d)))); };
const { poses, err, names } = X.pullKeys2({ reverse: true, mirror: false, N: 10,
  contacts, trunkAt, guess: { plane: 40, elev: 20, axial: 40, pron: 0, flex: FLEX }, flexAt: () => FLEX,
  gripAt, palmAt, wPalm: 2, wAxial: 0.01,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [RK.rack, ...B5.bandProps({ anchor: ANCHOR, sides: ['r'], color: B5.COLOR.medium })];
let hb = { d: 1e9 }, elb = [1e9, -1e9], armHead = 1e9;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'rootTravel', probe: (W) => {
  const c = M.gripClear(W, 'r', ['thigh_r', 'quad_r', 'pelvis', 'head', 'jaw', 'chest', 'abdomen']); if (c.d < hb.d) hb = c;
  const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)];
  // upper arm and forearm clear of the head and trunk
  armHead = Math.min(armHead, EQ.segmentClear(W, W.elbow_r.p, W.wrist_r.p, 4, { skip: /_r$|^(hand|thumb|forearm|upperarm|biceps|deltoid|traps|pecs|lat)/ }).d);
} });
if (hb.d < 0) fail(`hand into the body ${JSON.stringify(hb)}`);
if (elb[1] - elb[0] > 3) fail(`elbow angle changes ${elb.map(r1)}`);
if (armHead < 0) fail(`forearm into the body ${armHead.toFixed(2)}`);

const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
set('Arm path', 'setup', `Arm reaching up and across, hand ${Math.round(-EQ.gripPoint(Wt, 'r').p[2])} cm left of the midline`); set('Arm path', 'peak', `Hand beside the right thigh, ${r1(EQ.gripPoint(Wb, 'r').p[2])} cm right of the midline`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Grip', 'setup', 'Supinated (palm up, away from the line of pull)'); set('Grip', 'peak', 'Unchanged');
set('Band', 'setup', `Looped round the left rack upright ${ANCHOR[1]} cm high`); set('Band', 'peak', 'Stretched longest at the thigh');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} elbow ${elb.map(r1)} arm ${armHead.toFixed(2)}`);
