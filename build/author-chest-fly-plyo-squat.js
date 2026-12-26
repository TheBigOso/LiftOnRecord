// Chest Fly Plyo Squat: a body-
// weight squat jump with a chest-fly arm action. Standing with the arms straight out in front at chest height, palms
// together; squat to about 90-100 degrees of knee flexion while the arms open wide to the sides (fly open, elbows soft);
// drive up hard and leave the floor, sweeping the arms back together in front of the chest in the air (fly close); land
// on the balls of the feet, roll to the heels and absorb into a quarter squat, then stand. Feet: flat contacts (planted)
// or rolling / airborne keys (both contacts at weight 0), as author-dumbbell-plyo-squat.js (b4-power chain); the arms
// are solved per key from wrist and elbow targets relative to the shoulder (no held item). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const G = require('./families/b6-03');
const B8 = require('./families/b8-57');
const meta = B8.bm({
  id: 'chest-fly-plyo-squat', name: 'Chest Fly Plyo Squat', url: '',
  aliases: ['Squat jump with chest fly', 'Fly jump squat', 'Plyometric squat with arm fly'], bodyPart: 'Hips (glutes) and thighs', secondary: ['Thighs (quadriceps)', 'Calves', 'Chest and shoulders (arm swing)'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound, plyometric (triple extension) with horizontal arm adduction', camera: 'threeQuarter', props: [],
  muscles: { target: ['glute_max*', 'quads*'], synergist: ['calves*', 'hamstrings*', 'adductors*', 'pec*', 'ant_deltoid*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'rhomboids_midtrap*'] },
  notes: { 'glute_max*': 'Drive the hips through for the jump (Mancini 2022).', 'quads*': 'Extend the knees explosively and absorb the landing (Mancini 2022).', 'calves*': 'Finish the push-off and cushion the landing (clinical opinion).', 'hamstrings*': 'Assist hip extension (clinical opinion).', 'adductors*': 'Help extend the hips from the deep squat (clinical opinion).', 'pec*': 'Sweep the arms together in front of the chest (clinical opinion).', 'ant_deltoid*': 'Hold the arms at chest height (clinical opinion).', core: 'Keeps the trunk stiff through take-off and landing (clinical opinion).', 'spinal_extensors*': 'Keep the back flat at the bottom (clinical opinion).', 'glute_med*': 'Keep the knees over the toes on landing (clinical opinion).', 'rhomboids_midtrap*': 'Open the arms wide (clinical opinion).' },
  breathing: ['Inhale on the way down, exhale hard on the jump.', 'About 1.2 s down, quick jump, soft landing'],
  rx: ['3-4', '6-10', 'Explosive up, soft landing', '2 times a week', 'Higher jumps, then a weighted vest'],
  phases: [['setup', 'Stand, arms forward', 0, 0.8, 'natural', 0.2, 'Stand with feet hip width, arms straight out in front at chest height, palms together.'],
    ['lower', 'Squat, arms open', 0.8, 2.05, 'inhale', 0.6, 'Squat down as the arms open wide to the sides, chest up.'],
    ['bottom', 'Bottom', 2.05, 2.25, 'hold', 0.7, 'Brief pause at the bottom, arms wide.'],
    ['drive', 'Drive', 2.25, 2.62, 'exhale', 1, 'Drive up hard through the whole foot.'],
    ['flight', 'Jump and fly', 2.62, 2.96, 'exhale', 1, 'Leave the floor and sweep the arms together in front of the chest.'],
    ['land', 'Land', 2.96, 3.35, 'natural', 0.8, 'Land softly on the balls of the feet, then the heels, knees over the toes.'],
    ['reset', 'Stand', 3.35, 5.4, 'natural', 0.2, 'Stand tall and reset.']],
  mistakes: [['Stiff-legged landing', 'Land on the balls of the feet and sink into the hips.'], ['Knees caving in', 'Keep the knees over the toes on take-off and landing.'], ['Arms flailing', 'Open on the way down, close in the air: one smooth arc.']],
  kin: [['Squat depth', 'About 90 to 100 degrees of knee flexion (Mancini 2022)', ['mancini2022']], ['Flight', 'Feet clear the floor (clinical opinion)'], ['Landing', 'Forefoot to heel, absorbed in a quarter squat (Etnoyer 2013)', ['etnoyer2013']], ['Trunk inclination', 'Moderate forward lean at the bottom (clinical opinion)'], ['Arm fly', 'Arms open wide at the bottom, together in front in the air (clinical opinion)'], ['Tempo', 'Controlled descent, explosive jump (clinical opinion)']],
  sources: ['mancini2022', 'etnoyer2013'],
  safety: { cautions: ['Knee or ankle pain on landing: switch to body-weight squats with the arm fly.', 'Jump on a firm, non-slip surface.'], modify: ['Calf raise instead of leaving the floor.'], regressions: ['Squat with arm fly (no jump).'], progressions: ['Higher, continuous jumps.'] },
  planted: ['leg_r', 'leg_l'],
});

const F = P.makeFamily({ toe: 8, half: 10 });
const LIFT = +(process.env.LIFT ?? 20);
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const roll = (pitch) => ({ r: { c: 'roll', pitch, ballX: F.BALL_X }, l: { c: 'roll', pitch, ballX: F.BALL_X } });
const air = (lift, pitch) => ({ r: { c: 'flat', x: 3, lift, w: 0, pitch }, l: { c: 'flat', x: 3, lift, w: 0, pitch } });
const sp = (l5, t12, t6) => ({ l5, t12, t6 });
const sc = { protract: 2, elevate: -3 };
// arm keys (right arm; the chain mirrors them): wrist and elbow targets relative to the shoulder joint
const armAt = (w, e, thumb = [0, 1, 0]) => ({ w: (W) => V.add(W.shoulder_r.p, w), elbow: (W) => V.add(W.shoulder_r.p, e), thumb, elbowW: 1.2 });
const CLOSED = armAt([47, -6, -12], [23, -3, 1]);   // straight out in front at chest height, palms together
const HALF = armAt([40, -6, 30], [16, -6, 15], [0, 1, 0]);
const OPEN = armAt([9, -6, 46], [-1, -7, 22], [0, 1, 0]);       // wide to the sides, elbows soft and pointing down and back, palms forward
const B = {
  stand: { feet: flat, knee: 4, pitch: 0, sc },
  d50: { feet: flat, knee: 55, pitch: -16, x: -6, spine: sp(-2, -1, 0), sc },
  bottom: { feet: flat, knee: 98, pitch: -34, x: -14, spine: sp(-3, -2, 1), sc },
  settle: { feet: flat, knee: 100, pitch: -34, x: -14.3, spine: sp(-3, -2, 1), sc },
  drive: { feet: flat, knee: 50, pitch: -16, x: -6, spine: sp(-2, -1, 0), sc },
  ext: { feet: roll(28), knee: 6, pitch: 2, x: 2, sc },
  up: { feet: air(LIFT * 0.6, 32), knee: 6, pitch: 2, x: 3, sc },
  peak: { feet: air(LIFT, 28), knee: 9, pitch: 0, x: 3, sc },
  down: { feet: air(LIFT * 0.5, 24), knee: 10, pitch: -1, x: 3, sc },
  touch: { feet: roll(26), knee: 12, pitch: -3, x: 2, sc },
  heels: { feet: flat, knee: 30, pitch: -9, x: -2, spine: sp(-1, 0, 0), sc },
  absorb: { feet: flat, knee: 58, pitch: -18, x: -7, spine: sp(-2, -1, 0), sc },
  rise: { feet: flat, knee: 25, pitch: -7, x: -2, sc },
};
// airborne keys: no planted foot, so the root height comes from the fitted legs (bisection on the knee angle)
const airY = (c) => {
  let a = 70, b = 130;
  for (let i = 0; i < 40; i++) { const y = (a + b) / 2, sp2 = { root: [c.x ?? 0, y, 0], pitch: c.pitch, spine: c.spine || sp(0, 0, 0), feet: c.feet }; if (P.kneeOf(L.fk(F.pose(sp2), F.contacts), 'r') > c.knee) a = y; else b = y; }
  return r1((a + b) / 2);
};
for (const k of ['up', 'peak', 'down']) B[k].rootY = airY(B[k]);
const keys = [
  { name: 'stand', t: 0, cfg: B.stand, arm: CLOSED }, { same: 'stand', t: 0.8 },
  { name: 'd50', t: 1.45, cfg: B.d50, arm: HALF }, { name: 'bottom', t: 2.05, cfg: B.bottom, arm: OPEN }, { name: 'settle', t: 2.15, cfg: B.settle, arm: OPEN }, { same: 'bottom', t: 2.25 },
  { name: 'drive', t: 2.45, cfg: B.drive, arm: OPEN }, { name: 'ext', t: 2.62, cfg: B.ext, arm: HALF, n: 2 },
  { name: 'up', t: 2.7, cfg: B.up, arm: HALF }, { name: 'peak', t: 2.79, cfg: B.peak, arm: CLOSED }, { name: 'down', t: 2.89, cfg: B.down, arm: CLOSED },
  { name: 'touch', t: 2.96, cfg: B.touch, arm: CLOSED }, { name: 'heels', t: 3.1, cfg: B.heels, arm: CLOSED, n: 2 }, { name: 'absorb', t: 3.35, cfg: B.absorb, arm: CLOSED },
  { name: 'rise', t: 3.95, cfg: B.rise, arm: CLOSED }, { same: 'stand', t: 4.4 }, { same: 'stand', t: 5.4 },
];
const { poses, keyframes, err } = P.chain(F, keys);
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [];

const rep = P.B.sweep(ex, {});
const lr = F.report(ex), jump = P.jumps(ex), lim = G.limits(ex);
// foot clearance in the air and flight time (both feet off the floor by more than 1 cm)
const tl = L.R.buildTimeline(ex);
let clear = 0, airT = 0;
for (let i = 0; i <= 2000; i++) { const t = (i / 2000) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const lo = Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); clear = Math.max(clear, lo); if (lo > 1) airT += ex.timeline.duration / 2000; }
const Wb = L.fk(poses.bottom, F.contacts), Ws = L.fk(poses.stand, F.contacts), Wa = L.fk(poses.absorb, F.contacts);
const set = G.setKin(ex);
set('Squat depth', 'setup', `≈${Math.round(P.kneeOf(Ws, 'r'))}° standing`); set('Squat depth', 'peak', `≈${Math.round(P.kneeOf(Wb, 'r'))}° knee flexion before the jump (hip ${Math.round(poses.bottom.ch.hip_r.flex)}°)`);
set('Flight', 'setup', 'Feet flat'); set('Flight', 'peak', `Feet ${r1(clear)} cm off the floor at the top, ≈${airT.toFixed(2)} s in the air`);
set('Landing', 'setup', '–'); set('Landing', 'peak', `Balls of the feet first, then heels; absorbs to ≈${Math.round(P.kneeOf(Wa, 'r'))}° knee flexion, knees over the toes`);
set('Trunk inclination', 'setup', `≈${Math.round(P.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(P.trunkLean(Wb))}° forward at the bottom`);
const Wp = L.fk(poses.peak, F.contacts);
set('Arm fly', 'setup', `Arms forward, wrists ${r1(V.len(V.sub(Ws.wrist_r.p, Ws.wrist_l.p)))} cm apart`); set('Arm fly', 'peak', `Open to ${r1(V.len(V.sub(Wb.wrist_r.p, Wb.wrist_l.p)))} cm at the bottom, closed to ${r1(V.len(V.sub(Wp.wrist_r.p, Wp.wrist_l.p)))} cm at the top of the jump`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.25 s down, 0.2 s pause, 0.37 s drive, flight, landing absorbed over about 0.4 s, 1.05 s back to standing');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(lr.kneeR[1] - 4), max: Math.ceil(lr.kneeR[1] + 4) };
console.log(`Chest Fly Plyo Squat: wrote ${L.write(ex)} (${keyframes.length} keys)\n  ${JSON.stringify(rep)}\n  legs ${JSON.stringify(lr)} jump ${JSON.stringify(jump)} err ${JSON.stringify(err)}\n  clear ${r1(clear)} air ${airT.toFixed(2)} limits ${JSON.stringify(lim)}`);
if (rep.slide > 0.05 || lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
{ const gap = V.len(V.sub(Wp.wrist_r.p, Wp.wrist_l.p)); if (gap < 8) { console.error(`FAIL: hands through each other ${gap}`); process.exitCode = 1; } }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
G.gateMeasure('chest-fly-plyo-squat', ex, r1(lr.kneeR[1]));
