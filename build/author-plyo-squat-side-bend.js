// Plyo Squat Side Bend: a bodyweight squat
// jump followed by a standing side bend to each side. Feet hip width, arms by the sides; squat to about 90-100 degrees of
// knee flexion, drive up hard so the feet leave the floor, land softly on the balls of the feet and absorb, stand tall, then
// bend the trunk sideways to the right (right hand sliding down the outside of the thigh) and back up, then to the left.
// Jump keys as author-dumbbell-plyo-squat.js (copied, not shared; b4-power body / chain / hangKey, rolling feet, airborne
// keys with both contacts at weight 0) without the dumbbells; the side bends are the standing key with lateral spine
// flexion spread over L5 / T12 / T6. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const G = require('./families/b6-03');
const PK = require('./families/b8-56');
const meta = PK.meta({
  id: 'plyo-squat-side-bend', name: 'Plyo Squat Side Bend', url: '',
  aliases: ['Jump squat with side bend', 'Squat jump and lateral bend', 'Plyometric squat side bend'],
  bodyPart: 'Hips (glutes) and thighs', secondary: ['Thighs (quadriceps)', 'Waist (obliques)', 'Calves'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (jump squat plus trunk lateral flexion)', plane: 'Multiplanar', laterality: 'Bilateral, alternating side bends', camera: 'threeQuarter',
  muscles: { target: ['glute_max*', 'quads*', 'obliques*'], synergist: ['calves*', 'hamstrings*', 'adductors*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*'] },
  notes: { glute_max: 'Extends the hips in the jump and absorbs the landing.', quads: 'Extend the knees explosively and control the landing.', obliques: 'Bend the trunk sideways and bring it back up (McGill 1998).', calves: 'Push off through the balls of the feet and cushion the landing.', hamstrings: 'Help extend the hips.', adductors: 'Steady the thighs in the squat.', core: 'Braces the trunk for the jump and landing.', spinal_extensors: 'Hold the back flat in the squat.', glute_med: 'Keeps the knees tracking over the toes.' },
  breathing: ['Breathe in as you squat, out as you jump; breathe out into each side bend.', 'About 1.3 s down, explosive jump, 1 s to stand, about 1.2 s per side bend'],
  rx: ['3', '6-10 jumps (with both side bends)', 'Controlled down, explosive up, soft landing', '1-2 times a week', 'Higher jumps, then a continuous rhythm'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.15, 'Feet hip width, arms by the sides, chest tall.'],
    ['lower', 'Squat down', 0.8, 2.05, 'inhale', 0.55, 'Sit the hips back and down until the thighs are about level.'],
    ['bottom', 'Bottom', 2.05, 2.25, 'hold', 0.6, 'Short pause; knees over the toes, back flat.'],
    ['drive', 'Jump', 2.25, 2.62, 'exhale', 1, 'Drive up hard through the whole foot and jump straight up.'],
    ['flight', 'In the air', 2.62, 2.96, 'exhale', 0.4, 'Legs long, toes pointing down.'],
    ['land', 'Land and absorb', 2.96, 3.35, 'hold', 0.9, 'Land softly on the balls of the feet, roll to the heels and absorb with the knees and hips.'],
    ['rise', 'Stand', 3.35, 4.4, 'natural', 0.35, 'Stand tall.'],
    ['bendR', 'Side bend right', 4.4, 5.6, 'exhale', 0.6, 'Bend sideways to the right, the right hand sliding down the thigh; no twisting; come back up.'],
    ['bendL', 'Side bend left', 5.6, 6.8, 'exhale', 0.6, 'Now bend to the left and come back up.'],
    ['reset', 'Reset', 6.8, 7.2, 'natural', 0.15, 'Stand tall; go again.']],
  mistakes: [['Knees caving in on the landing', 'Land with the knees over the toes.'], ['Landing stiff-legged', 'Land on the balls of the feet and absorb into a quarter squat.'], ['Twisting or leaning forward in the side bend', 'Bend straight to the side, chest facing forward.'], ['Rushing the side bends', 'Move slowly; the side bend is controlled, not bounced.']],
  kin: [['Squat depth', 'Thighs about level before the jump (clinical opinion)'], ['Flight', 'Feet leave the floor (clinical opinion)'], ['Landing', 'Soft landing absorbed over the knees and hips (clinical opinion)'], ['Trunk inclination', 'Slight forward lean at the bottom of the squat (clinical opinion)'], ['Side bend', 'About 25-35 degrees of trunk lateral flexion to each side (clinical opinion; McGill 1998)', ['mcgill1998']], ['Tempo', 'Explosive jump, controlled side bends (clinical opinion)']],
  sources: ['mcgill1998'], measure: 'kneeFlexion', planted: [],
  safety: { cautions: ['Jump on a forgiving surface in supportive shoes.', 'Knee, hip or back pain: do squats and side bends without the jump.'], modify: ['Calf raise instead of the jump.'], regressions: ['Bodyweight squat with side bend.', 'Half squat side bend.'], progressions: ['Higher jumps.', 'Continuous rhythm.'] },
});

