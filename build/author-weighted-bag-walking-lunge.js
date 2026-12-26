// Weighted Bag Walking Lunge: a sandbag across the upper back and shoulders
// (behind the neck, like a back-squat bar), held near its ends; step forward with the right foot into a lunge (back heel
// rolls up onto the ball), rise and bring the back foot through to stand, then lunge with the left leg. Two steps forward
// per loop (the loop restarts at the start mark). Walking-lunge keys from author-walking-lunge.js; the bag is a body-mounted
// sandbag fixed to the upper trunk (src/gear/b7-32-sandbag.js) and the hands are solved onto it. Bilateral (one clip).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const M = require('./families/b7-32');
const meta = M.meta({
  id: 'weighted-bag-walking-lunge', name: 'Weighted Bag Walking Lunge', url: '',
  aliases: ['Sandbag walking lunge', 'Sandbag back-rack walking lunge'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Sandbag'],
  side: 'bilateral', difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['hip_flexors_r', 'hip_flexors_l'] },
  notes: { quads: 'Front-leg knee extensors absorb each step and drive up.', glute_max: 'Front-leg hip extensors drive out of the bottom; walking lunges give high glute and quadriceps activity (Park 2016).', adductors: 'Adductor magnus assists hip extension.', hamstrings: 'Assist hip extension and steady the knee.', calves: 'Steady the front shin and push off the back foot.', glute_med: 'Keep the pelvis level on the narrow base.', core: 'Braces under the bag on the back.', spinal_extensors: 'Hold the trunk upright under the load.', upper_traps: 'Support the bag across the shoulders.', hip_flexors: 'The rear leg\u2019s hip flexors lengthen at the bottom of each step.' },
  breathing: { pattern: 'Inhale and brace as you step and lower, exhale as you drive up and step through.', cadence: 'About 3.6 s per step' },
  rx: { sets: '3-4', reps: '8-12 steps per leg', load: 'A sandbag you can keep steady on the back', progression: 'Heavier bag, then longer walks' },
  phases: [
    { id: 'setup', label: 'Bag on the back', end: 0.8, cue: 'Stand tall, bag across the upper back, hands near its ends.', w: 0.12 },
    { id: 'lungeR', label: 'Right lunge', end: 4.4, breath: 'inhale', cue: 'Step forward with the right foot, lower the back knee toward the floor, drive up and step through.', w: 1 },
    { id: 'lungeL', label: 'Left lunge', end: 8.0, breath: 'exhale', cue: 'Same with the left leg; trunk tall, bag steady.', w: 1 },
    { id: 'reset', label: 'Stand', end: 8.4, cue: 'Feet together; keep walking.', w: 0.12 },
  ],
  mistakes: [['Leaning forward under the bag', 'Brace and keep the chest up.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Short, choppy steps', 'Step long enough that the front shin stays near vertical.'], ['Bag sliding to one side', 'Hold it near both ends and keep it centred.']],
  kin: [['Step length', 'About one leg length (Song 2023)', ['song2023']], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled step, lower and drive (clinical opinion)', []], ['Travel', 'Two steps per loop', []]],
  sources: ['park2016'],
  safety: { cautions: ['Get the bag onto the back from a safe position (clean it to the chest, then press it over the head or shoulder it), never with a rounded back.'], modify: ['Balance concerns: do stationary split squats with the bag first.'], regressions: ['Bodyweight walking lunge.', 'Sandbag split squat.'], progressions: ['Heavier bag.', 'Longer walks.'] },
  act: { quads: [0.12, 0.85], glute_max: [0.1, 0.8], adductors: [0.08, 0.45], hamstrings: [0.08, 0.4], calves: [0.12, 0.35], glute_med: [0.12, 0.45], core: [0.2, 0.45], spinal_extensors: [0.2, 0.45], upper_traps: [0.2, 0.3] },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l', 'ball_r', 'ball_l'], measure: { name: 'kneeFlexion', min: 85, max: 110 } },
});
const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80;
// bag across the upper back (90 x 26 cm), its front face resting on the traps behind the neck (reference: standing)
const W0 = F.fk(F.pose(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 })));
const BAG = { len: 90, d: 26 };
const trapsBack = Math.min(...['traps_r', 'traps_l'].map((id) => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((s) => s.id === id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }));
const bag = M.sandbag(W0, 'spine_t6', [r1(trapsBack - BAG.d / 2 + +(process.env.IN || 4)), r1(W0.neck_c7.p[1] + +(process.env.UP || 2)), 0], [0, 0, 1], [0, 1, 0], { len: BAG.len, d: BAG.d });
// hands on top of the bag near its ends, elbows down and back
let worst = 0;
function bagArms(p) {
  const W = L.fk(p, F.contacts);
  const tR = M.bagPoint(W, bag, 0.45, -125, 1.5); // front-low face (angle -90 = forward), near the end
  let q = clone(p); q.ch.sc_r = { protract: -6, elevate: 6 }; q.ch.sc_l = { protract: -6, elevate: 6 };
  // right hand under the front of the bag near its end, elbow pointing down; copied to the left (the bag rides on the
  // trunk, so symmetric arms in the trunk frame put the left hand on the left end)
  q = L.armToTarget(q, tR, { wrist: { pron: 60, flex: -20, dev: 0 }, axial: -80, axialW: 0.2, guess: [0, 50, -80] });
  q = M.armsMirror(q);
  const W2 = L.fk(q, F.contacts); worst = Math.max(worst, V.len(V.sub(W2.wrist_r.p, tR)));
  return q;
}
const P = (s) => F.pose(Object.assign(clone(s), { arms: bagArms }));
const other = (s) => (s === 'r' ? 'l' : 'r');
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const zSign = (s) => (s === 'r' ? 1 : -1);
const poses = {}, keyframes = [];
const key = (t, name, pose) => { poses[name] = pose; keyframes.push({ t: r1(t * 100) / 100, pose: name }); };

