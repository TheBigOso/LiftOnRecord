// Cable Judo Flip: a shoulder-throw pattern against a high
// cable. Standing side-on to a pulley set high out to the right, feet a little wider than the hips
// (planted leg contacts). Both hands hold the D-handle (drawn as a short cable bar, hands 10 cm apart) above and in front of
// the right shoulder, elbows bent, the cable running up and out to the right. The hands drive down and across to outside
// the left knee as the hips hinge (trunk about 30 degrees forward), the knees bend and the chest turns to the left (the
// arms lengthening on the way), then the body rises and turns back as the handle returns over the shoulder. Authored
// right; the player mirrors. Body (b6-07 turnStand) and two-hand arm solve copied from author-cable-standing-wood-chopper.js;
// family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const G = require('./families/b6-07');
const K = require('./families/b7-06');

const P = require('./families/b8-08');
const meta = P.meta({
  id: 'cable-judo-flip', aliases: ['Cable shoulder-throw pull', 'Cable judo throw', 'Over-the-shoulder cable chop'],
  bodyPart: 'Waist', secondary: ['Lats', 'Shoulders', 'Hips (glutes)'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (rotation with hip hinge)', plane: 'Multiplanar', uni: true,
  muscles: { target: ['obliques*', 'core'], synergist: ['lats*', 'triceps*', 'post_deltoid*', 'glute_max*', 'hamstrings*'], stabilizer: ['spinal_extensors*', 'glute_med*', 'quads*', 'forearm_flexors*'] },
  notes: { obliques: 'Prime movers: flex and turn the trunk down and across against the cable (torso-twist study 2015 on rotation exercise EMG).', core: 'The rectus abdominis flexes the trunk into the throw and braces it.', lats: 'Pull the arms down from over the shoulder.', triceps: 'Straighten the elbows as the hands drive down.', post_deltoid: 'Helps pull the arms down and back.', glute_max: 'Controls the hip hinge and drives back up.', hamstrings: 'Control the hip hinge.', spinal_extensors: 'Keep the spine long while it flexes and turns.', glute_med: 'Keeps the pelvis level.', quads: 'Hold the bent knees.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out hard as you pull down into the throw, breathe in on the way back up.', 'About 1 s down, short pause, 2 s up'],
  rx: ['2-3 per side', '8-12', '1-0.3-2-0.5 (throw-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load; keep the return slow'],
  phases: [
    ['setup', 'Handle over the shoulder', 0.5, 'Stand side-on to a high pulley on your right, feet a little wider than the hips. Both hands hold the handle above and in front of the right shoulder, as if gripping a jacket for a shoulder throw.'],
    ['chop', 'Throw down and across', 1.0, 'Breathe out and pull the handle down and across toward the outside of the left knee, hinging forward at the hips, bending the knees and turning the chest to the left.'],
    ['hold', 'Low on the left', 0.3, 'Brief pause low on the left, back long, braced.'],
    ['lift', 'Return up', 2.0, 'Stand and turn back as the handle travels back up to above the right shoulder under control.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Rounding the back into the throw', 'Hinge at the hips with a long spine.'], ['Pulling with the arms only', 'Drive the throw with the hips and trunk turn.'], ['Snapping back up', 'Return for about 2 s.']],
  kin: [['Trunk rotation', 'From turned slightly to the right to about 30 degrees to the left (clinical opinion; torso-twist study 2015 on rotation exercise EMG)', ['torso2015']], ['Hip hinge', 'Trunk from upright to about 30-40 degrees forward (clinical opinion)'], ['Knee flexion', 'Soft, deeper at the bottom (clinical opinion)'], ['Handle path', 'From over the right shoulder to outside the left knee (clinical opinion)'], ['Elbows', 'Bent at the start, long at the bottom (clinical opinion)'], ['Cable', 'High pulley out to the side'], ['Tempo', 'Fast down, about 2 s up (clinical opinion)']],
  sources: ['torso2015', 'mcgill2010core'],
  safety: { cautions: ['Low back pain with flexion and rotation: skip this exercise or shorten the range a lot.', 'Start light: the cable pulls the arms back up and out on the return.'], modify: ['Smaller hinge, more turn.'], regressions: ['Lighter stack.', 'Cable standing wood chopper.'], progressions: ['Faster throw with a controlled 3 s return.', 'Split stance.'] },
  measure: ['trunkFlexion', 25, 50], cameraOver: { threeQuarter: { yaw: 60, pitch: 14, label: '3/4' } },
});
const ID = 'cable-judo-flip';
const GZ = 5; // grip points 10 cm apart: both hands on the handle, one above the other
const ease = (f) => f * f * (3 - 2 * f);
const lerp = (a, b, f) => a + (b - a) * f;
const TOP = [14, 22, 24], BOT = [20, -46, -14]; // handle centre relative to the mid-shoulder point
// body along the chop: u = 0 (top, turned right) .. 1 (bottom, turned left, partial squat)
function bodyAt(u) {
  return G.turnStand({ stance: 20, toe: 12, knee: lerp(8, 30, u), kneeSide: 'min', yaw: lerp(4, -12, u), pitch: lerp(0, -32, u), rot: lerp(12, -30, u), lat: lerp(-4, 6, u), flex: lerp(0, 8, u), shiftZ: lerp(0, -3, u), sc: { protract: r1(lerp(4, 10, u)), elevate: r1(lerp(14, 2, u)) } });
}
const b0 = bodyAt(0);
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const RAD = 50; // the handle travels on an arc at about arm's length from the mid-shoulder point
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
const cAt = (u, W) => { const k = ease(u), dir = slerp(V.norm(TOP), V.norm(BOT), k), rad = V.len(TOP) + (V.len(BOT) - V.len(TOP)) * k; return V.add(midSh(W), V.scale(dir, rad)); };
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
const ANCHOR = V.add(midT, [40, 60, 80]).map(r1); ANCHOR[1] = Math.min(ANCHOR[1], 205);
ex.props = [K.tower(ANCHOR, [0, 12]), K.bar(ANCHOR, 14, 'handle')];
ex.props[1].size = [14, 3, 3];
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(12)], planted: ['leg_r', 'leg_l'], jumpJoints: ['spine_t12', 'spine_t6'] });
const Wt = L.fk(poses.c0, b0.contacts), Wb = L.fk(poses[`c${N}`], b0.contacts);
const shTurn = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / G.D2R; };
const hc = (W) => require('./families/equip').barAt(W).c;
K.fill(ex, {
  'Trunk rotation': [`Shoulders turned ${G.deg(shTurn(Wt))} to the right (handle high on the right)`, `${G.deg(-shTurn(Wb))} to the left at the bottom`],
  'Hip hinge': [K.leanText(Wt), K.leanText(Wb)], 'Knee flexion': [`${G.deg(H.kneeOf(Wt, 'r'))} R / ${G.deg(H.kneeOf(Wt, 'l'))} L`, `${G.deg(H.kneeOf(Wb, 'r'))} R / ${G.deg(H.kneeOf(Wb, 'l'))} L`],
  'Handle path': [`Over the right shoulder, ${Math.round(hc(Wt)[1])} cm up`, `Outside the left knee, ${Math.round(hc(Wb)[1])} cm up (${Math.round(V.len(V.sub(hc(Wt), hc(Wb))))} cm diagonal)`],
  Elbows: [`${G.deg(G.elbowAng(Wt, 'r'))} R / ${G.deg(G.elbowAng(Wt, 'l'))} L`, `${G.deg(G.elbowAng(Wb, 'r'))} R / ${G.deg(G.elbowAng(Wb, 'l'))} L (arms long)`],
  Cable: [`High pulley out to the right (${ANCHOR[1]} cm high)`, `Clear of the body by at least ${rep.lines.handle.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Judo Flip', ex, rep), '\n  grip err', JSON.stringify(err));
