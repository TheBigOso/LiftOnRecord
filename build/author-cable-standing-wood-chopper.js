// Cable Standing Wood Chopper: high-to-low cable chop.
// Feet a little wider than the hips (planted leg contacts), side-on to a cable tower with the pulley set high on the
// right. Both hands hold the D-handle (drawn as a short cable bar, hands 10 cm apart, arms long). From the handle up by
// the pulley above the right shoulder, trunk turned to the right, the arms pull it down diagonally across the body to
// outside the left hip on an arc at about arm's length, turning the trunk and hips to the left and bending the knees a
// little; then it returns up the same diagonal under control. Authored right (high on the right); the player mirrors.
// Body and two-hand arm solve copied from author-dumbbell-wood-chop.js (b6-07 turnStand, b5-bandcore armSide); cable
// and checks from build/families/b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const G = require('./families/b6-07');
const K = require('./families/b7-06');

const meta = K.writeMeta({
  id: 'cable-standing-wood-chopper', name: 'Cable Standing Wood Chopper', url: '',
  aliases: ['Cable wood chop (high to low)', 'Standing cable woodchopper', 'High-to-low cable chop'],
  bodyPart: 'Waist (obliques, core)', secondary: ['Shoulders', 'Hips (glutes)', 'Lats'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['obliques*', 'core'], synergist: ['lats*', 'ant_deltoid*', 'post_deltoid*', 'glute_max*', 'triceps*'], stabilizer: ['spinal_extensors*', 'glute_med*', 'quads*', 'forearm_flexors*'] },
  notes: { obliques: 'Prime movers: turn and flex the trunk diagonally against the cable (the torso-twist study 2015 measured trunk rotation exercise EMG).', core: 'Braces and transfers the pull from the hips to the arms.', lats: 'Pull the arms down from the high pulley.', ant_deltoid: 'Guides the arms across the body.', post_deltoid: 'Controls the arms on the way back up.', glute_max: 'Turns and drives the hips.', triceps: 'Keep the arms long.', spinal_extensors: 'Keep the spine long while it turns.', glute_med: 'Steadies the pelvis during the turn.', quads: 'Hold the slight knee bend.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you chop down, breathe in on the way back up.', 'About 1.2 s down, short pause, 2 s up'],
  rx: ['2-3 per side', '10-15', '1.2-0.3-2-0.5 (chop-hold-return-pause, seconds)', '2-3 times a week', 'Add reps, then load; slower return'],
  phases: [
    ['setup', 'Handle up by the pulley', 0.5, 'Stand side-on to a high pulley on your right, feet a little wider than the hips. Both hands on the handle above the right shoulder, arms long, trunk turned toward the pulley.'],
    ['chop', 'Chop down across', 1.2, 'Breathe out and pull the handle down across the body to outside the left hip, turning the trunk and hips and bending the knees a little; arms stay long.'],
    ['hold', 'Low on the left', 0.3, 'Brief pause low on the left with the trunk braced.'],
    ['lift', 'Return up', 2.0, 'Let the handle travel back up the same diagonal under control.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause at the top, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Pulling with the arms only', 'Turn the trunk and hips; the arms stay long and follow.'], ['Rounding the back at the bottom', 'Keep the chest open and the spine long.'], ['Letting the knees cave in during the turn', 'Keep the knees over the feet.'], ['Letting the cable yank the arms back up', 'Return in about 2 s.']],
  kin: [['Trunk rotation', 'From turned toward the pulley to turned away (clinical opinion; torso-twist study 2015 on rotation exercise EMG)', ['torso2015']], ['Knee flexion', 'Soft knees, a little deeper at the bottom (clinical opinion)'], ['Handle path', 'A diagonal from above the shoulder to outside the opposite hip (clinical opinion)'], ['Elbows', 'Arms long, elbows soft (clinical opinion)'], ['Cable', 'High pulley on the working side (clinical opinion)'], ['Tempo', 'Fast but controlled down, slower up (clinical opinion)']],
  sources: ['torso2015', 'mcgill2010core'],
  safety: { cautions: ['Low back pain with rotation: shorten the turn and move more from the hips.'], modify: ['Half-kneeling chop to reduce the hip turn.'], regressions: ['Lighter stack.', 'Cable Pallof press (anti-rotation).'], progressions: ['Slower return (3 s).', 'Split stance chop.'] },
  measure: ['kneeFlexion', 12, 40], cameraOver: { threeQuarter: { yaw: 85, pitch: 12, label: '3/4' } },
});
const ID = 'cable-standing-wood-chopper';
const GZ = 5; // grip points 10 cm apart: both hands on the handle, one above the other
const ease = (f) => f * f * (3 - 2 * f);
const lerp = (a, b, f) => a + (b - a) * f;
const TOP = [30, 22, 20], BOT = [20, -50, -14]; // handle centre relative to the mid-shoulder point
// body along the chop: u = 0 (top, turned right) .. 1 (bottom, turned left, partial squat)
function bodyAt(u) {
  return G.turnStand({ stance: 19, toe: 12, knee: lerp(6, 26, u), kneeSide: 'min', yaw: lerp(14, -16, u), pitch: lerp(0, -18, u), rot: lerp(22, -30, u), lat: lerp(-6, 8, u), flex: lerp(0, 6, u), shiftZ: lerp(0, -3, u), sc: { protract: r1(lerp(4, 10, u)), elevate: r1(lerp(14, 2, u)) } });
}
const b0 = bodyAt(0);
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const RAD = 50; // the handle travels on an arc at about arm's length from the mid-shoulder point
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
// Left hand (GYM-242 review): at RAD 50 the high, right-side end of the arc is out of the left arm's reach (left elbow
// locked, grip 2.5 cm off the handle, so the left fist hung beside the handle at the top and middle of the chop). The arc
// comes in to RAD_TOP near the top so both fists stay on the handle for the whole clip (grip error under 0.1 cm).
const RAD_TOP = 44;
const cAt = (u, W) => { const k = ease(u), dir = slerp(V.norm(TOP), V.norm(BOT), k); return V.add(midSh(W), V.scale(dir, lerp(RAD_TOP, RAD, Math.min(1, k * 1.6)))); };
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
  'Knee flexion': [`${G.deg(H.kneeOf(Wt, 'r'))} R / ${G.deg(H.kneeOf(Wt, 'l'))} L`, `${G.deg(H.kneeOf(Wb, 'r'))} R / ${G.deg(H.kneeOf(Wb, 'l'))} L`],
  'Handle path': [`Above the right shoulder, ${Math.round(hc(Wt)[1])} cm up`, `Outside the left hip, ${Math.round(hc(Wb)[1])} cm up (${Math.round(V.len(V.sub(hc(Wt), hc(Wb))))} cm diagonal)`],
  Elbows: [`${G.deg(G.elbowAng(Wt, 'r'))} R / ${G.deg(G.elbowAng(Wt, 'l'))} L`, `${G.deg(G.elbowAng(Wb, 'r'))} R / ${G.deg(G.elbowAng(Wb, 'l'))} L (arms long)`],
  Cable: [`High pulley up and to the right (${ANCHOR[1]} cm high)`, `Clear of the body by at least ${rep.lines.handle.d} cm`], Tempo: ['Pause 0.5 s at the top', '1.2 s chop, 0.3 s at the bottom, 2 s back up'],
});
console.log(K.summary('Cable Standing Wood Chopper', ex, rep), '\n  grip err', JSON.stringify(err));
