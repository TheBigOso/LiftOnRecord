// Smith Hip Raise: taken as a lying leg-hip raise
// anchored on a Smith bar. Supine on the floor under the Smith machine with the head toward the rails, the bar locked low
// on its pegs (30 cm) behind the head; both hands grip it overhand about shoulder width as a fixed handle. Legs straight
// and together, heels just off the floor: raise the straight legs to vertical, then curl the pelvis up off the floor so
// the feet drive toward the ceiling, pause, roll the pelvis down slowly and lower the legs to the hover. The upper back
// stays down (the pelvis curl is solved about a locked T6, b6-13.js curler, as in author-lying-leg-hip-raise-on-floor.js);
// the arms are solved once onto the fixed bar and, with T6 locked, the hands stay on it. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b6-13');
const SG = require('./families/gear-smith');
const BB = require('./families/barbell');
const X = require('./families/b8-01');
const ID = 'smith-hip-raise';
const meta = X.meta({
  id: ID, name: 'Smith Hip Raise', base: 'lying-leg-hip-raise-on-floor',
  url: '',
  aliases: ['Smith machine lying leg-hip raise', 'Smith bar anchored leg raise', 'Lying hip raise holding a Smith bar'],
  set: {
    'exercise.equipment': ['Smith machine (bar locked low as a handle)', 'Exercise mat (optional)'],
    'exercise.muscles': { target: ['core'], synergist: ['hip_flexors_r', 'hip_flexors_l', 'obliques_r', 'obliques_l'], stabilizer: ['quads_r', 'quads_l', 'lats_r', 'lats_l', 'triceps_r', 'triceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'adductors_r', 'adductors_l'] },
    'exercise.muscleNotes.lats_r': 'Pull down on the fixed bar to anchor the upper body while the hips curl up.',
    'exercise.muscleNotes.lats_l': 'Pull down on the fixed bar to anchor the upper body while the hips curl up.',
    'checks.plantedContacts': [], 'checks.stillJoints': [],
    'exercise.safety.cautions': ['Lock the bar on the lowest pegs (or rest it on the safety stops) so it cannot move before you pull on it.', 'Keep the low back heavy when lowering the legs; stop the range short if it arches.', 'Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Lie on your back under the Smith machine, head toward the rails; reach back and grip the low, locked bar overhand about shoulder width. Legs straight and together, heels just off the floor.', 'Keep the knees straight and lift the legs to vertical without arching the low back.', 'Breathe out, pull on the bar and curl the hips up off the floor, driving the feet straight up toward the ceiling.', 'Roll the pelvis down one vertebra at a time, then lower the legs slowly to a hover.', 'Keep the heels off the floor and the low back heavy before the next rep.'],
  mistakes: [['Swinging the legs up', 'Lift with control; pause at vertical before the hips curl.'], ['Arching the low back when lowering', 'Keep the low back heavy and stop the legs higher if needed.'], ['Bending the knees a lot', 'Keep the legs nearly straight.'], ['Pulling the head up off the floor', 'Keep the head and shoulders down; the hands anchor on the bar.']],
  post: (m) => { const k = m.exercise.kinematics.find((x) => x.measure === 'Upper back'); if (k) k.norm = 'Shoulders and head stay on the floor, hands fixed on the bar behind the head (clinical opinion)'; },
});
const B = C.lie({ kneeFlex: 0 });
const W0 = L.fk(B.pose), S = W0.shoulder_r.p;
// bar behind the head (head toward -x): 30 cm high, 50 cm beyond the shoulder joints, hands 50 cm apart
const BAR_Y = 30, GW = 50, BAR_X = r1(S[0] - 48);
const sm = SG.smith({ x: BAR_X, follow: false, restY: BAR_Y, hookY: BAR_Y, plates: 1 });
const q = SG.armsOnSmith(B.pose, sm, BAR_Y, GW, { palm: [0, 1, 0], thumb: [0, 0, -1], dirW: 0.4, guesses: [[90, 160, 0, 20, 0], [60, 150, 30, 30, 90], [100, 170, -30, 10, -90], [80, 140, 0, 40, 180]] });
const gripErr = BB.gripErr(L.fk(q), SG.grips(sm, BAR_Y, GW)); delete q.__cost;
const base = clone(B.pose); for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) if (q.ch[j]) base.ch[j] = clone(q.ch[j]);
const K = F.curler(base);
const HEEL = 6, CURL = 34, LEG_TOP = 104;
const legs = (c, deg, knee = 4) => F.legsStraight(K.curl(c), deg, { knee, dorsi: -12 + 4 * Math.min(1, deg / 90) });
const poses = {
  hover: C.setLegs(base, { heel: HEEL, knee: 3, dorsi: -12 }),
  up30: legs(0, 30), up60: legs(0, 60, 5), up90: legs(0, 90, 6),
  lift1: legs(CURL * 0.35, 94, 6), lift2: legs(CURL * 0.7, 99, 7), top: legs(CURL, LEG_TOP, 7), topHold: legs(CURL + 1, LEG_TOP + 0.5, 7),
  down2: legs(CURL * 0.65, 98, 7), down1: legs(CURL * 0.3, 93, 6),
};
const keyframes = F.kf([[0, 'hover'], [0.6, 'hover'], [1.05, 'up30'], [1.5, 'up60'], [1.95, 'up90'], [2.35, 'lift1'], [2.7, 'lift2'], [3.05, 'top'], [3.45, 'topHold'],
  [4.05, 'down2'], [4.6, 'down1'], [5.1, 'up90'], [5.75, 'up60'], [6.4, 'up30'], [7.0, 'hover'], [7.6, 'hover']]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [...sm.props];
const peakHip = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(peakHip - 6), max: Math.ceil(peakHip + 4) };
const pelvisLift = (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']);
const rep = C.scan(ex, { upperBack: K.upperBack, lift: pelvisLift, heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'shank_r']) });
// hands on the fixed bar over the loop; body clear of the bar and frame
const sw = SG.sweep(ex, sm, { planted: [], skip: /^(hand|thumb)_/ });
const grips = SG.grips(sm, BAR_Y, GW); let hand = 0;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * 7.6), []); hand = Math.max(hand, BB.gripErr(W, grips)); } }
const Wh = L.fk(poses.hover), W9 = L.fk(poses.up90), Wt = L.fk(poses.top), d = (v) => `≈${Math.round(v)}°`;
const set = X.tolerantSet(ex);
set('Legs from the floor', 'setup', `${d(C.legFromFloor(Wh))} (heels ${r1(C.minOf(Wh, ['foot_r', 'calf_r']))} cm off the floor)`); set('Legs from the floor', 'peak', `${d(C.legFromFloor(Wt))} (vertical is 90°)`);
set('Hip flexion', 'setup', d(poses.hover.ch.hip_r.flex)); set('Hip flexion', 'peak', `${d(poses.up90.ch.hip_r.flex)} with the legs vertical, ${d(poses.top.ch.hip_r.flex)} at the top`);
set('Pelvis roll', 'setup', 'Pelvis resting'); set('Pelvis roll', 'peak', `${d(CURL)} posterior tilt; buttocks ${r1(pelvisLift(Wt))} cm off the floor`);
set('Knees', 'setup', d(C.kneeOf(Wh, 'r'))); set('Knees', 'peak', d(C.kneeOf(Wt, 'r')));
set('Upper back', 'setup', `On the floor; hands on the bar ${BAR_Y} cm high, ${r1(S[0] - BAR_X)} cm beyond the shoulders`); set('Upper back', 'peak', `Stays down (T6 moves ${r1(rep.upperBack[1])} cm); hands stay on the bar`);
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '1.35 s legs up, 1.1 s hips up, 0.4 s pause, 1.65 s hips down, 1.9 s legs down');
console.log(`Smith Hip Raise: wrote ${L.write(ex)}\n  gripErr ${gripErr.toFixed(2)} hand drift ${hand.toFixed(2)} elbow ${q.ch.elbow_r.flex} ${JSON.stringify(rep)}\n  sweep barBody ${sw.barBody} ${JSON.stringify(sw.barBodyAt)} frame ${sw.frame} ${JSON.stringify(sw.frameAt)} floor ${sw.floor}`);
C.guard(ID, rep, [gripErr > 0.5 && `hands off the bar ${gripErr}`, hand > 0.6 && `hands drift off the bar ${hand}`, sw.barBody < -0.3 && `bar into the body`, sw.frame < 0.5 && `body touches the frame`, pelvisLift(Wt) < 4 && 'pelvis barely leaves the floor', rep.heel[0] < 2 && `heels touch the floor (${rep.heel[0]})`]);
