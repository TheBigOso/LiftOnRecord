// Weighted Bag Half Squat High Pull:
// a sandbag held overhand by its two carry handles, arms long, in a half squat (knees about 60 degrees, trunk
// leaning forward, bag hanging against the front of the thighs). Drive up out of the squat and, as the legs straighten, pull the bag
// up the front of the body to lower-chest height with the elbows leading up to shoulder height (forward and out round the
// bulky bag); lower the bag and sit back into the half
// squat. Bilateral. Legs and trunk: lunge family squat keys (b7-32 squatKey, centre of mass over mid-foot); hands on the
// bag handles (b8-55 bagArms); the bag is the b7-32 sandbag prop fixed in the right wrist frame.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const { makeFamily } = require('./families/lunge');
const F32 = require('./families/b7-32');
const S = require('./families/b8-55');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'weighted-bag-half-squat-high-pull', name: 'Weighted Bag Half Squat High Pull', url: '',
  aliases: ['Sandbag squat high pull', 'Sandbag half squat to high pull', 'Weighted bag upright pull from a half squat'],
  bodyPart: 'Shoulders (side and rear delts, traps)', secondary: ['Thighs (quadriceps)', 'Hips (glutes)', 'Upper back'], equipment: ['Sandbag (weighted bag with handles)'],
  difficulty: 'Intermediate', mechanics: 'Compound (knee and hip extension, then shoulder abduction with elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['side_deltoid*', 'upper_traps*'], synergist: ['quads*', 'glute_max*', 'rear_deltoid*', 'biceps*', 'rhomboids_midtrap*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'hamstrings*', 'calves*'] },
  notes: { 'side_deltoid*': 'Lift the elbows high and out in the pull (clinical opinion; upright-row pattern).', 'upper_traps*': 'Shrug the bag up at the top of the pull.', 'quads*': 'Straighten the knees out of the half squat and start the bag moving.', 'glute_max*': 'Extend the hips with the drive.', 'rear_deltoid*': 'Pull the elbows out and back.', 'biceps*': 'Bend the elbows.', 'rhomboids_midtrap*': 'Hold the shoulder blades set.', core: 'Braces the trunk as the load moves.', 'spinal_extensors*': 'Keep the back flat in the half squat.', 'forearm_flexors*': 'Grip the handles.', 'hamstrings*': 'Help extend the hips.', 'calves*': 'Steady the ankles.' },
  breathing: ['Breathe in at the bottom, breathe out as you drive up and pull.', 'About 1 s up, short hold, 1.4 s down'],
  rx: ['3-4', '8-12', '1-0.4-1.4', '2 times a week', 'Heavier bag in small steps once every rep is smooth'],
  phases: [['setup', 'Half squat', 0, 0.8, 'inhale', 0.4, 'Half squat, back flat, hands on the handles with the arms long and the bag hanging against the thighs.'],
    ['pull', 'Drive and pull', 0.8, 1.8, 'exhale', 1, 'Drive up through the legs, then pull the bag up the front of the body with the elbows high and out.'],
    ['top', 'Top', 1.8, 2.2, 'hold', 0.9, 'Bag at chest height, elbows above the hands, standing tall.'],
    ['lower', 'Lower', 2.2, 3.6, 'inhale', 0.6, 'Lower the bag along the body and sit back into the half squat.'],
    ['reset', 'Reset', 3.6, 4.2, 'natural', 0.4, 'Settle in the half squat, back flat; repeat.']],
  mistakes: [['Pulling with the arms only', 'Start the bag moving with the legs; the arms finish the pull.'], ['Rounding the back in the squat', 'Keep the chest up and the back flat.'], ['Pulling the bag above the shoulders', 'Stop at chest height with the elbows at about shoulder level.'], ['Bag swinging away from the body', 'Keep it close as it rises.']],
  kin: [['Knee flexion', 'About 55-75 degrees in the half squat, straight at the top (clinical opinion)'], ['Trunk inclination', 'Forward lean with a flat back in the squat, upright at the top (clinical opinion)'], ['Elbow height', 'Elbows up to about shoulder height, above the hands, at the top of the pull (clinical opinion)'], ['Bag travel', 'From the thighs to lower-chest height (clinical opinion)'], ['Tempo', 'About 1 s up and 1.4 s down (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Shoulder pain in the high pull: stop the elbows below shoulder height (clinical opinion).', 'Use a bag you can control without the back rounding.'], modify: ['Squat only, then pull only.'], regressions: ['Sandbag deadlift.', 'Upright row with a light bag.'], progressions: ['Sandbag clean.', 'Heavier bag.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], props: [],
});

