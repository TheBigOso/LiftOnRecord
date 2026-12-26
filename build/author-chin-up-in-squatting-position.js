// Chin up (in squatting position):
// a feet-assisted chin-up on a low bar (147 cm). Feet flat on the floor about hip width, toes a little out, the
// body in a deep squat under the bar, hanging from it with an underhand grip about shoulder width and straight arms. Pull
// with the arms (the legs help) until the chin clears the bar, the knees straightening to about 30 degrees, then lower back
// into the deep squat. Hands fixed on the bar (underhand frames as author-chin-up.js), feet planted
// (build/families/b8-25.js lowBarPull; each key's root height comes from the arm length, the root x from the knee angle).
// Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/b8-25');
const X = require('./families/b6-14');
const ID = 'chin-up-in-squatting-position', BAR = 147;
const meta = C.spec({
  id: ID, name: 'Chin up (in squatting position)', url: '', bodyPart: 'Back',
  aliases: ['Squat chin-up on a low bar', 'Feet-assisted chin-up', 'Low-bar squat pull-up'], secondary: ['Upper arms', 'Thighs'], equipment: ['Low bar'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension and adduction, elbow flexion; leg-assisted)',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'quads*', 'glute_max*'], stabilizer: ['core', 'serratus*', 'calves*'] },
  notes: { lats: 'Main pulling muscle (Youdas et al. 2010).', biceps: 'Underhand grip, strong biceps line of pull.', quads: 'Give as much help as needed from the squat; less leg drive means more arm work.', glute_max: 'Helps stand up out of the squat.', core: 'Keeps the trunk upright under the bar.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.3 s up, short hold, 2 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2-3 times a week', 'Use the legs less each week, then progress to negatives and full chin-ups'],
  phases: [
    ['setup', 'Squat hang', 0, 0.6, 'inhale', 0.3, 'Squat under the bar, feet flat, and hold it with an underhand grip about shoulder width, arms straight.'],
    ['pull', 'Pull up', 0.6, 1.9, 'exhale', 1.0, 'Pull the elbows down and back; let the legs help only as much as needed until the chin clears the bar.'],
    ['top', 'Chin over the bar', 1.9, 2.3, 'hold', 1.0, 'Chin over the bar, chest up, shoulders down.'],
    ['lower', 'Lower', 2.3, 4.3, 'inhale', 0.5, 'Lower slowly back into the squat with straight arms.'],
    ['reset', 'Reset', 4.3, 4.8, 'natural', 0.2, 'Settle in the squat, heels down.'],
  ],
  mistakes: [['Jumping with the legs', 'Pull with the arms first; the legs only assist.'], ['Heels lifting', 'Keep the feet flat through the squat.'], ['Shrugging at the top', 'Shoulders down, chest to the bar.'], ['Dropping into the squat', 'Lower over about 2 seconds.']],
  kin: [['Elbow flexion', 'From straight arms to deep flexion at the top (Youdas et al. 2010)', ['youdas2010']], ['Knee flexion', 'Deep squat at the bottom, knees partly straight at the top (clinical opinion)'], ['Grip width', 'Underhand, about shoulder width (clinical opinion)'], ['Chin height', 'Chin clears the bar at the top (clinical opinion)'], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Make sure the bar is secure.', 'Knee pain in the deep squat: start from a higher squat.'], modify: ['Higher bar for a shallower squat.'], regressions: ['More leg drive.'], progressions: ['Less leg drive.', 'Chin-up negatives.', 'Full chin-up.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'kneeFlexion', camera: 'threeQuarter',
});
const B = { pitch: 2, flex: 10, sc: { protract: 4, elevate: 24 }, spine: [6, 4, 2], neck: [2, 0], knee: 118 };
const T = { pitch: 6, flex: 140, sc: { protract: -16, elevate: -9 }, spine: [-2, -4, -4], neck: [-3, -3], knee: 30 };
const mix = (a, b, f) => a + (b - a) * f;
const key = (f) => ({ x: 'auto', pitch: r1(mix(B.pitch, T.pitch, f)), flex: r1(mix(B.flex, T.flex, f)), sc: { protract: r1(mix(B.sc.protract, T.sc.protract, f)), elevate: r1(mix(B.sc.elevate, T.sc.elevate, f)) },
  spine: B.spine.map((v, i) => r1(mix(v, T.spine[i], f))), neck: B.neck.map((v, i) => r1(mix(v, T.neck[i], f))), hip: { flex: r1(mix(110, 30, f)), abd: 10 }, knee: r1(mix(B.knee, T.knee, f)), abd: 10 });
const FS = [0, 0.08, 0.18, 0.3, 0.42, 0.55, 0.68, 0.8, 0.9, 1];
const keys = {}; FS.forEach((f, i) => { keys[`k${i}`] = key(f); });
const ease = (x) => x * x * (3 - 2 * x), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const N = FS.length - 1, frames = [['k0', 0], ['k0', 0.6]];
FS.forEach((f, i) => { if (i) frames.push([`k${i}`, +(0.6 + 1.3 * inv(f)).toFixed(3)]); });
frames.push([`k${N}`, 2.3]);
for (let i = N - 1; i >= 0; i--) frames.push([`k${i}`, +(2.3 + 2.0 * inv(1 - FS[i])).toFixed(3)]);
frames.push(['k0', 4.8]);
const FX = +(process.env.FX ?? 0);
const r = C.lowBarPull(meta, { barH: BAR, gz: 17, feet: { half: 13, x: FX, pitch: 0, yaw: 15 }, xRange: [-45, FX - 2], keys, frames });
const { ex, rep, poses, contacts } = r;
const W0 = L.fk(poses.k0, contacts), Wt = L.fk(poses[`k${N}`], contacts);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const chin = H.bottomOf(Wt, 'jaw') - BAR;
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elb(W0)}° (arms straight)`); set('Elbow flexion', 'peak', `≈${elb(Wt)}°`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (deep squat)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Grip width', 'setup', 'Underhand, grip points 34 cm apart'); set('Grip width', 'peak', 'Unchanged (hands fixed on the bar)');
set('Chin height', 'setup', `Chin ${Math.round(-(H.bottomOf(W0, 'jaw') - BAR))} cm below the bar`); set('Chin height', 'peak', `Chin ${r1(Math.abs(chin))} cm ${chin >= 0 ? 'above' : 'below'} the bar`);
set('Tempo', 'setup', 'Squat hang 0.6 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
X.fitMeasure(ex, 'kneeFlexion', 4);
console.log(`Squat chin-up: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} bar ${JSON.stringify(r.barClr)} grip ${r.grip2.toFixed(2)} legErr ${JSON.stringify(r.legErr)} chin ${r1(chin)} x ${[0, N].map((i) => poses[`k${i}`].root.pos[0])} y ${[0, N].map((i) => poses[`k${i}`].root.pos[1])}`);
X.finishChecks(ex, ID, rep);
const fails = [];
if (r.barClr.d < 0.3) fails.push('body through the bar');
if (Math.max(...Object.values(r.legErr)) > 0.8) fails.push('feet off their targets');
if (chin < 0) fails.push('chin below the bar');
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
module.exports = { ex };
