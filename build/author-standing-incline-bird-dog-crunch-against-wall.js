// Standing Incline Bird Dog Crunch against Wall.
// Standing incline plank: hands on a wall at about chest height, arms
// straight, feet back so the body leans in one line. Reach the right arm forward and up in line with the body while the
// straight left leg extends back (a bird dog in the incline), then crunch: draw the right elbow and the left knee together
// under the chest, rounding the back a little; extend again, then return the hand to the wall and the foot to the floor.
// Authored right arm / left leg (the player mirrors). Left hand and right foot stay planted; the moving limbs are released
// (contact weight 0, FK channels). Pelvis held still. Base: b8-24 wallKit (author-push-up-wall.js).
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const ID = 'standing-incline-bird-dog-crunch-against-wall';
const meta = K.meta({
  id: ID, name: 'Standing Incline Bird Dog Crunch against Wall', url: '',
  aliases: ['Wall bird dog crunch', 'Standing bird dog elbow-to-knee at the wall', 'Incline bird dog crunch'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (glutes, hip flexors)', 'Back (spinal extensors)', 'Shoulders'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (contralateral reach and crunch on an incline)', plane: 'Sagittal', side: 'right', laterality: 'Unilateral (right arm and left leg; switch sides)', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -40, pitch: 12, label: '3/4' } },
  muscles: { target: ['core', ...both('obliques')], synergist: ['glute_max_l', 'hip_flexors_l', 'ant_deltoid_r', ...both('spinal_extensors')], stabilizer: ['serratus_l', 'triceps_l', 'glute_med_r', 'calves_r', 'quads_r'] },
  act: { core: [0.15, 0.55], obliques: [0.1, 0.4], glute_max_l: [0.05, 0.4], hip_flexors_l: [0.05, 0.45], ant_deltoid_r: [0.05, 0.3], spinal_extensors: [0.08, 0.3], serratus_l: [0.1, 0.3], triceps_l: [0.1, 0.3], glute_med_r: [0.08, 0.3], calves_r: [0.08, 0.2], quads_r: [0.06, 0.15] },
  notes: { core: 'Rectus abdominis curls the trunk in the crunch and braces it in the reach (clinical opinion).', obliques: 'Hold the pelvis square on one foot and help the elbow-to-knee curl.', glute_max_l: 'Extends the left hip as the leg reaches back.', hip_flexors_l: 'Drive the left knee in for the crunch.', ant_deltoid_r: 'Lifts the right arm forward and up.', spinal_extensors: 'Hold the long line in the reach (bird dog: McGill 1998).', serratus_l: 'Holds the planted shoulder blade on the ribs.', triceps_l: 'Keeps the planted arm straight.', glute_med_r: 'Keeps the pelvis level over the standing leg.', calves_r: 'Steady the standing foot.', quads_r: 'Hold the standing knee.' },
  breathing: { pattern: 'Breathe in as you reach long, breathe out as you crunch.', cadence: 'About 1 s reach, 1 s crunch' },
  rx: { reps: '8-12 each side', tempo: 'Slow and controlled', progression: 'Feet farther from the wall, then a floor bird dog crunch' },
  phases: [
    { id: 'set', label: 'Lean on the wall', end: 0.6, cue: 'Hands on the wall at chest height, arms straight, feet back so the body leans in one line.', w: 0.15 },
    { id: 'reach', label: 'Reach long', end: 1.6, breath: 'inhale', cue: 'Reach the right arm forward and up and the straight left leg back, one long line.', w: { c: 0.6, r: 0.6, l: 0.6 } },
    { id: 'hold', label: 'Hold the line', end: 1.9, breath: 'hold', cue: 'Hips square, low back flat.', w: { c: 0.6, r: 0.6, l: 0.6 } },
    { id: 'crunch', label: 'Crunch', end: 2.9, breath: 'exhale', cue: 'Draw the right elbow and the left knee together under the chest.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 3.2, breath: 'hold', cue: 'Short squeeze, back gently rounded.', w: 1 },
    { id: 'extend', label: 'Reach long again', end: 4.2, breath: 'inhale', cue: 'Reach long again through the hand and the heel.', w: 0.6 },
    { id: 'return', label: 'Return', end: 5.0, breath: 'exhale', cue: 'Hand back to the wall, foot back to the floor.', w: 0.2 },
    { id: 'rest', label: 'Reset', end: 5.5, cue: 'Reset the lean; repeat, then switch sides.', w: 0.15 },
  ],
  mistakes: [['Arching the low back in the reach', 'Reach long, not high; ribs down.'], ['Hips twisting open', 'Keep both hip bones facing the wall.'], ['Bending the planted arm', 'Push the wall away with the supporting arm.'], ['Rushing the crunch', 'Move slowly; squeeze for a moment.']],
  kin: [['Body line', 'Leans toward the wall in one line (clinical opinion)'], ['Reach', 'Arm and leg extended in line with the trunk (bird dog pattern; McGill 1998)', ['mcgill1998']], ['Crunch', 'Elbow and opposite knee drawn together under the chest (from the exercise name)'], ['Tempo', 'About 1 s per reach and crunch (clinical opinion)']],
  sources: ['mcgill1998', 'escamilla2006', 'oliva2020'],
  safety: { cautions: ['Use a solid wall and a non-slip floor.', 'Balance: keep the reaching leg low until steady.'], modify: ['Feet closer to the wall.', 'Arm only or leg only.'], regressions: ['Opposite arm and leg raise against the wall.'], progressions: ['Feet farther back.', 'Floor bird dog crunch.'] },
  checks: { plantedContacts: ['arm_l', 'leg_r'] },
});
const W8 = K.wallKit({ lean: 20, footZ: 9, topElbow: 10, handDrop: 6, handOut: 4 });
const { contacts, HAND } = W8;
const top = W8.top;
const W0 = L.fk(top, contacts);
function key({ arm, leg, spine = 0, neck = 0, rot = 0 }) {
  let q = clone(top);
  q.ik = W8.ikAll(); q.ik.arm_r.weight = 0; q.ik.leg_l.weight = 0;
  for (const [j, f] of [['spine_l5', 0.3], ['spine_t12', 0.4], ['spine_t6', 0.3]]) q.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, q.ch[j], { flex: r1(((top.ch[j] && top.ch[j].flex) || 0) + spine * f), rot: r1(rot * (j === 'spine_l5' ? 0.15 : 0.425)) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { flex: r1(top.ch.neck_c7.flex + neck) });
  q.ch.hip_l = { flex: r1(leg.hip), abd: r1(leg.abd ?? 0), rot: 0 }; q.ch.knee_l = { flex: r1(leg.knee) }; q.ch.ankle_l = { dorsi: r1(leg.dorsi ?? -20) };
  // planted left arm refitted after the spine change
  q = K.H.fitArm(q, 'l', contacts.find((c) => c.id === 'arm_l'), HAND.l, W8.GUESS('l')); delete q.__cost;
  q.ik = W8.ikAll(); q.ik.arm_r.weight = 0; q.ik.leg_l.weight = 0;
  const W = L.fk(q, contacts), S = W.shoulder_r.p;
  const extra = arm.elbowAt ? (Wx) => V.sub(Wx.elbow_r.p, arm.elbowAt(W)).map((v) => v * 0.6) : null;
  q = K.F38.armTo(q, 'r', arm(W, S), { elbow: arm.elbow ?? 8, extra, guess: [{ plane: 80, elev: 150, axial: 0, elbow: 10 }, { plane: 80, elev: 45, axial: 0, elbow: 110 }, { plane: 60, elev: 30, axial: -30, elbow: 120 }, K.F38.armOf(top, 'r')] });
  delete q.__cost; q.ik = W8.ikAll(); q.ik.arm_r.weight = 0; q.ik.leg_l.weight = 0;
  return q;
}
const trunkUp = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
// reach: arm in line with the trunk (overhead along the body line), wrist kept clear of the wall
const reachArm = (f) => Object.assign((W, S) => { const d0 = V.norm(V.sub(HAND.r, S)), d = V.norm(V.add(V.scale(d0, 1 - f), V.scale(V.norm(V.add(trunkUp, [0.12, 0, 0.05])), f))); const len = V.len(V.sub(HAND.r, S)) * (1 - f) + L.reach(8) * f; const t = V.add(S, V.scale(d, len)); t[0] = Math.min(t[0] - 5 * Math.sin(Math.PI * Math.min(1, f)), W8.WALL_X - 13); return t; }, { elbow: 8 });
// crunch: wrist near the right side of the face, elbow driven down toward the midline
const crunchArm = Object.assign((W, S) => V.add(S, [13, 8, -8]), { elbow: 115, elbowAt: (W) => V.add(W.knee_l.p, [-3, 9, 0]) });
// trunk turn toward the left knee for the cross-body crunch (sign: right shoulder forward)
const ROT = (() => { const p = clone(top); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: 10 }); return L.fk(p).shoulder_r.p[0] > W0.shoulder_r.p[0] ? 12 : -12; })();
const L0 = { hip: top.ch.hip_l.flex, knee: top.ch.knee_l.flex, dorsi: top.ch.ankle_l.dorsi };
const lerp = (a, b, f) => a + (b - a) * f;
const legAt = (f) => ({ hip: lerp(L0.hip, -16, f), knee: lerp(L0.knee, 4, f) + 34 * Math.sin(Math.PI * Math.min(1, f)), dorsi: lerp(L0.dorsi, -30, f) });
const poses = {
  top,
  peel: key({ arm: reachArm(0.12), leg: { hip: L0.hip - 3, knee: L0.knee + 10, dorsi: L0.dorsi - 15 } }),
  rmid: key({ arm: reachArm(0.55), leg: legAt(0.55) }),
  reach: key({ arm: reachArm(1), leg: legAt(1), neck: -2 }),
  reachH: key({ arm: reachArm(1.02), leg: legAt(1.02), neck: -2 }),
  cmid: key({ arm: Object.assign((W, S) => V.add(S, [24, 26, -4]), { elbow: 60 }), leg: { hip: 40, knee: 75, abd: -8, dorsi: -25 }, spine: 8, neck: 3, rot: ROT * 0.4 }),
  emid: key({ arm: reachArm(0.8), leg: { hip: 6, knee: 62, dorsi: -28 }, spine: 3 }),
  crunch: key({ arm: crunchArm, leg: { hip: 100, knee: 110, abd: -22, dorsi: -25 }, spine: 22, neck: 8, rot: ROT }),
  crunchH: key({ arm: crunchArm, leg: { hip: 102, knee: 112, abd: -22, dorsi: -25 }, spine: 23, neck: 9, rot: ROT * 1.03 }),
};
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = K.F39.seq([['top', 0], ['top', ph.set[1]], ['peel', at('reach', 0.12)], ['rmid', at('reach', 0.55)], ['reach', ph.reach[1]], ['reachH', ph.hold[1]], ['emid', at('crunch', 0.3)], ['cmid', at('crunch', 0.65)], ['crunch', ph.crunch[1]], ['crunchH', ph.squeeze[1]], ['cmid', at('extend', 0.35)], ['emid', at('extend', 0.7)], ['reach', ph.extend[1]], ['rmid', at('return', 0.45)], ['peel', at('return', 0.85)], ['top', ph.return[1]], ['top', ph.rest[1]]]);
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props = [W8.wallProp()];
const Wr = L.fk(poses.reach, contacts), Wc = L.fk(poses.crunch, contacts);
const set = K.F39.setKin(ex);
set('Body line', `${K.deg(W8.leanOf(W0))} from vertical (ankles to C7)`, 'Pelvis held still');
set('Reach', 'Hands on the wall, feet down', `Right arm ${K.deg(V.angle(V.sub(Wr.wrist_r.p, Wr.shoulder_r.p), trunkUp))} off the trunk line; left hip ${K.deg(poses.reach.ch.hip_l.flex)} (extended), foot ${Math.round(Wr.ankle_l.p[1])} cm up`);
set('Crunch', 'Long line', `Right elbow ${Math.round(V.len(V.sub(Wc.elbow_r.p, Wc.knee_l.p)))} cm from the left knee; hip ${K.deg(poses.crunch.ch.hip_l.flex)}, back rounded ${K.deg(22)} and turned ${K.deg(Math.abs(ROT))}`);
set('Tempo', 'Lean 0.6 s', '1 s reach, 0.3 s hold, 1 s crunch, 0.3 s squeeze, 1 s reach, 0.8 s return');
let gap = { d: 1e9 }, footMin = 1e9;
K.done(ex, ID, { measure: 'hipFlexion', fns: { wall: (W, pz) => { const g = W8.wallGap(W); if (g.d < gap.d) { gap = g; gap.pz = pz.ch.shoulder_r; } return g.d; }, handWall: (W) => W8.WALL_X - K.H.frontOf(W, 'hand_r'), foot: (W) => K.H.bottomOf(W, 'foot_l'), hands: (W) => V.len(V.sub(W.elbow_r.p, W.knee_l.p)) }, bad: (rep) => [gap.d < -0.3 && `body into the wall ${JSON.stringify(gap)}`, rep.handWall[0] < 0 && 'hand into the wall'] });
console.log('  crunch elbow-knee', V.len(V.sub(Wc.elbow_r.p, Wc.knee_l.p)).toFixed(1), 'arm', JSON.stringify(poses.crunch.ch.shoulder_r), poses.crunch.ch.elbow_r.flex, 'reach', JSON.stringify(poses.reach.ch.shoulder_r));