const F = P.makeFamily({ toe: 8, half: 10 });
const LIFT = +(process.env.LIFT ?? 20);
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const roll = (pitch) => ({ r: { c: 'roll', pitch, ballX: F.BALL_X }, l: { c: 'roll', pitch, ballX: F.BALL_X } });
const air = (lift, pitch) => ({ r: { c: 'flat', x: 3, lift, w: 0, pitch }, l: { c: 'flat', x: 3, lift, w: 0, pitch } });
const sp = (l5, t12, t6) => ({ l5, t12, t6 });
const sc = { protract: 2, elevate: -3 };
const ARM = P.hangKey(2, 8, 8);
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
  { name: 'stand', t: 0, cfg: B.stand, arm: ARM }, { same: 'stand', t: 0.8 },
  { name: 'd50', t: 1.45, cfg: B.d50, arm: ARM }, { name: 'bottom', t: 2.05, cfg: B.bottom, arm: ARM }, { name: 'settle', t: 2.15, cfg: B.settle, arm: ARM }, { same: 'bottom', t: 2.25 },
  { name: 'drive', t: 2.45, cfg: B.drive, arm: ARM }, { name: 'ext', t: 2.62, cfg: B.ext, arm: ARM, n: 2 },
  { name: 'up', t: 2.7, cfg: B.up, arm: ARM }, { name: 'peak', t: 2.79, cfg: B.peak, arm: ARM }, { name: 'down', t: 2.89, cfg: B.down, arm: ARM },
  { name: 'touch', t: 2.96, cfg: B.touch, arm: ARM }, { name: 'heels', t: 3.1, cfg: B.heels, arm: ARM, n: 2 }, { name: 'absorb', t: 3.35, cfg: B.absorb, arm: ARM },
  { name: 'rise', t: 3.95, cfg: B.rise, arm: ARM }, { same: 'stand', t: 4.4 }, { same: 'stand', t: 7.2 },
];
const { poses, keyframes, err } = P.chain(F, keys);
// side bends: the standing key with lateral flexion spread over the spine (limits L5 20, T12 15, T6 12)
const LAT = +(process.env.LAT ?? 1.3);
const bend = (sgn, f) => { const q = L.clone(poses.stand); const d = { spine_l5: 11, spine_t12: 11, spine_t6: 8 }; for (const [j, v] of Object.entries(d)) q.ch[j] = Object.assign({}, q.ch[j], { latFlex: r1(sgn * v * f * LAT) }); q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { rot: 0 });
  for (const s2 of ['r', 'l']) q.ch[`shoulder_${s2}`] = Object.assign({}, q.ch[`shoulder_${s2}`], { elev: r1(q.ch[`shoulder_${s2}`].elev + +(process.env.AB ?? 20) * f) });
  return q; };
