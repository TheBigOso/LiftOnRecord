// Cable Kneeling Woodchop (VERSION 3): high-to-low cable
// chop from tall kneeling. Both knees on a mat about hip width with the toes tucked (planted leg contacts, b5-cablearms
// tallKneel), hips extended, side-on to a cable tower with the pulley set high on the right. Both hands hold the D-handle
// (drawn as a short cable bar, hands 10 cm apart, arms long). From the handle up by the pulley above the right shoulder,
// chest turned to the right, the arms pull it down diagonally across the body to outside the left hip as the trunk turns
// to the left (spine rotation and a little side bend and flexion; the pelvis stays square over the knees), then it
// returns up the same diagonal. Distinct from the kneeling anti-rotation chop, where the trunk stays still. Authored
// right; the player mirrors. Two-hand arm solve and checks copied from author-cable-standing-wood-chopper.js; family
// build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const G = require('./families/b6-07');
const K = require('./families/b7-06');

const P = require('./families/b8-08');
const CA = require('./families/b5-cablearms');
const meta = P.meta({
  id: 'cable-kneeling-woodchop-version-3', aliases: ['Tall-kneeling cable woodchop', 'Kneeling high-to-low cable chop', 'Cable kneeling chop with rotation'],
  bodyPart: 'Waist', secondary: ['Shoulders', 'Lats', 'Glutes (isometric)'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['obliques*', 'core'], synergist: ['lats*', 'ant_deltoid*', 'post_deltoid*', 'triceps*'], stabilizer: ['spinal_extensors*', 'glute_max*', 'glute_med*', 'forearm_flexors*'] },
  notes: { obliques: 'Prime movers: turn and flex the trunk diagonally against the cable (torso-twist study 2015 on rotation exercise EMG).', core: 'Braces the trunk; kneeling takes the legs out, so the turn comes from the trunk.', lats: 'Pull the arms down and across.', ant_deltoid: 'Holds the long arms up early in the chop.', post_deltoid: 'Steadies the trailing arm.', triceps: 'Keep the elbows long.', spinal_extensors: 'Keep the spine long while it turns.', glute_max: 'Holds the hips extended in the tall kneel.', glute_med: 'Keeps the pelvis level and square.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you chop down, breathe in on the way back up.', 'About 1.2 s down, short pause, 2 s up'],
  rx: ['2-3 per side', '10-15', '1.2-0.3-2-0.5 (chop-hold-return-pause, seconds)', '2-3 times a week', 'Add reps, then load; slower return'],
  phases: [
    ['setup', 'Handle up by the pulley', 0.5, 'Kneel tall on a mat side-on to a high pulley on your right, knees hip width, hips extended. Both hands on the handle above the right shoulder, arms long, chest turned toward the pulley.'],
    ['chop', 'Chop down across', 1.2, 'Breathe out and pull the handle down across the body to outside the left hip, turning the chest; the hips stay square over the knees and the arms stay long.'],
    ['hold', 'Low on the left', 0.3, 'Brief pause low on the left with the trunk braced.'],
    ['lift', 'Return up', 2.0, 'Let the handle travel back up the same diagonal under control.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause at the top, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Sitting back toward the heels', 'Squeeze the glutes and stay tall over the knees.'], ['Pulling with the arms only', 'Turn the chest; the arms stay long and follow.'], ['Rounding the back at the bottom', 'Keep the chest open and the spine long.']],
  kin: [['Trunk rotation', 'From turned toward the pulley to turned away, pelvis square (clinical opinion; torso-twist study 2015 on rotation exercise EMG)', ['torso2015']], ['Hips', 'Extended in a tall kneel, still (clinical opinion)'], ['Handle path', 'High on the pulley side to low outside the opposite hip (clinical opinion)'], ['Elbows', 'Long, slightly soft (clinical opinion)'], ['Cable', 'High pulley up and to the side'], ['Tempo', 'About 1.2 s down and 2 s up (clinical opinion)']],
  sources: ['torso2015', 'mcgill2010core'],
  safety: { cautions: ['Low back pain with rotation: shorten the turn.', 'Knee discomfort: kneel on a thick mat or pad.'], modify: ['Half-kneeling chop (inside knee down).'], regressions: ['Lighter stack.', 'Cable kneeling anti-rotation chop.'], progressions: ['Slower return (3 s).', 'Narrower knee width.'] },
  measure: ['hipFlexion', 0, 30], cameraOver: { threeQuarter: { yaw: 85, pitch: 14, label: '3/4' } },
});
const ID = 'cable-kneeling-woodchop-version-3';
const GZ = 5; // grip points 10 cm apart: both hands on the handle, one above the other
const ease = (f) => f * f * (3 - 2 * f);
const lerp = (a, b, f) => a + (b - a) * f;
const TOP = [30, 22, 20], BOT = [22, -46, -16]; // handle centre relative to the mid-shoulder point
// body along the chop: u = 0 (top, turned right) .. 1 (bottom, turned left, partial squat)
const KN = CA.tallKneel({ toePitch: 78 });
function bodyAt(u) {
  let p = CA.pitchAboutHips(KN.pose, KN.contacts, lerp(0, -8, u));
  const rot = lerp(22, -30, u), lat = lerp(-6, 8, u), flex = lerp(0, 8, u);
  for (const [j, k, kr] of [['spine_l5', 0.25, 0.1], ['spine_t12', 0.35, 0.45], ['spine_t6', 0.4, 0.45]]) p.ch[j] = { rot: r1(rot * kr), latFlex: r1(lat * k), flex: r1(flex * k) };
  const sc = { protract: r1(lerp(4, 10, u)), elevate: r1(lerp(14, 2, u)) }; p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc);
  return { pose: p, contacts: KN.contacts };
}
const b0 = bodyAt(0);
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const RAD = 50; // the handle travels on an arc at about arm's length from the mid-shoulder point
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
const cAt = (u, W) => { const k = ease(u), dir = slerp(V.norm(TOP), V.norm(BOT), k); return V.add(midSh(W), V.scale(dir, RAD)); };
// handle axis (left grip -> right grip): world +Z made square to the line from the chest to the dumbbell
const axAt = (u, W) => { const ch = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), d = V.norm(V.sub(cAt(u, W), ch)); return V.norm(V.sub([0, 0, 1], V.scale(d, d[2]))); };
// best of the chained guess and a few fixed seeds (the right arm passes from high on the right to low across the body)
const SEEDS = [{ plane: 40, elev: 140, axial: -40, pron: 90, flex: 20 }, { plane: 90, elev: 100, axial: -20, pron: 90, flex: 20 }, { plane: 115, elev: 70, axial: 0, pron: 90, flex: 20 }, { plane: 130, elev: 50, axial: 20, pron: 60, flex: 30 }];
function bestSide(pose, contacts, side, spec, prev) {
  let best = null;
  const tryG = (g) => {
    const q = B5.armSide(pose, contacts, side, { ...spec, guess: g }), e = q.__err;
    const ch = q.ch[`shoulder_${side}`], ok = ch.plane >= -60 && ch.plane <= 140 && ch.elev >= 0 && ch.elev <= 210;
    const jumpD = Math.abs(ch.plane - prev.plane) + Math.abs(ch.elev - prev.elev) + Math.abs(ch.axial - prev.axial) + Math.abs(q.ch[`wrist_${side}`].pron - prev.pron);
    const sc = e.cost + (ok ? 0 : 50) + 0.01 * jumpD;
    if (!best || sc < best.sc) best = { q, sc, cost: e.cost, ok };
  };
  tryG(prev);
  if (!best.ok || best.cost > 0.3) for (const g of SEEDS) tryG(g);
  return best.q;
}
const N = 16, poses = {}, err = {};
let gR = { plane: 40, elev: 140, axial: -40, pron: 90, flex: 20 }, gL = { plane: 100, elev: 120, axial: -60, pron: 90, flex: 30 };
for (let i = 0; i <= N; i++) {
  const u = i / N, b = bodyAt(u), W = L.fk(b.pose, b.contacts), c = cAt(u, W), ax = axAt(u, W);
  // fingers point along the arms (from the shoulders toward the dumbbell): the thumb axis is square to them and the handle
  const thumb = V.norm(V.cross(ax, V.norm(V.sub(c, midSh(W)))));
  const gripR = V.add(c, V.scale(ax, GZ)), gripL = V.sub(c, V.scale(ax, GZ));
  const sR = { grip: gripR, palm: V.scale(thumb, -1), wPalm: 1, wGrip: 4, guess: gR };
  let p = bestSide(b.pose, b.contacts, 'r', sR, gR); const eR = p.__err; gR = C.guessOf(p); delete p.__err;
  const m = B5.mz;
  const sL = { grip: gripL, palm: thumb, wPalm: 1, wGrip: 4, guess: gL }; // armSide mirrors world targets itself
  p = bestSide(p, b.contacts, 'l', sL, gL); const eL = p.__err; delete p.__err;
  gL = { plane: p.ch.shoulder_l.plane, elev: p.ch.shoulder_l.elev, axial: p.ch.shoulder_l.axial, pron: p.ch.wrist_l.pron, flex: p.ch.elbow_l.flex };
  poses[`c${i}`] = p; err[`c${i}`] = [eR.grip, eL.grip];
}
poses.topH = clone(poses.c0); poses.botH = clone(poses[`c${N}`]);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const names = Array.from({ length: N + 1 }, (_, i) => `c${i}`);
const keyframes = [{ t: 0, pose: 'c0' }, ...G.timesEven(ph.chop.start, ph.chop.end, names), { t: ph.hold.end, pose: 'botH' },
  ...G.timesEven(ph.lift.start, ph.lift.end, ['botH', ...names.slice(0, N).reverse()]).slice(1), { t: D, pose: 'c0' }];
