// Outside Leg Kick Push Up:
// a full push-up on the floor, and at the top the straight right leg lifts a little and kicks out to the side (hip
// abduction), then comes back to its spot; the next rep ends with the left leg. Push-up keys from push.js makePush (all
// four contacts planted); the kick is FK on the free leg (contact weight 0) on the fixed top pose (b8-63 legPushUp); the
// left kick is the mirror.
const L = require('./lib');
const { V, r1 } = L;
const F8 = require('./families/b8-63');

const ID = 'outside-leg-kick-push-up';
const T = { hold: 0.4, down: 1.4, pause: 0.15, up: 1.0, D: 2.95 }, A = 1.6, ph = F8.twoRepPh(T, A);
const meta = F8.pushSpec({
  id: ID, name: 'Outside Leg Kick Push Up', url: '', camera: 'threeQuarter', bodyPart: 'Hips (glute medius)', secondary: ['Chest', 'Upper Arms', 'Waist'],
  aliases: ['Push-up with side leg kick', 'Push-up lateral leg kick', 'Push-up to side kick'], laterality: 'Bilateral, alternating kicks',
  muscles: { target: ['glute_med*', 'pec*', 'triceps*'], synergist: ['ant_deltoid*', 'serratus*', 'obliques*', 'core'], stabilizer: ['glute_max*', 'quads*', 'rhomboids_midtrap*', 'adductors*'] },
  notes: { glute_med: 'Kicks the straight leg out to the side; the support side holds the pelvis level.', pec: 'Main mover of the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', obliques: 'Keep the hips square as the leg swings out.', core: 'Keeps the body in one line.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', adductors: 'Bring the leg back in under control.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again on the kick.', 'About 3 s per push-up plus 1.6 s per kick'],
  rx: ['3', '6-10 (each with a kick)', '1.5-0-1-kick', '2-3 times a week', 'Pause 1 s with the leg out'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.35, 'Hands a little wider than the shoulders, on the balls of the feet, body straight.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['kickR', 'Right leg kicks out', ph[2], ph[3], 'exhale', 0.75, 'Lift the straight right leg a little and kick it out to the side, then bring it back.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['kickL', 'Left leg kicks out', ph[5], ph[6], 'exhale', 0.75, 'Kick the straight left leg out to the side and back.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Leg kick', 'Straight leg out to the side, about 30-45 degrees of hip abduction (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Hips twisting as the leg kicks', 'Keep both hip bones facing the floor; kick less far.'], ['Bending the kicking knee', 'Keep the leg long.'], ['Hips sagging', 'Squeeze the glutes and brace.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up, then a plank side leg lift separately.', 'Kneeling push-up.'], progressions: ['Pause with the leg out.', 'Kick on both sides each rep.'] },
});
const K = (o) => o;
F8.legPushUp({
  meta, T, ph,
  keys: { peel: K({ leg: { flex: 1, abd: 3, knee: 14, dorsi: 0 } }), o1: K({ leg: { flex: -3, abd: 14, knee: 8, dorsi: -14 } }), o2: K({ leg: { flex: -5, abd: 28, knee: 5, dorsi: -20 } }), kick: K({ leg: { flex: -6, abd: 40, knee: 4, dorsi: -24 } }), hold: K({ leg: { flex: -6, abd: 41, knee: 4, dorsi: -24 } }) },
  seq: [[0.08, 'peel'], [0.2, 'o1'], [0.32, 'o2'], [0.44, 'kick'], [0.56, 'hold'], [0.7, 'o2'], [0.82, 'o1'], [0.93, 'peel']],
  kin: (set, c) => {
    const W = c.fk(c.act.kick);
    set('Leg kick', 'setup', `Hip abduction ≈${Math.round(c.L0.abd)}° in the plank`); set('Leg kick', 'peak', `≈40° of hip abduction, foot ${r1(W.ankle_r.p[2] - c.fk(c.top).ankle_r.p[2])} cm out to the side, ${r1(L.rig && W.ankle_r.p[1])} cm up (ankle)`);
    set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s side kick; two reps per loop (right, then left)`);
  },
});
