// Superman W to Y: prone on a mat.
// Lift into a superman (upper back extends so the chest comes off the mat, both straight legs lift a little, neck long,
// eyes down) with the arms in a W (elbows bent and drawn down toward the ribs, hands beside the head, thumbs up); then
// reach the arms forward and out into a Y (straight arms about 45 degrees from the head line), pull back into the W, and
// lower. The pelvis stays on the mat. Bilateral. Arm keys in the trunk frame (b7-23 armKey / drill, as
// author-floor-w-raise.js and author-prone-y-raise.js); the chest and leg lift are set per key through drill's body hook.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');
const M = require('./families/b8-65');
const X = require('./families/b6-14');

const ID = 'superman-w-to-y';
const m = M.meta({
  id: ID, name: 'Superman W to Y', url: '',
  aliases: ['Prone W to Y', 'Superman W-Y raise', 'Prone superman with W to Y arms'], bodyPart: 'Hips', secondary: ['Back', 'Shoulders'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Intermediate', mechanics: 'Compound (back extension hold with shoulder flexion and scapular work)', plane: 'Sagittal', camera: 'threeQuarter', planted: [],
  muscles: { target: ['spinal_extensors*', 'glute_max*', 'rhomboids_midtrap*', 'lower_traps*'], synergist: ['hamstrings*', 'post_deltoid*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['core', 'upper_traps*'] },
  notes: { spinal_extensors: 'Hold the chest off the mat.', glute_max: 'Lift and hold the straight legs.', rhomboids_midtrap: 'Squeeze the shoulder blades together in the W.', lower_traps: 'Hold the shoulder blades down as the arms reach into the Y.', hamstrings: 'Help lift the legs.', post_deltoid: 'Lifts the upper arms in the W.', infraspinatus: 'Keeps the forearms rotated up in the W.', lat_deltoid: 'Helps hold the arms up in the Y.', core: 'Keeps the lower back from over-arching.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  kin: [['Chest and legs', 'Chest and straight legs a few cm off the mat, neck long (clinical opinion)'], ['Arm position', 'W: elbows bent and drawn toward the ribs; Y: straight arms about 45 degrees out from the head line, thumbs up (Ekstrom 2003)', ['ekstrom2003']], ['Shoulder blades', 'Squeezed back and down in the W, set down in the Y (clinical opinion)'], ['Tempo', 'About 1 s into each position with a short hold (clinical opinion)']],
  sources: ['ekstrom2003'], still: ['pelvis'], measure: 'hipFlexion',
  breathing: ['Breathe out as you lift and reach, in as you pull back to the W; steady breathing throughout.', 'About 6.4 s per rep'],
  rx: ['2-3', '6-10', 'About 1 s per move with 1 s holds', '2-3 times a week', 'Longer holds in the Y, then light plates in the hands'],
  phases: [
    ['setup', 'Lie face down', 0, 0.8, 'natural', 0.05, 'Lie face down, elbows bent and out to the sides, hands beside the head.'],
    ['lift', 'Lift into the W', 0.8, 1.8, 'exhale', 0.75, 'Lift the chest and legs a little off the mat and squeeze the elbows down toward the ribs.'],
    ['reach', 'Reach into the Y', 1.8, 2.8, 'exhale', 0.9, 'Straighten the arms forward and out into a Y, thumbs up.'],
    ['holdY', 'Hold the Y', 2.8, 3.6, 'natural', 0.95, 'Hold, shoulders down away from the ears.'],
    ['pull', 'Pull back to the W', 3.6, 4.6, 'inhale', 0.85, 'Draw the elbows back down toward the ribs.'],
    ['lower', 'Lower', 4.6, 5.6, 'inhale', 0.3, 'Lower the chest, arms and legs to the mat.'],
    ['reset', 'Relax', 5.6, 6.4, 'natural', 0.05, 'Relax, then repeat.'],
  ],
  mistakes: [['Cranking the head up', 'Keep the neck long and the eyes on the mat.'], ['Shrugging in the Y', 'Pull the shoulders down away from the ears.'], ['Bending the knees to lift the legs', 'Keep the legs straight and lift from the glutes.'], ['Over-arching the lower back', 'Lift only a few cm; brace the abs.']],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low back discomfort: keep the legs on the mat and lift only the chest.', 'Neck discomfort: keep the forehead lower.'], regressions: ['Floor W raise and prone Y raise separately.', 'Legs stay on the mat.'], progressions: ['Longer holds.', 'Light plates in the hands.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.8, to: 2.8, label: 'W to Y reach' }],
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const Bd = F.prone();
// body lift: u 0 = flat, 1 = superman (spine extension, head with it, both legs lifted)
const lift = (u) => (b) => {
  const sp = [-3, -6, -7];
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { b.ch[j] = Object.assign({}, b.ch[j], { flex: r1(sp[i] * u) }); });
  for (const s of ['r', 'l']) b.ch[`hip_${s}`] = Object.assign({}, b.ch[`hip_${s}`], { flex: r1(Bd.pose.ch[`hip_${s}`].flex - 11 * u) });
};
const W = (pl, f, u) => ({ up: [62, pl], fore: [150, pl * 0.6], thumb: [-1, 0, 0], sc: { protract: r1(2 - 16 * f), elevate: r1(-3 * f) }, guess: { plane: 10, elev: 60, axial: 60, flex: 100, pron: 0 }, body: lift(u) });
const Y = (pl, u) => ({ up: [135, pl], fore: [135, pl], thumb: [-1, 0, 0], sc: { protract: -4, elevate: 9 }, body: lift(u) });
const fit = (kf, tgt, part) => F.fitPl(Bd.pose, kf, tgt, { part });
const plRest = F.fitPl(Bd.pose, (pl) => ({ ...W(pl, 0, 0), body: undefined }), 0.3);
const keys = { rest: W(plRest, 0, 0) };
// lifted keys: arms fitted on the lifted body
const liftedBase = JSON.parse(JSON.stringify(Bd.pose)); lift(1)(liftedBase);
const plW = F.fitPl(liftedBase, (pl) => ({ ...W(pl, 1, 1), body: undefined }), 8), plY = F.fitPl(liftedBase, (pl) => ({ ...Y(pl, 1), body: undefined }), 12, { part: 'hand' });
const plMid = r1((plW + plY) / 2);
keys.wUp = W(plW, 1, 1); keys.wHold = W(plW - 1, 1.05, 1.05); keys.mid = { up: [100, plMid], fore: [125, plMid], thumb: [-1, 0, 0], sc: { protract: -6, elevate: 3 }, body: lift(1) };
keys.yUp = Y(plY, 1); keys.yHold = Y(plY - 1.5, 1.05); keys.half = W(r1((plRest + plW) / 2), 0.5, 0.5);
const { ex, poses, rep } = F.drill(m, {
  base: Bd.pose, props: Bd.props, still: ['pelvis'], keys,
  seq: [[0, 'rest'], [0.8, 'rest'], [1.3, 'half'], [1.8, 'wUp'], [2.3, 'mid'], [2.8, 'yUp'], [3.6, 'yHold'], [4.1, 'mid'], [4.6, 'wHold'], [5.1, 'half'], [5.6, 'rest'], [6.4, 'rest']],
  measure: { name: 'hipFlexion', min: -30, max: 30 }, jumpMax: 8,
  probe: { arm: (W) => F.lowArm(W), hand: (W) => P.bottomOf(W, 'hand_r'), chest: (W) => P.bottomOf(W, 'chest'), foot: (W) => P.bottomOf(W, 'foot_r') },
});
X.fitMeasure(ex, 'hipFlexion');
const set = F.setKin(ex), Wy = L.fk(poses.yHold), Ww = L.fk(poses.wUp);
set('Chest and legs', 'setup', 'Flat on the mat'); set('Chest and legs', 'peak', `Chest ${r1(P.bottomOf(Wy, 'chest'))} cm and feet ${r1(P.bottomOf(Wy, 'foot_r'))} cm off the mat; spine extended ${-(-3 - 6 - 7)}° over three segments, hips ${poses.yHold.ch.hip_r.flex}°`);
set('Arm position', 'setup', `W: elbows ≈${Math.round(180 - V.angle(V.sub(Ww.shoulder_r.p, Ww.elbow_r.p), V.sub(Ww.wrist_r.p, Ww.elbow_r.p)))}° bent`); set('Arm position', 'peak', 'Y: straight arms 45° out from the head line, thumbs up');
set('Shoulder blades', 'setup', `W: protraction ${poses.wUp.ch.sc_r.protract}°, elevation ${poses.wUp.ch.sc_r.elevate}°`); set('Shoulder blades', 'peak', `Y: protraction ${poses.yUp.ch.sc_r.protract}°, elevation ${poses.yUp.ch.sc_r.elevate}° (upward rotation with the arm overhead)`);
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1 s lift, 1 s reach, 0.8 s hold, 1 s back to W, 1 s down');
F.write(ex);
console.log('  ', JSON.stringify({ plRest, plW, plY, arm: rep.arm, hand: rep.hand, chest: rep.chest, foot: rep.foot, floor: rep.floor, jump: rep.jump, err: rep.err, measure: ex.checks.measure }));
