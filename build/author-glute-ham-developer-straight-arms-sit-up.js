// Glute Ham Developer Straight Arms Sit up:
// a GHD sit-up with the arms held straight overhead. Sitting on the glute-ham developer facing
// up, the buttocks on the round pad, legs nearly straight with the soles on the foot plate and the shins hooked under the
// rollers; arms straight overhead in line with the trunk. Lean back until the trunk is a little below horizontal, then sit
// up hard, hip flexors and abs together, until the trunk is upright with the arms pointing up, and lower back again.
// Gear: the GHD (gear-pack hyperextension_bench variant 'ghd', as author-glute-ham-raise.js) with the pad placed by a search
// so the buttocks rest on it. Body: supine (root yaw 180, pitch 90), feet planted on the plate (leg contacts, soles on the
// plate), the hip joints held where they sit over the pad while the trunk turns about them; arms FK. Bilateral.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const GB = require('./families/gear-benches');
const X = require('./families/b6-14');
const M = require('./families/b8-54');
const ID = 'glute-ham-developer-straight-arms-sit-up';
const meta = M.meta({
  id: ID, name: 'Glute Ham Developer Straight Arms Sit up', url: '',
  aliases: ['GHD sit-up, arms overhead', 'Glute-ham developer sit-up', 'Straight-arm GHD sit-up'], bodyPart: 'Waist', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Glute-ham developer (GHD)'],
  difficulty: 'Advanced', mechanics: 'Compound (trunk and hip flexion through a large range)', camera: 'side',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['ant_deltoid*', 'upper_traps*', 'serratus*', 'tibialis*'] },
  notes: { core: 'Rectus abdominis flexes the trunk up from below horizontal; the GHD sit-up works it through a long range (clinical opinion).', hip_flexors: 'Pull the trunk up over the hips; they work very hard in the GHD sit-up.', obliques: 'Help flex the trunk.', quads: 'Rectus femoris helps flex the hips and the knees press up into the rollers.', ant_deltoid: 'Holds the straight arms overhead.', tibialis: 'Hook the feet under the rollers.' },
  breathing: ['Breathe in as you lean back, breathe out as you sit up.', 'About 1.8 s back, 1.2 s up'],
  rx: ['2-3', '6-12', '2-0-1-0.5', '1-2 times a week', 'Build up slowly from partial range; hold a plate overhead later'],
  phases: [
    ['setup', 'Sitting up', 0, 0.6, 'natural', 0.3, 'Buttocks on the pad, soles on the plate and shins under the rollers, legs nearly straight; arms straight overhead.'],
    ['lower', 'Lean back', 0.6, 2.4, 'inhale', 0.7, 'Lean back with the arms overhead until the trunk is a little below horizontal.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 0.8, 'Arms in line with the trunk, ribs down.'],
    ['raise', 'Sit up', 2.7, 3.9, 'exhale', 1, 'Drive the knees into the rollers and sit up hard to upright, arms pointing up.'],
    ['top', 'Top', 3.9, 4.5, 'natural', 0.3, 'Tall and upright; repeat.'],
  ],
  mistakes: [['Too much range too soon', 'Start above horizontal and add depth over weeks.'], ['Arms dropping forward', 'Keep the arms straight and in line with the trunk.'], ['Feet slipping out', 'Set the rollers snug over the shins.'], ['Over-arching at the bottom', 'Stop a little below horizontal with the ribs down.']],
  kin: [['Hip flexion', 'From a little past straight at the bottom to about 80-90 degrees upright (clinical opinion)', []], ['Trunk angle', 'From a little below horizontal to upright (clinical opinion)', []], ['Arms', 'Straight overhead in line with the trunk throughout (clinical opinion)', []], ['Pad', 'Buttocks on the pad, legs nearly straight (clinical opinion)', []], ['Tempo', 'About 1.8 s back, 1.2 s up (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Very demanding on the hip flexors and abs: start with a few partial reps; extreme soreness and muscle damage can follow sudden high volumes.', 'Low back pain: shorten the range above horizontal.'], regressions: ['Partial range (to horizontal).', 'Arms crossed on the chest.'], progressions: ['Full range below horizontal.', 'Plate held overhead.'] },
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
const hb0 = GB.hyperBench({ x: 0, params: { variant: 'ghd' } });
const pt = hb0.points, STANCE = 11, KNEE = 10;
// supine: right leg at -Z (root yaw 180); ankle targets ANKLE_H out from the plate along the leg line
const FT = { r: V.add(V.add(pt.F, [L.ANKLE_H, 0, 0]), [0, 0, -STANCE]).map(r1), l: V.add(V.add(pt.F, [L.ANKLE_H, 0, 0]), [0, 0, STANCE]).map(r1) };
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const ARMS = (p, f) => { for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: 78, elev: r1(168 - 6 * f), axial: -10 }; p.ch[`elbow_${s}`] = { flex: 5 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: 6, elevate: 22 }; } return p; };
let base = { root: { pos: [100, 100, 0], rot: { pitch: 90, yaw: 180, roll: 0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 6 },
  hip_r: { flex: 6, abd: 2, rot: 0 }, hip_l: { flex: 6, abd: 2, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: 4 }, ankle_l: { dorsi: 4 } } };
