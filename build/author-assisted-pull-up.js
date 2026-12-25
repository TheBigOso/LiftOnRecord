// Assisted Pull-up: kneeling on the counterweighted pad
// of an assisted pull-up machine, overhand grip a little wider than the shoulders. The machine is one frame (prop kind
// 'lever_machine', style 'assist_tower', drawn by src/gear/g242-assist-tower.js): uprights in front of the athlete with
// the weight stack between them, the pull-up handles on rails from the upright tops, a short knee pad lever on an axle
// low in front of the knees, and a step on each side. GYM-242: rebuilt from a free-standing bar plus a separate stack
// tower with a long lever; both hands now close round the bar (a grip helper prop, as a pull-up bar does). From a hang
// with the arms nearly straight the athlete sets the shoulder blades down and pulls until the chin clears the bar, then
// lowers under control; the knee pad rises and falls with the knees. Bilateral. The hands are planted on the bar with arm
// contacts (as author-pull-up.js); family build/families/gear-g3m.js (assisted).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const meta = require('./meta/assisted-pull-up.json');

const R = G3.assisted(meta, { GZ: 26, TILT: 6 });
const { set, Wh, Wt } = R, d = G3.deg;
// the one-frame machine (src/gear/g242-assist-tower.js) replaces the family's pull-up bar and knee pad lever; the body
// motion and the hands on the bar stay as the family solved them
const GL = require('./families/gear-lever'), EQ = require('./families/equip'), H = require('./families/hips'), AT = require('../src/gear/g242-assist-tower.js');
const E = (k, dv) => +(process.env[k] ?? dv);
const XP = E('XP', 30), PY = E('PY', 80), RAD = E('RAD', 50), FRONT = E('FRONT', 52), HALF = 45, ARMZ = 28, PAD = [22, 6, 46];
const shinR = 20 - EQ.pointShape(Wh, V.add(V.add(Wh.knee_r.p, V.scale(V.sub(Wh.ankle_r.p, Wh.knee_r.p), 0.15)), [0, -20, 0]), 'shank_r');
const at = { bar: [0, R.BAR_H], half: HALF, front: FRONT, stack: { h: 125, w: 26, d: 16 }, armZ: ARMZ, pad: PAD, off: r1(shinR + PAD[1] / 2 + 0.3), step: { y: 42, x: XP - 12 } };
const mk = (end) => GL.machine('leg_press', { arms: 'single', pivot: [XP, PY, 0], end, armZ: ARMZ, endKind: 'pad', endSize: PAD, endRot: [0, 0, 0], follow: R.M.P.follow, range: [-90, 90], seat: null, back: null, pads: [], load: 'stack', style: 'assist_tower', at, size: [140, R.BAR_H + 12, 2 * HALF + 12] });
const M0 = mk([XP - RAD, PY, 0]), pose0 = AT.atPose(M0.P, Wh.knee_r.p, Wh.ankle_r.p, Wh.knee_l.p, Wh.ankle_l.p);
const M = mk(pose0.pad.map(r1));
R.ex.props = [{ id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }, M.prop];
const rep = { floor: R.rep.floor, arms: {}, clear: {} };
{ // knee pad on the shins, every frame part clear of the body, the lever's circle always reaching the shins
  const G = AT.atParts(M.P), rot = (p, deg) => M.toWorld(GL.G.leverRotate(M.P, M.arms[0], p, deg));
  const stT = G.st.filter((it) => it.t === 'tube'), stB = G.st.filter((it) => it.t === 'box');
  const boxPts = (it) => { const out = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) out.push(V.add(it.c, [i * it.s[0] / 2, j * it.s[1] / 2, k * it.s[2] / 2])); return out; };
  const minPt = (W, pts, skip) => { let b = { d: 1e9 }; for (const p of pts) for (const id of ['shank_r', 'shank_l', 'thigh_r', 'thigh_l', 'foot_r', 'foot_l', 'pelvis', 'ribcage', 'abdomen', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l', 'head']) { if (skip && skip.test(id)) continue; let dd; try { dd = EQ.pointShape(W, p, id); } catch (e) { continue; } if (dd < b.d) b = { d: dd, id }; } return b; };
  const worst = {}, keep = (k, c, t) => { if (!worst[k] || c.d < worst[k].d) worst[k] = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; };
  let i = 0, gapMax = -1e9, gapMin = 1e9, miss = 0, angs = [1e9, -1e9], slideX = [1e9, -1e9];
  H.loopReport(R.ex, { planted: [], probe: (W, pz, t) => {
    if (i++ % 8) return;
    const o = AT.atPose(M.P, W.knee_r.p, W.ankle_r.p, W.knee_l.p, W.ankle_l.p); miss = Math.max(miss, o.miss); angs = [Math.min(angs[0], o.deg), Math.max(angs[1], o.deg)];
    const kx = (W.knee_r.p[0] + W.knee_l.p[0]) / 2; slideX = [Math.min(slideX[0], kx - o.pad[0]), Math.max(slideX[1], kx - o.pad[0])];
    // pad top: contact with the shins (sampled along the pad's top face)
    const c = Math.cos(o.padRot), s = Math.sin(o.padRot), top = [];
    for (const u of [-0.45, -0.2, 0, 0.2, 0.45]) for (const w of [-0.4, -0.25, 0.25, 0.4]) top.push([o.pad[0] + c * u * PAD[0] - s * PAD[1] / 2, o.pad[1] + s * u * PAD[0] + c * PAD[1] / 2, w * PAD[2]]);
    const g = minPt(W, top); gapMin = Math.min(gapMin, g.d); gapMax = Math.max(gapMax, g.d); keep('kneepad', g, t);
    for (const it of G.mv) keep(it.id, EQ.segmentClear(W, rot(it.a, o.deg), rot(it.b, o.deg), it.r, { skip: /^$^/, n: 24 }), t);
    for (const it of stT) keep(it.id, EQ.segmentClear(W, it.a, it.b, it.r, { skip: it.id === 'bar' ? /^(hand|thumb)_/ : /^$^/, n: 24 }), t);
    for (const it of stB) keep(it.id, minPt(W, boxPts(it)), t);
  } });
  rep.clear = worst; rep.pad = { gapMin: r1(gapMin), gapMax: r1(gapMax), miss: r1(miss), range: angs.map(r1), padBehindKnees: slideX.map(r1) };
  const bad = Object.entries(worst).filter(([k, v]) => k !== 'kneepad' && v.d < 0.5).map(([k, v]) => `${k} into the ${v.id} (${v.d} cm at ${v.t}s)`);
  if (gapMin < -1.5) bad.push(`knee pad ${-r1(gapMin)} cm into the shins`);
  if (gapMax > 1.5) bad.push(`knee pad ${r1(gapMax)} cm below the shins`);
  if (miss > 0.01) bad.push(`the lever cannot reach the shins (${r1(miss)} cm)`);
  if (bad.length) { console.error(`FAIL ${meta.exercise.id}: ${bad.join('; ')}`); process.exitCode = 1; }
  R.A1 = r1(angs[1] - angs[0]);
}
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wh))} in the hang`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top`);
set('Grip', 'setup', `Overhand, grip points ${2 * R.GZ} cm apart`); set('Grip', 'peak', 'Unchanged (hands planted on the bar)');
set('Body path', 'setup', `Kneeling on the pad, knees ${d(R.poses.hang.ch.knee_r.flex)}`); set('Body path', 'peak', `Body rises ${r1(R.travel)} cm; chin ${r1(R.chin)} cm above the bar`);
set('Assistance', 'setup', `Knee pad on a ${RAD} cm lever from an axle ${r1(M.P.pivot[0] - Wh.knee_r.p[0])} cm in front of the knees`); set('Assistance', 'peak', `Lever swings ${Math.abs(R.A1)}°; shins on the pad (gap ${rep.pad.gapMin} to ${rep.pad.gapMax} cm)`);
set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
G3.fillDash(R.ex);
console.log(`Assisted Pull-up: wrote ${L.write(R.ex)}\n  pivot ${M.P.pivot} end ${M.P.end} A1 ${R.A1} chin ${r1(R.chin)} slide ${R.slide} bar ${r1(R.barMin)}\n  ${JSON.stringify({ floor: rep.floor, pad: rep.pad, clear: rep.clear })}`);
