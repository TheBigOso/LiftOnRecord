// Seated Chin-up: sitting on the floor
// under a low bar (116 cm), legs long in front with the heels on the floor, hands on the bar with an underhand grip about
// shoulder width, arms straight and the trunk upright. Pull the chest up to the bar: the hips leave the floor and the body
// swings up about the heels until the chin reaches the bar with the body leaning back about 35 degrees (knees softly bent),
// then lower back to the seat. Hands fixed on the bar (underhand frames as author-chin-up.js), heels planted
// (build/families/b8-25.js lowBarPull). Bilateral. NARROW=1 builds the narrow-grip version (author-narrow-seated-chin-up.js).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/b8-25');
const X = require('./families/b6-14');
const NARROW = !!(module.parent && module.parent.narrow) || process.env.NARROW === '1';
const ID = NARROW ? 'narrow-seated-chin-up' : 'seated-chin-up';
const NAME = NARROW ? 'Narrow Seated Chin up' : 'Seated Chin-up';
const GZ = NARROW ? 7.5 : 17;
const meta = C.spec({
  id: ID, name: NAME, url: NARROW ? '' : '', bodyPart: 'Back',
  aliases: NARROW ? ['Close-grip seated chin-up', 'Narrow underhand low-bar pull-up from sitting', 'Seated close chin-up'] : ['Low-bar chin-up from sitting', 'Seated underhand pull-up', 'Floor-seated chin-up'],
  secondary: ['Upper arms'], equipment: ['Low bar'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension, elbow flexion; feet-supported)',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'serratus*'] },
  notes: { lats: 'Main pulling muscle (Youdas et al. 2010).', biceps: NARROW ? 'The close underhand grip loads the biceps strongly.' : 'Underhand grip, strong biceps line of pull (Youdas et al. 2010).', rhomboids_midtrap: 'Draw the shoulder blades back and down.', glute_max: 'Lifts the hips off the floor as you rise.', hamstrings: 'Help hold the hips up from the heels.', core: 'Keeps the body in one line.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.2 s up, short hold, 2 s down'],
  rx: ['3', '8-12', '1-1-2-0', '2-3 times a week', 'Lower bar or feet closer to the hips for less help, then the full chin-up'],
  phases: [
    ['setup', 'Seated hang', 0, 0.6, 'inhale', 0.3, `Sit under the bar, legs long, heels down; hold it with an underhand grip ${NARROW ? 'hands close together' : 'about shoulder width'}, arms straight.`],
    ['pull', 'Pull up', 0.6, 1.9, 'exhale', 1.0, 'Pull the chest to the bar; the hips leave the floor and the body swings up about the heels.'],
    ['top', 'Chin to the bar', 1.9, 2.3, 'hold', 1.0, 'Chin at the bar, shoulders down, elbows tucked in.'],
    ['lower', 'Lower', 2.3, 4.3, 'inhale', 0.5, 'Lower slowly until you are sitting with straight arms.'],
    ['reset', 'Reset', 4.3, 4.8, 'natural', 0.2, 'Sit tall, arms long.'],
  ],
  mistakes: [['Pushing with the legs', 'The arms do the work; the heels only pivot.'], ['Shrugging up to the bar', 'Shoulders down, chest up.'], ['Dropping back to the floor', 'Lower over about 2 seconds.'], ['Hips piking at the top', 'Squeeze the glutes; the body ends nearly straight.']],
  kin: [['Elbow flexion', 'From straight arms to deep flexion at the top (Youdas et al. 2010)', ['youdas2010']], ['Grip width', NARROW ? 'Underhand, hands close together (clinical opinion)' : 'Underhand, about shoulder width (clinical opinion)'], ['Body angle', 'Seated upright at the bottom, leaning back with the hips up at the top (clinical opinion)'], ['Chin height', 'Chin reaches the bar at the top (clinical opinion)'], ['Tempo', 'About 1.2 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Make sure the bar is secure and will not roll.', 'Elbow or wrist pain with the underhand grip: try a neutral grip.'], modify: ['Bend the knees and put the feet flat for more help.'], regressions: ['Bent-knee version.', 'Band seated row.'], progressions: ['Feet raised on a box.', 'Chin-up on a high bar.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'rootTravel', camera: 'threeQuarter',
});
const B = { x: -6, pitch: -2, flex: 10, sc: { protract: 4, elevate: 24 }, spine: [2, 2, 2], neck: [2, 0], hip: { flex: 90 }, knee: 3 };
const T = { x: 22, pitch: 35, flex: NARROW ? +(process.env.TF || 132) : 145, sc: { protract: -16, elevate: -9 }, spine: [-2, -4, -4], neck: [-3, -3], hip: { flex: 15 }, knee: 15 };
const mix = (a, b, f) => a + (b - a) * f;
const key = (f) => ({ x: 'auto', pitch: r1(mix(B.pitch, T.pitch, f)), flex: r1(mix(B.flex, T.flex, f)), sc: { protract: r1(mix(B.sc.protract, T.sc.protract, f)), elevate: r1(mix(B.sc.elevate, T.sc.elevate, f)) },
  spine: B.spine.map((v, i) => r1(mix(v, T.spine[i], f))), neck: B.neck.map((v, i) => r1(mix(v, T.neck[i], f))), hip: { flex: r1(mix(90, 15, f)) }, knee: r1(mix(3, 15, f)) });
const FS = [0, 0.08, 0.18, 0.3, 0.42, 0.55, 0.68, 0.8, 0.9, 1];
const keys = {}; FS.forEach((f, i) => { keys[`k${i}`] = key(f); });
const ease = (x) => x * x * (3 - 2 * x), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const N = FS.length - 1, frames = [['k0', 0], ['k0', 0.6]];
FS.forEach((f, i) => { if (i) frames.push([`k${i}`, +(0.6 + 1.3 * inv(f)).toFixed(3)]); });
frames.push([`k${N}`, 2.3]);
for (let i = N - 1; i >= 0; i--) frames.push([`k${i}`, +(2.3 + 2.0 * inv(1 - FS[i])).toFixed(3)]);
frames.push(['k0', 4.8]);
const r = C.lowBarPull(meta, { barH: 116.5, gz: GZ, tilt: NARROW ? 0 : 2, feet: { half: 10, x: 78, y: 7, pitch: -50 }, xRange: [-40, 60], keys, frames, pole: NARROW ? [1, -0.3, 0.6] : undefined });
const { ex, rep, poses, contacts } = r;
const W0 = L.fk(poses.k0, contacts), Wt = L.fk(poses[`k${N}`], contacts);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const lean = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
const chin = H.bottomOf(Wt, 'jaw') - 116.5, seat = H.bottomOf(W0, 'buttock_r');
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elb(W0)}° (arms straight)`); set('Elbow flexion', 'peak', `≈${elb(Wt)}°`);
set('Grip width', 'setup', `Underhand, grip points ${2 * GZ} cm apart`); set('Grip width', 'peak', 'Unchanged (hands fixed on the bar)');
set('Body angle', 'setup', `Seated, trunk ≈${lean(W0)}° from vertical`); set('Body angle', 'peak', `Hips up, trunk leaning back ≈${lean(Wt)}°`);
set('Chin height', 'setup', `Chin ${Math.round(-(H.bottomOf(W0, 'jaw') - 116.5))} cm below the bar`); set('Chin height', 'peak', `Chin ${r1(Math.abs(chin))} cm ${chin >= 0 ? 'above' : 'below'} the bar`);
set('Tempo', 'setup', 'Seated hang 0.6 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
X.fitMeasure(ex, 'rootTravel', 3);
console.log(`${NAME}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} bar ${JSON.stringify(r.barClr)} grip ${r.grip2.toFixed(2)} legErr ${JSON.stringify(r.legErr)} chin ${r1(chin)} seat ${r1(seat)}`);
X.finishChecks(ex, ID, rep);
const fails = [];
if (r.barClr.d < 0.3) fails.push('body through the bar');
if (Math.max(...Object.values(r.legErr)) > 0.8) fails.push('heels off their targets');
if (chin < -3) fails.push('chin well below the bar');
if (seat > 3) fails.push('not seated at the bottom');
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
module.exports = { ex };
