// Lying Prone Y to T to W:
// prone on a mat, forehead just off the mat, legs long. The straight arms lift off the mat overhead in a Y (about 45
// degrees out from the head line, thumbs up) and hold, sweep out to a T at shoulder level (thumbs up) and hold, then the
// elbows bend and pull down toward the sides into a W (forearms angled up past the head) and hold, and the arms lower
// to the mat. The arms stay off the mat through the whole sequence; the shoulder blades stay set back and down. Chest,
// pelvis and legs stay on the mat. Bilateral, body weight. Arm keys in the trunk frame (b7-23.js armKey), heights fitted.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');

const m = F.meta({
  id: 'lying-prone-y-to-t-to-w', name: 'Lying Prone Y to T to W', aliases: ['Prone YTW', 'Y-T-W raise', 'Floor YTW', 'Prone Y T W sequence'],
  bodyPart: 'Upper back (lower and middle trapezius, rhomboids) and rear shoulders', secondary: ['Shoulders (rotator cuff)'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation sequence (prone Y, T and W raises held in turn)', plane: 'Multiplanar', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'serratus*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Lower trapezius in the Y, middle trapezius and rhomboids in the T and W (Ekstrom 2003 prone raises).', post_deltoid: 'Holds the straight arm up in the Y and T.', infraspinatus: 'External rotation: thumbs up and the W forearms lifted.', lat_deltoid: 'Helps hold the arms up out to the sides.', serratus: 'Upward rotation under the Y.', spinal_extensors: 'Keep the upper back long; the chest stays down.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out into each shape, breathe steadily in the holds.', 'About 1 s into each shape, 1 s hold'],
  rx: ['2-3', '5-8 sequences', 'About 1 s into each letter, 1 s hold', '2-4 times a week', 'Longer holds, then light plates in the hands, then the incline-bench YTW'],
  phases: [['setup', 'Lie face down', 0, 1, 'natural', 0.05, 'Lie face down, forehead just off the mat, arms overhead, thumbs up.'],
    ['y', 'Y', 1, 2.4, 'exhale', 0.75, 'Set the shoulder blades and lift the straight arms into a Y; hold.'],
    ['t', 'T', 2.4, 3.9, 'natural', 0.8, 'Sweep the arms out to a T at shoulder level, thumbs up; hold.'],
    ['w', 'W', 3.9, 5.4, 'exhale', 0.85, 'Bend the elbows and pull them toward the sides into a W, squeezing the shoulder blades; hold.'],
    ['lower', 'Lower', 5.4, 6.2, 'inhale', 0.25, 'Lower the arms to the mat.'],
    ['reset', 'Relax', 6.2, 7, 'natural', 0.05, 'Relax, then repeat.']],
  mistakes: [['Arms touching down between letters', 'Keep the arms hovering for the whole sequence.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Lifting the head and chest', 'Keep the forehead near the mat.'], ['Rushing the letters', 'Hold each shape for a full second.']],
  kin: [['Arm shapes', 'Y about 45 degrees out from the head line, T at 90 degrees, W with the elbows bent and pulled toward the sides (Ekstrom 2003 prone raises)', ['ekstrom2003']], ['Arm lift', 'Arms a few cm off the mat in every shape (clinical opinion)'], ['Shoulder blades', 'Set back and down throughout; most retraction in the W (Oyama 2010)', ['oyama2010']], ['Trunk', 'Chest and pelvis stay on the mat (clinical opinion)'], ['Tempo', 'About 1 s into each letter and 1 s hold (clinical opinion)']],
  sources: ['ekstrom2003', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching in the Y: make it a little wider or lower.', 'Neck discomfort: rest the forehead on a folded towel.'], modify: ['Lower the arms to the mat between letters.', 'Forehead on a folded towel.'], regressions: ['Floor T raise.', 'Floor W raise.'], progressions: ['Light plates in the hands.', 'Incline bench YTW.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 5.4, label: 'Y, then T, then W' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const B = F.prone();
const TH = [-1, 0, 0];
const st = (e, f) => (pl) => ({ up: [e, pl], fore: [e, pl], thumb: TH, sc: { protract: r1(2 - 10 * f), elevate: r1(e > 120 ? 8 : 0) } });
const W_ = (f) => (pl) => ({ up: [58, pl], fore: [150, pl * 0.6], thumb: TH, sc: { protract: r1(2 - 16 * f), elevate: -3 }, guess: { plane: 10, elev: 60, axial: 60, flex: 100, pron: 0 } });
const fit = (kf, h, part = 'hand') => kf(F.fitPl(B.pose, kf, h, { part }));
const keys = {
  rest: fit(st(135, 0), 0.3, 'arm'), y: fit(st(135, 1), 9), yH: fit(st(135, 1.05), 10), yt: fit(st(112, 1), 9), t: fit(st(90, 1), 9), tH: fit(st(90, 1.05), 10),
  tw: fit((pl) => ({ up: [75, pl], fore: [120, pl * 0.8], thumb: TH, sc: { protract: -10, elevate: -1 }, guess: { plane: 10, elev: 80, axial: 40, flex: 50, pron: 0 } }), 8, 'arm'),
  w: fit(W_(1), 7, 'arm'), wH: fit(W_(1.05), 7.8, 'arm'), down: fit(W_(0.4), 4, 'arm'), yLow: fit(st(135, 0.3), 4, 'arm'),
};
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'], keys,
  seq: [[0, 'rest'], [1, 'rest'], [1.6, 'y'], [2.4, 'yH'], [2.8, 'yt'], [3.1, 't'], [3.9, 'tH'], [4.3, 'tw'], [4.6, 'w'], [5.4, 'wH'], [5.75, 'down'], [6.25, 'yLow'], [6.7, 'rest'], [7, 'rest']],
  measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { armLo: (W, p) => F.lowArm(W) },
});
// arms hover from the end of the first lift to the start of the lowering
const tl = L.R.buildTimeline(ex); let hover = 1e9; for (let t = 1.6; t <= 5.4; t += 0.02) hover = Math.min(hover, F.lowArm(L.R.evalPose(L.rig, tl.pose(t), [])));
if (hover < 1.5) { console.error(`FAIL lying-prone-y-to-t-to-w: arms touch down between letters (${r1(hover)} cm)`); process.exitCode = 1; }
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), hand = (n) => r1(P.bottomOf(L.fk(poses[n]), 'hand_r'));
const ang = (n) => { const W = L.fk(poses[n]), d = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.round(Math.atan2(Math.abs(d[2]), d[0]) / L.R.DEG); };
set('Arm shapes', 'setup', `Y: arms ${ang('y')}° out from the head line; T: ${ang('t')}°`); set('Arm shapes', 'peak', `W: elbows ≈${Math.round(poses.w.ch.elbow_r.flex)}° bent, pulled toward the sides`);
set('Arm lift', 'setup', 'Arms resting on the mat'); set('Arm lift', 'peak', `Hands ${hand('yH')} cm (Y), ${hand('tH')} cm (T) off the mat; arms never lower than ${r1(hover)} cm between letters`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°`); set('Shoulder blades', 'peak', `${poses.y.ch.sc_r.protract}° (Y), ${poses.t.ch.sc_r.protract}° (T), ${poses.wH.ch.sc_r.protract}° (W)`);
set('Trunk', 'setup', 'Chest and pelvis on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', 'About 0.6-0.7 s into each letter and 0.8 s hold; arms return low to the Y and lower');
F.write(ex);
console.log('  ', JSON.stringify({ hover: r1(hover), armLo: rep.armLo, floor: rep.floor, jump: rep.jump, err: rep.err }));
