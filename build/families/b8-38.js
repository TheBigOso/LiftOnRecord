// Batch 8 package b8-38 helpers (band anti-rotation holds on squats and lunges, band trunk twists, band leg work,
// banded barbell hinges, kettlebell presses, rows and cleans). Built on the existing families without changing them:
//   b7-09.js  capture / mkMeta / rebase / check / finish (derive a module from the closest existing author)
//   b5-bandcore.js  armSide (two-arm solve on world grip targets), uprightX (rack upright as a band anchor), band props
// Helpers here:
//   GV(n, slug, gif)              movement reference url (movement reference only)
//   pallofSpec(o)                 arm spec: both hands together in front of the breastbone, f = 0 (at the chest) .. 1
//                                 (arms long), optional trunk twist offset; solved per pose so it follows the trunk
//   armsAll(ex, specFor)          re-solve both arms in every pose of a captured module (specFor(name, pose) -> spec)
//   actFlat(lvl, D, peaks)        activation curve helper
//   twist(p, deg)                 spread a trunk rotation over the lumbar / thoracic channels (+ = turn to the right)
const L = require('../lib');
const { V, Q, r1, clone } = L;
const D = require('./b7-09');
const B5 = require('./b5-bandcore');

const GV = (n, slug, gif) => '';
const GZ = 2.2; // half the gap between the two grip points on one handle

// mid-shoulder point and a level "forward" frame that follows the pelvis heading (yaw only)
const midS = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
function heading(W, j = 'pelvis') { const f = Q.rot(W[j].q, [1, 0, 0]); const h = V.norm([f[0], 0, f[2]]); return { fwd: h, left: V.norm(V.cross([0, 1, 0], h)).map((v) => -v) }; }
// Pallof hand target: both hands on one handle, `drop` cm below the mid-shoulder point, from `near` cm (at the chest) to
// `far` cm (arms long) in front, turned `yaw` degrees about the vertical (+ = toward the athlete's left).
function pallofSpec({ f = 1, near = 21, far = 50.5, drop = 10, yaw = 0, lift = 0, base = 'pelvis', elbowTuck = true } = {}) {
  return (W, mirrored) => {
    const M = midS(W), hd = heading(W, base), a = (mirrored ? -yaw : yaw) * Math.PI / 180;
    // rotate the heading about Y by a (positive toward -Z, the athlete's left)
    const fw = V.norm([hd.fwd[0] * Math.cos(a) + hd.fwd[2] * Math.sin(a), 0, hd.fwd[2] * Math.cos(a) - hd.fwd[0] * Math.sin(a)]);
    const side = V.norm(V.cross([0, 1, 0], fw)); // points to the athlete's right of fw (z+ when fw = +x)
    const d = near + (far - near) * f;
    const g = V.add(V.add(M, V.scale(fw, d)), [0, -drop + lift * f, 0]);
    const grip = V.add(g, V.scale(side, -GZ * 0 + GZ));
    const S = W.shoulder_r.p, dd = V.sub(grip, S);
    const spec = { grip, axis: [0, 1, 0], palm: V.scale(side, -1), wPalm: 2, guess: { plane: 80, elev: 40 + 40 * f, axial: 20, pron: 40, flex: 100 - 90 * f } };
    if (elbowTuck) { spec.elbow = V.add(S, V.scale(V.norm(V.add(dd, [0, -V.len(dd) * 0.75 * (1 - f) ** 1.5, 2 * (1 - f)])), L.UA)); spec.wElbow = 0.8 * (1 - f) + 0.1; }
    return spec;
  };
}
// both arms on a spec (world targets; the left arm is solved on the mirrored pose, so the spec must be mirror-aware)
function bothArms(pose, contacts, spec) {
  let p = B5.armSide(pose, contacts, 'r', spec); const e1 = p.__err;
  p = B5.armSide(p, contacts, 'l', spec); const e2 = p.__err; delete p.__err;
  return { pose: p, err: Math.max(e1.grip || 0, e2.grip || 0) };
}
function armsAll(ex, specFor) {
  let worst = 0;
  for (const [n, p] of Object.entries(ex.poses)) {
    const sp = specFor(n, p); if (!sp) continue;
    const r = bothArms(p, ex.contacts, sp); ex.poses[n] = r.pose; worst = Math.max(worst, r.err);
  }
  return +worst.toFixed(2);
}
// trunk rotation split over the spine (+ = shoulders turn to the athlete's RIGHT, toward +Z), head follows a little less
function twist(p, deg, { head = 0.6 } = {}) {
  const SPLIT = { spine_l5: 0.12, spine_t12: 0.44, spine_t6: 0.44 };
  for (const [j, k] of Object.entries(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1((p.ch[j]?.rot || 0) + deg * k) });
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-deg * (1 - head) * 0.5) });
  p.ch.head_c1 = Object.assign({}, p.ch.head_c1, { rot: r1(-deg * (1 - head) * 0.5) });
  return p;
}
// activation: rest level, then [t, v] points, closing at the loop end on the rest level
const actFlat = (rest, Dur, pts) => [[0, rest], ...pts.map(([t, v]) => [t, v]), [Dur, rest]];
// scale an activation set to a new duration / phase map is not needed when the timeline is kept
const kfAt = (phases, plan) => {
  const ph = Object.fromEntries(phases.map((p) => [p.id, p]));
  return plan.map(([id, f, pose]) => ({ t: +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3), pose }));
};

// timeline + cues + activation from a compact phase list: [[id, label, seconds, breath, effort 0..1, cue text]]
// muscles: the exercise muscles block; level: optional peak per muscle (as g3-meta)
function phased(rows, muscles, level = {}) {
  const G = require('./g3-meta');
  let t = 0; const phases = rows.map(([id, label, dur, breath, e, text], i) => { const p = { id, label, start: +t.toFixed(3), end: +(t + dur).toFixed(3), breath, cue: `c${i + 1}`, e, text }; t += dur; return p; });
  const timeline = { duration: +t.toFixed(3), fps: 60, loop: true, interpolation: 'monotoneCubic', phases: phases.map(({ id, label, start, end, breath, cue }) => ({ id, label, start, end, breath, cue })) };
  const cues = phases.map((p) => ({ phase: p.id, text: p.text }));
  const activation = muscles ? G.activation(muscles, phases, level) : null;
  return { timeline, cues, activation, phases };
}
// kettlebells vs oriented boxes (b3-back benchBoxes format {c, ax[3], h[3]}): min surface gap over the loop
function bellBoxGap(ex, holds, boxes, n = 300) {
  const EQ = require('./equip');
  const tl = L.R.buildTimeline(ex); let best = { d: 1e9 };
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    for (const h of holds) {
      const k = EQ.kettlebellAt(W, h.side, { grip: h.grip || 'handle', two: !!h.two });
      for (const b of boxes) {
        const d = V.sub(k.c, b.c), q = b.ax.map((a, j) => Math.max(Math.abs(V.dot(d, a)) - b.h[j], 0));
        const inside = b.ax.every((a, j) => Math.abs(V.dot(d, a)) <= b.h[j]);
        const g = inside ? -k.r : Math.hypot(...q) - k.r;
        if (g < best.d) best = { d: +g.toFixed(2), box: b.id, side: h.side, t: +t.toFixed(2) };
      }
    }
  }
  return best;
}
module.exports = Object.assign({}, D, { phased, bellBoxGap, GV, GZ, midS, heading, pallofSpec, bothArms, armsAll, twist, actFlat, kfAt, B5 });
