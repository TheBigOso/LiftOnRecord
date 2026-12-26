// Weighted Sandbag Carry (Shoulders): a sandbag draped over the right
// shoulder, steadied by the right hand on its front end, the left arm hanging relaxed; trunk tall, resisting the side
// load. Walk forward with short, controlled steps (a half step, three full steps and a closing step), then stand with the
// feet together; the loop restarts at the start mark. Walking keys from the loaded-carry gait (b4-power.js gait); the bag is
// a body-mounted, draped sandbag fixed to the upper trunk (src/gear/b7-32-sandbag.js). Authored with the bag on the right
// shoulder (the player mirrors).
const M = require('./families/b7-32');
const { L } = M;
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const GB = require('./families/gear-bars');

const meta = M.meta({
  id: 'weighted-sandbag-carry-shoulders', name: 'Weighted Sandbag Carry (Shoulders)', url: '',
  aliases: ['Sandbag shoulder carry', 'Shouldered sandbag walk'], bodyPart: 'Thighs (quadriceps)', secondary: ['Core (obliques)', 'Upper back'], equipment: ['Sandbag'],
  side: 'right', mechanics: 'Compound (loaded carry)', plane: 'Sagittal',
  muscles: { target: ['quads_r', 'quads_l', 'core', 'obliques_l'], synergist: ['glute_max_r', 'glute_max_l', 'calves_r', 'calves_l', 'upper_traps_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'glute_med_r', 'glute_med_l', 'ant_deltoid_r', 'biceps_r'] },
  notes: { quads: 'Carry the body and the bag through each step.', core: 'Braces against the load on one shoulder.', obliques_l: 'The side away from the bag works hardest to stop the trunk bending toward the load, as in other one-sided carries (Winwood 2014).', obliques_r: 'Co-contract to keep the trunk upright.', glute_max: 'Drive each step.', calves: 'Push off each step.', upper_traps_r: 'Hold the loaded shoulder up under the bag.', spinal_extensors: 'Keep the trunk tall.', glute_med: 'Keep the pelvis level in single-leg stance, more so on the side of the load.', ant_deltoid_r: 'Holds the hand on the front of the bag.', biceps_r: 'Steadies the bag with the elbow bent.' },
  breathing: { pattern: 'Brace and breathe shallowly behind the brace; exhale in short bursts.', cadence: 'About 0.75 s per step' },
  rx: { sets: '3-5', reps: '20-40 m per carry, then switch shoulders', load: 'A sandbag you can carry without leaning away from it', progression: 'Longer distance, then a heavier bag' },
  phases: [
    { id: 'setup', label: 'Bag on the shoulder', end: 0.6, cue: 'Stand tall with the bag draped over the right shoulder, right hand on its front end.', w: 0.6 },
    { id: 'walk', label: 'Walk', end: 4.4, breath: 'hold', cue: 'Walk with short, steady steps; do not lean away from the bag.', w: 1 },
    { id: 'stop', label: 'Stop', end: 5.2, cue: 'Bring the feet together and stand tall; switch shoulders next set.', w: 0.6 },
  ],
  mistakes: [['Leaning away from the bag', 'Brace and keep the shoulders level.'], ['Head pushed sideways by the bag', 'Keep the bag on the meat of the shoulder, head tall.'], ['Long, bouncy strides', 'Short, smooth steps.'], ['Holding the breath for the whole carry', 'Brace and take short breaths.']],
  kin: [['Step length', 'Short steps, shorter than normal walking (Winwood 2014)', ['winwood2014']], ['Cadence', 'Steady, about 80 steps per minute (clinical opinion)', []], ['Trunk', 'Upright, braced (clinical opinion)', []], ['Bag', 'Draped over one shoulder, steadied with that hand (clinical opinion)', []]],
  sources: ['ijes2024'],
  safety: { cautions: ['Get the bag to the shoulder in steps (floor to lap to shoulder) with a flat back.', 'Neck discomfort: shift the bag further out on the shoulder or put it down.'], modify: ['Lighter bag, shorter walks.'], regressions: ['Bear hug carry.', 'Suitcase carry.'], progressions: ['Heavier bag.', 'Longer distance.', 'Shouldered sandbag lunges.'] },
  act: { quads: [0.3, 0.45], core: [0.35, 0.5], obliques_l: [0.35, 0.5], obliques_r: [0.2, 0.25], glute_max: [0.2, 0.35], calves: [0.15, 0.35], upper_traps_r: [0.3, 0.35], spinal_extensors: [0.3, 0.4], glute_med: [0.15, 0.4], ant_deltoid_r: [0.2, 0.25], biceps_r: [0.2, 0.25] },
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});

const F = P.makeFamily({ toe: 6, half: 10 });
const STEP = 50, PERIOD = 0.76;
const { keys, travel } = P.gait(F, { step: STEP, period: PERIOD, knee: 8, sc: { protract: 4, elevate: 2 }, pitch: 2 });
keys.splice(1, 0, { same: 'stand', t: 0.6 });
keys.push({ same: 'end', t: +(keys[keys.length - 1].t + 0.8).toFixed(3) });
// bag: draped over the right shoulder (fore-aft, ends drooping 40 degrees), 64 cm long, 26 cm thick (reference: standing)
const ref = P.body(F, keys[0].cfg), Wr = L.fk(ref, F.contacts);
const BAG = { len: 64, d: 26 };
const SH = Wr.shoulder_r.p, centre = [r1(SH[0] - 1), r1(SH[1] + +(process.env.UP || 16)), r1(SH[2] + +(process.env.OUT || 3))];
const bag = M.sandbag(Wr, 'spine_t6', centre, [1, 0, 0], [0, 1, 0], { len: BAG.len, d: BAG.d, drape: 40 });
// right hand on the front end of the bag (its lower face); left arm hanging relaxed
const D28 = (40 * Math.PI) / 180;
const frontEnd = (W) => { const b = M.sandbagAt(W, bag), x = V.norm(b.axis), y = V.norm(b.up); const dir = V.sub(V.scale(x, Math.cos(D28)), V.scale(y, Math.sin(D28))); return V.add(V.add(b.c, V.scale(dir, BAG.len * 0.5)), [0, -4, 0]); }; // the front tip, hand under it
let worst = 0;
function arms(p) {
  const W = L.fk(p, F.contacts), tR = frontEnd(W);
  let q = clone(p); q.ch.sc_r = { protract: 4, elevate: 8 }; q.ch.sc_l = { protract: 2, elevate: 0 };
  // wrist a few cm short of the bag's front end (the hand wraps under it); elbow down in front (branch from the guess)
  const S = W.shoulder_r.p, tW = V.add(tR, V.scale(V.norm(V.sub(S, tR)), 4));
  q = L.armToTarget(q, tW, { wrist: { pron: -30, flex: 25, dev: 0 }, axial: 20, axialW: 0.05, guess: [85, 35, 20] });
  q = P.leftRelaxed(q, { out: 7, fwd: 2, elbow: 12 });
  const W2 = L.fk(q, F.contacts); worst = Math.max(worst, V.len(V.sub(W2.wrist_r.p, tW)));
  return q;
}
const poses = {}, keyframes = [];
for (const k of keys) {
  if (k.same) { keyframes.push({ t: k.t, pose: k.same }); continue; }
  poses[k.name] = arms(P.body(F, k.cfg)); keyframes.push({ t: k.t, pose: k.name });
}
const D = keyframes[keyframes.length - 1].t;
const ex = M.module_(meta, F.contacts, poses, keyframes);
M.retime(ex, D);
ex.props = [bag];
const tl = L.R.buildTimeline(ex); let clear = { d: 1e9 }, bagLow = 1e9;
for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * D), ex.contacts); const c = M.bagClear(W, bag, /^(hand|thumb|forearm|finger|traps_r|deltoid_r|shoulder_r|upperarm_r)/); if (c.d < clear.d) clear = c; bagLow = Math.min(bagLow, M.sandbagAt(W, bag).c[1]); }
const lr = F.report(ex), Wm = L.fk(poses.k2swing, F.contacts);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm steps, ${travel} cm per loop`);
set('Cadence', 'setup', `${PERIOD} s per step`); set('Cadence', 'peak', `≈${Math.round(60 / PERIOD)} steps per minute`);
set('Trunk', 'setup', `≈${Math.round(P.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(P.trunkLean(Wm))}° mid-step`);
set('Bag', 'setup', `${BAG.len} x ${BAG.d} cm sandbag draped over the right shoulder`); set('Bag', 'peak', `Rides with the shoulder; clears the body by ${clear.d} cm or more (nearest ${clear.id})`);
console.log(`Weighted Sandbag Carry (Shoulders): wrote ${L.write(ex)} (${keyframes.length} keys, ${D} s)\n  legs ${JSON.stringify(lr)} hand ${r1(worst)} bagClear ${JSON.stringify(clear)}`);
if (lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (worst > 1.5) { console.error('FAIL: hands off the bag'); process.exitCode = 1; }
if (clear.d < -1.5) { console.error('FAIL: bag into the body'); process.exitCode = 1; }
