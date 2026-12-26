// Suspender Power Pull: one
// suspension strap from an anchor on a pull-up bar in front; the athlete faces it holding the handle in the right hand
// (neutral grip), feet flat and planted, body leaning back. Bottom: right arm long along the strap, trunk turned open to
// the left, left arm reaching back and down. Pull: row the right hand to the ribs while turning the chest square to the
// anchor (the body rises toward upright about the ankles) and reaching the left arm up toward the anchor; lower and open
// under control. Every key sets the lean, trunk turn and free arm; the right hand goes to the point of the strap sphere at
// the key's shoulder-to-hand distance (b7-18.js stand + gear-bars onSphere, arm solve gear-bars armTo). Authored on the
// right side. author-suspender-squat-power-pull.js reuses this build with a deep squat at the bottom.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = process.env.B718_ID || 'suspender-power-pull';
const SQUAT = ID === 'suspender-squat-power-pull';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const ST = K.stand({ width: SQUAT ? 34 : 26, toeOut: SQUAT ? 14 : 8 });
const PT = ENV('PT', SQUAT ? 8 : 14), ROT_B = ENV('ROTB', -32), ROT_T = ENV('ROTT', 12), EL = ENV('EL', 20), REACH = L.reach(EL) + 7.2;
const frame = (W) => { const u = X.unit(V.sub(W.neck_c7.p, W.pelvis.p)), side = X.unit(V.sub(W.shoulder_r.p, W.shoulder_l.p)), n = X.unit(V.cross(u, side)); return { u, n, side }; };
// top: lean back PT, chest turned a little right, hand beside the lower ribs
const scB = { r: { protract: 14, elevate: 4 }, l: { protract: -4, elevate: 0 } }, scT = { r: { protract: -6, elevate: 0 }, l: { protract: 10, elevate: 6 } };
const handAt = (W) => { const f = frame(W); return V.add(W.shoulder_r.p, V.add(V.scale(f.u, ENV('HU', -20)), V.add(V.scale(f.n, ENV('HN', 16)), V.scale(f.side, 3)))); };
let top, Wt, Ht, anchor, Ls, bottom;
if (!SQUAT) {
  top = ST.key({ pitch: PT, rot: ROT_T, sc: scT }); Wt = L.fk(top, ST.contacts); Ht = handAt(Wt);
  anchor = [r1(Ht[0] + ENV('ADX', 115)), 213.4, ENV('AZ', 6)]; Ls = V.len(V.sub(Ht, anchor));
  // bottom: arm long along the strap; the lean is solved so the shoulder sits at Ls + reach from the anchor
  let lo = PT, hi = 60;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, S = L.fk(ST.key({ pitch: m, rot: ROT_B, sc: scB }), ST.contacts).shoulder_r.p; if (V.len(V.sub(S, anchor)) < Ls + REACH - 1.5) lo = m; else hi = m; }
  bottom = ST.key({ pitch: (lo + hi) / 2, rot: ROT_B, sc: scB });
} else {
  // squat: the pelvis sits back and low, the trunk leaning back against the strap, arm long along the strap: that sets the strap length;
  // the top lean is then solved so the rowing hand lies on the same strap sphere
  bottom = ST.key({ pitch: ENV('PB', 32), rot: ROT_B, sc: scB, flex: 4, root: [ENV('PX', -42), ENV('PY', 36), 0] });
  const Sb = L.fk(bottom, ST.contacts).shoulder_r.p;
  anchor = [r1(Sb[0] + ENV('ADX', 140)), 213.4, ENV('AZ', 6)]; Ls = V.len(V.sub(Sb, anchor)) - (REACH - 1.5);
  let lo = -5, hi = 45;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, W = L.fk(ST.key({ pitch: m, rot: ROT_T, sc: scT }), ST.contacts); if (V.len(V.sub(handAt(W), anchor)) < Ls) lo = m; else hi = m; }
  top = ST.key({ pitch: (lo + hi) / 2, rot: ROT_T, sc: scT }); Wt = L.fk(top, ST.contacts); Ht = handAt(Wt);
}
const PTOP = top.root.rot.pitch;
const FS = Array.from({ length: 13 }, (_, i) => +(i / 12).toFixed(4)), poses = {};
const lerp = (a, b, f) => a + (b - a) * f;
const Wb0 = L.fk(bottom, ST.contacts), dB = REACH - 1.5, dT = V.len(V.sub(Ht, Wt.shoulder_r.p));
let guess = [[90, 70, 0, 10, 90], [60, 60, 30, 40, 90], [90, 90, -20, 5, 80]], worst = 0;
FS.forEach((f, i) => {
  const e = f;
  const pose = ST.key({ pitch: lerp(bottom.root.rot.pitch, PTOP, e), rot: lerp(ROT_B, ROT_T, e), flex: SQUAT ? 4 * (1 - e) : 0, root: [lerp(bottom.root.pos[0], top.root.pos[0], e), lerp(bottom.root.pos[1], top.root.pos[1], e), 0], sc: { r: { protract: lerp(14, -6, e), elevate: lerp(4, 0, e) }, l: { protract: lerp(-4, 10, e), elevate: lerp(0, 6, e) } }, neck: 2 });
  const W = L.fk(pose, ST.contacts), fr = frame(W), S = W.shoulder_r.p;
  const g = i === FS.length - 1 ? Ht : G.onSphere(anchor, Ls, S, lerp(dB, dT, e), V.add(V.scale(fr.side, 1), [0, -0.6, 0]));
  const elbow = V.add(S, V.scale(X.unit(V.add(V.scale(X.unit(V.sub(g, S)), 1 - e), V.add(V.scale(fr.n, -0.75 * e), V.add(V.scale(fr.u, -0.55 * e), V.scale(fr.side, 0.3 * e))))), L.UA));
  const q = G.armTo(pose, g, { grip: 'handle', thumb: fr.u, palm: V.scale(fr.side, -1), wDir: 0.5, elbow, wElbow: 0.4, guesses: guess, contacts: ST.contacts });
  worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [G.guessOf(q)];
  // free left arm: back and down at the bottom, reaching up toward the anchor at the top
  K.setArm(q, 'l', [lerp(-48, 92, e), lerp(48, 118, e), lerp(30, 0, e)], lerp(8, 6, e));
  poses[`r${i}`] = q;
});
K.wrapAll(poses);
K.unwrapSeq(poses, FS.map((f, i) => `r${i}`));
const kf = K.downUp(meta, FS, ['pull', 'top', 'lower'], 'r');
const ex = H.module_(meta, ST.contacts, poses, kf.keyframes);
const anchors = { r: anchor };
const bar = require('./families/equip').pullupBar({ x: anchor[0], height: 215, width: 120 });
const ring = G.ringProps({ anchors, style: 'handle', sides: ['r'] });
ring[0].params.swivel = true;
ex.props = [bar.prop, ...ring, { id: 'ring_swivel', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'swivel' } }];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), ST.contacts));
const len = [1e9, -1e9]; for (const W of Ws) { const l = G.strap(W, 'r', anchor).len; len[0] = Math.min(len[0], l); len[1] = Math.max(len[1], l); }
ring[0].params.tilt = G.ringTiltFit(Ws, 'r', anchor).tilt;
const sc = K.strapsClear(Ws, anchors, { sides: ['r'] }), rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const N = FS.length - 1, Wb = L.fk(poses.r0, ST.contacts), Wtp = L.fk(poses[`r${N}`], ST.contacts);
const lean = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
const set = H.setKin(ex);
if (SQUAT) { set('Knee flexion', 'setup', `≈${Math.round(Math.max(H.kneeOf(Wb, 'r'), H.kneeOf(Wb, 'l')))}° in the squat, hips ${r1(Wb.pelvis.p[1])} cm up`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wtp, 'r'))}° standing at the top`); }
else { set('Body angle', 'setup', `Trunk ≈${lean(Wb)}° from vertical, leaning back on flat feet`); set('Body angle', 'peak', `≈${lean(Wtp)}° at the top`); }
set('Trunk rotation', 'setup', `Spine turned ${-ROT_B}° open to the left, left arm reaching back`); set('Trunk rotation', 'peak', `Turned ${ROT_T}° to the right (chest square to the anchor), left arm reaching up`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arm long along the strap)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wtp)}° with the hand beside the ribs`);
set('Strap', 'setup', `One strap, ${r1(Ls)} cm from the anchor ${anchor[1]} cm up in front`); set('Strap', 'peak', `Length ${r1(len[0])}-${r1(len[1])} cm through the rep; at least ${sc.d} cm off the trunk and head`);
set('Tempo', 'setup', `${SQUAT ? 'Squat' : 'Open'} ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s up, ${r1(kf.t2 - kf.t1)} s hold, ${r1(kf.t3 - kf.t2)} s down`);
K.measureFit(ex, SQUAT ? 'kneeFlexion' : 'trunkFlexion', 6);
const fails = [];
if (worst > 0.8) fails.push(`hand off the strap target ${r1(worst)}`);
if (len[1] - len[0] > 1.5) fails.push(`strap changes length ${len.map(r1)}`);
if (sc.d < -1) fails.push(`strap through the body ${JSON.stringify(sc)}`);
if (rep.slide > 0.05) fails.push(`feet slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ anchor, Ls: r1(Ls), worst: r1(worst), len: len.map(r1), sc, rep: { floor: rep.floor, slide: rep.slide, knee: rep.kneeR, dorsi: rep.dorsiR }, pitchB: bottom.root.rot.pitch, pitchT: PTOP, rootB: bottom.root.pos, elbow: [X.elbowDeg(Wb), X.elbowDeg(Wtp)], lean: [lean(Wb), lean(Wtp)] })}`);
K.report(ID, fails);
