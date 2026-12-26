// Kneeling Rotational Push-Up: a knee
// push-up (knees on the mat, shins flat, body straight from the knees to the head), and at the top the chest turns open
// to the right as the right hand lifts off and reaches straight up to the ceiling (a "T"), eyes following the hand; turn
// back, plant the hand, next rep opens to the left. Push-up keys from b6-14 makeKneePush (palms planted, knees on their mat
// points); the turn: body shifted onto the left hand (b7-25 liftRight), thoracic rotation in the spine channels with the
// left arm refitted to its planted hand, and the free right arm solved to point straight up from the shoulder; the left
// turn is the mirror.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');
const B = require('./families/b4-floorpush');
const CB = require('./families/core-b');
const F8 = require('./families/b8-63');

const ID = 'kneeling-rotational-push-up';
const T = { hold: 0.3, down: 1.3, pause: 0.1, up: 1.0, D: 2.7 }, A = 2.0, ph = F8.twoRepPh(T, A, 0.2);
const meta = F8.pushSpec({
  id: ID, name: 'Kneeling Rotational Push-Up', url: '', knees: true, camera: 'threeQuarter', bodyPart: 'Chest', secondary: ['Waist (obliques)', 'Shoulders', 'Upper Arms'],
  aliases: ['Knee push-up with rotation', 'Kneeling T push-up', 'Modified push-up to T rotation'], laterality: 'Bilateral, alternating', plane: 'Multiplanar',
  muscles: { target: ['pec*', 'triceps*', 'obliques*'], synergist: ['ant_deltoid*', 'serratus*', 'core', 'lat_deltoid*'], stabilizer: ['rhomboids_midtrap*', 'glute_max*', 'glute_med*', 'infraspinatus*'] },
  notes: { obliques: 'Turn the chest open and bring it back.', lat_deltoid: 'Raises the free arm to the ceiling.', infraspinatus: 'Steadies the support shoulder as the body turns over it.', pec: 'Main mover of the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the support shoulder blade on the ribs.', core: 'Keeps the line from the knees.', rhomboids_midtrap: 'Draw the free shoulder blade back in the turn.', glute_max: 'Keeps the hips from piking.', glute_med: 'Holds the pelvis steady on the knees.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again as you turn open.', 'About 2.7 s per push-up plus 2 s per turn'],
  rx: ['3', '6-10 (each with a turn)', '1.5-0-1-turn', '2-3 times a week', 'Full push-up with rotation (T push-up)'],
  phases: [
    ['setup', 'Knee plank', 0, ph[0], 'natural', 0.35, 'Knees on the mat, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['turnR', 'Turn open to the right', ph[2], ph[3], 'exhale', 0.7, 'Shift onto the left hand, turn the chest to the right and reach the right hand to the ceiling; turn back and plant it.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['turnL', 'Turn open to the left', ph[5], ph[6], 'exhale', 0.7, 'Turn open to the left, left hand to the ceiling, then back.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Trunk rotation', 'Chest turns open toward the lifted arm (from the exercise name)'], ['Free arm', 'Reaches straight up toward the ceiling (clinical opinion)'], ['Body line', 'Knees in one straight line with the trunk (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Hips dropping back on the turn', 'Keep the line from the knees to the head as you open.'], ['Support hand too far forward', 'Keep the support wrist under the shoulder.'], ['Turning only the arm', 'Turn the chest; the arm follows.'], ['Rushing back down', 'Plant the hand fully before the next rep.']],
  safety: { cautions: ['Support shoulder pain: turn less far.'], regressions: ['Kneeling push-up.', 'Kneeling thread-the-needle reach.'], progressions: ['T push-up on the toes.'] },
});
const HAND_Z = 22, BOT = 10, ROT = +(process.env.ROT ?? 22);
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT, T });
const top = rep.poses.top, cR = F.contacts.find((c) => c.id === 'arm_r');
const sh = S.liftRight(F, top, { shift: 2.5, roll: 0, drop: 0.3 });
// turn by fraction f: spine rotation, left arm refit to its planted hand, right arm free toward the ceiling
function turn(f, prev) {
  let q = clone(sh);
  q.ch.spine_t12 = Object.assign({}, q.ch.spine_t12, { rot: r1(ROT * f) }); q.ch.spine_t6 = Object.assign({}, q.ch.spine_t6, { rot: r1(ROT * f) });
  q.ch.spine_l5 = Object.assign({}, q.ch.spine_l5, { rot: r1(Math.sign(ROT) * 5 * f) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { rot: r1(ROT * 0.8 * f) }); q.ch.head_c1 = Object.assign({}, q.ch.head_c1, { rot: r1(ROT * 1.2 * f) });
  q.ch.sc_r = { protract: r1(8 - 18 * f), elevate: 2 };
  q = B.matchArm(q, 'l', F.contacts);
  const W = L.fk(q, F.contacts), Sr = W.shoulder_r.p;
  const start = q.ik.arm_r.target, up = [0, 1, 0];
  const dir = V.norm(V.add(V.scale(V.norm(V.sub(V.add(start, [0, 12, 0]), Sr)), 1 - f), V.scale(up, f)));
  const len = V.len(V.sub(start, Sr)) * (1 - f) + L.reach(8) * f;
  const g = prev ? [prev.ch.shoulder_r.plane, prev.ch.shoulder_r.elev, prev.ch.shoulder_r.axial] : [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  const h = Math.max(0, (f - 0.3) / 0.7);
  q = L.armToTarget(q, V.add(Sr, V.scale(dir, len)), { wrist: { pron: r1(q.ch.wrist_r.pron * (1 - h)), flex: r1((q.ch.wrist_r.flex || 0) * (1 - h)), dev: r1((q.ch.wrist_r.dev || 0) * (1 - h)) }, axial: g[2], axialW: 0.02, guess: g });
  q.ik.arm_r = Object.assign({}, q.ik.arm_r, { weight: 0 });
  return q;
}
const act = {}; let pv = null;
for (const [n, f] of [['t1', 0.15], ['t2', 0.45], ['t3', 0.75], ['open', 1], ['openH', 1.03]]) { act[n] = turn(f, pv); pv = act[n]; }
act.shift = sh;
const seq = [[0.1, 'shift'], [0.2, 't1'], [0.32, 't2'], [0.44, 't3'], [0.55, 'open'], [0.66, 'openH'], [0.76, 't3'], [0.84, 't2'], [0.91, 't1'], [0.96, 'shift']];
const { poses, keyframes } = F8.twoRepsWithSeq(rep, act, seq, ph);
for (const p of Object.values(poses)) p.root.rot = Object.assign({ yaw: 0, roll: 0 }, p.root.rot);
const ex = H.module_(meta, F.contacts, poses, keyframes);
X.wrapPoses(ex.poses);
const sw = F.sweep(ex), ps = F8.plantSlide(ex, F.contacts), st = F.stats(top), bot = F.stats(rep.poses.bottom);
const Wo = L.fk(act.open, F.contacts), armUp = V.angle(V.sub(Wo.wrist_r.p, Wo.shoulder_r.p), [0, 1, 0]);
const chestTurn = V.angle(V.sub(Wo.shoulder_r.p, Wo.shoulder_l.p), [0, 0, 1]);
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
X.pushKin(set, st, bot, { T, botNote: `chest ${BOT} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm)` });
set('Trunk rotation', 'setup', 'Square to the floor'); set('Trunk rotation', 'peak', `Shoulder line turned ${d(chestTurn)} from level (thoracic rotation ${Math.abs(ROT) * 2}° in the spine channels)`);
set('Free arm', 'setup', 'Planted'); set('Free arm', 'peak', `${d(armUp)} from vertical`);
set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s turn; two reps per loop (right, then left)`);
F8.dashKin(ex);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const clr = S.armClear(Wo, ['r']);
console.log(`Kneeling Rotational Push-Up: wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} slide ${JSON.stringify(ps)} armUp ${armUp.toFixed(0)} chestTurn ${chestTurn.toFixed(0)} armClear ${clr.toFixed(1)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: ps.slide, floor: sw.floor });
if (sw.knee > 1.5) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
if (armUp > 25) { console.error('FAIL: arm not reaching up'); process.exitCode = 1; }
