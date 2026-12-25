// Rotational Push-up Knee Tap: a full
// push-up on the floor, and at the top the hips rotate as the right knee drives across under the body to tap toward the
// left elbow (a cross-body knee drive), then the foot returns to its spot; the next rep ends with the left knee to the
// right elbow. The hips rise and roll a little toward the moving leg. Push-up keys from push.js makePush (all four contacts
// planted); the knee drive is FK on the free leg (contact weight 0) over a hips-up, rolled refit of the planted limbs
// (b8-63 legPushUp); the left side is the mirror.
const L = require('./lib');
const { V, r1 } = L;
const F8 = require('./families/b8-63');

const ID = 'rotational-push-up-knee-tap';
const T = { hold: 0.4, down: 1.4, pause: 0.15, up: 1.0, D: 2.95 }, A = 1.7, ph = F8.twoRepPh(T, A);
const meta = F8.pushSpec({
  id: ID, name: 'Rotational Push-up Knee Tap', url: '', camera: 'threeQuarter', bodyPart: 'Chest', secondary: ['Waist (obliques)', 'Upper Arms', 'Hips (hip flexors)'],
  aliases: ['Push-up with cross-body knee tap', 'Push-up to cross knee drive', 'Twisting push-up knee to elbow'], laterality: 'Bilateral, alternating', plane: 'Multiplanar',
  muscles: { target: ['pec*', 'triceps*', 'obliques*'], synergist: ['ant_deltoid*', 'core', 'hip_flexors*', 'serratus*'], stabilizer: ['glute_max*', 'glute_med*', 'quads*', 'rhomboids_midtrap*', 'adductors*'] },
  notes: { obliques: 'Rotate the pelvis as the knee drives across and bring it back to square.', hip_flexors: 'Drive the knee forward and across.', adductors: 'Carry the knee across the midline.', pec: 'Main mover of the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Holds the plank on three points.', glute_max: 'Keeps the hips from sagging.', glute_med: 'Holds the pelvis over the support leg.', quads: 'Keep the support leg straight.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again as the knee crosses.', 'About 3 s per push-up plus 1.7 s per knee tap'],
  rx: ['3', '6-10 (each with a knee tap)', '1.5-0-1-tap', '2-3 times a week', 'Hold the tap 1 s, then a tap on both sides each rep'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.35, 'Hands a little wider than the shoulders, on the balls of the feet, body straight.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['tapR', 'Right knee across', ph[2], ph[3], 'exhale', 0.8, 'Rotate the hips and drive the right knee across under the body toward the left elbow, then return the foot.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['tapL', 'Left knee across', ph[5], ph[6], 'exhale', 0.8, 'Drive the left knee across toward the right elbow and back.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Knee tap', 'Knee across the body toward the opposite elbow (from the exercise name)'], ['Hip rotation', 'The thigh turns in and crosses the midline; the trunk stays nearly square (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Hips sagging as the knee crosses', 'Brace and lift the hips slightly to make room.'], ['Shoulders shifting behind the hands', 'Keep the shoulders over the hands.'], ['Rushing the tap', 'Drive the knee across with control, then plant the foot.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up, then cross-body mountain climbers separately.', 'Kneeling push-up.'], progressions: ['Hold the tap 1 s.', 'Tap both knees each rep.'] },
});
const RL = 0, KK = JSON.parse(process.env.KK || 'null');
const out = F8.legPushUp({
  meta, T, ph,
  keys: Object.assign({ peel: { leg: { flex: 12, abd: -2, knee: 30, dorsi: -10 }, dh: 0.5 }, in1: { leg: { flex: 50, abd: -12, rot: 8, knee: 100, dorsi: -30 }, dh: 5 },
    tap: { leg: { flex: 85, abd: -24, rot: 20, knee: 130, dorsi: -35 }, dh: 10 }, tapH: { leg: { flex: 86, abd: -24.5, rot: 21, knee: 131, dorsi: -35 }, dh: 10 } }, KK || {}),
  seq: [[0.08, 'peel'], [0.24, 'in1'], [0.44, 'tap'], [0.6, 'tapH'], [0.78, 'in1'], [0.93, 'peel']],
  kin: (set, c) => {
    const Wt = c.fk(c.act.tap);
    set('Knee tap', 'setup', 'Feet on the floor'); set('Knee tap', 'peak', `Right knee ${r1(V.len(V.sub(Wt.knee_r.p, Wt.elbow_l.p)))} cm from the left elbow, ${r1(-Wt.knee_r.p[2])} cm across the midline`);
    set('Hip rotation', 'setup', 'Square'); set('Hip rotation', 'peak', `Thigh turned in ≈20° and across ≈24° (hip adduction), hips up 10 cm; trunk kept square`);
    set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s knee tap; two reps per loop (right, then left)`);
  },
});
const Wt = L.fk(out.act.tap, out.F.contacts);
console.log('  knee-elbowL', r1(V.len(V.sub(Wt.knee_r.p, Wt.elbow_l.p))), 'knee', Wt.knee_r.p.map(r1), 'elbowL', Wt.elbow_l.p.map(r1), 'hipR y', r1(Wt.hip_r.p[1]), 'hipL y', r1(Wt.hip_l.p[1]));
