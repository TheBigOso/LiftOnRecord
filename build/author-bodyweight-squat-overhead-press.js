// Bodyweight Squat Overhead Press: feet
// about shoulder width, toes slightly out, fists at the front of the shoulders with the palms in and the elbows forward.
// Squat to just below parallel, stand all the way up, then press both empty hands straight overhead to lockout and bring
// them back to the shoulders. Built as author-band-squat-to-overhead-press.js (front squat solve, build/families/squat.js)
// without the band; the hands sit at the shoulder rack. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const K = require('./families/b4-squats2');
const C = require('./families/eq-cable');
const B = require('./families/b5-bandpull');
const meta = require('./families/b8-25').spec({
  id: 'bodyweight-squat-overhead-press', name: 'Bodyweight Squat Overhead Press', url: '', bodyPart: 'Thighs',
  aliases: ['Air squat to overhead reach', 'Bodyweight squat and press', 'Squat to press, no load'], secondary: ['Shoulders', 'Hips'],
  mechanics: 'Compound (squat, then shoulder flexion and elbow extension)',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['ant_deltoid*', 'lat_deltoid*', 'triceps*', 'hamstrings*', 'adductors*'], stabilizer: ['core', 'spinal_extensors*', 'serratus*', 'upper_traps*', 'calves*'] },
  notes: { quads: 'Main work: the squat (Escamilla 1998).', glute_max: 'Drives the hips up out of the squat.', ant_deltoid: 'Raises the arms overhead (no load: a mobility and coordination press).', triceps: 'Straighten the elbows at the top.', serratus: 'Rotates the shoulder blades up overhead.', core: 'Keeps the ribs down as the arms go overhead.' },
  breathing: ['Breathe in on the way down, breathe out as you stand and press.', 'About 1.5 s down, 0.8 s up, 0.7 s press, 1 s back'],
  rx: ['2-3', '12-15', 'Controlled', '2-4 times a week', 'Hold light dumbbells (dumbbell thruster), then add tempo'],
  phases: [
    ['setup', 'Stand', 0, 0.6, 'natural', 0.1, 'Feet about shoulder width, toes slightly out, fists at the front of the shoulders, palms in, elbows forward.'],
    ['lower', 'Squat down', 0.6, 2.05, 'inhale', 0.6, 'Sit down between the heels to just below parallel, chest tall, elbows forward.'],
    ['bottom', 'Bottom', 2.05, 2.2, 'hold', 0.8, 'Heels down, knees out over the toes.'],
    ['rise', 'Stand up', 2.2, 3.0, 'exhale', 1.0, 'Drive up through the whole foot to standing tall.'],
    ['press', 'Press', 3.0, 3.7, 'exhale', 0.6, 'Press both hands straight overhead.'],
    ['lockout', 'Lockout', 3.7, 4.1, 'hold', 0.5, 'Arms straight overhead, ribs down, biceps by the ears.'],
    ['return', 'Back to the shoulders', 4.1, 5.2, 'inhale', 0.3, 'Bring the hands back to the shoulders.'],
    ['reset', 'Reset', 5.2, 5.8, 'natural', 0.1, 'Stand tall, ready for the next rep.'],
  ],
  mistakes: [['Arching the back overhead', 'Brace and keep the ribs down.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting', 'Keep the weight over the whole foot.'], ['Pressing forward of the head', 'Finish with the hands over the shoulders.']],
  kin: [['Stance width (ankle centres)', 'About shoulder width (clinical opinion)'], ['Knee flexion', 'About 110-120 degrees at the bottom (Escamilla 1998)', ['escamilla1998']], ['Trunk inclination', 'Fairly upright (clinical opinion)'], ['Shoulder elevation at lockout', 'Arms close to vertical overhead (clinical opinion)'], ['Press timing', 'Press after standing tall (clinical opinion)'], ['Tempo', 'Controlled squat, smooth press (clinical opinion)']],
  sources: ['escamilla1998'],
  safety: { cautions: ['Shoulder pain overhead: press only as high as comfortable.'], modify: ['Squat to a box.'], regressions: ['Bodyweight squat.', 'Wall slide.'], progressions: ['Dumbbell thruster.', 'Band squat to overhead press.'] },
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion', camera: 'threeQuarter',
});

