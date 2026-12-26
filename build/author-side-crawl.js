// Side Crawl: the lateral bear
// crawl. Bear position (hands under the shoulders, on the balls of the feet, knees bent under the hips hovering just off
// the floor, back nearly level). The right hand and right foot step out to the right together, then the left hand and
// left foot follow, so the body travels sideways one step; then the crawl goes back to the left (left pair leads) to
// close the loop. Bear shape solved as author-crawl-switch.js (b7-39 helpers). The body slides sideways with the pairs;
// a stepping pair is released (weight 0) with channels fitted to an IK solve at its lifted point; planted limbs keep
// constant targets. In the wide keys the root lowers just enough for the arms to reach.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const M = require('./families/b8-26');
const meta = M.metaFrom('crawl-switch', {
  id: 'side-crawl', name: 'Side Crawl', url: '',
  breathing: { pattern: 'Breathe steadily; out as each pair steps.', cadence: 'About 0.8 s per half step' },
  rx: { reps: '4-8 steps each way', progression: 'More steps each way, then a slower pace with the knees lower.' },
  aliases: ['Lateral bear crawl', 'Sideways bear crawl', 'Bear crawl side step'],
  bodyPart: 'Waist (core)', mechanics: 'Compound (quadruped crawl)', plane: 'Frontal',
  phases: [
    { id: 'bear', label: 'Bear position', end: 0.5, w: 0.6, cue: 'Hands under the shoulders, knees under the hips hovering just off the floor, back flat.' },
    { id: 'stepR', label: 'Right hand and foot step out', end: 1.3, breath: 'exhale', w: 1, cue: 'Step the right hand and right foot out to the right together; knees stay low, hips level.' },
    { id: 'followR', label: 'Left hand and foot follow', end: 2.1, breath: 'inhale', w: 1, cue: 'Bring the left hand and left foot in to follow, back to the bear shape.' },
    { id: 'stepL', label: 'Left hand and foot step out', end: 2.9, breath: 'exhale', w: 1, cue: 'Now crawl back: left hand and left foot step out to the left.' },
    { id: 'followL', label: 'Right hand and foot follow', end: 3.7, breath: 'inhale', w: 1, cue: 'Right hand and right foot follow; keep the knees hovering.' },
    { id: 'rest', label: 'Bear hold', end: 4.0, w: 0.6, cue: 'Hold the bear briefly and keep crawling side to side.' },
  ],
  mistakes: [['Knees touching the floor', 'Keep them hovering a few centimetres up.'], ['Hips rising high', 'Keep the back flat and the hips level with the shoulders.'], ['Hips rocking side to side', 'Brace the core; small, controlled steps.'], ['Hand and foot out of sync', 'Move the hand and foot of the same side together.']],
  kin: { Lifts: ['Steps', 'Small lateral steps, same-side hand and foot together (clinical opinion)'] },
  safety: { regressions: ['Crawl Switch (bear lifts in place).', 'Bear plank hold.'], progressions: ['More steps each way.', 'Light weight vest.'] },
});

const base = clone(L.POSES.plank().pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 85, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 95 }; base.ch[`ankle_${s}`] = { dorsi: 25 }; }
base.root.rot.pitch = -90;
const sym = (q) => { for (const j of ['hip', 'knee', 'ankle', 'shoulder']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); return q; };
const sol = L.solvePose(base, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.knee_r.flex', 'ch.ankle_r.dorsi', 'ch.shoulder_r.elev'], [
  (W, q) => { sym(q); const W2 = L.fk(q); return [(W2.wrist_r.p[1] - 2.6) * 3, (W2.wrist_r.p[0] - W2.shoulder_r.p[0] - 2) * 2, (W2.neck_c7.p[1] - W2.pelvis.p[1] - 3) * 0.2, (C.minOf(W2, ['shank_r', 'quad_r', 'thigh_r']) - 4) * 3, C.minOf(W2, ['foot_r']) * 3, Math.max(0, q.ch.ankle_r.dorsi - 33) * 3, (q.ch.knee_r.flex - 95) * 0.1]; },
], { iters: 400 });
let bear = sym(sol.pose);
bear.ch.neck_c7 = { rot: 0, flex: 4 }; bear.ch.head_c1 = { rot: 0, flex: 4 };
const W0 = L.fk(bear);
const contacts = [
  Object.assign(L.handContact('r'), { pole: [-1, 0.4, 0.45] }), Object.assign(L.handContact('l'), { pole: [-1, 0.4, -0.45] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: W0.ankle_r.q.map((v) => +v.toFixed(6)) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: W0.ankle_l.q.map((v) => +v.toFixed(6)) }),
];
const HZ = 21, HX = r1(W0.shoulder_r.p[0] + 2);
bear.ik = { arm_r: { target: [HX, 2.6, HZ], weight: 1 }, arm_l: { target: [HX, 2.6, -HZ], weight: 1 }, leg_r: { target: W0.ankle_r.p.map(r1), weight: 1 }, leg_l: { target: W0.ankle_l.p.map(r1), weight: 1 } };
for (const s of ['r', 'l']) { bear = F.matchArm(bear, s, contacts); bear = F.matchLeg(bear, s, contacts); }

