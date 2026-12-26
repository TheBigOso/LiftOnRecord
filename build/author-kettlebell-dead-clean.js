// Kettlebell Dead Clean:
// one kettlebell on the floor between the feet. Hinge and bend the knees to grip the handle
// with the right hand (flat back, left arm relaxed), then from a dead stop (no back swing) drive the hips and legs, pull the
// bell close up the body and rotate the hand around the handle so the bell lands softly on the back of the forearm in the
// rack, absorbing with the knees; stand tall, then lower the bell back to the floor under control and let it settle before
// the next rep. Feet planted. Right arm authored (the player mirrors). Clean keys from build/families/b4-power.js (as the
// kettlebell clean and push press) with a floor key; the bell is the grip-changing kettlebell of
// src/gear/b8-39-kbgrip.js ('clean': hanging past the knuckles while the elbow is long, rolling onto the forearm as it
// bends), so it rests on the floor at the start and sits in the rack at the top.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T, EQ } = B;

const meta = D.mkMeta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-dead-clean', name: 'Kettlebell Dead Clean', url: '',
  aliases: ['Kettlebell clean from the floor', 'Dead-stop kettlebell clean', 'One-arm kettlebell dead clean'],
  exercise: { type: 'Power (clean from a dead stop)', bodyPart: 'Weightlifting (hips, legs and upper back)', mechanics: 'Compound (hip and knee extension from the floor, high pull close to the body, rack catch)',
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'quads_r', 'quads_l'], synergist: ['upper_traps_r', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_r', 'calves_l', 'biceps_r', 'post_deltoid_r', 'lat_deltoid_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques_r', 'obliques_l', 'lats_r', 'rhomboids_midtrap_r'] } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Close to the body, up to the rack' }],
});
B.timeline(meta, 5.6, [['setup', 'Grip the bell on the floor', 0, 0.6], ['pull', 'Drive and pull', 0.6, 1.6, 'exhale'], ['rack', 'Rack, stand tall', 1.6, 2.9, 'hold'], ['lower', 'Lower to the floor', 2.9, 4.5, 'inhale'], ['reset', 'Dead stop, reset', 4.5, 5.6]], [
  'Kettlebell on the floor between the feet. Hinge and bend the knees, flat back, and grip the handle with one hand; the other arm relaxed. Brace.',
  'From a dead stop, drive through the legs and hips; keep the bell close and let the elbow pull up and back, then rotate the hand around the handle.',
  'Catch the bell softly on the back of the forearm in the rack, knees soft, then stand tall with the elbow on the ribs.',
  'Unwind the bell off the forearm and lower it under control with a hinge, back flat.',
  'Set the bell down and let it come to a full stop before the next rep; switch hands after the set.',
]);
B.actPhases(meta, { setup: 0.3, pull: 1, rack: 0.5, lower: 0.65, reset: 0.3 });
meta.exercise.mistakes = [
  ['Swinging the bell back first', 'A dead clean starts from a dead stop on the floor.'],
  ['Pulling with the arm', 'Drive with the legs and hips; the arm only guides the bell close to the body.'],
  ['Bell crashing onto the forearm', 'Rotate the hand around the handle early and keep the bell close.'],
  ['Rounding the back at the floor', 'Hinge with a flat back and bend the knees to reach the handle.'],
  ['Elbow flaring out in the rack', 'Keep the elbow tucked against the ribs.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Two-hand kettlebell deadlift first.', 'Lighter bell.'], progressions: ['Hang clean.', 'Heavier bell.', 'Dead clean and press.'] });
B.saveMeta(meta);

const F = P.makeFamily({ toe: 10, half: 13 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS), flat = Bd.stand.feet;
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = KR;
const KNEE = +(process.env.FK ?? 100), PITCH = +(process.env.FP ?? -48);
Bd.floor = { feet: flat, knee: KNEE, pitch: PITCH, shX: 9, spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 8, elevate: -4 }, neck: [8, 10] };
const OUT = +(process.env.OUT ?? -13);
A.floor = P.hangKey(3, OUT, 4); A.hang = P.hangKey(+(process.env.HF ?? 10), +(process.env.HO ?? -11), 5); A.stand = P.hangKey(2, 6, 5);
A.low2 = P.hangKey(+(process.env.L2F ?? 18), +(process.env.HO ?? -11), 8);
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('floor', 0), { same: 'floor', t: 0.6 }, K('hang', 1.05, 1), K('ext', 1.2, 1), K('pull', 1.33, 1), K('turn', 1.44, 1), K('catch', 1.55, 1),
  K('absorb', 1.72), K('rise', 2.1), K('rack', 2.45), { same: 'rack', t: 2.9 }, K('low1', 3.3, 1), K('low2', 3.75, 1), { ref: 'hang', t: 4.05, n: 1 }, { ref: 'floor', t: 4.5, n: 1 }, { same: 'floor', t: 5.6 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
const LEFT = P.leftRelaxed(poses.rack);
for (const k of Object.keys(poses)) for (const j of ['sc_l', 'shoulder_l', 'elbow_l', 'wrist_l']) poses[k].ch[j] = clone(LEFT.ch[j] || { protract: 2, elevate: -2 });
const KBP = B.kbGrip('kb', { grip839: 'clean', side: 'r', f0: 60, f1: 100 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [KBP]));
const W = (n) => L.fk(poses[n], F.contacts), Wf = W('floor'), Wr = W('rack');
const bf = B.gripBell(Wf, KBP.params);
const set = T.setKin(ex);
set('Catch', 'setup', `Floor: knees ≈${Math.round(P.kneeOf(Wf, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wf))}° forward, bell resting ${r1(bf.c[1] - bf.r)} cm off the floor`); set('Catch', 'peak', `Bell racked on the forearm, elbow ≈${Math.round(P.B.elbowOf(Wr, 'r'))}°`);
ex.exercise.kinematics = ex.exercise.kinematics.filter((k) => !/^(Press|Dip)/.test(k.measure));
set('Tempo', 'setup', 'Dead stop 0.6 s on the floor'); set('Tempo', 'peak', '1 s drive and pull to the rack, 1.3 s stand, 1.6 s back to the floor, 1.1 s dead stop');
const pk = Math.max(P.kneeOf(Wf, 'r'), P.kneeOf(Wf, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log('err', JSON.stringify(err), 'bell at floor key', JSON.stringify({ y: r1(bf.c[1] - bf.r), z: r1(bf.c[2]), x: r1(bf.c[0]), w: bf.w }));
const extra = []; if (bf.c[1] - bf.r > 2.5) extra.push(`bell does not reach the floor (${r1(bf.c[1] - bf.r)})`);
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 40, extra, holds: [{ type: 'grip', params: KBP.params, skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }] });
