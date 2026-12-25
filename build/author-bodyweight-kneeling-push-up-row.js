// Bodyweight Kneeling Push-Up Row: a knee
// push-up (knees on the mat, shins flat, body straight from the knees to the head, hands a little wider than the shoulders);
// at the top of each rep one hand leaves the floor and rows: the elbow drives up and back past the trunk until the hand is
// beside the lower ribs, the shoulder blade squeezing in, while the body shifts slightly onto the other hand and the hips stay
// square; then the hand plants again. Right row after the first rep, left after the second. No weight (the bodyweight
// version of the renegade row). Push-up keys from b6-14 makeKneePush (palms planted, knees on their mat points); the row from
// b7-25 pushLift (body shift, free arm fitted FK, wrist to a point beside the ribs); the left row mirrors the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'bodyweight-kneeling-push-up-row';
const T = { hold: 0.3, down: 1.3, pause: 0.1, up: 1.0, D: 2.75 }, A = 1.6, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Bodyweight Kneeling Push-Up Row', url: '', knees: true,
  bodyPart: 'Back', secondary: ['Chest', 'Waist', 'Upper Arms'],
  aliases: ['Kneeling push-up to row', 'Knee push-up with renegade row (no weight)', 'Modified push-up row'], laterality: 'Bilateral, alternating rows',
  mechanics: 'Compound (closed-chain horizontal press plus an open-chain row)',
  breathing: ['Breathe in as you lower, out as you press; breathe out again as the elbow drives back on the row.', 'About 2.7 s per push-up plus 1.6 s per row'],
  rx: ['3', '6-10 (each with a row)', '1.3-0-1-row', '2-3 times a week', 'Full push-up row, then the same with light dumbbells (renegade row)'],
  phases: [
    ['setup', 'Knee plank', 0, ph[0], 'natural', 0.35, 'Knees on the mat, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['rowR', 'Right arm rows', ph[2], ph[3], 'exhale', 0.7, 'Shift onto the left hand, drive the right elbow up and back until the hand is beside the ribs, squeeze the shoulder blade, plant the hand again.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['rowL', 'Left arm rows', ph[5], ph[6], 'exhale', 0.7, 'Now row with the left arm; hips stay square to the floor.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  muscles: { target: ['pec*', 'triceps*', 'lats*', 'rhomboids_midtrap*'], synergist: ['ant_deltoid*', 'post_deltoid*', 'biceps*', 'serratus*'], stabilizer: ['core', 'obliques*', 'glute_max*'] },
  notes: { pec: 'Presses the body away from the floor.', triceps: 'Straightens the elbows in the press.', lats: 'Pull the upper arm back in the row.', rhomboids_midtrap: 'Squeeze the shoulder blade in at the top of the row.', ant_deltoid: 'Flexes the shoulders in the press.', post_deltoid: 'Draws the upper arm back in the row.', biceps: 'Bends the elbow in the row.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the trunk turning when one hand is up.', glute_max: 'Keeps the hips from sagging.' },
  mistakes: [['Trunk twisting open on the row', 'Brace and keep the hips and shoulders square to the floor; the row is short.'], ['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Rushing the row', 'Pull, squeeze, then plant the hand fully before the next rep.'], ['Elbows flaring wide in the push-up', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Kneeling push-up without the row.', 'Kneeling plank row.'], progressions: ['Full push-up row.', 'Renegade row with light dumbbells.'] },
});
const HAND_Z = 22, BOT_CHEST = 10.5;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
// row point: beside the lower ribs (toward the hips along the trunk, a little toward the floor, just outside the trunk)
const rowAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_r.p, V.add(V.add(V.scale(t, -(+(process.env.RT ?? 18))), V.scale(n, -(+(process.env.RN ?? 0)))), [0, 0, +(process.env.RZ ?? 4)])); };
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, up: 10, act: (W) => ({ att: true, at: rowAt(W), wrist: { pron: 90, flex: 0, dev: 0 }, guess: [+(process.env.GP ?? -40), +(process.env.GE ?? 50), +(process.env.GA ?? 0)], extra: (W2) => V.sub(W2.elbow_r.p, V.add(W2.shoulder_r.p, [-(+(process.env.EX ?? 8)), +(process.env.EY ?? 10), +(process.env.EZ ?? 12)])).map((v) => v * 0.5) }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });
const Wt = L.fk(poses.actR, F.contacts), rowErr = r1(V.len(V.sub(Wt.wrist_r.p, rowAt(Wt))));
const elbowBack = r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1]);
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s one-arm row; two reps per loop (right row, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Bodyweight Kneeling Push-Up Row: wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} rowErr ${rowErr} elbow above shoulder ${elbowBack} wrist ${Wt.wrist_r.p.map(r1)} sh ${Wt.shoulder_r.p.map(r1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 1.5) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
if (rowErr > 3) { console.error('FAIL: row misses its point'); process.exitCode = 1; }