const D = +(process.env.D || 22), LIFT = 5;
const A0 = ['r', 'l'].map((s) => V.len(V.sub(W0[`shoulder_${s}`].p, bear.ik[`arm_${s}`].target)));
const T0 = Object.fromEntries(Object.entries(bear.ik).map(([k, v]) => [k, v.target.slice()]));
const at = (id, dz) => V.add(T0[id], [0, 0, dz]).map(r1);
// body sideways at bz; planted targets: dz per limb; free: { ids, from, to, f } (released pair moving from dz `from` to `to`)
function key(bz, dz, free) {
  let q = clone(bear); q.root.pos = [bear.root.pos[0], bear.root.pos[1], r1(bz)];
  for (const id of Object.keys(dz)) q.ik[id] = { target: at(id, dz[id]), weight: 1 };
  // lower the root if the arms cannot reach (wide stance)
  const sol = L.solvePose(q, ['root.pos.1'], [(W) => ['r', 'l'].map((s, i) => (dz[`arm_${s}`] == null ? 0 : Math.max(0, V.len(V.sub(W[`shoulder_${s}`].p, q.ik[`arm_${s}`].target)) - A0[i] + 0.3) * 3)), (W, z) => [(z.root.pos[1] - bear.root.pos[1]) * 0.05]], { iters: 100 });
  q.root.pos[1] = r1(sol.pose.root.pos[1]);
  if (free) {
    const f = free.f;
    for (const id of free.ids) q.ik[id] = { target: V.add(at(id, free.from + (free.to - free.from) * f), [0, LIFT * Math.sin(Math.PI * f), 0]).map(r1), weight: 1 };
  }
  for (const s of ['r', 'l']) { q = F.matchArm(q, s, contacts); q = F.matchLeg(q, s, contacts); }
  if (free) for (const id of free.ids) q.ik[id] = { target: at(id, f2(free)), weight: 0 };
  if (free && free.f > 0 && free.f < 1) for (const id of free.ids) if (id.startsWith('leg_')) { const s = id.slice(-1); q.ch[`ankle_${s}`].dorsi = Math.min(q.ch[`ankle_${s}`].dorsi, 14); }
  return q;
}
const f2 = (fr) => (fr.f < 0.5 ? fr.from : fr.to);
const poses = { bear }, order = [];
const add = (n, p) => { poses[n] = p; order.push(n); };
// one sideways step: lead side s moves from z0 to z0 + dir*D, then the trail side follows
function step(tag, z0, dir) {
  const s = dir > 0 ? 'r' : 'l', o = s === 'r' ? 'l' : 'r', lead = [`arm_${s}`, `leg_${s}`], trail = [`arm_${o}`, `leg_${o}`];
  const z1 = z0 + dir * D, base = (a, b) => ({ [`arm_${s}`]: a, [`leg_${s}`]: a, [`arm_${o}`]: b, [`leg_${o}`]: b });
  const pick = (dz, ids) => Object.fromEntries(Object.entries(dz).filter(([k]) => !ids.includes(k)));
  add(`${tag}0`, key(z0, base(z0, z0), { ids: lead, from: z0, to: z1, f: 0 }));
  add(`${tag}1`, key(z0 + dir * D * 0.25, pick(base(z0, z0), lead), { ids: lead, from: z0, to: z1, f: 0.5 }));
  add(`${tag}2`, key(z0 + dir * D * 0.5, pick(base(z1, z0), lead), { ids: lead, from: z0, to: z1, f: 1 }));
  add(`${tag}3`, key(z0 + dir * D * 0.5, base(z1, z0)));
  add(`${tag}4`, key(z0 + dir * D * 0.5, pick(base(z1, z0), trail), { ids: trail, from: z0, to: z1, f: 0 }));
  add(`${tag}5`, key(z0 + dir * D * 0.75, pick(base(z1, z0), trail), { ids: trail, from: z0, to: z1, f: 0.5 }));
  add(`${tag}6`, key(z1, pick(base(z1, z1), trail), { ids: trail, from: z0, to: z1, f: 1 }));
  add(`${tag}7`, key(z1, base(z1, z1)));
}
step('r', 0, 1); step('l', D, -1);
const ph = F.phaseT(meta), kf = [['bear', 0], ['bear', ph.bear[1]]];
const span = (names, t0, t1) => names.forEach((n, i) => kf.push([n, t0 + ((t1 - t0) * (i + 1)) / names.length]));
span(order.slice(0, 4), ph.bear[1], ph.stepR[1]); span(order.slice(4, 8), ph.stepR[1], ph.followR[1]);
span(order.slice(8, 12), ph.followR[1], ph.stepL[1]); span(order.slice(12, 16), ph.stepL[1], ph.followL[1]);
kf.push(['bear', ph.rest[1]]);
for (const p of Object.values(poses)) for (const j in p.ch) for (const c in p.ch[j]) if (typeof p.ch[j][c] === 'number' && /^(hip|knee|ankle|shoulder|elbow|wrist)_/.test(j)) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
const keyframes = F.seq(kf);
const ex = C.buildModule(meta, poses, keyframes, contacts);
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
ex.checks.stillJoints = [];
const rep = C.scan(ex, { knee: (W) => C.minOf(W, ['shank_r', 'shank_l', 'quad_r', 'quad_l']) });
require('./families/b6-14').fitMeasure(ex, 'rootTravel', 3);
const Wb = L.fk(bear, contacts), set = F.setKin(ex), d = F.deg;
set('Back', `Trunk ${d(90 - V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))} above level, hips ${Math.round(Wb.pelvis.p[1])} cm up`, 'Level; the root dips at most ' + r1(bear.root.pos[1] - Math.min(...Object.values(poses).map((p) => p.root.pos[1]))) + ' cm in the wide stance');
set('Knees', `${d(C.kneeOf(Wb, 'r'))}, hovering`, `Lowest ${r1(rep.knee[0])} cm off the floor`);
set('Steps', 'Hands and feet under the shoulders and hips', `${D} cm sideways per step, hand and foot lift ${LIFT} cm`);
set('Tempo', 'Bear 0.5 s', '0.8 s per half step');
F.finish('Side Crawl', ex, rep, [rep.knee[0] < 1 && 'knees touch the floor']);
