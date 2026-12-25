// Dumbbell Kneeling Twist Down-up Raise: tall kneeling on both knees (thighs
// vertical, toes tucked), one dumbbell held across the body between the flat palms on its end plates (two-hand item, as in
// author-dumbbell-wood-chop.js). Start with the dumbbell low beside the right hip, trunk turned to the right; raise it
// diagonally up and across to above the left shoulder with long arms, turning the trunk to the left (hips stay square on
// the knees), then lower it back down the same diagonal. Low-to-high chop. Authored right (low on the right); the player
// mirrors. Kneeling base: b5-misc tallKneel; arm solve and two-hand dumbbell checks from the wood chop (b5-bandcore armSide).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const M = require('./families/b5-misc');
const H = require('./families/b7-15');
const HP = require('./families/hips');

const m = H.meta({
  id: 'dumbbell-kneeling-twist-down-up-raise', name: 'Dumbbell Kneeling Twist Down-up Raise', url: '',
  aliases: ['Kneeling dumbbell low-to-high chop', 'Kneeling dumbbell lift (diagonal)', 'Tall-kneeling reverse wood chop'],
  bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Core', 'Hips (glutes, isometric)'], equipment: ['Dumbbell (one)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk rotation with a diagonal arm raise)', plane: 'Multiplanar', laterality: 'Unilateral pattern (switch sides)', side: 'right',
  muscles: { target: ['obliques*', 'core'], synergist: ['ant_deltoid*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['glute_max*', 'glute_med*', 'spinal_extensors*', 'triceps*', 'forearm_flexors*'] },
  notes: { obliques: 'Turn the trunk from right to left as the dumbbell rises (clinical opinion; Konrad 2001 on trunk exercise EMG).', core: 'Braces the trunk through the diagonal (clinical opinion).',
    ant_deltoid: 'Raise the arms up and across (clinical opinion).', glute_max: 'Keep the hips extended and square in tall kneeling (clinical opinion).' },
  breathing: ['Breathe out as you raise and turn, in as you lower.', 'About 1.2 s up, 1.8 s down'],
  rx: ['3', '8-12 each side', '1-0-2-0', '2-3 times a week', 'Heavier dumbbell, or half-kneeling. Keep the hips square; the turn comes from the trunk.'],
  phases: [['setup', 'Kneel tall, dumbbell low right', 0, 0.6, 'natural', 0.2, 'Kneel tall, palms on the ends of one dumbbell, low beside the right hip, trunk turned right.'],
    ['lift', 'Raise up and across', 0.6, 1.8, 'exhale', 0.9, 'Raise the dumbbell diagonally up and across to above the left shoulder, turning the chest left; hips stay square.'],
    ['top', 'Top', 1.8, 2.1, 'hold', 0.7, 'Arms long above the left shoulder, ribs down.'],
    ['lower', 'Lower down the diagonal', 2.1, 3.9, 'inhale', 0.6, 'Lower back down to the right hip under control.'],
    ['reset', 'Reset', 3.9, 4.5, 'natural', 0.2, 'Reset the brace.']],
  mistakes: [['Hips twisting or sitting back', 'Squeeze the glutes; the hips stay square and tall over the knees.'], ['Arching the back at the top', 'Keep the ribs down and finish with the arms, not the low back.'],
    ['Bending the arms a lot', 'Keep the arms long; the trunk turn moves the dumbbell.'], ['Rushing the way down', 'Lower over about 2 s.']],
  kin: [['Trunk rotation', 'Turn mostly through the thoracic spine with the hips square (clinical opinion; Marshall 2010 on axial torque)', ['marshall2010']], ['Dumbbell path', 'Low on one side to high on the other, at about arm length (common coaching)', []],
    ['Elbows', 'Nearly straight (common coaching)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['konrad2001', 'marshall2010'],
  safety: { cautions: ['Low back pain with rotation: shorten the range or skip.'], modify: ['Knee discomfort: kneel on a thicker pad.'], regressions: ['Kneeling chop with no weight.', 'Half-kneeling version.'], progressions: ['Heavier dumbbell.', 'Half-kneeling on a narrow base.'] },
  camera: 'front', cameraOver: { front: { yaw: 80, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 45, pitch: 14, label: '3/4' } },
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Low right to high left' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});

const tk = M.tallKneel({ kneeY: 5.0, toePitch: 88, width: 10, thigh: 4 });
const contacts = tk.contacts;
const ease = (f) => f * f * (3 - 2 * f), lerp = (a, b, f) => a + (b - a) * f;
// trunk along the raise: u = 0 low right (turned right, a little side-bent and flexed), 1 high left (turned left, tall)
function bodyAt(u) {
  const p = clone(tk.pose), R = lerp(26, -30, u);
  const parts = { spine_l5: [0.1, lerp(4, 0, u), lerp(-4, 2, u)], spine_t12: [0.45, lerp(4, 0, u), lerp(-5, 2, u)], spine_t6: [0.45, lerp(2, 0, u), lerp(-3, 1, u)] };
  for (const [j, [share, flex, lat]] of Object.entries(parts)) p.ch[j] = { rot: r1(R * share), flex: r1(flex), latFlex: r1(lat) };
  p.ch.neck_c7 = { rot: r1(R * 0.2), flex: r1(lerp(4, -4, u)) }; p.ch.head_c1 = { rot: r1(R * 0.2), flex: r1(lerp(4, -6, u)) };
  p.ch.sc_r = p.ch.sc_l = { protract: r1(lerp(10, 4, u)), elevate: r1(lerp(0, 14, u)) };
  return p;
}
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const BOT = [26, -46, 24], TOP = [22, 36, -26], RAD = 50, GZ = 15;
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
const cAt = (u, W) => V.add(midSh(W), V.scale(slerp(V.norm(BOT), V.norm(TOP), ease(u)), RAD));
const axAt = (u, W) => { const d = V.norm(V.sub(cAt(u, W), midSh(W))); return V.norm(V.sub([0, 0, 1], V.scale(d, d[2]))); };
const SEEDS = [{ plane: 40, elev: 30, axial: 0, pron: 90, flex: 15 }, { plane: 90, elev: 60, axial: -20, pron: 90, flex: 20 }, { plane: 115, elev: 110, axial: 0, pron: 90, flex: 20 }, { plane: 130, elev: 140, axial: 20, pron: 60, flex: 30 }];
function bestSide(pose, side, spec, prev) {
  let best = null;
  const tryG = (g) => {
    const q = B5.armSide(pose, contacts, side, { ...spec, guess: g }), e = q.__err, ch = q.ch[`shoulder_${side}`], ok = ch.plane >= -60 && ch.plane <= 140 && ch.elev >= 0 && ch.elev <= 210;
    const jumpD = Math.abs(ch.plane - prev.plane) + Math.abs(ch.elev - prev.elev) + Math.abs(ch.axial - prev.axial) + Math.abs(q.ch[`wrist_${side}`].pron - prev.pron);
    const sc = e.cost + (ok ? 0 : 50) + 0.01 * jumpD;
    if (!best || sc < best.sc) best = { q, sc, cost: e.cost, ok };
  };
  tryG(prev);
  if (!best.ok || best.cost > 0.3) for (const g of SEEDS) tryG(g);
  return best.q;
}
const N = 12, poses = {}, err = [];
let gR = { plane: 40, elev: 30, axial: 0, pron: 90, flex: 15 }, gL = { plane: 110, elev: 50, axial: 0, pron: 90, flex: 30 };
for (let i = 0; i <= N; i++) {
  const u = i / N, b = bodyAt(u), W = L.fk(b, contacts), c = cAt(u, W), ax = axAt(u, W);
  const thumb = V.norm(V.cross(ax, V.norm(V.sub(c, midSh(W)))));
  const gripR = V.add(c, V.scale(ax, GZ)), gripL = V.sub(c, V.scale(ax, GZ));
  let p = bestSide(b, 'r', { grip: gripR, palm: V.scale(ax, -1), wPalm: 5, axis: thumb, wGrip: 4, guess: gR }, gR); const eR = p.__err; gR = C.guessOf(p); delete p.__err;
  p = bestSide(p, 'l', { grip: gripL, palm: ax, wPalm: 5, axis: thumb, wGrip: 4, guess: gL }, gL); const eL = p.__err; delete p.__err;
  gL = { plane: p.ch.shoulder_l.plane, elev: p.ch.shoulder_l.elev, axial: p.ch.shoulder_l.axial, pron: p.ch.wrist_l.pron, flex: p.ch.elbow_l.flex };
  poses[`c${i}`] = p; err.push(r1(Math.max(eR.grip, eL.grip)));
}
poses.botH = clone(poses.c0); poses.topH = clone(poses[`c${N}`]);
const names = Array.from({ length: N + 1 }, (_, i) => `c${i}`);
const keyframes = [{ t: 0, pose: 'c0' }];
names.forEach((n, i) => keyframes.push({ t: +(0.6 + 1.2 * i / N).toFixed(3), pose: n }));
keyframes.push({ t: 2.1, pose: 'topH' });
names.slice(0, N).reverse().forEach((n, i) => keyframes.push({ t: +(2.1 + 1.8 * (i + 1) / N).toFixed(3), pose: i === N - 1 ? 'botH' : n }));
keyframes.push({ t: 4.5, pose: 'c0' });
const ex = H.assemble(m, { contacts, poses, keyframes, props: [{ id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }] });
let clr = { d: 1e9 }, gap = [999, -999];
HP.loopReport(ex, { probe: (W, pz, t) => { const c = M.twoHandDbClear(W); if (c.d < clr.d) clr = { ...c, t: +t.toFixed(2) }; const gg = M.twoHandDb(W).gripGap; gap = [Math.min(gap[0], gg), Math.max(gap[1], gg)]; } });
const Wb = L.fk(poses.c0, contacts), Wt = L.fk(poses[`c${N}`], contacts);
const shTurn = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / (Math.PI / 180); };
const elb = (W, s) => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
H.kin(ex, {
  'Trunk rotation': [`Shoulders turned ≈${Math.round(shTurn(Wb))}° to the right (dumbbell low right)`, `≈${Math.round(-shTurn(Wt))}° to the left at the top; pelvis still`],
  'Dumbbell path': [`Beside the right hip, ${Math.round(M.twoHandDb(Wb).c[1])} cm up`, `Above the left shoulder, ${Math.round(M.twoHandDb(Wt).c[1])} cm up (${Math.round(V.len(V.sub(M.twoHandDb(Wt).c, M.twoHandDb(Wb).c)))} cm diagonal)`],
  Elbows: [`≈${Math.round(elb(Wb, 'r'))}° R / ${Math.round(elb(Wb, 'l'))}° L`, `≈${Math.round(elb(Wt, 'r'))}° R / ${Math.round(elb(Wt, 'l'))}° L`],
  Tempo: ['Low 0.6 s', '1.2 s up, 0.3 s at the top, 1.8 s down, 0.6 s reset'],
});
H.finish(ex, m, { pad: 4, extra: { clr, gap: gap.map(r1), gripErr: Math.max(...err) }, fails: clr.d < -0.3 || gap[1] - gap[0] > 1.5 || clr.minY < 0 ? ['dumbbell clearance or grip gap'] : [] });
