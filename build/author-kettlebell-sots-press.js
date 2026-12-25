// Kettlebell Sots Press:
// one kettlebell racked on the right forearm, feet about shoulder width with the toes out.
// Squat all the way down with the trunk as upright as possible and stay in the bottom; from the bottom of the squat press
// the bell straight up to lockout over the shoulder (the left arm reaches forward for balance), lower it back to the rack
// while staying low, then stand up. A press that demands thoracic extension, overhead mobility and a strong squat bottom.
// Feet planted. Right arm authored (the player mirrors). Squat body keys and rack / press / overhead arm keys from
// build/families/b4-power.js (as the kettlebell clean and push press, rack grip), right arm only.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-sots-press', name: 'Kettlebell Sots Press', url: '',
  aliases: ['Sots press with a kettlebell', 'Kettlebell bottom-of-squat press', 'One-arm kettlebell sots press'],
  exercise: { type: 'Strength (overhead press from a deep squat)', bodyPart: 'Shoulders (with hips and thighs)', secondaryBodyParts: ['Thighs (quadriceps)', 'Hips (glutes)', 'Upper back (thoracic extensors)', 'Core'],
    mechanics: 'Compound (deep squat hold with a one-arm overhead press)', difficulty: 'Advanced',
    muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r', 'triceps_r', 'quads_r', 'quads_l'], synergist: ['upper_traps_r', 'serratus_r', 'glute_max_r', 'glute_max_l', 'adductors_r', 'adductors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'rhomboids_midtrap_r', 'infraspinatus_r'] } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 2.4, to: 3.4, label: 'Straight up from the bottom of the squat' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [110, 145], label: 'Stay in the bottom' }],
});
for (const s of ['r', 'l']) { B.actFrom(meta, `adductors_${s}`, 'quads_r', 0.6); }
B.actFrom(meta, 'infraspinatus_r', 'ant_deltoid_r', 0.4);
B.timeline(meta, 7.6, [['setup', 'Stand, bell racked', 0, 0.6], ['squat', 'Squat to the bottom', 0.6, 2.2, 'inhale'], ['press', 'Press from the bottom', 2.2, 3.4, 'exhale'], ['lockout', 'Lockout in the squat', 3.4, 3.9, 'hold'], ['lower', 'Back to the rack, stay low', 3.9, 5.3, 'inhale'], ['stand', 'Stand up', 5.3, 6.8, 'exhale'], ['reset', 'Reset', 6.8, 7.6]], [
  'Feet about shoulder width, toes out, a kettlebell racked on the forearm, elbow on the ribs. Brace.',
  'Squat all the way down, chest up and trunk as upright as you can, knees out over the toes; the free arm reaches forward.',
  'From the bottom of the squat press the bell straight up, keeping the chest tall.',
  'Lock out with the biceps by the ear and the bell over the shoulder and mid-foot; stay low.',
  'Lower the bell back to the rack under control while staying in the squat.',
  'Drive up to standing with the bell in the rack.',
  'Reset and repeat; switch arms after the set.',
]);
B.actPhases(meta, { setup: 0.2, squat: 0.6, press: 1, lockout: 0.9, lower: 0.8, stand: 0.8, reset: 0.2 });
meta.exercise.mistakes = [
  ['Trunk folding forward under the press', 'Stay tall; use a lighter bell or a box under the hips until the position allows it.'],
  ['Pressing the bell out in front', 'Press straight up so the bell stays over the mid-foot.'],
  ['Rising out of the bottom during the press', 'Stay low; only the arm moves.'],
  ['Heels lifting', 'Keep the whole foot down; widen the stance or turn the toes out more.'],
  ['Arching the low back to finish', 'Ribs down; the extension comes from the upper back.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { cautions: ['Needs good ankle, hip, thoracic and shoulder mobility; build up with an empty hand or a light bell.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Empty-hand sots press.', 'Press from a high box squat.'], progressions: ['Heavier bell.', 'Double kettlebell sots press.'] });
B.saveMeta(meta);

const F = P.makeFamily({ toe: 18, half: 17 });
const flat = P.cleanBodies(F).stand.feet;
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
const KN = +(process.env.KN ?? 110), PB = +(process.env.PB ?? -32), SHX = +(process.env.SHX ?? 2);
const sp = (l5, t12, t6) => ({ l5, t12, t6 });
const cfg = {
  stand: { feet: flat, knee: 5, pitch: 0, sc: { protract: 4, elevate: 6 } },
  s50: { feet: flat, knee: KN * 0.5, pitch: PB * 0.6, shX: SHX, spine: sp(-2, -2, 0), sc: { protract: 4, elevate: 6 } },
  bottom: { feet: flat, knee: KN, pitch: PB, shX: SHX, spine: sp(-4, -5, -4), sc: { protract: 4, elevate: 6 } },
  bp50: { feet: flat, knee: KN, pitch: PB, shX: SHX, spine: sp(-4, -6, -6), sc: { protract: 2, elevate: 12 } },
  btop: { feet: flat, knee: KN, pitch: PB, shX: SHX, spine: sp(-4, -7, -8), sc: { protract: 0, elevate: 20 } },
};
const OH = { c: (W) => V.add(V.add(W.shoulder_r.p, [+(process.env.OHX ?? 4), 54.4, 1]), [0, 7.2, -2.2]), theta: 180, elbow: (W) => V.add(W.shoulder_r.p, [3, 29.8, 5]), elbowW: 1 };
const A = { stand: KR, s50: KR, bottom: KR, bp50: P.NEUTRAL_UP([20, 21, 19], [20, -3, 23]), btop: OH };
const K = (name, t, n) => ({ name, t, cfg: cfg[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.6 }, K('s50', 1.4, 1), K('bottom', 2.2, 1), K('bp50', 2.85, 1), K('btop', 3.4, 1), { same: 'btop', t: 3.9 }, { ref: 'bp50', t: 4.6, n: 1 }, { ref: 'bottom', t: 5.3, n: 1 }, { ref: 's50', t: 6.05, n: 1 }, { ref: 'stand', t: 6.8, n: 1 }, { same: 'stand', t: 7.6 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// left arm reaching forward at about shoulder height for balance (fixed channels)
for (const k of Object.keys(poses)) { const p = poses[k]; p.ch.sc_l = { protract: 8, elevate: 4 }; p.ch.shoulder_l = { plane: 78, elev: k.startsWith('stand') ? 12 : 72, axial: 0 }; p.ch.elbow_l = { flex: k.startsWith('stand') ? 10 : 8 }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 }; }
// standing keys: left arm relaxed at the side; in-betweens of the squat take the forward reach progressively
for (const k of Object.keys(poses)) if (/^s50/.test(k)) poses[k].ch.shoulder_l.elev = 45;
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r')]));
const W = (n) => L.fk(poses[n], F.contacts), Wb = W('bottom'), Wt = W('btop');
const set = T.setKin(ex);
set('Catch', 'setup', `Bottom: knees ≈${Math.round(P.kneeOf(Wb, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wb))}° from vertical, bell racked`); set('Catch', 'peak', 'Held through the press');
set('Press', 'setup', 'From the rack at the bottom of the squat'); set('Press', 'peak', `Lockout, elbow ≈${Math.round(P.B.elbowOf(Wt, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wt))}° from vertical`);
set('Dip', 'setup', 'No dip: the squat is held'); set('Dip', 'peak', `Knees ≈${Math.round(P.kneeOf(Wt, 'r'))}° during the press`);
set('Tempo', 'setup', '1.6 s down'); set('Tempo', 'peak', '1.2 s press, 0.5 s lockout, 1.4 s back to the rack, 1.5 s up');
const pk = Math.max(P.kneeOf(Wb, 'r'), P.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log('err', JSON.stringify(err), 'hip', poses.bottom.ch.hip_r.flex, 'shoulder top', JSON.stringify(poses.btop.ch.shoulder_r));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 30, holds: [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }] });
