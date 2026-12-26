// Rear Pull-up: the behind-the-neck
// pull-up on a free-standing pull-up bar. Wide overhand grip (grip points 64 cm apart); from a dead hang the body moves
// forward under the bar while the head tilts a little forward, the elbows drive straight down beside the trunk and the bar
// passes behind the head to the base of the neck; lower under control to a full hang. Legs hang with a slight knee bend.
// Bilateral. Hands planted on the bar (b6-15 hang); the behind-the-neck keys follow author-rocky-pull-up-pulldown.js: each
// key is solved for the root height that gives the asked elbow angle, then moved forward until the head and neck clear
// the bar.
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const B = require('./families/b6-15');
const M = require('./families/b8-65');

const ID = 'rear-pull-up';
const meta = M.meta({
  id: ID, name: 'Rear Pull-up', url: '',
  aliases: ['Behind-the-neck pull-up', 'Pull-up behind the neck', 'Rear wide-grip pull-up'], bodyPart: 'Back', secondary: ['Upper Arms', 'Shoulders'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (vertical pull)', plane: 'Frontal', camera: 'threeQuarter',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*', 'infraspinatus*', 'pec*'], stabilizer: ['core', 'obliques*', 'triceps*', 'serratus*', 'hip_flexors*'] },
  notes: { lats: 'Main mover: pull the upper arms down beside the trunk.', rhomboids_midtrap: 'Squeeze the shoulder blades together and down, more than in a front pull-up.', biceps: 'Bend the elbows.', post_deltoid: 'Help draw the arms down and back.', forearm_flexors: 'Hold the bar.', infraspinatus: 'Controls the rotated shoulder position.', pec: 'Helps pull the arms down early in the pull.', core: 'Keeps the body from swinging.' },
  kin: [['Elbow flexion', 'From straight arms to about 130-140 degrees at the top (clinical opinion)'], ['Grip width', 'Wide overhand grip, about 1.5 times shoulder width (Youdas 2010)', ['youdas2010']], ['Behind the neck', 'Bar behind the head at the base of the neck, head tilted slightly forward, not forced down (clinical opinion)'], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010', 'signorile2002'], planted: ['arm_r', 'arm_l'], measure: 'rootTravel',
  breathing: ['Exhale as you pull up, inhale as you lower.', 'About 4 s per rep'],
  rx: ['3', '4-8', '1-0.4-2-0.4', '1-2 times a week', 'Band-assisted first; add reps, then a slower lowering'],
  phases: [
    ['setup', 'Dead hang', 0, 0.8, 'natural', 0.35, 'Hang from the bar with a wide overhand grip, arms straight.'],
    ['set', 'Set the shoulders', 0.8, 1.1, 'natural', 0.55, 'Pull the shoulders down away from the ears.'],
    ['pull', 'Pull behind the neck', 1.1, 2.3, 'exhale', 0.95, 'Drive the elbows down beside the body; let the body move under the bar and tilt the head slightly forward.'],
    ['hold', 'Top', 2.3, 2.7, 'hold', 1, 'Bar behind the head at the base of the neck, shoulder blades squeezed.'],
    ['lower', 'Lower', 2.7, 4.4, 'inhale', 0.7, 'Lower slowly to straight arms.'],
    ['reset', 'Hang', 4.4, 4.8, 'natural', 0.35, 'Full hang; go again.'],
  ],
  mistakes: [['Jamming the head forward to reach the bar', 'Tilt the head only slightly; stop at the base of the neck.'], ['Kipping or swinging', 'Start from a still hang and brace.'], ['Half reps', 'Straighten the arms at the bottom of every rep.'], ['Shrugging at the top', 'Keep the shoulders down and back.']],
  safety: { cautions: ['Needs good shoulder external rotation; skip it if the behind-the-neck position pinches or hurts.', 'Never yank the neck forward to clear the bar.'], regressions: ['Front wide-grip pull-up.', 'Band-assisted pull-up.'], progressions: ['Slower lowering.', 'Rocky pull-up (front and behind alternating).'] },
});
const GZ = 32, TILT = 8;
const Hh = B.hang({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(TILT), pole: { r: [0.15, -0.25, 1], l: [0.15, -0.25, -1] }, plane: [20, 0] });
const K0 = B.pullKeys({ topFlex: 133, topPitch: 7, hangFlex: 12 });
const K = { hang: K0.hang, scap: K0.scap };
const back = { dir: [0.5, 0], min: 2.5 };
for (const [n, f, pitch, nk, sc, lg] of [['b1', 55, -1, 4, { protract: -8, elevate: 2 }, B.legs(10, 22, -28)], ['b2', 95, -3, 10, { protract: -14, elevate: -2 }, B.legs(13, 25, -28)], ['b3', 120, -4, 14, { protract: -16, elevate: -5 }, B.legs(14, 26, -28)], ['bt', 140, -5, 16, { protract: -18, elevate: -8 }, B.legs(15, 27, -28)]])
  K[n] = { flex: f, sc, pitch, spine: [-1, -2, -3], neck: [nk / 2, nk / 2], legs: lg, x: 0, clear: back };
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = Hh.solveKey(k);
const keyframes = M.kfs([[0, 'hang'], [0.8, 'hang'], [1.1, 'scap'], [1.5, 'b1'], [1.85, 'b2'], [2.1, 'b3'], [2.3, 'bt'], [2.7, 'bt'], [3.1, 'b3'], [3.5, 'b2'], [3.95, 'b1'], [4.4, 'scap'], [4.6, 'hang'], [4.8, 'hang']]);
const ex = H.module_(meta, Hh.contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
Hh.pin(ex);
const X = require('./families/b6-14');
const pk = X.fitMeasure(ex, 'rootTravel');
const rep = B.hangCheck(ex, Hh);
const Wh = L.fk(poses.hang, Hh.contacts), Wb = L.fk(poses.bt, Hh.contacts);
const c7 = Wb.neck_c7.p[1] - Hh.barH, shW = V.len(V.sub(Wh.shoulder_r.p, Wh.shoulder_l.p));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wh))}° in the dead hang`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wb))}° at the top`);
set('Grip width', 'setup', `Overhand, grip points ${2 * GZ} cm apart (shoulder joints ${Math.round(shW)} cm): about ${Math.round(100 * 2 * GZ / shW)}% of shoulder width`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
set('Behind the neck', 'setup', 'Body moves forward under the bar as the pull starts'); set('Behind the neck', 'peak', `Bar behind the head, base of the neck (C7) ${Math.abs(c7).toFixed(1)} cm below it; head tilted ${K.bt.neck[0] + K.bt.neck[1]}° forward`);
set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s hold, 1.7 s down');
console.log(`Rear Pull-up: wrote ${L.write(ex)}\n  c7 ${c7.toFixed(1)} rootTravel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
B.hangGate(rep);
if (c7 > 0 || c7 < -10) { console.error('FAIL: bar not at the back of the neck'); process.exitCode = 1; }
