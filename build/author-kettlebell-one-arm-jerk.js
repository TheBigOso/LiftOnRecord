// Kettlebell One Arm Jerk:
// standing, feet about hip width, one kettlebell racked on the right forearm, the
// left arm relaxed at the side. A short dip of the knees with the trunk upright, an explosive leg drive that launches the
// bell, then a second dip under the bell as the arm punches to lockout (the athlete drops under a straight arm instead of
// pressing it), stand up with the bell locked out overhead, pause, and bring it back to the rack. Feet planted. Right arm
// authored (the player mirrors). Body and arm keys from build/families/b4-power.js (as the kettlebell clean and push
// press, rack grip), right arm only.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-one-arm-jerk', name: 'Kettlebell One Arm Jerk', url: '',
  aliases: ['Single kettlebell jerk', 'One-arm kettlebell jerk', 'Kettlebell jerk (one arm)'],
  exercise: { type: 'Power (overhead jerk)', bodyPart: 'Shoulders', secondaryBodyParts: ['Thighs (quadriceps)', 'Hips (glutes)', 'Upper arms (triceps)', 'Core'],
    mechanics: 'Compound (dip and drive, then a second dip under the locked arm)', difficulty: 'Advanced' },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.75, label: 'Straight up from the rack' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arm straight in the second dip' }],
});
B.timeline(meta, 5.2, [['setup', 'Bell racked', 0, 0.6], ['dip', 'Dip', 0.6, 1.0, 'inhale'], ['drive', 'Drive', 1.0, 1.25, 'exhale'], ['drop', 'Drop under, arm locked', 1.25, 1.75, 'hold'], ['stand', 'Stand up, lockout', 1.75, 2.9, 'hold'], ['lower', 'Back to the rack', 2.9, 4.4, 'inhale'], ['reset', 'Rack, reset', 4.4, 5.2]], [
  'Feet about hip width, the kettlebell racked on the right forearm, elbow on the ribs, left arm relaxed. Brace.',
  'Dip: bend the knees a few inches with the trunk upright and the heels down.',
  'Drive: extend the legs explosively so the bell leaves the rack.',
  'Drop under: dip the knees again as you punch the arm straight; catch the bell on a locked arm in the second dip.',
  'Stand up with the arm locked overhead and pause; biceps by the ear, ribs down.',
  'Bring the bell back down to the rack, absorbing it with the legs.',
  'Settle the bell in the rack, reset, repeat; then switch arms.',
]);
B.actPhases(meta, { setup: 0.25, dip: 0.6, drive: 1, drop: 0.9, stand: 0.7, lower: 0.5, reset: 0.25 });
meta.exercise.mistakes = [
  ['Pressing the bell out instead of dropping under it', 'Drive with the legs, then sink into the second dip as the arm locks.'],
  ['Dip too deep or knees going forward with the heels up', 'Short, upright dip with the heels down.'],
  ['Catching on a bent arm', 'Punch the arm straight before the legs stop the second dip.'],
  ['Leaning back at lockout', 'Ribs down, glutes on, bell over the shoulder and hip.'],
  ['Dropping the bell into the rack on stiff legs', 'Absorb it with a slight knee bend.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Kettlebell push press.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Double kettlebell jerk.', 'Long-cycle clean and jerk.'] });
B.saveMeta(meta);

const F = P.makeFamily({ toe: 8, half: 11 });
const flat = P.cleanBodies(F).stand.feet;
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
const cfg = {
  rack: { feet: flat, knee: 5, pitch: 0, sc: { protract: 4, elevate: 6 } },
  dip: { feet: flat, knee: 28, pitch: 1, sc: { protract: 4, elevate: 6 } },
  drive: { feet: flat, knee: 6, pitch: 1, sc: { protract: 2, elevate: 12 } },
  catch: { feet: flat, knee: 32, pitch: 0, sc: { protract: 0, elevate: 20 } },
  top: { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } },
  low: { feet: flat, knee: 14, pitch: 0, sc: { protract: 4, elevate: 6 } },
};
const A = { rack: KR, dip: KR, drive: P.PRESS_MID, catch: P.OVERHEAD, top: P.OVERHEAD, low: KR };
const K = (name, t, n) => ({ name, t, cfg: cfg[name], arm: A[name], n });
const keys = [K('rack', 0), { same: 'rack', t: 0.6 }, K('dip', 1.0), K('drive', 1.25, 1), K('catch', 1.6, 1), { same: 'catch', t: 1.75 }, K('top', 2.3), { same: 'top', t: 2.9 }, { ref: 'drive', t: 3.6, n: 1 }, K('low', 4.1, 1), { ref: 'rack', t: 4.4 }, { same: 'rack', t: 5.2 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
const LEFT = P.leftRelaxed(poses.rack);
for (const k of Object.keys(poses)) for (const j of ['sc_l', 'shoulder_l', 'elbow_l', 'wrist_l']) poses[k].ch[j] = clone(LEFT.ch[j] || { protract: 2, elevate: -2 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r')]));
const W = (n) => L.fk(poses[n], F.contacts), Wr = W('rack'), Wd = W('dip'), Wc = W('catch'), Wt = W('top');
const set = T.setKin(ex);
set('Dip', 'setup', `Knees ≈${Math.round(P.kneeOf(Wr, 'r'))}° in the rack`); set('Dip', 'peak', `Knees ≈${Math.round(P.kneeOf(Wd, 'r'))}°, pelvis ${r1(Wr.pelvis.p[1] - Wd.pelvis.p[1])} cm lower`);
set('Catch', 'setup', 'Second dip under the bell'); set('Catch', 'peak', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, arm locked (elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°)`);
set('Press', 'setup', 'No press: the legs drive and the body drops under the bell'); set('Press', 'peak', `Lockout standing, elbow ≈${Math.round(P.B.elbowOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Rack 0.6 s'); set('Tempo', 'peak', '0.4 s dip, 0.25 s drive, 0.5 s drop under, 1.15 s stand and hold, 1.5 s back to the rack');
const kn = Math.max(P.kneeOf(Wd, 'r'), P.kneeOf(Wc, 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kn - 8), max: Math.ceil(kn + 6) };
console.log('arm err', JSON.stringify(err));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 30, holds: [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }] });
