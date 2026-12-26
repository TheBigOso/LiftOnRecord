// Chin Tuck against the Wall:
// standing with the back against a wall (buttocks and upper back touching it, heels a few cm in front), feet hip
// width (planted), arms relaxed. From a slightly forward head, glide the head straight back and tuck the chin (upper neck
// flexes, lower neck straightens) until the back of the head touches the wall; hold 5 s with the eyes level, then release.
// An isometric deep neck flexor exercise. Neck channels only (neck_c7 / head_c1); the body stays still.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = 'chin-tuck-against-the-wall';

const meta = B.meta({
  id: ID, name: 'Chin Tuck against the Wall', aliases: ['Wall chin tuck', 'Standing cervical retraction against a wall', 'Wall head retraction'],
  bodyPart: 'Neck (deep neck flexors)', secondary: ['Upper back (posture)'], equipment: ['Body weight', 'Wall'],
  difficulty: 'Beginner', mechanics: 'Isometric neck (cervical retraction with upper-neck flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['upper_traps*'], synergist: ['rhomboids_midtrap*'], stabilizer: ['core', 'spinal_extensors*'] },
  notes: { 'upper_traps*': 'The rig has no deep neck flexor muscles (longus colli and capitis); the upper trapezius region stands in for the neck muscles that hold the tuck. The tuck itself is a deep neck flexor exercise (clinical opinion).', 'rhomboids_midtrap*': 'Mid trapezius and rhomboids keep the upper back against the wall (clinical opinion).' },
  breathing: ['Breathe normally through the hold; do not hold the breath.', 'Tuck about 1 s, hold 5 s, release about 1 s'],
  rx: ['1-2', '8-10 holds of 5 s', '1 s in, 5 s hold, 1 s out', 'Daily', 'Longer holds (up to 10 s), then the lying chin tuck with a head lift'],
  phases: [
    ['setup', 'Back against the wall', 0, 0.8, 'natural', 0.1, 'Stand with the buttocks and upper back on the wall, heels a few cm in front, arms relaxed.'],
    ['tuck', 'Glide the head back', 0.8, 1.8, 'natural', 0.8, 'Draw the head straight back and nod the chin slightly until the back of the head meets the wall.'],
    ['hold', 'Hold 5 s', 1.8, 6.8, 'natural', 1, 'Hold with the eyes level and the jaw relaxed; feel the front of the neck work gently.'],
    ['release', 'Release', 6.8, 7.8, 'natural', 0.3, 'Let the head return slowly to neutral.'],
    ['reset', 'Reset', 7.8, 8.4, 'natural', 0.1, 'Relax and repeat.'],
  ],
  mistakes: [['Tipping the head back (chin up) to reach the wall', 'Keep the eyes level; the chin nods slightly down as the head glides back.'], ['Pressing hard into the wall', 'Light touch only; the work is in the front of the neck.'], ['Upper back leaving the wall or ribs flaring', 'Keep the shoulder blades and back of the ribs on the wall.'], ['Holding the breath', 'Breathe normally through the hold.']],
  kin: [['Head position', 'From slightly forward to the back of the head on the wall (clinical opinion)', []], ['Upper neck', 'Slight nod (upper cervical flexion) with the lower neck straightened: retraction (clinical opinion)', []], ['Body', 'Buttocks and upper back on the wall, still (clinical opinion)', []], ['Tempo', '5 s holds (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Dizziness, headache, or pain or tingling down an arm: stop and get it checked.', 'Gentle effort only.'], modify: ['If the head cannot reach the wall comfortably, place a thin folded towel behind it.'], regressions: ['Seated chin tuck without the wall.', 'Lying chin tuck with the head on the floor.'], progressions: ['Longer holds.', 'Lying chin tuck with the head lifted a little off the floor.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 4, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
});

const ST = S.standing({ stance: 10, knee: 3 });
const base = clone(ST.pose), contacts = ST.contacts;
B.arm(base, 'r', [10, 10, 0], 10, [80, 0, 0], [0, 0]); B.mirrorArm(base);
base.ch.spine_t12 = { rot: 0, flex: -3, latFlex: 0 }; base.ch.spine_t6 = { rot: 0, flex: -5, latFlex: 0 }; // tall posture against the wall
const neck = (c7, c1) => { const p = clone(base); p.ch.neck_c7 = { rot: 0, flex: r1(c7) }; p.ch.head_c1 = { rot: 0, flex: r1(c1) }; return p; };
const W0 = L.fk(base, contacts);
const TORSO = /^(buttock_[rl]|traps_[rl]|ribcage|chest|pelvis)$/;
const WALL = r1(B.backMost(W0, TORSO));          // wall face where the torso is most to the back
const headBack = (W) => B.backMost(W, /^(head|hair)$/);
// tucked: head back on the wall with the eyes about level (head pitch near the standing value)
const headPitch = (W) => { const d = L.Q.rot(W.head_c1.q, [0, 1, 0]); return Math.atan2(d[0], d[1]) / (Math.PI / 180); };
const pitch0 = headPitch(W0);
const tuckSol = L.solvePose(neck(-10, 10), ['ch.neck_c7.flex', 'ch.head_c1.flex'], [(W) => [(headBack(W) - WALL - 0.2) * 3, (headPitch(W) - (pitch0 + 4)) * 0.3], (W, q) => [Math.max(0, q.ch.head_c1.flex - 27) * 5, Math.max(0, -27 - q.ch.neck_c7.flex) * 5]], { contacts });
const tuck = tuckSol.pose;
const fwd = neck(12, -9);                            // slightly forward head at the start
const mid = neck((fwd.ch.neck_c7.flex + tuck.ch.neck_c7.flex) / 2, (fwd.ch.head_c1.flex + tuck.ch.head_c1.flex) / 2);
const hold2 = neck(tuck.ch.neck_c7.flex - 0.6, tuck.ch.head_c1.flex + 0.6);
const poses = { fwd, mid, tuck, hold2 };
const keyframes = [[0, 'fwd'], [0.8, 'fwd'], [1.3, 'mid'], [1.8, 'tuck'], [4.3, 'hold2'], [6.8, 'tuck'], [7.3, 'mid'], [7.8, 'fwd'], [8.4, 'fwd']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL - 5), 0, 0], size: [10, 240, 160] }];
let pen = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { pen = Math.min(pen, B.backMost(W)); } });
const Wf = L.fk(fwd, contacts), Wt = L.fk(tuck, contacts);
const set = H.setKin(ex);
set('Head position', 'setup', `Back of the head ${r1(headBack(Wf) - WALL)} cm off the wall`); set('Head position', 'peak', `On the wall (${r1(headBack(Wt) - WALL)} cm); head ${r1(Wf.head_c1.p[0] - Wt.head_c1.p[0])} cm further back`);
set('Upper neck', 'setup', `C7 ${fwd.ch.neck_c7.flex}°, C1 ${fwd.ch.head_c1.flex}° (chin a little forward)`); set('Upper neck', 'peak', `C7 ${tuck.ch.neck_c7.flex}°, C1 ${tuck.ch.head_c1.flex}° (nod, lower neck straight)`);
set('Body', 'setup', 'Buttocks and upper back on the wall'); set('Body', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.8 s'); set('Tempo', 'peak', '1 s tuck, 5 s hold, 1 s release');
B.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ WALL, tuck: [tuck.ch.neck_c7, tuck.ch.head_c1], cost: tuckSol.cost, headGapFwd: r1(headBack(Wf) - WALL), pen: r1(pen - WALL), slide: rep.slide, floor: rep.floor, lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', pen - WALL < -0.6 && 'body into the wall', Math.abs(headBack(Wt) - WALL) > 0.6 && 'head not on the wall', B.limits(poses).length && 'limits']);