ARMS(base, 0);
base = L.solvePose(base, ['root.pos.0', 'root.pos.1', 'ch.hip_r.abd', 'ch.hip_l.abd', 'ch.hip_r.flex', 'ch.hip_l.flex'], [L.obj.at('ankle_r', FT.r, 3), L.obj.at('ankle_l', FT.l, 3), (W, q) => [(q.ch.hip_r.flex - 6) * 0.2, (q.ch.hip_l.flex - 6) * 0.2]]).pose;
const W0 = L.fk(base), footRot = { r: H.qArr(W0.ankle_r.q), l: H.qArr(W0.ankle_l.q) };
const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { label: `${s === 'r' ? 'Right' : 'Left'} foot (foot plate)`, pole: [0, 1, s === 'r' ? -0.2 : 0.2], handRot: footRot[s] }));
base.ik = { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
const HIP = L.fk(base, contacts).hip_r.p.slice(), P0 = base.root.rot.pitch, HF0 = base.ch.hip_r.flex;
// h: trunk raise from the leg line (deg); h < 0 below the line
function key(h, f) {
  const q = clone(base); q.root.rot = { pitch: r1(P0 - h), yaw: 180, roll: 0 };
  for (const s of ['r', 'l']) q.ch[`hip_${s}`].flex = r1(HF0 + h);
  ARMS(q, f);
  q.ch.neck_c7 = { rot: 0, flex: r1(6 + 4 * f) }; q.ch.head_c1 = { rot: 0, flex: r1(6 + 4 * f) };
  q.ch.spine_t12 = { rot: 0, flex: r1(8 * Math.sin(Math.PI * f)), latFlex: 0 }; q.ch.spine_t6 = { rot: 0, flex: r1(6 * Math.sin(Math.PI * f)), latFlex: 0 };
  let s2 = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('hip_r', HIP, 3)]).pose;
  for (const sd of ['r', 'l']) s2 = H.fitLeg(s2, sd, contacts[sd === 'r' ? 0 : 1], FT[sd], { abd: base.ch[`hip_${sd}`].abd, rot: 0, handRot: footRot[sd] });
  return s2;
}
const HMIN = -12, HMAX = 80;
const FS = [0, 0.2, 0.45, 0.7, 0.88, 1];
const poses = {}; FS.forEach((f, i) => { poses[`k${i}`] = key(HMAX + (HMIN - HMAX) * f, 1 - f); });
poses.hold = key(HMIN + 1, 0);
// pad: under the buttocks at the bottom; search padDist / padDrop (round pad radius 13) for contact without sinking
const SK = /^(?!buttock_|pelvis|thigh_|quad_|hamstring)/;
const Ws = Object.values(poses).map((q) => L.fk(q, contacts));
let best = null;
const alongH = HIP[0] - pt.F[0];
for (let dd = alongH - 30; dd <= alongH + 6; dd += 1) {
  const at = (drop) => GB.hyperBench({ x: 0, params: { variant: 'ghd', padDist: r1(dd), padDrop: r1(drop) } });
  let lo = 0, hi = 45; for (let i = 0; i < 18; i++) { const mm = (lo + hi) / 2; if (Math.min(...Ws.map((W) => GB.bodyClear(W, at(mm), { skip: SK, parts: /^pad2$/ }).d)) < 0.2) lo = mm; else hi = mm; }
  const hb = at(hi), sink = Math.min(...Ws.map((W) => GB.bodyClear(W, hb, { skip: SK, parts: /^pad2$/ }).d));
  const score = sink - Math.abs(dd - (alongH - 12)) * 0.05;
  if (!best || score > best.score) best = { score, hb, sink, dd };
}
const hb = best.hb;
const keyframes = [['k0', 0], ['k0', 0.6], ['k1', 0.95], ['k2', 1.4], ['k3', 1.85], ['k4', 2.15], ['k5', 2.4], ['hold', 2.55], ['k5', 2.7], ['k4', 2.95], ['k3', 3.2], ['k2', 3.5], ['k1', 3.75], ['k0', 3.9], ['k0', 4.5]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [hb.prop];
const pr = { body: { d: 1e9 }, low: 1e9, hipDrift: 0 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_|buttock_|hand_|thumb_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
  pr.low = Math.min(pr.low, L.shapeMinY(W).y); pr.hipDrift = Math.max(pr.hipDrift, V.len(V.sub(W.hip_r.p, HIP)));
} });
const Wt = L.fk(poses.k0, contacts), Wb = L.fk(poses.k5, contacts);
const trunkAng = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / R.DEG;
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.k0.ch.hip_r.flex)}° upright`); set('Hip flexion', 'peak', `≈${Math.round(poses.k5.ch.hip_r.flex)}° at the bottom`);
set('Trunk angle', 'setup', `≈${Math.round(trunkAng(Wt))}° above horizontal`); set('Trunk angle', 'peak', `≈${Math.round(-trunkAng(Wb))}° below horizontal (head toward the floor side)`);
set('Arms', 'setup', 'Straight overhead, pointing up'); set('Arms', 'peak', 'Straight, in line with the trunk');
set('Pad', 'setup', `Buttocks on the round pad (padDist ${hb.prop.params.padDist} cm); knees ≈${KNEE}°`); set('Pad', 'peak', `Hips move ≤${r1(pr.hipDrift)} cm`);
set('Tempo', 'setup', '0.6 s upright'); set('Tempo', 'peak', '1.8 s back, 0.3 s pause, 1.2 s up');
{ const hs = Object.values(poses).map((p) => p.ch.hip_r.flex); const pk = Math.max(...hs); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) }; }
const lim = require('./families/core-a').scan(ex).limits;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify({ params: hb.prop.params, sink: r1(best.sink), slide: rep.slide, body: pr.body, low: r1(pr.low), hipDrift: r1(pr.hipDrift), hip: [poses.k0.ch.hip_r.flex, poses.k5.ch.hip_r.flex], HIP: HIP.map(r1), trunk: [r1(trunkAng(Wt)), r1(trunkAng(Wb))], lim: lim.slice(0, 4) })}`);
const bad = [rep.slide > 0.05 && 'slide', pr.low < 1 && 'near the floor', pr.body.d < -1.5 && `body into the GHD ${JSON.stringify(pr.body)}`, best.sink < -1.5 && 'buttocks sink into the pad', pr.hipDrift > 1 && 'hips move', lim.length && 'limits'].filter(Boolean);
X.finishChecks(ex, ID, rep);
if (bad.length) { console.error(`FAIL ${ID}: ${bad.join('; ')}`); process.exitCode = 1; }