const FA = makeFamily({ toe: 8, half: 13 });
const legs = (knee, pitch) => F32.squatKey(FA, { knee, pitch, half: 13, comX: 5, spine: { l5: 0, t12: 0, t6: 0 }, lo: 30, hi: 105 });
const KB = E('KB', 60), PB = E('PB', -20);
function key(f) {
  const k = KB + (6 - KB) * Math.min(1, f * 1.4), pt = PB * (1 - Math.min(1, f * 1.4));
  let p = legs(r1(k), r1(pt));
  p.ch.sc_r = { protract: 2, elevate: r1(2 + 10 * Math.max(0, f - 0.6) / 0.4) }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, FA.contacts), Sm = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const g = Math.max(0, (f - 0.25) / 0.75), e = g * g * (3 - 2 * g);
  const hang = V.add(Sm, [E('HX', 9), -L.reach(8) + 1, 0]), top = V.add(Sm, [E('TX', 18), E('TY', -24), 0]);
  const M = V.add(hang, V.scale(V.sub(top, hang), e));
  const elb = (s) => (e > 0.3 && !process.env.NOELB ? V.add(W[`shoulder_${s}`].p, [E('EX', 16), E('EY', 0), (s === 'r' ? 1 : -1) * E('EZ', 14) * e]) : null);
  const up = [0, 1, 0], M2 = S.bagClearM(W, M, up, [0, 0, 1], { clr: 0.3 });
  p = S.bagArms(p, M2, { up, axisHint: [0, 0, 1], elbowR: elb('r'), elbowL: elb('l'), wUp: 1.5 });
  return p;
}
const ease = (x) => x * x * (3 - 2 * x);
const poses = { bot: key(0), u1: key(0.25), u2: key(0.5), u3: key(0.75), top: key(1), hold: key(1.0) };
const errs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, p.__bag])); Object.values(poses).forEach((p) => delete p.__bag);
poses.hold.ch.sc_r.elevate = r1(poses.hold.ch.sc_r.elevate + 1); poses.hold.ch.sc_l = clone(poses.hold.ch.sc_r);
const keyframes = F.keys([['bot', 0], ['bot', 0.8], ['u1', 1.05], ['u2', 1.3], ['u3', 1.55], ['top', 1.8], ['hold', 2.0], ['top', 2.2], ['u3', 2.55], ['u2', 2.9], ['u1', 3.25], ['bot', 3.6], ['bot', 4.2]]);
const ex = H.module_(meta, FA.contacts.filter((c) => /^leg_/.test(c.id)), poses, keyframes);
ex.props = [S.bagProp()];
const rep = F.CA.scan(ex, { bag: (W) => S.bagClear(W).d, bagY: (W) => S.bagMinY(W) });
const Wb = L.fk(poses.bot, ex.contacts), Wt = L.fk(poses.top, ex.contacts), bb = S.bagFrom(Wb), bt = S.bagFrom(Wt);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', `${d(H.kneeOf(Wb, 'r'))} (half squat)`); set('Knee flexion', 'peak', `${d(H.kneeOf(Wt, 'r'))} at the top`);
set('Trunk inclination', 'setup', `Trunk ${d(FA.trunkLean(Wb))} forward, back flat`); set('Trunk inclination', 'peak', `${d(FA.trunkLean(Wt))} at the top`);
set('Elbow height', 'setup', 'Arms long'); set('Elbow height', 'peak', `Elbows ${r1(Wt.elbow_r.p[1] - Wt.wrist_r.p[1])} cm above the wrists, level with the shoulders (${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm), a little forward and out`);
set('Bag travel', 'setup', `Bag centre ${Math.round(bb.c[1])} cm high (knees ${Math.round(Wb.knee_r.p[1])} cm)`); set('Bag travel', 'peak', `${Math.round(bt.c[1])} cm high (shoulders ${Math.round(Wt.shoulder_r.p[1])} cm)`);
set('Tempo', 'setup', 'Half squat 0.8 s'); set('Tempo', 'peak', '1 s up, 0.4 s hold, 1.4 s down');
S.finishArms(ex, rep, { measure: 'kneeFlexion', extra: [rep.bag[0] < -1 && `bag into the body ${rep.bag[0]}`, rep.bagY[0] < 0 && 'bag through the floor', Math.max(...Object.values(errs).map((e) => Math.max(e.eR, e.eL))) > 1.5 && `hands off the handles ${JSON.stringify(errs)}`] });
console.log('  bag', JSON.stringify(errs));
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, ex.contacts), b = S.bagFrom(W); console.log(k, JSON.stringify(S.bagClear(W)), 'c', b.c.map(r1), 'up', b.up.map((v) => v.toFixed(2)), 'axis', b.axis.map((v) => v.toFixed(2))); }
