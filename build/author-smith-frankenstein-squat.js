// Smith Frankenstein Squat (GymVisual #22818; movement reference only, the page could not be read): a hands-free front
// squat in the Smith machine. The bar rests on the front of the shoulders against the throat while both arms reach
// straight forward at shoulder height, palms down (no hands on the bar: balance and an upright trunk keep it in place).
// Feet about shoulder width, toes out a little; sit straight down to full depth with a tall chest and drive back up. The
// body motion is the authored module barbell-front-chest-squat (resampled every 0.1 s); per key the arms are re-solved to
// reach straight forward, level with the shoulders, and the root is shifted fore-aft over the planted feet so the bar
// (fixed in the T6 frame where the front-rack bar sat) stays on the vertical rail line (through the middle of the free-bar travel). The Smith bar is carried by the
// body (gear plug-in src/gear/b8-01-smithbody.js: params.bodyJoint / bodyOffset). Bilateral. Family b8-01.js.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const EQ = require('./families/equip');
const SG = require('./families/gear-smith');
const G = require('./families/gear-g3lower');
const X = require('./families/b8-01');
const ID = 'smith-frankenstein-squat';
const meta = X.meta({
  id: ID, name: 'Smith Frankenstein Squat', base: 'barbell-front-chest-squat',
  url: 'https://gymvisual.com/videos/22818-smith-frankenstein-squat.html',
  aliases: ['Smith machine Frankenstein squat', 'Smith zombie squat', 'Smith hands-free front squat'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.muscles': { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_r', 'glute_med_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'] },
    'exercise.muscleNotes.ant_deltoid_r': 'Holds the straight arm up level with the shoulder and makes a shelf for the bar.',
    'exercise.muscleNotes.ant_deltoid_l': 'Holds the straight arm up level with the shoulder and makes a shelf for the bar.',
    'exercise.safety.cautions': ['Set the safety stops just under the bottom bar height before the first rep; if the bar starts to roll, sit onto them.', 'Start with an empty bar: with no hands on it, only an upright trunk keeps it on the shoulders.', 'Keep the bar on the front delts against the throat, not on the collarbones or the windpipe.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Step under the Smith bar so it sits on the front of the shoulders against the throat. Reach both arms straight forward at shoulder height, palms down, and turn the bar off the pegs with a small shrug.', 'Brace and sit straight down between the heels, chest tall, arms level; the bar rides straight down the rails.', 'Hips below the knees, arms still level, back flat.', 'Drive up through the whole foot, leading with the chest; breathe out as you pass the hardest part.', 'Stand tall, re-brace.'],
  mistakes: [['Arms dropping', 'Keep the arms level with the shoulders; dropping them lets the bar roll forward.'], ['Leaning forward', 'Stay tall; a forward lean lets the bar slide off the shoulders.'], ['Heels lifting', 'Sit back between the heels and keep the whole foot down.'], ['Knees caving in', 'Push the knees out over the toes.']],
  post: (m) => { const k = m.exercise.kinematics.find((x) => x.measure === 'Front rack'); if (k) { k.measure = 'Arms and bar'; k.norm = 'Bar on the front delts against the throat, arms straight forward at shoulder height, no hands on the bar (common coaching)'; } },
});
const base = G.fromBase('barbell-front-chest-squat'), contacts = base.contacts;
const rs = G.resample(base, 0.1);
// bar fixed in the T6 frame where the front-rack bar sat in the first key
const W00 = L.fk(rs.poses[rs.keyframes[0].pose], contacts), c00 = EQ.barAt(W00, 'bar').c;
const OFF = Q.rot(Q.conj(W00.spine_t6.q), V.sub(c00, W00.spine_t6.p)).map((v) => +v.toFixed(2));
OFF[2] = 0;
const barOf = (W) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, OFF));
const BXS = Object.values(rs.poses).map((p) => barOf(L.fk(p, contacts))[0]);
const XR = r1((Math.min(...BXS) + Math.max(...BXS)) / 2 + +(process.env.XB ?? 0)); // middle of the free-bar travel: the smallest shifts
let seed = { r: [[90, 90, 0, 3, 0]], l: [[90, 90, 0, 3, 0]] }, worstArm = 0;
// The bar must clear the arms too: without this the solver can settle with the elbows up and the shaft inside the upper arms
const ARMS = ['upperarm', 'biceps', 'forearm'], ARM_GAP = 1.2;
const armClear = (W, s, c, n = 40) => { // that side's half of the shaft, out to 40 cm
  let best = { d: 1e9 };
  for (let i = 0; i <= n; i++) { const pt = V.add(c, [0, 0, (s === 'r' ? 40 : -40) * (i / n)]); for (const a of ARMS) { const d = EQ.pointShape(W, pt, `${a}_${s}`) - SG.SM.shaftR; if (d < best.d) best = { d, id: `${a}_${s}` }; } }
  return best;
};
const SKIP = /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/;
for (const [k, p] of Object.entries(rs.poses)) {
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  // root fore-aft so the bar point is on the rail line (twice: the legs re-solve by IK)
  for (let i = 0; i < 3; i++) { const bx = barOf(L.fk(p, contacts))[0]; p.root.pos[0] = +(p.root.pos[0] + (XR - bx)).toFixed(2); }
  const W = L.fk(p, contacts), bar = [XR, barOf(W)[1], 0];
  for (const s of ['r', 'l']) {
    const S = W[`shoulder_${s}`].p, g = [S[0] + 54, S[1] - 1, S[2] * 0.85];
    const q = G.armTo(p, s, g, { grip: 'handle', palm: [0, -1, 0], thumb: s === 'r' ? [0, 0, -1] : [0, 0, 1], dirW: 0.6, elbow: [S[0] + 23, S[1] - 3, S[2] + (s === 'r' ? 4 : -4)], elbowW: 0.5, contacts, guesses: seed[s], iters: 200, extra: [(Wx) => [Math.min(0, armClear(Wx, s, bar, 16).d - ARM_GAP) * 6]] });
    worstArm = Math.max(worstArm, q.__err);
    for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_${s}`] = clone(q.ch[`${j}_${s}`]);
    seed[s] = [[q.ch[`shoulder_${s}`].plane, q.ch[`shoulder_${s}`].elev, q.ch[`shoulder_${s}`].axial, q.ch[`elbow_${s}`].flex, q.ch[`wrist_${s}`].pron, q.ch[`wrist_${s}`].flex, q.ch[`wrist_${s}`].dev]];
  }
  rs.poses[k] = G.round(p);
}
const ex = G.attachMeta(clone(base), meta); ex.poses = rs.poses; ex.keyframes = rs.keyframes;
G.kinFromBase(ex, base);
// Smith prop: vertical rails through the bar, bar carried by T6 + OFF
let ys = [], barBody = { d: 1e9 }, barArm = { d: 1e9 }, off = 0;
const tl = L.R.buildTimeline(ex), D = ex.timeline.duration;
for (let i = 0; i <= 240; i++) { const t = (i / 240) * D, W = L.R.evalPose(L.rig, tl.pose(t), contacts), c = barOf(W); ys.push(c[1]); off = Math.max(off, Math.abs(c[0] - XR)); }
const top = Math.max(...ys), bot = Math.min(...ys);
const sm = SG.smith({ x: XR, hookY: Math.round(top - 6), safetyY: Math.floor(bot - 4), restY: Math.round(top - 6) });
sm.prop.params.bodyJoint = 'spine_t6'; sm.prop.params.bodyOffset = OFF;
ex.props = [sm.prop];
for (let i = 0; i <= 240; i++) { const t = (i / 240) * D, W = L.R.evalPose(L.rig, tl.pose(t), contacts); const b = SG.barBodyClear(W, sm, { c: [XR, barOf(W)[1], 0], skip: SKIP }); if (b.d < barBody.d) barBody = { d: r1(b.d), id: b.id, t: r1(t) }; for (const s of ['r', 'l']) { const a = armClear(W, s, [XR, barOf(W)[1], 0]); if (a.d < barArm.d) barArm = { d: +a.d.toFixed(2), id: a.id, t: r1(t) }; } }
const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'], skip: /./ });
const lim = require('./families/b5-bbsquat').limits(ex);
let ank = 0; { for (let i = 0; i <= 240; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 240) * D), contacts); for (const sd of ['r', 'l']) { const sh = V.sub(W[`knee_${sd}`].p, W[`ankle_${sd}`].p); ank = Math.max(ank, V.angle(sh, [0, 1, 0])); } } }
const pk = require('./families/b6-14').fitMeasure(ex, 'kneeFlexion');
const set = X.tolerantSet(ex);
set('Arms and bar', 'setup', `Bar on the front delts (${OFF.join(', ')} cm in the T6 frame), arms straight forward at shoulder height`); set('Arms and bar', 'peak', 'Unchanged; no hands on the bar');
const row = ex.exercise.kinematics.find((k) => /^Bar path/.test(k.measure)); if (row) { row.setup = `Vertical Smith rails, bar ${r1(top)} cm high at the top`; row.peak = `${r1(bot)} cm at the bottom`; }
console.log(`Smith Frankenstein Squat: wrote ${L.write(ex)}\n  OFF ${OFF} XR ${XR} bar ${r1(bot)}-${r1(top)} offLine ${r1(off)} armErr ${r1(worstArm)} barBody ${JSON.stringify(barBody)} barArm ${JSON.stringify(barArm)}\n  sweep floor ${sw.floor} slide ${sw.slide} frame ${sw.frame} ${JSON.stringify(sw.frameAt)} shin tilt ${r1(ank)}`);
const fails = [];
if (Object.keys(lim).length) fails.push(`joint limits ${JSON.stringify(lim)}`);
if (off > 0.5) fails.push(`bar off the rail line ${off}`);
if (barBody.d < -0.8) fails.push(`bar into the body ${JSON.stringify(barBody)}`);
if (barArm.d < 0) fails.push(`bar into the arms ${JSON.stringify(barArm)}`);
if (sw.slide > 0.05) fails.push(`feet slide ${sw.slide}`);
if (sw.floor < -0.5) fails.push(`floor ${sw.floor}`);
if (sw.frame < 0.5) fails.push(`frame ${sw.frame}`);
if (worstArm > 2) fails.push(`arms not level forward ${worstArm}`);
for (const f of fails) console.error('FAIL:', f);
if (fails.length) process.exitCode = 1;