poses.bendR = bend(1, 1); poses.bendR2 = bend(1, 1.04); poses.bendRm = bend(1, 0.5); poses.bendL = bend(-1, 1); poses.bendL2 = bend(-1, 1.04); poses.bendLm = bend(-1, 0.5);
keyframes.splice(keyframes.length - 1, 1,
  { t: 4.7, pose: 'bendRm' }, { t: 4.95, pose: 'bendR' }, { t: 5.15, pose: 'bendR2' }, { t: 5.35, pose: 'bendRm' }, { t: 5.6, pose: 'stand' },
  { t: 5.9, pose: 'bendLm' }, { t: 6.15, pose: 'bendL' }, { t: 6.35, pose: 'bendL2' }, { t: 6.55, pose: 'bendLm' }, { t: 6.8, pose: 'stand' }, { t: 7.2, pose: 'stand' });
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [];

const rep = P.B.sweep(ex, { held: [] });
PK.measureRange(ex, meta, { name: 'kneeFlexion', pad: 5 });
const lr = F.report(ex), jump = P.jumps(ex), lim = G.limits(ex);
// foot clearance in the air and flight time (both feet off the floor by more than 1 cm)
const tl = L.R.buildTimeline(ex);
let clear = 0, airT = 0;
for (let i = 0; i <= 2000; i++) { const t = (i / 2000) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const lo = Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); clear = Math.max(clear, lo); if (lo > 1) airT += ex.timeline.duration / 2000; }
const Wb = L.fk(poses.bottom, F.contacts), Ws = L.fk(poses.stand, F.contacts), Wa = L.fk(poses.absorb, F.contacts);
const set = G.setKin(ex);
const Wsb = L.fk(poses.bendR, F.contacts); const sideDeg = Math.round(L.V.angle(L.V.sub(Wsb.neck_c7.p, Wsb.pelvis.p), [0, 1, 0]));
const EQ = require('./families/equip');
const thighClr = (() => { let d = 1e9; for (const n of ['bendR', 'bendR2', 'bendRm', 'stand']) { const W = L.fk(poses[n], F.contacts); for (const sh of ['thigh_r', 'quad_r', 'buttock_r', 'pelvis']) for (const j of ['wrist_r', 'handtip_r']) d = Math.min(d, EQ.pointShape(W, W[j].p, sh) - (j === 'wrist_r' ? 2.5 : 0)); } return r1(d); })();
set('Squat depth', 'setup', `≈${Math.round(P.kneeOf(Ws, 'r'))}° standing`); set('Squat depth', 'peak', `≈${Math.round(P.kneeOf(Wb, 'r'))}° knee flexion before the jump (hip ${Math.round(poses.bottom.ch.hip_r.flex)}°)`);
set('Flight', 'setup', 'Feet flat'); set('Flight', 'peak', `Feet ${r1(clear)} cm off the floor at the top, ≈${airT.toFixed(2)} s in the air`);
set('Landing', 'setup', '–'); set('Landing', 'peak', `Balls of the feet first, then heels; absorbs to ≈${Math.round(P.kneeOf(Wa, 'r'))}° knee flexion, knees over the toes`);
set('Trunk inclination', 'setup', `≈${Math.round(P.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(P.trunkLean(Wb))}° forward at the bottom`);
set('Side bend', 'setup', 'Upright'); set('Side bend', 'peak', `Trunk ≈${sideDeg}° from vertical to each side`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.25 s down, 0.2 s pause, 0.37 s drive, flight, landing absorbed over about 0.4 s, 1.05 s back to standing, 1.2 s per side bend');
console.log(`Plyo Squat Side Bend: side ${sideDeg} wristOut ${thighClr}; wrote ${L.write(ex)} (${keyframes.length} keys)\n  ${JSON.stringify(rep)}\n  legs ${JSON.stringify(lr)} jump ${JSON.stringify(jump)} err ${JSON.stringify(err)}\n  clear ${r1(clear)} air ${airT.toFixed(2)} limits ${JSON.stringify(lim)}`);
if (rep.slide > 0.05 || lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
if (thighClr < 0.5) { console.error('FAIL: hand into the thigh', thighClr); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
G.gateMeasure('plyo-squat-side-bend', ex, r1(lr.kneeR[1]));
