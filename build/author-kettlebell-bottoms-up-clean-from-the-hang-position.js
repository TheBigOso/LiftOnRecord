// Kettlebell Bottoms Up Clean From The Hang Position:
// standing, one kettlebell in the right hand hanging in front
// of the thighs, left arm relaxed. Hinge to the hang (bell between the knees, flat back), drive the hips and legs, pull the
// bell close and crush-grip the handle so it lands upside down (bottom up) above the fist at the shoulder: forearm vertical,
// elbow tucked, wrist straight; absorb with the knees, stand tall and hold the bell balanced, then lower it back to the hang
// and stand. Feet planted. Right arm authored (the player mirrors). Clean keys from build/families/b4-power.js (as the
// kettlebell clean and push press) with the handle grip: a one-hand bell is drawn past the knuckles, so it hangs in the hang
// and stands upside down above the fist with the forearm vertical (the bottoms-up position).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-bottoms-up-clean-from-the-hang-position', name: 'Kettlebell Bottoms Up Clean From The Hang Position', url: '',
  aliases: ['Bottoms-up kettlebell hang clean', 'Kettlebell bottoms-up clean', 'Hang clean to bottoms-up hold'],
  exercise: { type: 'Power (hang clean with a bottoms-up catch)', bodyPart: 'Upper arms and grip (with hips)', secondaryBodyParts: ['Hips (glutes, hamstrings)', 'Shoulders (rotator cuff)', 'Forearms (grip)'],
    muscles: { target: ['forearm_flexors_r', 'biceps_r', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['ant_deltoid_r', 'upper_traps_r', 'quads_r', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l', 'infraspinatus_r'], stabilizer: ['serratus_r', 'rhomboids_midtrap_r', 'core', 'obliques_r', 'obliques_l', 'forearm_extensors_r'] } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.2, to: 1.75, label: 'Close to the body, up to the shoulder' }],
});
B.actFrom(meta, 'forearm_flexors_r', 'glute_max_r', 1.0); B.actFrom(meta, 'biceps_r', 'glute_max_r', 0.7); B.actFrom(meta, 'infraspinatus_r', 'glute_max_r', 0.5); B.actFrom(meta, 'forearm_extensors_r', 'glute_max_r', 0.5);
B.timeline(meta, 5.6, [['setup', 'Stand, bell at the thighs', 0, 0.5], ['hinge', 'Hinge to the hang', 0.5, 1.3, 'inhale'], ['clean', 'Drive and clean bottoms up', 1.3, 1.75, 'exhale'], ['hold', 'Stand, hold bottoms up', 1.75, 3.0, 'hold'], ['lower', 'Back to the hang and stand', 3.0, 5.0, 'inhale'], ['reset', 'Reset', 5.0, 5.6]], [
  'Stand tall with a kettlebell in one hand hanging in front of the thighs, the other arm relaxed.',
  'Hinge to the hang: hips back, flat back, bell between the knees.',
  'Drive the hips and legs, keep the bell close and squeeze the handle hard so it lands upside down above your fist, forearm vertical, elbow tucked.',
  'Stand tall and balance the bell bottom up for a moment: straight wrist, crush grip, shoulder down.',
  'Turn the bell back over, lower it to the hang with a hinge and stand up.',
  'Reset the grip and repeat; switch hands after the set.',
]);
B.actPhases(meta, { setup: 0.2, hinge: 0.45, clean: 1, hold: 0.8, lower: 0.5, reset: 0.2 });
meta.exercise.mistakes = [
  ['Loose grip so the bell falls over', 'Crush the handle as the bell turns over.'],
  ['Bending the wrist back', 'Keep the knuckles stacked over a vertical forearm.'],
  ['Pulling with the arm', 'Drive with the hips; the arm only guides the bell close to the body.'],
  ['Elbow flaring out', 'Keep the elbow tucked in front of the ribs.'],
  ['Rounding the back in the hang', 'Hinge with a flat back.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Kettlebell hang clean to the rack.', 'Lighter bell.'], progressions: ['Bottoms-up clean and press.', 'Heavier bell.'] });
B.saveMeta(meta);

const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
// bottoms-up rack: forearm vertical, fist at chin height in front of the shoulder, thumb back, wrist straight
const BUW = JSON.parse(process.env.BUW || '[20, 0, 11, 17, -21, 11]');
const BU = { w: (W) => V.add(W.shoulder_r.p, BUW.slice(0, 3)), elbow: (W) => V.add(W.shoulder_r.p, BUW.slice(3)), thumb: [-1, 0, 0], elbowW: 1 };
for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = BU;
const PW = JSON.parse(process.env.PW || '[9, -21, 17]');
A.pull = Object.assign({}, A.pull, { w: (W) => V.add(W.shoulder_r.p, PW) });
const SF = JSON.parse(process.env.SF || '[14, 0, 12, -4, 10, -8]');
A.stand = P.hangKey(SF[0], SF[1], 5); A.h50 = P.hangKey(SF[2], SF[3], 5); A.hang = P.hangKey(SF[4], SF[5], 5); A.low2 = P.hangKey(SF[2] + 4, SF[3], 12);
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.5 }, K('h50', 0.9), K('hang', 1.25), { same: 'hang', t: 1.3 }, K('ext', 1.42, 1), K('pull', 1.52, 1), K('turn', 1.6, 1), K('catch', 1.68, 1),
  K('absorb', 1.85), K('rise', 2.3), K('rack', 2.6), { same: 'rack', t: 3.0 }, K('low1', 3.45, 1), K('low2', 3.9, 1), { ref: 'hang', t: 4.25, n: 1 }, { ref: 'stand', t: 5.0, n: 1 }, { same: 'stand', t: 5.6 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
const LEFT = P.leftRelaxed(poses.stand);
for (const k of Object.keys(poses)) for (const j of ['sc_l', 'shoulder_l', 'elbow_l', 'wrist_l']) poses[k].ch[j] = clone(LEFT.ch[j] || { protract: 2, elevate: -2 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbHand('r')]));
const W = (n) => L.fk(poses[n], F.contacts), Wc = W('absorb'), Wr = W('rack');
const set = T.setKin(ex);
const fv = (Wx) => V.angle(V.sub(Wx.wrist_r.p, Wx.elbow_r.p), [0, 1, 0]);
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wc))}° forward`); set('Catch', 'peak', `Bell upside down above the fist, forearm ${Math.round(fv(Wr))}° off vertical, elbow ≈${Math.round(P.B.elbowOf(Wr, 'r'))}°`);
ex.exercise.kinematics = ex.exercise.kinematics.filter((k) => !/^(Press|Dip)/.test(k.measure));
set('Tempo', 'setup', 'Hinge to the hang 0.8 s'); set('Tempo', 'peak', 'Explosive 0.45 s clean, 1.25 s bottoms-up hold, 2 s back down');
const pk = Math.max(P.kneeOf(Wc, 'r'), P.kneeOf(Wc, 'l'), P.kneeOf(W('hang'), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log('err', JSON.stringify(err));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 40, holds: [{ type: 'handle', side: 'r', skip: /^(hand|thumb|forearm)_r$/ }] });
