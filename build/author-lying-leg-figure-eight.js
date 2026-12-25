// Lying Leg Figure Eight: supine
// on a mat, palms planted by the hips (arm contacts). Both straight legs lift together and the feet trace a sideways
// figure eight: across to the right and up, down through the centre, across to the left and up, back through the centre
// (one eight), then the same eight the other way round; the legs lower to the mat. The legs stay together (one hip
// abducts while the other adducts) and the pelvis stays still. Same body and leg scheme as author-lying-around-the-world.js
// (b6-20 supine family). Bilateral (both directions in one loop).
const F = require('./families/b6-20');
const { L, r1 } = F;
const { derive } = require('./families/b8-60');

const meta = derive('lying-around-the-world', {
  id: 'lying-leg-figure-eight', name: 'Lying Leg Figure Eight', url: '',
  aliases: ['Supine leg figure eights', 'Lying figure-8 leg raise', 'Double leg figure eight', 'Leg infinity circles'],
  bodyPart: 'Waist (abdominals)',
  rx: { reps: '3-5 figure eights each direction', tempo: 'About 3.5 s per figure eight', progression: 'Bigger eights, lower bottom point, slower tracing' },
  cues: [['setup', 'Lie on your back, arms by your sides, palms down. Lift both straight legs together.'],
    ['eight', 'Trace a sideways figure eight with the feet: out and up to one side, down through the middle, out and up to the other side.'],
    ['eight', 'Keep the legs glued together and the pelvis and shoulders still on the mat.'],
    ['reverse', 'Trace the eight the other way round.'], ['lower', 'Lower the legs together with control.']],
  mistakes: [['Pelvis rolling as the legs cross the middle', 'Make the eight smaller; press the palms and shoulders into the mat.'], ['Low back arching when the feet dip through the centre', 'Keep the lowest point of the eight higher.'], ['Legs drifting apart', 'Squeeze the knees and ankles together.'], ['Rushing the turns', 'Slow, smooth loops, about 3-4 s per eight.']],
  kin: [['Leg height', 'Eight centred well off the floor; the lowest point stays high enough for a flat low back (clinical opinion)'], ['Side sweep', 'Legs swing about 20 degrees to each side with the pelvis still (clinical opinion)'], ['Pelvis', 'Still on the mat (clinical opinion)'], ['Tempo', 'About 3-4 s per figure eight (clinical opinion)']],
}, (m) => {
  m.timeline.phases = [
    { id: 'setup', label: 'Lie long', start: 0, end: 0.6, breath: 'natural', cue: 'c1' },
    { id: 'lift', label: 'Lift the legs', start: 0.6, end: 1.4, breath: 'exhale', cue: 'c1' },
    { id: 'eight', label: 'Figure eight', start: 1.4, end: 4.8, breath: 'natural', cue: 'c2' },
    { id: 'reverse', label: 'Eight the other way', start: 4.8, end: 8.2, breath: 'natural', cue: 'c4' },
    { id: 'lower', label: 'Lower', start: 8.2, end: 9.0, breath: 'inhale', cue: 'c5' },
    { id: 'reset', label: 'Rest', start: 9.0, end: 9.6, breath: 'natural', cue: 'c3' }];
  m.timeline.duration = 9.6;
  const end = 9.6;
  for (const k of Object.keys(m.activation)) {
    const lo = m.activation[k][0][1], hi = Math.max(...m.activation[k].map((v) => v[1]));
    m.activation[k] = [[0, lo], [0.6, lo], [1.4, hi * 0.9], [4.8, hi], [8.2, hi], [9.0, lo + (hi - lo) * 0.4], [end, lo]];
  }
  m.exercise.muscleNotes.obliques_r = m.exercise.muscleNotes.obliques_l = 'As the legs sweep side to side through the eight, the obliques stop the pelvis rolling after them (clinical opinion).';
});

const { base, HC } = F.supineHands({ kneeFlex: 0 });
const C = 46, A = 9, SIDE = 20;   // eight centre (hip flexion), up/down amplitude at each side, side sweep (deg)
const LEG = { knee: 3, dorsi: -20, rot: 0 };
const ADD0 = -1.5;
// a: 0..360 deg. side = sin(a) (right at 90, left at 270), height = sin(2a): up on the way out to each side, down
// through the centre, so the feet draw a sideways eight.
const at = (a) => {
  const rad = (a * Math.PI) / 180, f = C + A * Math.sin(2 * rad), s = SIDE * Math.sin(rad);
  return F.legs(base, Object.assign({ flex: f, abd: ADD0 + s }, LEG), Object.assign({ flex: f, abd: ADD0 - s }, LEG));
};
const rest = F.legs(base, { flex: base.ch.hip_r.flex, abd: ADD0, knee: 2, dorsi: -18, rot: 0 });
const poses = { rest };
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.6, pose: 'rest' }];
const N = 12, T1 = 1.4, PER = 3.4;
for (let i = 0; i <= N; i++) { const nm = `e${i % N}`; if (!poses[nm]) poses[nm] = at((360 * i) / N); keyframes.push({ t: +(T1 + (PER * i) / N).toFixed(3), pose: nm }); }
for (let i = 1; i <= N; i++) { const nm = `e${(N - i) % N}`; keyframes.push({ t: +(T1 + PER + (PER * i) / N).toFixed(3), pose: nm }); }
keyframes.push({ t: 9.0, pose: 'rest' }, { t: 9.6, pose: 'rest' });
const ex = F.CA.buildModule(meta, poses, keyframes, HC);
const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk) - 3, max: Math.ceil(pk) + 3 };

const rep = F.report(ex, { gap: (W) => F.legGap(W).d, heel: (W, p) => (p.ch.hip_r.flex > 15 ? Math.min(F.heelLow(W, 'r'), F.heelLow(W, 'l')) : 99), legDeg: (W) => F.CA.legFromFloor(W, 'r') });
const Wlo = L.fk(poses.e0, HC), Whi = L.fk(poses.e2, HC), Wr = L.fk(poses.e3, HC);
const sideDeg = (W) => Math.atan2(W.ankle_r.p[2] - W.hip_r.p[2], W.ankle_r.p[0] - W.hip_r.p[0]) * 180 / Math.PI;
const lowF = Math.min(...Object.entries(poses).filter(([k]) => k !== 'rest').map(([, p]) => p.ch.hip_r.flex));
F.setKin(ex, 'Leg height', 'Legs on the mat', `Eight between hip flexion ${F.deg(lowF)} and ${F.deg(pk)} (legs ${F.deg(F.CA.legFromFloor(Wlo))} above the floor through the centre, ${F.deg(F.CA.legFromFloor(Whi))} at the high side points)`);
F.setKin(ex, 'Side sweep', '–', `${F.deg(sideDeg(Wr))} to each side (right hip abduction ${F.deg(poses.e3.ch.hip_r.abd)}, left hip adduction ${F.deg(-poses.e3.ch.hip_l.abd)})`);
F.setKin(ex, 'Pelvis', 'On the mat', `Unchanged (pelvis moves ${rep.still} cm)`);
F.setKin(ex, 'Tempo', 'Rest 0.6 s, lift 0.8 s', `${PER} s per figure eight, one each way, lower 0.8 s`);
console.log(`Lying Leg Figure Eight: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} side ${r1(sideDeg(Wr))}`);
F.CA.guard('lying-leg-figure-eight', rep, [rep.gap[0] < -0.3 && `legs interpenetrate (${rep.gap[0]} cm)`, rep.heel[0] < 3 && `heels near the mat (${rep.heel[0]} cm)`]);