// One lunge stepping with fs from feet-together at x0, then the back leg steps through to x0 + STEP. Starts at t0.
function lunge(fs, x0, t0, tag) {
  const bs = other(fs), BACK = r1(x0 + BALL_SHIFT), X1 = x0 + STEP;
  const S = F.split(fs, X1, BACK, { backKneeY: 14 }); // back knee 14 cm up: the rig v2 legs (thigh 40.6, shank 42.9) would bend it past 105 at 13
  const on = (planted, pf, swing, x, knee, pitch = -4) => F.rootY({ root: [x, 85, -1.5 * zSign(fs) * (planted === bs ? 1 : -1)], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { [planted]: pf, [planted === fs ? bs : fs]: swing } }, knee, planted);
  const flat = (x, extra = {}) => Object.assign({ c: 'flat', x }, extra);
  const reach = on(bs, flat(x0), flat(x0 + 52, { lift: 5, w: 0 }), x0 + 16, 14, -6);
  const heel = Object.assign(clone(S.top), { root: [r1(S.top.root[0] - 3), S.top.root[1], S.top.root[2]], feet: { [fs]: flat(X1, { lift: 0.6, w: 0 }), [bs]: { c: 'ball', x: BACK } } });
  const roll = (f, pitch, rx, rl) => P(mixRoot(reach, heel, f, { [bs]: { c: 'roll', pitch, ballX: x0 + F.BALL_X }, [fs]: flat(rx, { lift: rl, w: 0 }) }));
  key(t0 + 0.2, `${tag}lift`, P(on(bs, flat(x0), flat(x0 + 10, { lift: 6, w: 0 }), x0 + 2, 8)));
  key(t0 + 0.4, `${tag}reach`, P(reach));
  key(t0 + 0.465, `${tag}up16`, roll(0.25, 16, x0 + 59, 3.8)); key(t0 + 0.53, `${tag}up32`, roll(0.5, 32, x0 + 66, 2.7)); key(t0 + 0.595, `${tag}up48`, roll(0.75, 48, x0 + 73, 1.6));
  key(t0 + 0.66, `${tag}heel`, P(heel));
  key(t0 + 0.8, `${tag}top`, P(S.top)); key(t0 + 1.05, `${tag}d33`, P(S.at(0.33))); key(t0 + 1.3, `${tag}d66`, P(S.at(0.66))); key(t0 + 1.5, `${tag}bottom`, P(S.bottom));
  key(t0 + 1.6, `${tag}settle`, P(S.at(0.99))); key(t0 + 1.7, `${tag}bottom2`, P(S.bottom)); key(t0 + 1.95, `${tag}r50`, P(S.at(0.5))); key(t0 + 2.2, `${tag}top2`, P(S.top));
  // step through: the back foot leaves from its ball and swings forward beside the front foot
  key(t0 + 2.35, `${tag}unload`, P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], S.top.root[2]], feet: { [fs]: flat(X1), [bs]: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })));
  key(t0 + 2.7, `${tag}through`, P(on(fs, flat(X1), flat(x0 + 45, { lift: 8, w: 0 }), X1 - 6, 12, -6)));
  key(t0 + 3.0, `${tag}preLand`, P(on(fs, flat(X1), flat(X1, { lift: 0.8, w: 0 }), X1 - 1, 6)));
  key(t0 + 3.15, `${tag}land`, P(F.stand({ r: flat(X1), l: flat(X1) }, { knee: 4, x: X1 })));
}
key(0, 'stand0', P(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 })));
key(0.8, 'stand0b', poses.stand0);
lunge('r', 0, 0.8, 'R');
key(4.4, 'stand1', P(F.stand({ r: { c: 'flat', x: STEP }, l: { c: 'flat', x: STEP } }, { knee: 4, x: STEP })));
lunge('l', STEP, 4.4, 'L');
key(8.0, 'stand2', P(F.stand({ r: { c: 'flat', x: 2 * STEP }, l: { c: 'flat', x: 2 * STEP } }, { knee: 4, x: 2 * STEP })));
// remove exact duplicate keys at the same time (land at t0 + 3.15 vs stand at t0 + 3.6 are distinct)
const ex = M.module_(meta, F.contacts, poses, keyframes);
M.retime(ex, keyframes[keyframes.length - 1].t);
ex.props = [bag];
const tl = L.R.buildTimeline(ex); let clear = { d: 1e9 };
for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * ex.timeline.duration), ex.contacts); const c = M.bagClear(W, bag, /^(hand|thumb|forearm|finger|traps_|neck|upperarm|deltoid|biceps)/); if (c.d < clear.d) clear = c; }
const rep = F.report(ex), Wb = F.fk(poses.Rbottom);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm per step`);
set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`); set('Tempo', 'peak', 'Each step: 0.8 s step, 0.7 s down, 0.2 s pause, 0.5 s up, about 1 s step through');
set('Travel', 'peak', `${2 * STEP} cm forward per loop`);
console.log(`Weighted Bag Walking Lunge: ${keyframes.length} keys, wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} hands ${r1(worst)} bagClear ${JSON.stringify(clear)}`);
if (worst > 1.5) { console.error('FAIL: hands off the bag'); process.exitCode = 1; }
if (clear.d < -2) { console.error('FAIL: bag into the body'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
