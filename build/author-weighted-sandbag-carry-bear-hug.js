// Weighted Sandbag Carry (Bear Hug): a sandbag held lying across the front of
// the chest, both arms wrapped around it and the hands on its front, trunk upright and braced. Walk forward with short,
// controlled steps (a half step, three full steps and a closing step), then stand with the feet together; the loop restarts
// at the start mark. Walking keys from the loaded-carry gait (b4-power.js gait); the bag is a body-mounted sandbag fixed
// to the upper trunk (src/gear/b7-32-sandbag.js); the arms are solved onto its front. Bilateral.
const M = require('./families/b7-32');
const { L } = M;
const { V, r1, clone } = L;
const P = require('./families/b4-power');

const meta = M.meta({
  id: 'weighted-sandbag-carry-bear-hug', name: 'Weighted Sandbag Carry (Bear Hug)', url: '',
  aliases: ['Sandbag bear hug carry', 'Bear hug walk'], bodyPart: 'Thighs (quadriceps)', secondary: ['Core', 'Upper back', 'Arms'], equipment: ['Sandbag'],
  side: 'bilateral', mechanics: 'Compound (loaded carry)', plane: 'Sagittal',
  muscles: { target: ['quads_r', 'quads_l', 'core'], synergist: ['glute_max_r', 'glute_max_l', 'biceps_r', 'biceps_l', 'calves_r', 'calves_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'glute_med_r', 'glute_med_l', 'obliques_r', 'obliques_l', 'pec_r', 'pec_l'] },
  notes: { quads: 'Carry the body and the bag through each step.', core: 'Braces hard against the load held in front of the trunk (carries load the trunk muscles; McGill 2009 / Winwood 2014).', glute_max: 'Drive each step and keep the hips extended.', biceps: 'Hold the elbows bent around the bag.', calves: 'Push off each step.', spinal_extensors: 'Resist the bag pulling the trunk forward.', rhomboids_midtrap: 'Keep the upper back from rounding under the bag.', glute_med: 'Keep the pelvis level in single-leg stance.', obliques: 'Keep the trunk from twisting with each step.', pec: 'Squeeze the arms together around the bag.' },
  breathing: { pattern: 'Brace and breathe shallowly behind the brace; exhale in short bursts.', cadence: 'About 0.75 s per step' },
  rx: { sets: '3-5', reps: '20-40 m per carry', load: 'A sandbag you can hug tightly without the back rounding', progression: 'Longer distance, then a heavier bag' },
  phases: [
    { id: 'setup', label: 'Hug the bag', end: 0.6, cue: 'Stand tall, hug the bag high on the chest, elbows in, shoulders back.', w: 0.6 },
    { id: 'walk', label: 'Walk', end: 4.4, breath: 'hold', cue: 'Walk with short, steady steps, trunk upright and braced.', w: 1 },
    { id: 'stop', label: 'Stop', end: 5.2, cue: 'Bring the feet together and stand tall with the bag held.', w: 0.6 },
  ],
  mistakes: [['Leaning back to hold the bag', 'Brace the abs and keep the ribs down; hug the bag higher.'], ['Rounding the upper back', 'Pull the shoulders back and hug the bag in.'], ['Long, bouncy strides', 'Short, smooth steps.'], ['Holding the breath for the whole carry', 'Brace and take short breaths.']],
  kin: [['Step length', 'Short steps, shorter than normal walking (Winwood 2014)', ['winwood2014']], ['Cadence', 'Steady, about 80 steps per minute (clinical opinion)', []], ['Trunk', 'Upright, braced (clinical opinion)', []], ['Bag', 'Hugged high on the chest, arms wrapped around it (clinical opinion)', []]],
  sources: ['ijes2024'],
  safety: { cautions: ['Lift the bag from the floor with a squat, not a rounded back.', 'Put the bag down if the back starts to round.'], modify: ['Lighter bag, shorter walks.'], regressions: ['Standing bear hug hold.', 'Goblet carry.'], progressions: ['Heavier bag.', 'Longer distance.', 'Bear hug squat.'] },
  act: { quads: [0.3, 0.45], core: [0.4, 0.55], glute_max: [0.2, 0.35], biceps: [0.4, 0.45], calves: [0.15, 0.35], spinal_extensors: [0.35, 0.45], rhomboids_midtrap: [0.3, 0.4], glute_med: [0.15, 0.35], obliques: [0.25, 0.35], pec: [0.3, 0.35] },
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});

const F = P.makeFamily({ toe: 6, half: 10 });
const STEP = 50, PERIOD = 0.76;
const { keys, travel } = P.gait(F, { step: STEP, period: PERIOD, knee: 8, sc: { protract: 4, elevate: 2 }, pitch: 2 });
keys.splice(1, 0, { same: 'stand', t: 0.6 });
keys.push({ same: 'end', t: +(keys[keys.length - 1].t + 0.8).toFixed(3) });
// bag: across the chest, 62 cm long, 30 cm thick, its back face about 1 cm in front of the chest (reference: standing)
const ref = P.body(F, keys[0].cfg), Wr = L.fk(ref, F.contacts);
const chestFront = Math.max(...['chest', 'ribcage'].map((id) => { const g = L.R.shapeWorld(Wr, L.rig.shapes.find((s) => s.id === id)); return g.c[0] + Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }));
const BAG = { len: 62, d: 30 };
const centre = [r1(chestFront + BAG.d / 2 + 1.5), r1(Wr.neck_c7.p[1] - 30), 0];
const bag = M.sandbag(Wr, 'spine_t6', centre, [0, 0, 1], [0, 1, 0], { len: BAG.len, d: BAG.d });
// hands on the front of the bag, a little below its middle, arms wrapped around it
let worst = 0;
function arms(p) {
  const W = L.fk(p, F.contacts);
  const tR = M.bagPoint(W, bag, 0.08, 125, 1.5), tL = M.bagPoint(W, bag, -0.08, 125, 1.5);
  let q = clone(p); q.ch.sc_r = { protract: 8, elevate: 2 }; q.ch.sc_l = { protract: 8, elevate: 2 };
  q = M.armR(q, tR, { wrist: { pron: -20, flex: 25, dev: 0 }, guess: [40, 60, 30] });
  q = M.armL(q, tL, { wrist: { pron: -20, flex: 25, dev: 0 }, guess: [40, 60, 30] });
  const W2 = L.fk(q, F.contacts); worst = Math.max(worst, V.len(V.sub(W2.wrist_r.p, tR)), V.len(V.sub(W2.wrist_l.p, tL)));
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
for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * D), ex.contacts); const c = M.bagClear(W, bag, /^(hand|thumb|forearm|finger|upperarm|biceps|triceps)/); if (c.d < clear.d) clear = c; bagLow = Math.min(bagLow, M.sandbagAt(W, bag).c[1]); }
const lr = F.report(ex), Wm = L.fk(poses.k2swing, F.contacts);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm steps, ${travel} cm per loop`);
set('Cadence', 'setup', `${PERIOD} s per step`); set('Cadence', 'peak', `≈${Math.round(60 / PERIOD)} steps per minute`);
set('Trunk', 'setup', `≈${Math.round(P.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(P.trunkLean(Wm))}° mid-step`);
set('Bag', 'setup', `${BAG.len} x ${BAG.d} cm sandbag across the chest`); set('Bag', 'peak', `Held still on the chest; hands within ${r1(worst)} cm of its front`);
console.log(`Weighted Sandbag Carry (Bear Hug): wrote ${L.write(ex)} (${keyframes.length} keys, ${D} s)\n  legs ${JSON.stringify(lr)} hand ${r1(worst)} bagClear ${JSON.stringify(clear)}`);
if (lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (worst > 1.5) { console.error('FAIL: hands off the bag'); process.exitCode = 1; }
if (clear.d < -1.5) { console.error('FAIL: bag into the body'); process.exitCode = 1; }
