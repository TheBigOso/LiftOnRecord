// Dumbbell Biceps Curl with Overhead Extension on Stability Ball:
// seated tall on a 55 cm stability ball, feet flat about shoulder width (planted leg
// contacts; seated base from b4-shoulders2.js benchEnd with the bench replaced by the ball), a dumbbell in each hand. One rep:
// curl both dumbbells up (palms turning from facing in to up), raise the elbows forward and up until they point at the ceiling with the dumbbells
// behind the head (palms turning in), extend the elbows to straight arms overhead, then reverse the whole path back down to
// the thighs. Bilateral; arm keys solved from world elbow / forearm directions with b3-shoulders.js solveArm, left mirrored.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const F3 = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const GA = require('./families/gear-attach');
const BB = require('./families/b8-18-ball');
const B3 = require('./families/b3-back');
const { gmeta, GV } = require('./families/b8-18');
const G = require('./families/gear-g3attach');
const meta = gmeta({
  id: 'dumbbell-biceps-curl-with-overhead-extension-on-stability-ball', name: 'Dumbbell Biceps Curl with Overhead Extension on Stability Ball', url: GV(11399, 'dumbbell-biceps-curl-with-overhead-extension-on-stability-ball'),
  aliases: ['Stability ball curl to overhead triceps extension', 'Seated ball curl and overhead extension combo', 'Swiss ball biceps curl with triceps extension'],
  bodyPart: 'Upper arms (biceps and triceps)', secondary: ['Shoulders', 'Core'], equipment: ['Dumbbell', 'Stability ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (elbow flexion, shoulder flexion, elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 80, pitch: 8, label: 'Front' } },
  muscles: { target: G.both('biceps', 'triceps'), synergist: G.both('brachialis', 'ant_deltoid', 'forearm_flexors'), stabilizer: [...G.both('serratus', 'upper_traps', 'obliques', 'spinal_extensors'), 'core'] },
  notes: { biceps_r: 'Curls the dumbbell up (palm up) and lowers it at the end of the rep (Oliveira 2009 on curl activation).', biceps_l: 'Curls the dumbbell up (palm up) and lowers it at the end of the rep (Oliveira 2009).', triceps_r: 'Straightens the elbow overhead, where the long head is lengthened; overhead extension training grew the triceps more than neutral-arm training (Eur J Sport Sci 2022).', triceps_l: 'Straightens the elbow overhead (Eur J Sport Sci 2022).', brachialis_r: 'Flexes the elbow with the biceps.', brachialis_l: 'Flexes the elbow with the biceps.', ant_deltoid_r: 'Raises the bent arm overhead.', ant_deltoid_l: 'Raises the bent arm overhead.', forearm_flexors_r: 'Grip the dumbbell.', forearm_flexors_l: 'Grip the dumbbell.', serratus_r: 'Rotates the shoulder blade up for the overhead position.', serratus_l: 'Rotates the shoulder blade up for the overhead position.', upper_traps_r: 'Support the shoulder blade overhead.', upper_traps_l: 'Support the shoulder blade overhead.', obliques_r: 'Keep the trunk still on the ball.', obliques_l: 'Keep the trunk still on the ball.', spinal_extensors_r: 'Hold the trunk tall on the ball.', spinal_extensors_l: 'Hold the trunk tall on the ball.', core: 'Keeps the ribs down overhead and the seat steady (Escamilla 2016 on Swiss-ball work).' },
  breathing: { pattern: 'Exhale on the curl and on the extension; inhale as the elbows bend behind the head and on the way down.', cadence: 'About 7 s per full rep' },
  rx: { reps: '8-12', tempo: 'Controlled, one smooth sequence', progression: 'Heavier dumbbells once the overhead part stays strict' },
  phases: [
    { id: 'setup', label: 'Seated on the ball', end: 0.6, cue: 'Sit tall on the ball, feet flat and about shoulder width. Dumbbells hanging at the sides, palms facing in.', w: 0.15 },
    { id: 'curl', label: 'Curl', end: 1.6, breath: 'exhale', cue: 'Breathe out and curl both dumbbells up to the shoulders, turning the palms up, elbows at the sides.', w: 0.7 },
    { id: 'raise', label: 'Elbows up', end: 2.6, breath: 'inhale', cue: 'Raise the elbows forward and up until they point at the ceiling, dumbbells behind the head, palms turning in.', w: 0.5 },
    { id: 'extend', label: 'Extend overhead', end: 3.4, breath: 'exhale', cue: 'Straighten the elbows to press the dumbbells straight up; upper arms stay by the ears.', w: 1 },
    { id: 'top', label: 'Hold', end: 3.8, cue: 'Arms straight overhead, ribs down, sitting tall.', w: 0.9 },
    { id: 'bend', label: 'Bend behind the head', end: 4.6, breath: 'inhale', cue: 'Bend the elbows slowly to lower the dumbbells behind the head.', w: 0.8 },
    { id: 'lowerArms', label: 'Elbows down', end: 5.6, cue: 'Bring the elbows forward and down to the sides, dumbbells back at the shoulders.', w: 0.6 },
    { id: 'uncurl', label: 'Lower', end: 6.6, cue: 'Lower the dumbbells slowly to the sides, palms turning back in.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 7.2, cue: 'Sit tall, re-brace and repeat.', w: 0.15 },
  ],
  mistakes: [['Swinging the curl', 'Keep the elbows at the sides and curl under control.'], ['Elbows flaring wide overhead', 'Keep the upper arms close to the ears during the extension.'], ['Arching the back overhead', 'Ribs down, brace; use lighter dumbbells.'], ['Rolling on the ball', 'Feet flat and wide enough; sit on the top of the ball.']],
  kin: [['Elbow flexion', 'Curl to about 140 degrees; overhead, from about 120 degrees behind the head to straight (clinical opinion); curl activation in Oliveira 2009', ['oliveira2009']], ['Shoulder flexion', 'From the arms at the sides to the upper arms vertical beside the head (clinical opinion); the overhead position lengthens the long head of the triceps (Eur J Sport Sci 2022)', ['overhead2022']], ['Forearm rotation', 'Palms in at the sides, turning up through the curl, then in (neutral) for the overhead extension (clinical opinion)', []], ['Seat on the ball', 'Sitting tall on top of the ball, hips and knees about 90 degrees; Swiss-ball sitting adds a balance demand (Escamilla 2016)', ['escamilla2016']], ['Tempo', 'One smooth sequence of about 7 s (clinical opinion)', []]],
  safety: { cautions: ['Use an exercise-rated ball inflated firm, on a non-slip floor.', 'Shoulder pain overhead: skip the overhead part or keep it short.', 'Light dumbbells: they pass behind the head.'], modify: ['Sit on a bench instead of the ball.'], regressions: ['Seated dumbbell curl.', 'Seated overhead dumbbell extension.'], progressions: ['Heavier dumbbells.', 'Feet closer together on the ball.'] },
  act: { biceps_r: [0.1, 0.6], biceps_l: [0.1, 0.6], triceps_r: [0.08, 0.75], triceps_l: [0.08, 0.75], brachialis_r: [0.1, 0.5], brachialis_l: [0.1, 0.5], ant_deltoid_r: [0.08, 0.5], ant_deltoid_l: [0.08, 0.5], forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3], serratus_r: [0.05, 0.4], serratus_l: [0.05, 0.4], upper_traps_r: [0.05, 0.35], upper_traps_l: [0.05, 0.35], obliques_r: [0.1, 0.25], obliques_l: [0.1, 0.25], spinal_extensors_r: [0.1, 0.25], spinal_extensors_l: [0.1, 0.25], core: [0.12, 0.35] },
  props: [{ id: 'dbR', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_l', grip: 'handle' } }],
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 3.4, label: 'Curl, elbows up, extend' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
// the biceps / triceps rows use the per-key elbow measured below
const SEAT = +(process.env.SEAT ?? 50), D = 55, SQ = +(((D - SEAT) / D)).toFixed(3);
const be = S.benchEnd({ seatH: SEAT, stance: 22, front: 14 });
const contacts = be.contacts, base = clone(be.pose);
const W0 = L.fk(base, contacts);
const bp = require('./families/b3-chest').planePoint(W0, 'buttock_r', [0, 1, 0]);
const ballG = GA.stabilityBall({ x: r1(bp[0]), d: D, squash: SQ }), ball = BB.ballOf(ballG.prop);
const n = (v) => V.norm(v), D2R = Math.PI / 180;
const rotX = (ua, flex) => { // forearm direction: ua rotated by `flex` deg toward the front / back in the sagittal plane of the arm
  const side = n(V.cross(ua, [0, 0, 1])); return n(V.add(V.scale(ua, Math.cos(flex * D2R)), V.scale(side, Math.sin(flex * D2R))));
};
// key: ua (upper arm dir), fa (forearm dir), palm, sc
const KEYS = {
  k0: { ua: [0.02, -1, +(process.env.UZ ?? 0.32)], fa: [0.06, -1, +(process.env.FZ ?? 0.32)], palm: [0.2, 0, -1], sc: [0, 0] },
  k1: { ua: [0.04, -1, +(process.env.K1U ?? 0.3)], fa: [1, -0.25, +(process.env.K1F ?? 0.4)], palm: [0.1, 0.3, -1], sc: [1, 0] },
  k1b: { ua: [0.08, -1, 0.12], fa: [0.75, 0.6, 0.05], palm: [-0.6, 0.75, -0.3], sc: [1, 1] },
  k2: { ua: [0.14, -1, 0.06], fa: [0.62, 0.78, 0], palm: [-0.78, 0.62, -0.1], sc: [2, 2] },
  k2b: { ua: [1, -0.1, 0.18], fa: [0.1, 1, -0.05], palm: [-0.8, 0.1, -0.6], sc: [4, 8] },
  k3: { ua: [0.12, 1, 0.22], fa: [-0.8, -0.55, -0.05], palm: [0, 0, -1], sc: [2, 22] },
  k3b: { ua: [0.08, 1, 0.2], fa: [-0.55, 0.83, 0], palm: [0, 0, -1], sc: [2, 24] },
  k4: { ua: [0.05, 1, 0.17], fa: [0.05, 1, 0.12], palm: [0, 0, -1], sc: [2, 26] },
};
const poses = {}, err = {};
let g = { plane: 20, elev: 8, axial: 0, flex: 10, pron: 0 };
for (const [name, k] of Object.entries(KEYS)) {
  const p = clone(base); p.ch.sc_r = { protract: k.sc[0], elevate: k.sc[1] };
  const Sh = L.fk(p, contacts).shoulder_r.p, E = V.add(Sh, V.scale(n(k.ua), L.UA)), Wr = V.add(E, V.scale(n(k.fa), L.FA));
  const q = F3.solveArm(p, { wrist: Wr, elbow: E, wElbow: 2, palm: k.palm, wPalm: 3, guess: g });
  err[name] = q.__err; delete q.__err; g = F3.armGuess(q); poses[name] = B3.wrapPose(F3.mirrorArm(q));
}
const PT = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const mid = (id) => +((PT[id].start + PT[id].end) / 2).toFixed(2);
const keyframes = [['k0', 0], ['k0', PT.curl.start], ['k1', +(PT.curl.start + 0.4).toFixed(2)], ['k1b', +(PT.curl.start + 0.75).toFixed(2)], ['k2', PT.curl.end], ['k2b', mid('raise')], ['k3', PT.raise.end], ['k3b', mid('extend')], ['k4', PT.extend.end], ['k4', PT.top.end],
  ['k3b', mid('bend')], ['k3', PT.bend.end], ['k2b', mid('lowerArms')], ['k2', PT.lowerArms.end], ['k1b', +(PT.uncurl.start + 0.3).toFixed(2)], ['k1', +(PT.uncurl.start + 0.65).toFixed(2)], ['k0', PT.uncurl.end], ['k0', PT.reset.end]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ballG.prop, ...meta.props];
const rep = S.scan(ex);
F3.gate('dumbbell-biceps-curl-with-overhead-extension-on-stability-ball', rep);
const rb = BB.ballSweep(ex, ball, { grips: [{ side: 'r' }, { side: 'l' }], rest: ['buttock_r', 'buttock_l', 'pelvis'], n: 300 });
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const Wk = Object.fromEntries(Object.keys(KEYS).map((k) => [k, L.fk(poses[k], contacts)])), set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elb(Wk.k0)}° at the sides`); set('Elbow flexion', 'peak', `curl ≈${elb(Wk.k2)}°, behind the head ≈${elb(Wk.k3)}°, overhead ≈${elb(Wk.k4)}°`);
set('Shoulder flexion', 'setup', `≈${Math.round(S.humElev(Wk.k0))}° (arms at the sides)`); set('Shoulder flexion', 'peak', `≈${Math.round(S.humElev(Wk.k4))}° overhead`);
set('Forearm rotation', 'setup', 'Palms facing in at the sides, turning up through the curl'); set('Forearm rotation', 'peak', 'Palms facing each other overhead');
set('Seat on the ball', 'setup', `${D} cm ball (seat ${SEAT} cm with the flattening under load), buttocks on top; knees ≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Seat on the ball', 'peak', 'Unchanged (trunk tall, ball still)');
set('Tempo', 'setup', 'Seated 0.6 s'); set('Tempo', 'peak', '1 s curl, 1 s elbows up, 0.8 s extend, 0.4 s hold, then the same path back down in about 3 s');
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 4)), max: Math.ceil(tf + 4) };
console.log(`Dumbbell Biceps Curl with Overhead Extension on Stability Ball: wrote ${L.write(ex)}\n  ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  ball ${JSON.stringify(rb)}`);
if (rb.dbBall < 0.3 || rb.bodyBall < -0.5 || rb.rest[0] < -1.5 || rb.rest[0] > 1.5) { console.error('FAIL: ball contact or clearance'); process.exitCode = 1; }