keyframes.forEach((k, i) => { if (k.pose === 'c0' && i > 2 && i < keyframes.length - 1) k.pose = 'topH'; });
const ex = H.module_(meta, b0.contacts, poses, keyframes);
const midT = midSh(L.fk(b0.pose, b0.contacts)), dirT = V.norm(TOP);
const ANCHOR = V.add(midT, V.scale(dirT, 85)).map(r1); ANCHOR[1] = Math.min(ANCHOR[1], 205);
ex.props = [K.tower(ANCHOR, [6, 14]), K.bar(ANCHOR, 14, 'handle')];
ex.props[1].size = [14, 3, 3];
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(12)], planted: ['leg_r', 'leg_l'], jumpJoints: ['spine_t12', 'spine_t6'] });
const Wt = L.fk(poses.c0, b0.contacts), Wb = L.fk(poses[`c${N}`], b0.contacts);
const shTurn = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / G.D2R; };
const hc = (W) => require('./families/equip').barAt(W).c;
K.fill(ex, {
  'Trunk rotation': [`Shoulders turned ${G.deg(shTurn(Wt))} to the right (handle high on the right)`, `${G.deg(-shTurn(Wb))} to the left at the bottom`],
  Hips: [`Hip flexion ${G.deg(poses.c0.ch.hip_r.flex)} (tall kneel)`, `${G.deg(poses[`c${N}`].ch.hip_r.flex)} (pelvis square)`],
  'Handle path': [`Above the right shoulder, ${Math.round(hc(Wt)[1])} cm up`, `Outside the left hip, ${Math.round(hc(Wb)[1])} cm up (${Math.round(V.len(V.sub(hc(Wt), hc(Wb))))} cm diagonal)`],
  Elbows: [`${G.deg(G.elbowAng(Wt, 'r'))} R / ${G.deg(G.elbowAng(Wt, 'l'))} L`, `${G.deg(G.elbowAng(Wb, 'r'))} R / ${G.deg(G.elbowAng(Wb, 'l'))} L (arms long)`],
  Cable: [`High pulley up and to the right (${ANCHOR[1]} cm high)`, `Clear of the body by at least ${rep.lines.handle.d} cm`], Tempo: ['Pause 0.5 s at the top', '1.2 s chop, 0.3 s at the bottom, 2 s back up'],
});
console.log(K.summary('Cable Kneeling Woodchop (VERSION 3)', ex, rep), '\n  grip err', JSON.stringify(err));
