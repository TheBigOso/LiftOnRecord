// Around the World Lying on Floor:
// prone on a mat, forehead just off the mat, legs long and resting (unlike the around-the-world superman, the
// legs and chest stay down). The straight arms hover a hand's height above the mat overhead, then sweep out to the
// sides and down to the hips in a wide arc, palms down, and sweep back overhead; one circuit each way, then the arms
// lower. Bilateral, body weight. Each key's arm is fitted so the hand stays about 6 cm off the mat (b7-23.js fitPl).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');

const m = F.meta({
  id: 'around-the-world-lying-on-floor', name: 'Around the World Lying on Floor', aliases: ['Prone around the world', 'Prone arm sweeps', 'Floor around the world (arms only)', 'Prone swimmer arm circles'],
  bodyPart: 'Upper back (trapezius, rhomboids) and rear shoulders', secondary: ['Shoulders (rotator cuff)', 'Lats'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (straight-arm shoulder circumduction above the floor, prone)', plane: 'Frontal', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['lat_deltoid*', 'infraspinatus*', 'lats*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Holds the shoulder blades back and down so the arms can hover through the whole arc (Ekstrom 2003 prone raises).', post_deltoid: 'Keeps the straight arms off the mat.', lat_deltoid: 'Carries the arms around at shoulder level.', infraspinatus: 'Controls arm rotation through the arc.', lats: 'Draws the arms down toward the hips at the end of the arc.', spinal_extensors: 'Keep the upper back long.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out as the arms sweep down to the hips, in as they sweep back overhead.', 'About 2 s each way'],
  rx: ['2-3', '4-6 circuits', 'About 2 s down to the hips, 2 s back overhead', '2-4 times a week', 'More circuits, then light plates in the hands, then the around-the-world superman'],
  phases: [['setup', 'Lie face down', 0, 1, 'natural', 0.05, 'Lie face down, forehead just off the mat, arms long overhead, palms down.'],
    ['lift', 'Lift the arms', 1, 1.6, 'natural', 0.6, 'Set the shoulder blades and lift the straight arms just off the mat.'],
    ['down', 'Sweep to the hips', 1.6, 3.6, 'exhale', 0.8, 'Sweep the arms out wide and down to the hips, hands hovering.'],
    ['up', 'Sweep overhead', 3.6, 5.6, 'inhale', 0.8, 'Sweep them back around and overhead.'],
    ['lower', 'Lower', 5.6, 6.2, 'natural', 0.2, 'Lower the arms to the mat.'],
    ['reset', 'Relax', 6.2, 7, 'natural', 0.05, 'Relax, then repeat.']],
  mistakes: [['Hands dragging on the mat', 'Keep the hands hovering for the whole arc.'], ['Bending the elbows', 'Keep the arms long.'], ['Lifting the chest and head', 'Keep the forehead near the mat.'], ['Shrugging', 'Shoulders down, away from the ears.']],
  kin: [['Arm arc', 'Straight arms from overhead, out to the sides and down to the hips (clinical opinion)'], ['Hand height', 'Hands a few cm off the mat through the arc (clinical opinion)'], ['Shoulder blades', 'Set back and down (clinical opinion)'], ['Trunk', 'Chest, pelvis and legs stay on the mat (clinical opinion)'], ['Tempo', 'About 2 s each way (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Shoulder pinching overhead: start the arc a little wider.', 'Neck discomfort: rest the forehead on a folded towel.'], modify: ['Smaller arc (overhead to the T only).', 'Forehead on a folded towel.'], regressions: ['Floor T raise.', 'Lying front raise.'], progressions: ['Light plates in the hands.', 'Around the world superman.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 3.6, label: 'Arms sweep around to the hips' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const B = F.prone();
const HV = 6;
const kf = (e, f = 1) => (pl) => ({ up: [e, pl], fore: [e, pl], palm: [1, 0, 0], wPalm: 2, sc: { protract: r1(2 - 8 * f), elevate: r1(e > 110 ? 6 : e < 50 ? -4 : 0) } });
const fit = (e, h, part = 'hand', f = 1) => { const k = kf(e, f); return k(F.fitPl(B.pose, k, h, { part, lo: -60, hi: 60 })); };
const ES = [165, 140, 115, 90, 65, 40, 22];
const keys = { rest: fit(165, 0.3, 'arm', 0) };
ES.forEach((e, i) => { keys[`a${i}`] = fit(e, HV); });
const seq = [[0, 'rest'], [1, 'rest'], [1.6, 'a0']];
const N = ES.length - 1;
for (let i = 1; i <= N; i++) seq.push([+(1.6 + (2 * i) / N).toFixed(3), `a${i}`]);
for (let i = N - 1; i >= 0; i--) seq.push([+(3.6 + (2 * (N - i)) / N).toFixed(3), `a${i}`]);
seq.push([6.2, 'rest'], [7, 'rest']);
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'], keys, seq, measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { hand: (W) => P.bottomOf(W, 'hand_r'), armLo: (W) => F.lowArm(W), elbow: (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)) },
  extra: (e2, r) => [r.hand && false],
});
const tl = L.R.buildTimeline(ex); let hover = 1e9; for (let t = 1.6; t <= 5.6; t += 0.02) hover = Math.min(hover, F.lowArm(L.R.evalPose(L.rig, tl.pose(t), [])));
if (hover < 2) { console.error(`FAIL around-the-world-lying-on-floor: arms drag on the mat (${r1(hover)} cm)`); process.exitCode = 1; }
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const ang = (n) => { const W = L.fk(poses[n]), d = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.round(Math.atan2(Math.abs(d[2]), d[0]) / L.R.DEG); };
const set = F.setKin(ex);
set('Arm arc', 'setup', `Arms overhead (${ang('a0')}° from the head line)`); set('Arm arc', 'peak', `Down to the hips (${ang(`a${N}`)}° from the head line); elbows ${Math.round(rep.elbow[0])}-${Math.round(rep.elbow[1])}°`);
set('Hand height', 'setup', 'Hands resting on the mat'); set('Hand height', 'peak', `About ${HV} cm in every key; arms never lower than ${r1(hover)} cm during the sweep`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°`); set('Shoulder blades', 'peak', `${poses.a3.ch.sc_r.protract}° (set back), elevation ${poses.a0.ch.sc_r.elevate}° overhead to ${poses[`a${N}`].ch.sc_r.elevate}° at the hips`);
set('Trunk', 'setup', 'Chest, pelvis and legs on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s, lift 0.6 s'); set('Tempo', 'peak', '2 s to the hips, 2 s back overhead, 0.6 s down');
F.write(ex);
console.log('  ', JSON.stringify({ hover: r1(hover), hand: rep.hand, armLo: rep.armLo, elbow: rep.elbow, floor: rep.floor, jump: rep.jump, err: rep.err }));
