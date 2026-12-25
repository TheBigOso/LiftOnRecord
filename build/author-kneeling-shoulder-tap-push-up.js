// Kneeling Shoulder Tap Push-up: a knee
// push-up (knees on the mat, shins flat, body straight from the knees to the head, hands a little wider than the shoulders),
// and at the top of each rep one hand lifts and taps the opposite shoulder while the body shifts a little onto the other
// hand; right tap after the first rep, left tap after the second. Push-up keys from b6-14 makeKneePush (palms planted, knees
// on their mat points); the tap from b7-25 pushLift (body shift, the free arm fitted FK, then the wrist to the shoulder); the
// left tap is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');

const ID = 'kneeling-shoulder-tap-push-up';
const T = { hold: 0.3, down: 1.3, pause: 0.1, up: 1.0, D: 2.75 }, A = 1.4, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Kneeling Shoulder Tap Push-up', url: '', knees: true,
  aliases: ['Knee push-up with shoulder taps', 'Modified push-up shoulder tap', 'Kneeling push-up to shoulder tap'], laterality: 'Bilateral, alternating taps',
  breathing: ['Breathe in as you lower, out as you press; breathe steadily through the tap.', 'About 2.7 s per push-up plus 1.4 s per tap'],
  rx: ['3', '6-10 (each with a tap)', '1.5-0-1-tap', '2-3 times a week', 'Full push-up with shoulder taps'],
  phases: [
    ['setup', 'Knee plank', 0, ph[0], 'natural', 0.35, 'Knees on the mat, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tapR', 'Right hand taps the left shoulder', ph[2], ph[3], 'natural', 0.6, 'Shift onto the left hand, tap the left shoulder with the right hand, put it back; hips stay level.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tapL', 'Left hand taps the right shoulder', ph[5], ph[6], 'natural', 0.6, 'Now tap the right shoulder with the left hand.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips rocking side to side on the tap', 'Brace and widen the knees a little; shift only slightly.'], ['Hips piking up', 'Keep a straight line from the knees to the head.'], ['Rushing the tap', 'Tap with control, then plant the hand fully before the next rep.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Kneeling push-up without taps.', 'Kneeling shoulder taps without the push-up.'], progressions: ['Full push-up with shoulder taps.'] },
});
const HAND_Z = 22, BOT_CHEST = 10.5;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
// tap point: wrist on top of the left shoulder (dorsal side of the trunk), a little toward the midline and the head
const tapAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([-t[1], t[0], 0]); return V.add(W.shoulder_l.p, V.add(V.add(V.scale(n, -2), V.scale(t, 10)), [0, 0, 12])); };
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, up: 12, act: (W) => ({ att: true, at: tapAt(W), wrist: { pron: 150, flex: 0, dev: 0 } }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s shoulder tap; two reps per loop (right tap, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tapAt(Wt))));
console.log(`Kneeling Shoulder Tap Push-up: wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr} liftErrs ${JSON.stringify(Object.fromEntries(Object.entries(lift).map(([k, v]) => [k, v.__e])))}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 1.5) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: tap misses the shoulder'); process.exitCode = 1; }
