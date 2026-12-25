// Push-up Inside Leg Kick: a full
// push-up on the floor, and at the top the right knee drives forward and in under the body toward the midline, then the
// leg kicks straight back and up behind (knee straightening, hip extending past the body line) and the foot returns to its
// spot; the next rep ends with the left leg. The hips rise a little to make room under the body. Push-up keys from push.js makePush (all four contacts
// planted); the kick is FK on the free leg (contact weight 0) over a hips-up refit of the planted limbs (b8-63 legPushUp);
// the left kick is the mirror.
const L = require('./lib');
const { V, r1 } = L;
const F8 = require('./families/b8-63');

const ID = 'push-up-inside-leg-kick';
const T = { hold: 0.4, down: 1.4, pause: 0.15, up: 1.0, D: 2.95 }, A = 1.9, ph = F8.twoRepPh(T, A);
const meta = F8.pushSpec({
  id: ID, name: 'Push-up Inside Leg Kick', url: '', camera: 'threeQuarter', bodyPart: 'Hips (hip flexors, glutes)', secondary: ['Chest', 'Upper Arms', 'Waist (abdominals)'],
  aliases: ['Push-up with knee-in and back kick', 'Push-up knee drive to kick', 'Push-up inside knee kick'], laterality: 'Bilateral, alternating kicks',
  muscles: { target: ['hip_flexors*', 'glute_max*', 'pec*', 'triceps*'], synergist: ['adductors*', 'obliques*', 'core', 'ant_deltoid*', 'quads*', 'hamstrings*'], stabilizer: ['serratus*', 'glute_med*', 'rhomboids_midtrap*'] },
  notes: { hip_flexors: 'Drive the knee forward under the body.', adductors: 'Carry the knee in toward the midline.', quads: 'Straighten the knee for the kick.', hamstrings: 'Help extend the hip on the kick.', obliques: 'Turn the pelvis a little as the leg crosses and hold the trunk steady.', core: 'Keeps the body in one line on three points.', pec: 'Main mover of the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', glute_med: 'Holds the pelvis level over the support leg.', glute_max: 'Drives the straight leg back and up on the kick.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again on the kick.', 'About 3 s per push-up plus 1.9 s per kick'],
  rx: ['3', '6-10 (each with a kick)', '1.5-0-1-kick', '2-3 times a week', 'Faster kick with control, or two kicks per side'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.35, 'Hands a little wider than the shoulders, on the balls of the feet, body straight.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['kickR', 'Right knee in, kick back', ph[2], ph[3], 'exhale', 0.8, 'Drive the right knee forward and in under the body, then kick the leg straight back and up, then return the foot.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['kickL', 'Left knee in, kick back', ph[5], ph[6], 'exhale', 0.8, 'Drive the left knee in, kick it back and up, then return.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.35, 'Arms straight; go again.'],
  ],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Knee drive', 'Knee forward and in under the body (from the exercise name)'], ['Kick', 'Leg straightens back and up a little past the body line (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  mistakes: [['Hips dropping as the leg moves', 'Brace; the hips rise only a little to make room.'], ['Arching the low back on the kick', 'Kick only a little past the body line; keep the ribs down.'], ['Shoulders shifting behind the hands', 'Keep the shoulders over the hands through the kick.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up, then a plank cross-body knee drive separately.', 'Kneeling push-up.'], progressions: ['Two kicks per side.', 'Hold the kick 1 s.'] },
});
const KK = JSON.parse(process.env.KK || 'null');
F8.legPushUp({
  meta, T, ph,
  keys: Object.assign({ peel: { leg: { flex: 12, abd: -2, knee: 30, dorsi: -10 }, dh: 0.5 }, in1: { leg: { flex: 50, abd: -6, rot: 0, knee: 100, dorsi: -30 }, dh: 6 }, knee: { leg: { flex: 92, abd: -10, rot: 0, knee: 132, dorsi: -38 }, dh: 9 },
    mid: { leg: { flex: 30, abd: -3, knee: 70, dorsi: -25 }, dh: 4 }, kick: { leg: { flex: -14, abd: 0, rot: 0, knee: 6, dorsi: -25 }, dh: 0 }, kickH: { leg: { flex: -15, abd: 0, rot: 0, knee: 5, dorsi: -25 }, dh: 0 } }, KK || {}),
  seq: [[0.07, 'peel'], [0.18, 'in1'], [0.3, 'knee'], [0.38, 'knee'], [0.5, 'mid'], [0.62, 'kick'], [0.72, 'kickH'], [0.85, 'mid'], [0.94, 'peel']],
  kin: (set, c) => {
    const Wk = c.fk(c.act.knee), Wx = c.fk(c.act.kick);
    set('Knee drive', 'setup', 'Feet on the floor'); set('Knee drive', 'peak', `Hip ≈92°, knee ${r1(-Wk.knee_r.p[2] + c.fk(c.top).hip_r.p[2])} cm in from the hip line, hips up ${9} cm`);
    set('Kick', 'setup', 'Knee bent ≈132° under the body'); set('Kick', 'peak', `Leg straight (knee ≈6°), hip ≈15° past straight; ankle ${r1(Wx.ankle_r.p[1])} cm up`);
    set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s knee-in kick; two reps per loop (right, then left)`);
  },
});
