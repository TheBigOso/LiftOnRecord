// Lunge Push up: a
// push-up combined with a low lunge from the plank. High plank, do one push-up, then step the right foot forward to land
// on its ball beside the right arm (low lunge: right knee deeply bent, left leg long behind), pause, and step it
// back to the plank. Authored with the right foot stepping (the player mirrors it; alternate sides in practice). Hands
// planted the whole loop; the left foot planted; the right foot planted on its ball in the plank and in the lunge (different foot angles)
// (two contacts on the right leg, only one weighted at a time; it swings by FK at weight 0). Push family (push.js
// makePush) for the push-up; the lunge key solves the root for straight arms, a long left leg and the right foot on its
// floor point.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const { makePush, LEG_KNEE } = require('./families/push');
const H = require('./families/hips');
const P = require('./families/b8-64');
const ID = 'lunge-push-up';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Lunge Push up', url: '',
  aliases: ['Push-up to lunge', 'Push-up with forward lunge step', 'Plank lunge push-up'], bodyPart: 'Thighs (hip flexors and quadriceps) and chest', secondary: ['Chest', 'Arms (triceps)', 'Front shoulders', 'Core'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (push-up plus hip and knee flexion of the stepping leg)', plane: 'Sagittal', side: 'alternating',
  muscles: { target: [...both('pec', 'triceps'), 'hip_flexors_r', 'core'], synergist: [...both('ant_deltoid'), 'quads_r', ...both('serratus')], stabilizer: [...both('obliques'), 'glute_max_l', 'quads_l', ...both('spinal_extensors')], lengthened: ['hip_flexors_l'] },
  notes: { pec: 'Lowers and presses the body in the push-up (clinical opinion).', triceps: 'Straighten the elbows (clinical opinion).', hip_flexors_r: 'Drive the right knee forward to step the foot up beside the hand (clinical opinion).', core: 'Holds the plank and keeps the hips level as the leg steps (clinical opinion).', ant_deltoid: 'Helps press and holds the body over the hands (clinical opinion).', quads_r: 'Control the deep front-knee bend in the lunge (clinical opinion).', serratus: 'Hold the shoulder blades (clinical opinion).', obliques: 'Resist rotation when one foot is up (clinical opinion).', glute_max_l: 'Keeps the back leg long (clinical opinion).', quads_l: 'Keep the back knee straight (clinical opinion).', spinal_extensors: 'Hold the back flat (clinical opinion).', hip_flexors_l: 'Lengthened at the front of the back hip in the low lunge (clinical opinion).' },
  breathing: { pattern: 'Inhale on the way down, exhale as you press up; exhale as the foot steps forward.', cadence: 'About 1.4 s down, 1 s up, 1 s step forward, 1 s step back' },
  rx: { reps: '6-10 per side', tempo: 'Controlled push-up, then a steady step', progression: 'Add a hand raise in the lunge, or a faster tempo' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'High plank: hands a little wider than the shoulders, body in one line.', w: 0.5 },
    { id: 'down', label: 'Push-up: lower', end: 2.0, breath: 'inhale', cue: 'Lower the whole body as one piece, elbows back at about 45 degrees.', w: 0.9 },
    { id: 'up', label: 'Press up', end: 3.2, breath: 'exhale', cue: 'Push the floor away to straight arms.', w: 1 },
    { id: 'step', label: 'Step into the lunge', end: 4.3, breath: 'exhale', cue: 'Drive the right knee forward and set the right foot down on its ball beside the right arm.', w: 0.8 },
    { id: 'lunge', label: 'Low lunge', end: 5.0, cue: 'Hips low, back leg long, chest forward between the arms.', w: 0.7 },
    { id: 'back', label: 'Step back', end: 6.0, breath: 'inhale', cue: 'Step the right foot back to the plank.', w: 0.6 },
    { id: 'reset', label: 'Plank', end: 6.5, cue: 'Hold the plank; next time step with the left foot.', w: 0.5 },
  ],
  mistakes: [['Hips sagging in the push-up', 'Squeeze the glutes and keep one straight line.'], ['Foot landing short', 'Drive the knee up high and place the foot well forward beside the arm.'], ['Hips swaying as the foot steps', 'Brace and keep the hips square.'], ['Half push-ups', 'Lower until the chest is a few centimetres above the floor.']],
  kin: [['Elbow flexion', 'Straight at the top to about 90 degrees or more at the bottom (Zhang 2023)', ['zhang2023']], ['Body line', 'Straight from head to heels in the push-up (clinical opinion)', []], ['Lunge', 'Front foot planted beside the arm, front knee deeply bent, back leg long (clinical opinion)', []], ['Tempo', 'Controlled, about 1.4 s down, 1 s up, 1 s per step (clinical opinion)', []]],
  sources: ['kim2016'],
  safety: { cautions: ['Wrist pain: use push-up handles or a raised surface.', 'Hip or groin discomfort in the lunge: step the foot less far forward.'], modify: ['Knee push-up, then the lunge step.', 'Hands on a bench.'], regressions: ['Plank with alternating knee drives.', 'Push-up only.'], progressions: ['Spiderman push-up.', 'Lunge with a hand raise (thoracic rotation).'] },
  act: { pec: [0.1, 0.8], triceps: [0.1, 0.75], hip_flexors_r: [0.05, 0.6], core: [0.35, 0.65], ant_deltoid: [0.15, 0.6], quads_r: [0.05, 0.45], serratus: [0.2, 0.45], obliques: [0.15, 0.4], glute_max_l: [0.1, 0.3], quads_l: [0.1, 0.25], spinal_extensors: [0.1, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 70] }], cam: 'threeQuarter',
  guides: [{ id: 'step', kind: 'path', joint: 'ankle_r', from: 3.2, to: 4.3, label: 'Right foot steps forward' }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_l'], measure: { name: 'hipFlexion', min: 0, max: 0 } },
});
const HX = 46, HZ = 24;
const F = makePush({ handY: 0, handZ: HZ, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const T = { hold: 0.6, down: 1.4, pause: 0.0001, up: 1.2, D: 3.2 };
const PU = F.rep(HX, { topElbow: 8, botChest: 11, T });
// right foot flat in the lunge: a second contact on the right leg (world-locked flat foot, turned out a little)
const FP = +(process.env.FP || 45);   // heel-up pitch of the stepping foot in the lunge (lands on the ball of the foot)
const FOOT = [+(process.env.FX || -7), +(process.env.FY || 15.6), +(process.env.FZ || 26)];
const lungeC = Object.assign(L.legContact('r'), { id: 'lunge_r', label: 'Right foot (ball, lunge)', pole: [1, 0.3, 0.3], handRot: Q.mul(L.footRot(-10), Q.axis([0, 0, 1], -FP)).map((v) => +v.toFixed(6)) });
const contacts = [...F.contacts, lungeC];
const poses = {};
for (const [n, p] of Object.entries(PU.poses)) { p.ik.lunge_r = { target: FOOT.slice(), weight: 0 }; poses[n] = p; }
const top = poses.top, WR = top.ik.arm_r.target, WL = top.ik.arm_l.target, AR = F.AR, AL = F.AL;
const armD = V.len(V.sub(L.fk(top, contacts).shoulder_r.p, WR));
const legL = V.len(V.sub(L.fk(top, contacts).hip_l.p, AL));
const legLen = (kf) => { const a = V.len(L.rig.byId.knee_r.offset), b = V.len(L.rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const G = (s) => [{ [`shoulder_${s}`]: clone(top.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(top.ch[`elbow_${s}`]) }];
function refitArms(q) { for (const [i, s] of [[0, 'r'], [1, 'l']]) { q = H.fitArm(q, s, contacts[i], q.ik[`arm_${s}`].target, G(s)); delete q.__cost; } return q; }
// lunge key: root solved for straight arms, the left leg as long as in the plank and the pelvis DROP * f cm lower than in
// the plank; the right leg reaches the foot point FOOT by IK (lift: the foot held that far above it)
function lungeKey(knee, lift = 0, w = 1) { // knee: drop fraction
  const q = clone(top);
  const tgt = [FOOT[0], FOOT[1] + lift, FOOT[2]];
  const r = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - armD) * 4, (V.len(V.sub(W.shoulder_l.p, WL)) - armD) * 4, (V.len(V.sub(W.hip_l.p, AL)) - legL) * 4, (W.pelvis.p[1] - PY0 + DROP * knee) * 1],
  ], { iters: 500 });
  let p = r.pose;
  p.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AR.slice(), weight: 0 }, leg_l: { target: AL.slice(), weight: 1 }, lunge_r: { target: tgt, weight: 1 } };
  p = H.fitLeg(p, 'r', lungeC, tgt, { handRot: lungeC.handRot }); p = H.fitLeg(p, 'l', contacts[3], AL);
  p = refitArms(p);
  p.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AR.slice(), weight: 0 }, leg_l: { target: AL.slice(), weight: 1 }, lunge_r: { target: FOOT.slice(), weight: w } };
  p.__cost = r.cost;
  return p;
}
const PY0 = L.fk(top, contacts).pelvis.p[1], DROP = +(process.env.DROP || 6);
const KNEE = 1;
poses.lunge = lungeKey(1); poses.lungeH = lungeKey(1.08);
poses.pre = lungeKey(0.85, +(process.env.PL || 3), 0);
// swing: right leg free (FK) from the plank: peel the foot off, knee driven forward under the body
const swing = (hip, knee, dorsi, abd, base = top) => { const q = clone(base); q.ik.leg_r.weight = 0; q.ch.hip_r = { flex: hip, abd, rot: 0 }; q.ch.knee_r = { flex: knee }; q.ch.ankle_r = { dorsi }; return q; };
const t0 = H.fitLeg(clone(top), 'r', contacts[2], AR); // top with fitted right-leg channels
for (const [j, c] of [['hip_r', 'flex'], ['hip_r', 'abd'], ['hip_r', 'rot'], ['knee_r', 'flex'], ['ankle_r', 'dorsi']]) t0.ch[j][c] = r1((((t0.ch[j][c] + 540) % 360) + 360) % 360 - 180);
poses.peel = swing(r1(t0.ch.hip_r.flex + 8), r1(t0.ch.knee_r.flex + 25), r1(t0.ch.ankle_r.dorsi), r1(t0.ch.hip_r.abd));
// mid-swing: body halfway between the plank and the lunge, the right leg (FK) blended in channel space from the plank leg
// to the lunge leg with the knee drawn up `up` degrees more; the other limbs refitted to their planted targets
function midSwing(f, up) {
  const a = t0, b = poses.lunge, q = clone(b);
  q.root.pos = a.root.pos.map((v, i) => r1(v + (b.root.pos[i] - v) * f)); q.root.rot = { pitch: r1(a.root.rot.pitch + (b.root.rot.pitch - a.root.rot.pitch) * f) };
  const wr = (x) => ((((x + 540) % 360) + 360) % 360) - 180;
  const mix = (j, c) => { const x = wr(a.ch[j][c] ?? 0); return r1(x + wr((b.ch[j][c] ?? 0) - x) * f); };
  q.ch.hip_r = { flex: mix('hip_r', 'flex'), abd: mix('hip_r', 'abd'), rot: mix('hip_r', 'rot') }; q.ch.knee_r = { flex: r1(Math.min(145, mix('knee_r', 'flex') + up)) }; q.ch.ankle_r = { dorsi: +(process.env.AD || -40) };
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AR.slice(), weight: 0 }, leg_l: { target: AL.slice(), weight: 1 }, lunge_r: { target: FOOT.slice(), weight: 0 } };
  let r = H.fitLeg(q, 'l', contacts[3], AL); r = refitArms(r); r.ch.hip_r = q.ch.hip_r; r.ch.knee_r = q.ch.knee_r; r.ch.ankle_r = q.ch.ankle_r; r.ik = q.ik;
  return r;
}
poses.pre2 = clone(poses.pre); poses.pre2.ch.ankle_r = { dorsi: r1(((poses.pre.ch.ankle_r.dorsi + 540) % 360) - 180 - 30) }; poses.pre2.ch.knee_r = { flex: r1(Math.min(148, poses.pre.ch.knee_r.flex + 4)) };
poses.tuck = midSwing(0.3, 0); poses.tuck.ch.hip_r = { flex: 50, abd: 42, rot: 10 }; poses.tuck.ch.knee_r = { flex: 120 }; poses.tuck.ch.ankle_r = { dorsi: -45 };
poses.drive = midSwing(+(process.env.DF || 0.7), +(process.env.UP || 32));
poses.back1 = midSwing(+(process.env.DF || 0.7) - 0.05, +(process.env.UP || 32) - 2);
for (const n of ['peel', 'drive', 'back1']) poses[n].ik.leg_r.target = AR.slice();
const costs = { lunge: +poses.lunge.__cost.toFixed(4), pre: +poses.pre.__cost.toFixed(4) };
for (const p of Object.values(poses)) delete p.__cost;
const keys = PU.keyframes.map((k) => [k.t, k.pose]).filter(([t]) => t < 3.2);
keys.push([3.2, 'top'], [3.4, 'peel'], [3.6, 'tuck'], [3.85, 'drive'], [4.02, 'pre2'], [4.15, 'pre'], [4.3, 'lunge'], [4.65, 'lungeH'], [5.0, 'lunge'], [5.15, 'pre'], [5.28, 'pre2'], [5.45, 'drive'], [5.62, 'tuck'], [5.82, 'peel'], [6.0, 'top'], [6.5, 'top']);
const keyframes = []; for (const [t, pose] of keys) { if (keyframes.length && t - keyframes[keyframes.length - 1].t < 1e-3) continue; keyframes.push({ t: +t.toFixed(3), pose }); }
const ex = P.M.module_(meta, contacts, poses, keyframes);
P.setMeasure(ex, 'hipFlexion', 4);
let freeMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz) => { if (pz.ik.leg_r.weight < 0.999 && pz.ik.lunge_r.weight < 0.999) freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r')); } });
const Wl = L.fk(poses.lunge, contacts), Wt = L.fk(top, contacts), Wb = L.fk(poses.bottom, contacts);
const knee = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
const elbow = (W) => R.measures(W).elbowR;
const set = P.M.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(elbow(Wt))}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(elbow(Wb))}° at the bottom (chest 11 cm above the floor)`);
set('Body line', 'setup', 'Straight plank'); set('Body line', 'peak', 'Straight through the push-up');
set('Lunge', 'setup', 'Feet together behind, on the balls of the feet'); set('Lunge', 'peak', `Right foot on its ball ${r1(WR[0] - FOOT[0])} cm behind and ${r1(FOOT[2] - WR[2])} cm outside the right hand; front knee ≈${Math.round(knee(Wl, 'r'))}°, back knee ≈${Math.round(knee(Wl, 'l'))}°, right hip ${Math.round(poses.lunge.ch.hip_r.flex)}°`);
set('Tempo', 'setup', 'Plank 0.6 s'); set('Tempo', 'peak', '1.4 s down, 1.2 s up, 1.1 s step forward, 0.7 s lunge, 1 s step back');
console.log(`Lunge Push up: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, freeMin: r1(freeMin), lunge: { hipR: poses.lunge.ch.hip_r, kneeR: r1(knee(Wl, 'r')), kneeL: r1(knee(Wl, 'l')) }, lim: P.limits(poses) })}`);
P.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', freeMin < -0.3 && 'swinging foot through the floor', costs.lunge > 0.05 && 'lunge key not solved', P.limits(poses).length && 'limits']);
if (process.env.DBG) for (const n of ['top', 'peel', 'drive', 'pre', 'lunge', 'back1']) { const p = poses[n] || t0; const W = L.fk(p, contacts); console.log(n, JSON.stringify([p.ch.hip_r, p.ch.knee_r, p.ch.ankle_r]), 'foot', r1(H.bottomOf(W, 'foot_r')), 'ank', W.ankle_r.p.map(r1)); }
