// Bent Over Back Extension Scapula Adduction:
// feet hip width (both feet planted), knees soft, hinged at the hips with a flat back until the trunk is about
// 70 degrees forward, arms hanging. Raise the trunk to about 40 degrees forward by driving the hips through, while the
// elbows bend and pull back and out into a W and the shoulder blades squeeze together; hold, then hinge back down and let
// the arms hang. The pelvis is the root (pitch = the hinge, x back to keep the weight over the feet, height set by the
// knee angle); the legs are IK driven with fitted channels; spine neutral, neck in line. Bilateral, body weight.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b7-24');
const meta = require('./meta/bent-over-back-extension-scapula-adduction.json');

const TOE = 6, HALF = 10, BOT = -70, TOPP = -40;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = [H.legC('r', { rot: H.footQ(0, -TOE) }), H.legC('l', { rot: H.footQ(0, TOE) })];
const T = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
const lerp = (a, b, u) => a + (b - a) * u;
// u: 0 = bent over with the arms hanging, 1 = trunk raised with the arms in the W
function poseAt(u, hold = 0) {
  const pitch = lerp(BOT, TOPP, u), knee = lerp(17, 11, u);
  const p = clone(st);
  p.root.pos = [r1(-15 * Math.sin(-pitch * Math.PI / 180) / Math.sin(70 * Math.PI / 180) * 10) / 10, 85, 0]; p.root.rot = { pitch: r1(pitch) };
  p.ik = { leg_r: { target: T.r.slice(), weight: 1, handRot: H.qArr(H.footQ(0, -TOE)) }, leg_l: { target: T.l.slice(), weight: 1, handRot: H.qArr(H.footQ(0, TOE)) } };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: r1(-3 * u - hold), latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(-6 + 2 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 + 2 * u) };
  B.rootFor(p, contacts, knee, 'r', 50, 100);
  const q = B.legsTo(p, contacts, { toe: TOE });
  // arms: hanging straight down (shoulder flexed by the hinge angle) -> W (upper arms back and out, forearms up, elbows 90)
  const hang = { plane: 88, elev: -pitch - 4, axial: 0, elbow: 10 }, W = { plane: -20, elev: 60, axial: -60, elbow: 90 };
  const a = { plane: lerp(hang.plane, W.plane, u), elev: lerp(hang.elev, W.elev, u), axial: lerp(hang.axial, W.axial, u), elbow: lerp(hang.elbow, W.elbow, u) };
  for (const s of ['r', 'l']) {
    q.ch[`shoulder_${s}`] = { plane: r1(a.plane), elev: r1(a.elev), axial: r1(a.axial) }; q.ch[`elbow_${s}`] = { flex: r1(a.elbow) }; q.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
    q.ch[`sc_${s}`] = { protract: r1(lerp(6, -17, u) - hold), elevate: r1(lerp(1, -3, u)) };
  }
  return q;
}
const poses = {}, keyframes = [];
const add = (t, n, p) => { if (p) poses[n] = p; keyframes.push({ t: +t.toFixed(3), pose: n }); };
add(0, 'bot', poseAt(0)); add(0.8, 'bot');
for (let i = 1; i < 4; i++) add(0.8 + 1.4 * i / 4, `up${i}`, poseAt(X.ease(i / 4)));
add(2.2, 'top', poseAt(1)); add(2.7, 'topHold', poseAt(1, 2)); add(3.2, 'top');
for (let i = 1; i < 4; i++) add(3.2 + 1.6 * i / 4, `dn${i}`, poseAt(1 - X.ease(i / 4)));
add(4.8, 'bot'); add(5.2, 'bot');
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const Wb = L.fk(poses.bot, contacts), Wt = L.fk(poses.top, contacts);
const trunk = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${trunk(Wb)}° from vertical (hips ≈${Math.round(poses.bot.ch.hip_r.flex)}° flexed), back flat`); set('Trunk inclination', 'peak', `≈${trunk(Wt)}° from vertical at the top`);
set('Shoulder blade retraction', 'setup', `Relaxed (clavicle protraction +${poses.bot.ch.sc_r.protract}°)`); set('Shoulder blade retraction', 'peak', `Squeezed back to ${poses.topHold.ch.sc_r.protract}°`);
set('Arm position', 'setup', 'Hanging straight down, elbows soft'); set('Arm position', 'peak', `W: upper arms ${-poses.top.ch.shoulder_r.plane}° behind the shoulder line and ${poses.top.ch.shoulder_r.elev}° out, elbows ${poses.top.ch.elbow_r.flex}°, forearms turned up`);
set('Knees', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Knees', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Bent over 0.8 s'); set('Tempo', 'peak', '1.4 s up, 1 s squeeze, 1.6 s down, 0.4 s reset');

const pk = X.fitMeasure(ex, 'trunkFlexion');
let armGap = 1e9; const EQ = require('./families/equip');
for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); for (const s of ['r', 'l']) for (const id of ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'shank_r', 'shank_l', 'head']) { try { armGap = Math.min(armGap, EQ.pointShape(W, W[`wrist_${s}`].p, id)); } catch (e) { /* shape id absent */ } } }
console.log(`Bent Over Back Extension Scapula Adduction: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} peak ${pk.toFixed(1)} root bot ${JSON.stringify(poses.bot.root)} wristGap ${r1(armGap)}`);
X.finishChecks(ex, 'Bent Over Back Extension Scapula Adduction', { slide: rep.slide, floor: rep.floor });
