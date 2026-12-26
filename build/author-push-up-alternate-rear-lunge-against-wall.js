// Push-up Alternate Rear Lunge against Wall:
// a wall push-up and rear lunge combination. Stand facing a wall about an arm and a
// half away, lean in onto the hands (shoulder height) and do a wall push-up; press off the wall to stand tall with the
// hands on the hips, step the right foot straight back into a rear lunge (front knee about 90 degrees, back knee just
// above the floor), drive up and step in, lean back onto the wall; repeat with a left rear lunge. The front foot stays
// planted through each lunge. Built from the lunge family (author-reverse-lunge-arm-reach-twist.js: b7-33 lungeSpecs,
// flat and ball-of-foot contacts) and the b8-24 wallKit push-up (same flat-foot contacts); the left lunge is the mirror of
// the right. Hands planted on the wall (contact weight 1) only while leaning on it.
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const { makeFamily } = require('./families/lunge');
const B33 = require('./families/b7-33');
const ID = 'push-up-alternate-rear-lunge-against-wall';
const meta = K.meta({
  id: ID, name: 'Push-up Alternate Rear Lunge against Wall', url: '',
  aliases: ['Wall push-up to reverse lunge', 'Wall press and rear lunge combo', 'Wall push-up with alternating back lunge'], bodyPart: 'Chest (pectorals)', secondary: ['Thighs (quadriceps)', 'Hips (glutes)', 'Upper arms (triceps)'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (incline push-up plus rear lunge)', plane: 'Sagittal', side: 'bilateral', laterality: 'Bilateral push, alternating lunge', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -45, pitch: 12, label: '3/4' } },
  muscles: { target: both('pec', 'quads', 'glute_max'), synergist: both('triceps', 'ant_deltoid', 'hamstrings', 'adductors'), stabilizer: ['core', ...both('serratus', 'glute_med', 'calves')] },
  act: { pec: [0.05, 0.4], quads: [0.05, 0.75], glute_max: [0.05, 0.6], triceps: [0.05, 0.35], ant_deltoid: [0.05, 0.3], hamstrings: [0.05, 0.3], adductors: [0.05, 0.35], core: [0.1, 0.3], serratus: [0.05, 0.25], glute_med: [0.08, 0.35], calves: [0.08, 0.25] },
  notes: { pec: 'Lowers and presses the body at the wall (Calatayud 2015 for push-ups).', quads: 'Front-leg knee extensors lower and raise the body in the lunge.', glute_max: 'Front-leg hip extensor out of the bottom of the lunge (Hoogenboom 2024).', triceps: 'Straighten the elbows in the press.', ant_deltoid: 'Helps the press.', hamstrings: 'Steady the front knee.', adductors: 'Help extend the front hip.', core: 'Holds the body line at the wall and the trunk tall in the lunge.', serratus: 'Holds the shoulder blades on the ribs at the wall (Ludewig 2004).', glute_med: 'Keeps the pelvis level as one foot steps back.', calves: 'The back calf holds the heel up.' },
  breathing: { pattern: 'Breathe in as you lean in and as you lower into the lunge; breathe out as you press and as you drive up.', cadence: 'About 1.2 s in, 0.9 s out; 1.75 s down, 1.5 s up per lunge' },
  rx: { reps: '6-10 rounds (one push-up and one lunge per round)', tempo: 'Controlled', progression: 'Feet farther from the wall, then a floor push-up with rear lunges, then hold dumbbells for the lunges' },
  phases: [
    { id: 'setup', label: 'Lean on the wall', end: 0.6, cue: 'Face the wall about an arm and a half away, lean in onto the hands at shoulder height, body in one line.', w: 0.12 },
    { id: 'down1', label: 'Lean in', end: 1.8, breath: 'inhale', cue: 'Lean in as one piece until the face is close to the wall.', w: { c: 0.35, r: 0.2, l: 0.2 } },
    { id: 'up1', label: 'Press', end: 2.7, breath: 'exhale', cue: 'Press back to straight arms.', w: 0.2 },
    { id: 'stand1', label: 'Stand tall', end: 3.3, cue: 'Push off the wall to stand tall, hands to the hips.', w: 0.1 },
    { id: 'lungeR', label: 'Right foot back', end: 5.05, breath: 'inhale', cue: 'Step the right foot back and lower the back knee toward the floor; front knee over the foot.', w: { c: 0.5, l: 0.75, r: 0.45 } },
    { id: 'riseR', label: 'Drive up', end: 6.55, breath: 'exhale', cue: 'Drive through the front heel and step the right foot in.', w: { c: 0.6, l: 0.9, r: 0.4 } },
    { id: 'lean2', label: 'Back to the wall', end: 7.15, cue: 'Lean forward onto the wall again.', w: 0.12 },
    { id: 'down2', label: 'Lean in', end: 8.35, breath: 'inhale', cue: 'Wall push-up.', w: { c: 0.35, r: 0.2, l: 0.2 } },
    { id: 'up2', label: 'Press', end: 9.25, breath: 'exhale', cue: 'Press back.', w: 0.2 },
    { id: 'stand2', label: 'Stand tall', end: 9.85, cue: 'Stand tall, hands to the hips.', w: 0.1 },
    { id: 'lungeL', label: 'Left foot back', end: 11.6, breath: 'inhale', cue: 'Step the left foot back into the lunge.', w: { c: 0.5, r: 0.75, l: 0.45 } },
    { id: 'riseL', label: 'Drive up', end: 13.1, breath: 'exhale', cue: 'Drive up and step in.', w: { c: 0.6, r: 0.9, l: 0.4 } },
    { id: 'lean3', label: 'Back to the wall', end: 13.7, cue: 'Lean onto the wall; repeat.', w: 0.12 },
  ],
  mistakes: [['Sagging hips in the push-up', 'Brace; one line from head to heels.'], ['Front knee caving in the lunge', 'Keep the knee over the 2nd-3rd toe.'], ['Short step back', 'Step back about one leg length so the front shin stays near vertical.'], ['Dropping onto the back knee', 'Lower under control; stop just above the floor.']],
  kin: [['Elbow flexion', 'About 90 degrees or less at the bottom of the wall push-up (clinical opinion)'], ['Body lean', 'Body in one line leaning toward the wall (clinical opinion)'], ['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee', 'About 90 degrees at the bottom of the lunge (clinical opinion)'], ['Tempo', 'Controlled throughout (clinical opinion)']],
  sources: ['calatayud2015', 'ludewig2004', 'hoogenboom2024', 'song2023'],
  safety: { cautions: ['Use a solid wall and a non-slip floor; leave room behind you to step back.', 'Knee pain in the lunge: shorten the depth.'], modify: ['Feet closer to the wall.', 'Shallower lunges.'], regressions: ['Wall push-up and split squat done separately.'], progressions: ['Feet farther from the wall.', 'Floor push-up with rear lunges.', 'Hold dumbbells for the lunges.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l', 'ball_r', 'ball_l'] },
});
// lunge family (right foot steps back); the wall kit uses the same flat-foot contact geometry (toe 6, half 9)
const F = makeFamily({ toe: 6, half: 9 });
const { S } = B33.lungeSpecs(F);
const W8 = K.wallKit({ lean: 13, footZ: 9, toe: 6, topElbow: 12, handDrop: 4, handOut: 5 });
const contacts = [...F.contacts, ...W8.contacts.filter((c) => /^arm_/.test(c.id))];
const legIds = (p) => Object.assign(p.ik, { ball_r: { target: p.ik.leg_r.target.slice(), weight: 0 }, ball_l: { target: p.ik.leg_l.target.slice(), weight: 0 } });
const wallIk = (p, w = 1) => { p.ik = W8.ikAll(); p.ik.arm_r.weight = w; p.ik.arm_l.weight = w; legIds(p); return p; };
const NOSE_GAP = 6;
const nTop = W8.noseX(L.fk(W8.top, W8.contacts)), nBot = W8.WALL_X - NOSE_GAP;
const atNose = (u) => wallIk(W8.withArms(W8.body(u, (W) => [(W8.noseX(W) - (nTop + (nBot - nTop) * u)) * 2])));
const lean = (a) => W8.body(0, (W) => [(W8.leanOf(W) - a) * 0.5]);
function armsOff(q, off) {
  let p = clone(q); const T = { r: V.add(W8.HAND.r, off), l: V.add(W8.HAND.l, [off[0], off[1], -off[2]]) };
  for (const s of ['r', 'l']) { p = K.H.fitArm(p, s, W8.contacts.find((c) => c.id === `arm_${s}`), T[s], W8.GUESS(s)); delete p.__cost; }
  return wallIk(p, 0);
}
// lunge poses: hands on the hips; wall hand contacts released (targets kept)
const hips = F.handsOnHips(F.pose(clone(S.stand)));
const LP = (s) => { const p = B33.copyArms(F.pose(clone(s)), hips); p.ik.arm_r = { target: W8.HAND.r.slice(), weight: 0 }; p.ik.arm_l = { target: W8.HAND.l.slice(), weight: 0 }; return p; };
const poses = { top: wallIk(clone(W8.top)), d1: atNose(K.ease(1 / 3)), d2: atNose(K.ease(2 / 3)), bottom: atNose(1), u1: atNose(0.5) };
poses.off = armsOff(lean(8), [-14, -6, 0]);
poses.hipsIn = (() => { const p = B33.copyArms(lean(3), hips); return wallIk(p, 0); })();
poses.reachW = armsOff(lean(6), [-18, -4, 0]);
poses.near = armsOff(lean(11), [-5, 0, 0]);
const LK = ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'swingIn', 'preLand'];
for (const n of LK) { poses[n] = LP(S[n]); poses[n + 'L'] = K.F39.mirrorPose(poses[n]); }
B33.clampLimits(poses);
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const list = [['top', 0], ['top', ph.setup[1]]];
const LT = [['pass', 0.2], ['breach', 0.4], ['btouch', 0.6], ['btop', 0.75], ['b33', 1.1], ['b66', 1.45], ['bbottom', 1.75]];
const RT = [['bsettle', 0.15], ['bbottom', 0.3], ['b50', 0.55], ['btop', 0.85], ['bunload', 0.98], ['swingIn', 1.15], ['preLand', 1.38], ['stand', 1.5]];
for (const [dn, up, st, lu, ri, le, sfx] of [['down1', 'up1', 'stand1', 'lungeR', 'riseR', 'lean2', ''], ['down2', 'up2', 'stand2', 'lungeL', 'riseL', 'lean3', 'L']]) {
  list.push(['d1', at(dn, 0.33)], ['d2', at(dn, 0.67)], ['bottom', ph[dn][1]], ['u1', at(up, 0.5)], ['top', ph[up][1]]);
  list.push(['off', at(st, 0.4)], ['hipsIn', at(st, 0.75)], ['stand' + sfx, ph[st][1]]);
  for (const [n, dt] of LT) list.push([n + sfx, ph[lu][0] + dt]);
  for (const [n, dt] of RT) list.push([n + sfx, ph[ri][0] + dt]);
  list.push(['reachW', at(le, 0.45)], ['near', at(le, 0.8)], ['top', ph[le][1]]);
}
const keyframes = K.F39.seq(list);
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props = [W8.wallProp()];
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), Wl = L.fk(poses.bbottom, contacts);
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(Wt))} (arms straight)`, `${K.deg(K.elbowOf(Wb))} with the nose ${NOSE_GAP} cm from the wall`);
set('Body lean', `${K.deg(W8.leanOf(Wt))} from vertical (ankles to C7)`, `${K.deg(W8.leanOf(Wb))} at the bottom`);
set('Step length', 'Feet hip width', `${Math.round(Wl.ankle_l.p[0] - Wl.ankle_r.p[0])} cm back between ankle centres`);
set('Front knee', `${K.deg(K.H.kneeOf(L.fk(poses.stand, contacts), 'l'))} standing`, `${K.deg(K.H.kneeOf(Wl, 'l'))} at the bottom; back knee ${r1(Wl.knee_r.p[1])} cm above the floor`);
set('Tempo', 'Lean 0.6 s', '1.2 s in, 0.9 s out, 0.6 s stand, 1.75 s down, 1.5 s up, 0.6 s back to the wall, per side');
let gap = { d: 1e9 };
K.done(ex, ID, { measure: 'kneeFlexion', fns: { wall: (W) => { const g = W8.wallGap(W); if (g.d < gap.d) gap = g; return g.d; }, handWall: (W) => W8.WALL_X - Math.max(K.H.frontOf(W, 'hand_r'), K.H.frontOf(W, 'hand_l')) }, bad: (rep) => [gap.d < -0.3 && `body into the wall ${JSON.stringify(gap)}`, rep.handWall[0] < -0.6 && 'hand through the wall'] });
console.log('  wall', W8.WALL_X, 'stand root', JSON.stringify(poses.stand.root), 'top root', JSON.stringify(poses.top.root));