const STANCE = +(process.env.ST ?? 12), TOE = +(process.env.TOE ?? 10);
const WX = +(process.env.WX ?? 3), LZ = +(process.env.LZ ?? 6); // extra lateral offset of the hands (cm) over the dumbbell rack
const armsFn = (p) => { const q = K.rackArms(p, { level: 1, wrist: [12, -4, 1.5 + WX], elbow: [18, -24, 6 + WX] }); delete q.__err; return q; };
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 115, pitchBottom: -31, backBottom: -16, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5, rise20: 0.2 },
  keyframes: [],
}, meta);
// Press keys (right arm solved, mirrored), from the standing pose: hands leave the shoulders at chin height with the
// elbows forward, pass the forehead with the elbows moving out, and lock out over the shoulders with the palms in.
const PRESS = [
  { n: 'p1', legs: 'stand', wrist: [11, 10, 1 + WX], elbowHint: [1, -0.6, 0.5], sc: { protract: 6, elevate: 10 } },
  { n: 'p2', legs: 'stand', wrist: [6, 32, 2 + WX], elbowHint: [0.6, -0.3, 1], sc: { protract: 5, elevate: 14 } },
  { n: 'lock', legs: 'stand', wrist: [1, r1(L.reach(5) - 0.3 - LZ * 0.1), -2 + LZ], elbowHint: [0.3, 0, 1], sc: { protract: 4, elevate: 18 } },
];
let g = K.chOf(poses.stand);
const err = {};
for (const k of PRESS) { const q = K.pressArm(poses[k.legs], k, g); err[k.n] = q.__err; g = K.chOf(q); delete q.__err; poses[k.n] = K.mirrorArms(q); delete poses[k.n].__err; }
poses.lockHold = clone(poses.lock); poses.lockHold.ch.elbow_r.flex = poses.lockHold.ch.elbow_l.flex = r1(poses.lock.ch.elbow_r.flex + 2);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
ex.keyframes = [{ t: 0, pose: 'stand' }, { t: ph.lower.start, pose: 'stand' }, { t: 0.95, pose: 'l25' }, { t: 1.3, pose: 'l50' }, { t: 1.7, pose: 'l75' }, { t: ph.bottom.start, pose: 'bottom' },
  { t: 2.12, pose: 'bottomSettle' }, { t: ph.bottom.end, pose: 'bottom' }, { t: 2.5, pose: 'rise50' }, { t: 2.75, pose: 'rise20' }, { t: ph.rise.end, pose: 'stand' },
  { t: 3.3, pose: 'p1' }, { t: 3.55, pose: 'p2' }, { t: ph.press.end, pose: 'lock' }, { t: ph.lockout.end, pose: 'lockHold' }, { t: 4.55, pose: 'p2' }, { t: 4.9, pose: 'p1' }, { t: ph.return.end, pose: 'stand' }, { t: D, pose: 'stand' }];
ex.props = [];

const H = require('./families/hips'), X = require('./families/b6-14');
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
C.limits(poses);
const Wt = L.fk(poses.stand, contacts), Wl = L.fk(poses.lock, contacts);
const elev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
const elbowAng = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const set = (prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error(prefix); k[field] = v; };
set('Stance width', 'setup', `${2 * STANCE} cm, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(rep.kneeR[1])}° (hip ${Math.round(r.hipBottom)}°)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward at the bottom`);
set('Shoulder elevation', 'setup', `≈${Math.round(elev(Wt))}° with the hands at the shoulders (upper arm from vertical)`); set('Shoulder elevation', 'peak', `≈${Math.round(elev(Wl))}° at lockout, elbows ≈${Math.round(elbowAng(Wl))}° from straight`);
set('Press timing', 'setup', 'Hands stay at the shoulders through the squat'); set('Press timing', 'peak', 'Press starts once standing tall; lockout 0.7 s later');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.45 s down, 0.15 s bottom, 0.8 s up, 0.7 s press, 0.4 s lockout, 1 s back to the shoulders');
delete r.Wb; delete r.Wt;
X.fitMeasure(ex, 'kneeFlexion', 4);
console.log(`Bodyweight Squat Overhead Press: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  press ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
X.finishChecks(ex, 'bodyweight-squat-overhead-press', rep);
