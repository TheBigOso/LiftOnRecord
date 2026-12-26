// Dumbbell Single Arm Leaning Lateral Raise.
// Standing side-on to a rack upright with the feet close to it (planted leg contacts), the left hand holding the
// upright at about chest height with the arm nearly straight, the whole body leaning about 15 degrees away from it (to the
// right) in one straight line. The right arm starts hanging straight down in front of the right thigh (palm in) and rises
// out to the side, thumb forward and elbow soft, to about shoulder height: the lean lengthens the range at the bottom and
// keeps the side delt loaded where the plain raise is easy. 1.8 s up, 0.4 s pause, 2 s down. Authored right (the player
// mirrors), one dumbbell (handle grip).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const EQ = require('./families/equip');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-single-arm-leaning-lateral-raise', name: 'Dumbbell Single Arm Leaning Lateral Raise', url: '',
  aliases: ['Leaning dumbbell lateral raise', 'Lean-away lateral raise', 'One-arm leaning side raise'],
  bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper back (trapezius)', 'Core (obliques)'], equipment: ['Dumbbell', 'Rack upright (hand support)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['lat_deltoid_r'], synergist: ['ant_deltoid_r', 'post_deltoid_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['infraspinatus_r', 'forearm_flexors_l', 'obliques*', 'core'] },
  notes: {
    lat_deltoid_r: 'Main mover. The lean starts the arm already out from the trunk, so the side delt is loaded from the first degrees; the lateral raise gave the highest medial deltoid activity of the exercises tested (Campos 2020).',
    ant_deltoid_r: 'Helps, more so if the arm drifts forward (Coratella 2020).', post_deltoid_r: 'Helps lift the arm (Campos 2020).',
    upper_traps_r: 'Upward rotation of the shoulder blade near the top.', serratus_r: 'Upward rotation of the shoulder blade.',
    infraspinatus_r: 'Rotator cuff: keeps the ball of the shoulder centred.', forearm_flexors_l: 'Grip on the upright holds the lean.',
    'obliques*': 'Hold the body in one straight line while it leans (clinical opinion).', core: 'Keeps the trunk still.',
  },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 2 s up, short pause, about 2 s down'],
  rx: ['2-4 per arm', '10-15', '2-0.5-2 (up-pause-down, seconds)', '2-3 times a week', 'Add reps, then 1-2 kg; a slightly bigger lean'],
  phases: [['setup', 'Lean away, arm hanging', 0, 0.6, 'natural', 0.2, 'Stand side-on to the upright, feet close to it, left hand holding it at chest height. Lean away to the right in one straight line; the dumbbell hangs in front of the right thigh, palm in.'],
    ['raise', 'Raise out to the side', 0.6, 2.4, 'exhale', 1, 'Breathe out and raise the right arm out to the side, thumb forward, elbow soft.'],
    ['top', 'Shoulder height', 2.4, 2.8, 'hold', 0.85, 'Stop at about shoulder height; shoulder down, away from the ear.'],
    ['lower', 'Lower slowly', 2.8, 4.8, 'inhale', 0.7, 'Lower slowly in about 2 s, staying in the lean.'],
    ['reset', 'Pause at the bottom', 4.8, 5.4, 'natural', 0.2, 'Brief pause at the bottom and repeat; switch sides after the set.']],
  mistakes: [['Pulling the body upright as the arm rises', 'Hold the same lean all set; the supporting arm stays long.'],
    ['Swinging the dumbbell up', 'Pause at the bottom; use a lighter dumbbell.'],
    ['Raising far above shoulder height', 'Stop at about 90 degrees; higher raises were linked to impingement signs (impingement study 2014).']],
  kin: [['Body lean', 'About 10-20 degrees from vertical, body in one line (clinical opinion)'],
    ['Shoulder abduction', 'Relative to the trunk, from about 15 degrees (the lean) to about 100 degrees; raises far above shoulder height were associated with impingement signs', ['impinge2014']],
    ['Elbow flexion', 'Soft, about 10-20 degrees, held (clinical opinion)'],
    ['Tempo', '2 s up, 0.5 s pause, 2 s down in Coratella 2020 (standing raises)', ['coratella2020']]],
  sources: ['campos2020', 'coratella2020', 'impinge2014'],
  safety: { cautions: ['Make sure the upright cannot move and your grip is secure before leaning.'],
    modify: ['Pinching at the top: stop at about 70-80 degrees.', 'Less lean if the grip or balance is the limit.'],
    regressions: ['Single-arm lateral raise standing upright.', 'Seated lateral raise.'], progressions: ['Slower lowering (3 s).', 'Cable lateral raise.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.4, label: 'Out to the side, thumb forward' }],
});

const D2R = Math.PI / 180, LEAN = 8; // pelvis tilt; the spine side-bends another ~7 degrees the same way (rig feet stay flat)
// standing base, then the whole body leans to the right about the midpoint between the ankles; legs refitted to the feet
const st = F.standing({ stance: 7, knee: 6 });
const p0 = clone(st.pose), A = [0, L.ANKLE_H, 0];
const rx = (v, a) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
p0.root.pos = V.add(A, rx(V.sub(p0.root.pos, A), LEAN * D2R)).map(r1);
p0.root.rot = Object.assign({}, p0.root.rot, { roll: LEAN });
// feet stay flat under the leaning legs: ankle targets rotated with the body, then put back on the floor
for (const s of ['r', 'l']) { const t = rx(V.sub(p0.ik[`leg_${s}`].target, A), LEAN * D2R); p0.ik[`leg_${s}`].target = [r1(t[0]), L.ANKLE_H, r1(t[2] + (s === 'r' ? Number(process.env.RZ ?? -5) : Number(process.env.LZ ?? -3)))]; }
p0.root.pos[1] = r1(p0.root.pos[1] - Number(process.env.DROP ?? 1.5));
p0.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 2 }; p0.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 3 }; p0.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 2 };
p0.ch.neck_c7 = { rot: 0, flex: 0 }; p0.ch.head_c1 = { rot: 0, flex: 0 };
const pl = F.plantLegs(p0, st.contacts);
pl.ch.sc_r = { protract: 2, elevate: 0 }; pl.ch.sc_l = { protract: 4, elevate: 2 };
// left hand on the upright: arm nearly straight, out to the left and a little forward and down; palm toward the upright
const W0 = L.fk(pl, st.contacts), SL = W0.shoulder_l.p;
const dirL = V.norm([0.12, -0.32, -1]), wristL = V.add(SL, V.scale(dirL, L.reach(12)));
let base = M.armTo(pl, 'l', { wrist: wristL, palm: [0, 0, -1], wPalm: 3, guess: { plane: 10, elev: 70, axial: 0, flex: 12, pron: 0 }, contacts: st.contacts });
const errL = base.__err; delete base.__err;
const Wl = L.fk(base, st.contacts), post = V.add(Wl.wrist_l.p, Q.rot(Wl.wrist_l.q, [5.6, -8, 0]));
const rack = EQ.rack({ x: r1(post[0]), z: r1(post[2] - 60), width: 120, hookY: 120, id: 'upright' });

