// Alternating Side Lunge and Kick:
// stand tall, hands clasped in front of the body. Step wide to the right and sit the hips back over the right foot (right knee
// about 85 degrees, left leg straight, heels down); push off the right foot back toward the middle and, without setting it
// down, kick the straight right leg out to the side (hip abduction, foot flexed, trunk leaning a little left), then bring
// it down beside the left foot. Then the same to the left. Planted feet stay put (lunge family leg contacts at full
// weight); the stepping or kicking leg is channel-driven (contact weight 0) while in the air. The left half of the loop is
// the mirror of the right half. Built from author-side-lunge.js (step, wide stance, depth solve) and
// author-alternate-heel-touch-side-kick-squat.js (side kick on the left leg).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const X = require('./families/b6-12');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'alternating-side-lunge-and-kick';
const meta = F7.meta({
  id: ID, name: 'Alternating Side Lunge and Kick', url: K.GV(21387, 'alternating-side-lunge-and-kick-female'), refTitle: 'Alternating Side Lunge and Kick (female)',
  aliases: ['Side lunge to side kick', 'Lateral lunge with leg kick, alternating', 'Side lunge leg raise'], bodyPart: 'Hips (glutes, abductors) and thighs', secondary: ['Thighs (adductors, quadriceps)', 'Waist (core)'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (lateral lunge, then single-leg stance with hip abduction)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  camPresets: { front: { yaw: 80, pitch: 8, label: 'Front' }, threeQuarter: { yaw: 40, pitch: 10, label: '3/4' } },
  muscles: { target: F7.both('glute_max', 'glute_med', 'quads'), synergist: F7.both('adductors', 'hamstrings', 'tfl'), stabilizer: ['core', ...F7.both('obliques', 'calves')], lengthened: [] },
  notes: { glute_med_r: 'Kicks the leg out to the side and holds the pelvis level on the standing leg (Boren 2011).', glute_med_l: 'Kicks the leg out to the side and holds the pelvis level on the standing leg (Boren 2011).', adductors_r: 'Lengthen and then help push back out of the side lunge (clinical opinion).', adductors_l: 'Lengthen and then help push back out of the side lunge (clinical opinion).', quads_r: 'Lower and lift the body over the bent leg (clinical opinion).', quads_l: 'Lower and lift the body over the bent leg (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down into the lunge, out as you push back and kick.', cadence: 'About 4 s per side' },
  rx: { sets: '2-3', reps: '6-10 per side', tempo: 'Controlled', rest: '45-60 s', load: 'Bodyweight', progression: 'Hold a dumbbell at the chest; add an ankle weight' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.5, cue: 'Stand tall, feet together, hands clasped in front of the body.', w: 0.1 },
    { id: 'stepR', label: 'Step right', end: 1.1, breath: 'inhale', cue: 'Step wide to the right.', w: 0.4 },
    { id: 'lungeR', label: 'Side lunge', end: 2.2, breath: 'inhale', cue: 'Sit the hips back over the right foot, left leg straight, heels down.', w: 1 },
    { id: 'upR', label: 'Push back', end: 2.9, breath: 'exhale', cue: 'Push off the right foot back toward the middle.', w: 0.9 },
    { id: 'kickR', label: 'Side kick', end: 3.4, breath: 'exhale', cue: 'Kick the straight right leg out to the side, toes forward.', w: 1 },
    { id: 'downR', label: 'Foot down', end: 4.0, breath: 'inhale', cue: 'Bring the foot down beside the left foot.', w: 0.2 },
    { id: 'stepL', label: 'Step left', end: 4.6, breath: 'inhale', cue: 'Step wide to the left.', w: 0.4 },
    { id: 'lungeL', label: 'Side lunge', end: 5.7, breath: 'inhale', cue: 'Sit the hips back over the left foot, right leg straight.', w: 1 },
    { id: 'upL', label: 'Push back', end: 6.4, breath: 'exhale', cue: 'Push off the left foot back toward the middle.', w: 0.9 },
    { id: 'kickL', label: 'Side kick', end: 6.9, breath: 'exhale', cue: 'Kick the straight left leg out to the side.', w: 1 },
    { id: 'downL', label: 'Foot down', end: 7.5, breath: 'inhale', cue: 'Foot down beside the other and keep alternating.', w: 0.2 },
  ],
  mistakes: [['Knee caving in on the lunge', 'Keep the bent knee over the toes.'], ['Leaning the trunk far forward', 'Chest up; sit the hips back.'], ['Kicking with a bent knee or rolled-in toes', 'Straight leg, toes forward, heel leading.'], ['Rushing the transition', 'Push back with control, then kick.']],
  kin: [['Step width', 'About one leg length between the feet (clinical opinion)', []], ['Lunge knee', 'About 80-90 degrees at the bottom, the other leg straight (clinical opinion)', []], ['Side kick', 'Hip abduction about 35-45 degrees with the leg straight (clinical opinion)', ['boren2011']], ['Tempo', 'About 0.6 s step, 1.1 s down, 0.7 s back, 0.5 s kick, 0.6 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Knee or groin pain: a narrower step and a shallower lunge.', 'Balance: hold a chair for the kick.'], modify: ['Tap the foot down between the lunge and the kick.'], regressions: ['Side lunge; standing side leg raise holding a chair.'], progressions: ['Goblet side lunge and kick.', 'Ankle weight.'] },
  act: Object.assign({ core: [0.08, 0.25] }, F7.act2({ glute_max: [0.05, 0.5], glute_med: [0.05, 0.5], quads: [0.05, 0.5], adductors: [0.05, 0.35], hamstrings: [0.03, 0.25], tfl: [0.03, 0.3], obliques: [0.05, 0.2], calves: [0.05, 0.15] })),
  cite: ['boren2011'],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 2.9, to: 3.4, label: 'Right leg kicks out to the side' }],
  checks: { plantedContacts: [], stillJoints: [] },
});
const HALF = 9, TOE = 10;
const F = makeFamily({ toe: TOE, half: HALF });
const OUT = 68;
const clasp = (p) => X.claspArms(p);
const P = (s) => F.pose(Object.assign(clone(s), { arms: clasp }));
const flat = (x, z, extra = {}) => Object.assign({ c: 'flat', x, z }, extra);
const together = { r: flat(0, HALF), l: flat(0, -HALF) }, wide = { r: flat(0, OUT), l: flat(0, -HALF) };
const stand = F.stand(together, { knee: 4 });
const onLeft = (rf, z, knee, pitch = -3, roll = 0) => F.rootY({ root: [0, 85, z], pitch, rot: { roll }, spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat(0, -HALF), r: rf } }, knee, 'l');
const wideTop = F.rootY({ root: [-2, 85, r1((OUT - HALF) / 2)], pitch: -4, spine: { l5: 0, t12: 0, t6: 0 }, feet: wide }, 11, 'r');
const BOTTOM_X = -28;
const depth = (f) => {
  const x = r1(wideTop.root[0] + (BOTTOM_X - wideTop.root[0]) * f), pitch = r1(-4 - 28 * f), spine = { l5: r1(-2 * f), t12: 0, t6: r1(2 * f) };
  const at = (z) => F.rootY({ root: [x, 84, z], pitch, spine, feet: wide }, 10, 'l');
  let lo = wideTop.root[2], hi = OUT, best = null;
  for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2, sp = at(z); best = sp; if (F.kneeOf(F.fk(F.build(sp)), 'r') < 8 + 77 * f) lo = z; else hi = z; }
  best.root[2] = r1(best.root[2]); return best;
};
const bottom = depth(1);
// roll sign that leans the trunk away from the kick (head toward -Z)
const ROLL = 8;
const rs = (() => { const a = F.fk(P(onLeft(flat(0, HALF, { lift: 4, w: 0 }), 0, 9, 0, ROLL))).head_c1.p[2], b = F.fk(P(onLeft(flat(0, HALF, { lift: 4, w: 0 }), 0, 9, 0, -ROLL))).head_c1.p[2]; return a < b ? 1 : -1; })();
const kickKey = (k, roll, shiftZ) => {
  const p = P(onLeft(flat(0, HALF, { lift: 4, w: 0 }), r1(-shiftZ), 9, 0, r1(rs * roll)));
  if (k > 0) { p.ch.hip_r = { flex: r1(6 * k), abd: r1(40 * k), rot: r1(-6 * k) }; p.ch.knee_r = { flex: r1(14 - 10 * k) }; p.ch.ankle_r = { dorsi: r1(4 + 6 * k) }; }
  return p;
};
const R = {
  lift: P(onLeft(flat(0, 22, { lift: 6, w: 0 }), -1.5, 8)),
  swingOut: P(onLeft(flat(0, 48, { lift: 6, w: 0 }), 4, 10)),
  preLand: P(Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.6)], feet: { l: flat(0, -HALF), r: flat(0, OUT, { lift: 0.8, w: 0 }) } })),
  wide: P(wideTop), d33: P(depth(0.33)), d66: P(depth(0.66)), bottom: P(bottom), settle: P(Object.assign(clone(bottom), { root: [bottom.root[0], r1(bottom.root[1] - 0.3), bottom.root[2]] })), r50: P(depth(0.5)),
  unload: P(Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.5)], feet: { l: flat(0, -HALF), r: flat(0, OUT - 3, { lift: 2.5, w: 0 }) } })),
  swingIn: P(onLeft(flat(0, 40, { lift: 7, w: 0 }), 2, 10)),
  k60: kickKey(0.6, ROLL * 0.6, 5), kick: kickKey(1, ROLL, 6), kickS: kickKey(1.04, ROLL * 1.05, 6), k40: kickKey(0.4, ROLL * 0.5, 4),
  preLand2: P(onLeft(flat(0, HALF, { lift: 0.8, w: 0 }), -1, 6)),
};
const poses = { stand: P(stand) };
for (const [n, p] of Object.entries(R)) { poses[`R_${n}`] = p; poses[`L_${n}`] = X.mirror(p); }
for (const p of Object.values(poses)) p.root.rot = { pitch: p.root.rot.pitch ?? 0, roll: p.root.rot.roll ?? 0 };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const at = (id, f) => +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3);
const side = (s) => [
  [at(`step${s}`, 0.25), 'lift'], [at(`step${s}`, 0.55), 'swingOut'], [at(`step${s}`, 0.8), 'preLand'], [ph[`step${s}`].end, 'wide'],
  [at(`lunge${s}`, 0.3), 'd33'], [at(`lunge${s}`, 0.6), 'd66'], [at(`lunge${s}`, 0.85), 'bottom'], [at(`lunge${s}`, 0.93), 'settle'], [ph[`lunge${s}`].end, 'bottom'],
  [at(`up${s}`, 0.4), 'r50'], [at(`up${s}`, 0.75), 'wide'], [ph[`up${s}`].end, 'unload'],
  [at(`kick${s}`, 0.35), 'swingIn'], [at(`kick${s}`, 0.7), 'k60'], [ph[`kick${s}`].end, 'kick'],
  [at(`down${s}`, 0.2), 'kickS'], [at(`down${s}`, 0.45), 'k40'], [at(`down${s}`, 0.75), 'preLand2']].map(([t, n]) => ({ t, pose: `${s}_${n}` }));
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, ...side('R'), { t: ph.downR.end, pose: 'stand' }, ...side('L'), { t: D, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
let airFoot = 1e9;
const rep = X.scan(ex, { planted: [], probe: (W, pz) => { for (const s of ['r', 'l']) if ((pz.ik[`leg_${s}`].weight ?? 1) < 0.5 && (pz.ik[`ball_${s}`].weight ?? 0) < 0.5 && pz.ik[`leg_${s}`].target[1] > L.ANKLE_H + 2) airFoot = Math.min(airFoot, H.bottomOf(W, `foot_${s}`)); } });
const Wb = F.fk(R.bottom), Wk = F.fk(R.kick), Ws = F.fk(poses.stand), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const abdOf = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), [0, -1, 0]);
set('Step width', 'setup', `Feet together (${2 * HALF} cm)`); set('Step width', 'peak', `${OUT + HALF} cm between ankle centres`);
set('Lunge knee', 'setup', d(F.kneeOf(Ws, 'r'))); set('Lunge knee', 'peak', `${d(F.kneeOf(Wb, 'r'))} (other knee ${d(F.kneeOf(Wb, 'l'))}); trunk ${d(F.trunkLean(Wb))} forward`);
set('Side kick', 'setup', 'Leg beside the standing leg'); set('Side kick', 'peak', `Leg ${d(abdOf(Wk))} out from vertical (hip abduction ${d(R.kick.ch.hip_r.abd)}), foot ${r1(Wk.ankle_r.p[1])} cm up`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', '0.6 s step, 1.1 s down, 0.7 s back, 0.5 s kick, 0.6 s down per side');
const pk = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  bottom ${JSON.stringify(bottom.root)} knee ${r1(F.kneeOf(Wb, 'r'))} kick abd ${r1(abdOf(Wk))} airFootMin ${r1(airFoot)} rs ${rs}\n  ${JSON.stringify(rep)}`);
X.gate(ID, rep, poses, { extra: [airFoot < 0.3 && `foot in the air touches the floor ${r1(airFoot)}`] });
