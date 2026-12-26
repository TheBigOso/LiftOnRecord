// Knee Tuck Push-up: a full push-up on
// the floor (hands a little wider than the shoulders, body in one line on the balls of the feet), and at the top the right
// knee draws straight in under the body toward the chest, then the foot goes back to its spot; the next rep ends with the
// left knee. Push-up keys from push.js makePush (all four contacts planted); the tuck is FK on the right leg (contact weight
// 0) on the fixed top pose, as b7-27 spiderPlank; the left tuck is the mirror.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const { makePush } = require('./families/push');
const F8 = require('./families/b8-63');

const ID = 'knee-tuck-push-up';
const T = { hold: 0.4, down: 1.4, pause: 0.15, up: 1.0, D: 2.95 }, A = 1.6, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.3].map((v) => +v.toFixed(2));
const meta = F8.pushSpec({
  id: ID, name: 'Knee Tuck Push-up', url: '', camera: 'side', bodyPart: 'Waist (abdominals)', secondary: ['Chest', 'Upper Arms', 'Hips (hip flexors)'],
  aliases: ['Push-up with knee tuck', 'Push-up to knee drive', 'Push-up knee-to-chest'], laterality: 'Bilateral, alternating knee tucks',
  muscles: { target: ['core', 'pec*', 'triceps*'], synergist: ['hip_flexors*', 'ant_deltoid*', 'serratus*', 'obliques*'], stabilizer: ['glute_max*', 'quads*', 'rhomboids_midtrap*'] },
  notes: { core: 'Curls the pelvis up as the knee tucks and holds the plank on three points.', hip_flexors: 'Draw the knee in toward the chest.', pec: 'Main mover of the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', obliques: 'Keep the hips square on one foot.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the support leg straight.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again as the knee tucks.', 'About 3 s per push-up plus 1.6 s per tuck'],
  rx: ['3', '6-10 (each with a knee tuck)', '1.5-0-1-tuck', '2-3 times a week', 'Hold the tuck for 2 s, then a tuck on both sides each rep'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.35, 'Hands a little wider than the shoulders, on the balls of the feet, body straight.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tuckR', 'Right knee tuck', ph[2], ph[3], 'exhale', 0.7, 'Draw the right knee in under the body toward the chest, then put the foot back.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tuckL', 'Left knee tuck', ph[5], ph[6], 'exhale', 0.7, 'Draw the left knee in toward the chest and back.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Knee tuck', 'Knee drawn under the body toward the chest (from the exercise name)'], ['Body line', 'Head, trunk, hips and ankles in one straight line during the push-up (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Hips sagging during the tuck', 'Brace and keep the hips level with the shoulders.'], ['Rushing the tuck', 'Draw the knee in with control and put the foot down softly.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Half reps', 'Lower until the chest is close to the floor.']],
  safety: { regressions: ['Incline push-up with a knee tuck.', 'Push-up, then a plank knee tuck separately.'], progressions: ['Hold the tuck 2 s.', 'Feet on a low step.'] },
});
const HAND_X = 46, HAND_Z = 24, BOT_CHEST = 11;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const top = rep.poses.top, L0 = F8.legOf(top, 'r');
const TUCK = JSON.parse(process.env.TUCK || '{"flex":102,"abd":8,"rot":0,"knee":138,"dorsi":-40}');
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const DH = +(process.env.DH || 8);
const draw = (f) => { const st = F8.lerpLeg(L0, TUCK, sm((f - 0.05) / 0.95)); st.knee = L0.knee + (TUCK.knee - L0.knee) * sm(f / 0.6); st.dorsi = L0.dorsi + (TUCK.dorsi - L0.dorsi) * sm(f / 0.6); return F8.legPose(F8.hipsUp(F, top, 'r', r1(DH * sm(f / 0.7))), 'r', st); };
const act = { peel: draw(0.06), t1: draw(0.35), t2: draw(0.7), tuck: draw(1), hold: draw(1.02) };
const seq = [[0.08, 'peel'], [0.22, 't1'], [0.36, 't2'], [0.5, 'tuck'], [0.62, 'hold'], [0.74, 't2'], [0.86, 't1'], [0.95, 'peel']];
const { poses, keyframes } = F8.twoRepsWithSeq(rep, act, seq, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
X.wrapPoses(ex.poses);
const st = F.stats(top), bot = F.stats(rep.poses.bottom), lp = F8.legProbe(ex, F.contacts), ps = F8.plantSlide(ex, F.contacts);
const Wt = L.fk(act.tuck, F.contacts);
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
X.pushKin(set, st, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm)` });
set('Knee tuck', 'setup', `Hip ${d(L0.flex)} in the plank`); set('Knee tuck', 'peak', `Hip ${d(TUCK.flex)}, knee ${d(TUCK.knee)}: knee ${r1(V.len(V.sub(Wt.knee_r.p, Wt.neck_c7.p)))} cm from the base of the neck, ${r1(H.bottomOf(Wt, 'shank_r'))} cm above the floor`);
set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s knee tuck; two reps per loop (right, then left)`);
F8.dashKin(ex);
ex.checks.plantedContacts = ['arm_r', 'arm_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Knee Tuck Push-up: wrote ${L.write(ex)}\n  probe ${JSON.stringify(lp)} slide ${JSON.stringify(ps)} peak ${pk.toFixed(1)} L0 ${JSON.stringify(L0)}`);
X.finishChecks(ex, ID, { slide: ps.slide, floor: -0 });
if (lp.footMin < -0.3 || lp.legGap < -0.3 || lp.bodyGap < -0.5) { console.error('FAIL: free leg clearance', JSON.stringify(lp)); process.exitCode = 1; }