// right arm: world-frame arc from hanging in front of the thigh to shoulder height, thumb forward
const dirW = (e, p) => [Math.sin(e * D2R) * Math.sin(p * D2R), -Math.cos(e * D2R), Math.sin(e * D2R) * Math.cos(p * D2R)];
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {}, err = {};
let g = { plane: 40, elev: 20, axial: -20, flex: 14, pron: 90 };
FS.forEach((f, i) => {
  const p = clone(base);
  p.ch.sc_r = { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) };
  const Sh = L.fk(p, st.contacts).shoulder_r.p, e = 6 + (86 - 6) * f, pp = 40 - 10 * f, u = dirW(e, pp), flex = 14 + 4 * f;
  const E = V.add(Sh, V.scale(u, L.UA - 0.05));
  const bend = V.norm(V.sub([1, 0.2, 0], V.scale(u, V.dot([1, 0.2, 0], u)))); // elbow soft, forearm a little forward
  const d = V.norm(V.add(V.scale(u, Math.cos(flex * D2R)), V.scale(bend, Math.sin(flex * D2R))));
  const Wt = V.add(E, V.scale(d, L.FA - 0.3));
  const palm = S.palmDown(e, pp);
  const q = F.solveArm(p, { wrist: Wt, elbow: E, palm, wPalm: 4, guess: g });
  err[`r${i}`] = q.__err; delete q.__err; g = F.armGuess(q); poses[`r${i}`] = q;
});
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4'], { u0: T.raise.start, u1: T.raise.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = [rack.prop, ...S.handProps(['r'])];
const rep = S.scan(ex, { sides: ['r'] });
F.gate(meta.exercise.id, rep);
const Wb = L.fk(poses.r0, st.contacts), Wt = L.fk(poses.r4, st.contacts);
const lean = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
M.setMeasure(ex, 'trunkFlexion', 3);
const set = H.setKin(ex);
set('Body lean', 'setup', `≈${Math.round(lean)}° from vertical, away from the upright`); set('Body lean', 'peak', 'unchanged');
set('Shoulder abduction', 'setup', `≈${Math.round(S.humElev(Wb))}° vs the trunk (dumbbell in front of the thigh)`); set('Shoulder abduction', 'peak', `≈${Math.round(S.humElev(Wt))}° vs the trunk, elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.8 s up, 0.4 s at the top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errL, err, post: post.map(r1), lean: +lean.toFixed(1), ...rep })}`);
