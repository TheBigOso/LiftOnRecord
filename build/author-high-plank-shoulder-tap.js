// High Plank Shoulder Tap: high
// plank on the balls of the feet (feet a little wider than hip width), hands under the shoulders, body in one line. The
// body shifts slightly onto the left hand, the right hand lifts and touches the top of the left shoulder, then plants
// again; then the left hand taps the right shoulder (exact mirror). Hips stay level. Built on b8-27 plankTaps
// (b4-floorpush push-up top key + b7-25 pushLift).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const M = require('./families/b8-27-meta');
const K = require('./families/b8-27');
const ID = 'high-plank-shoulder-tap';
const meta = M.write(ID);
const TAP = JSON.parse(process.env.TAP || '[15, -3, 9]');
const tgt = (W) => V.add(W.shoulder_l.p, TAP).map(r1);
const R = K.plankTaps(meta, { shift: 1.4, roll: -1.5, drop: 0.5, up: 12, gapSkip: ['neck', 'chest', 'pecs_l'], act: (W) => ({ att: true, at: tgt(W), wrist: { pron: 160, flex: 5, dev: 0 } }) });
const { ex, poses, sw, gap } = R;
const Wt = L.fk(poses.actR, R.F.contacts), err = r1(V.len(V.sub(Wt.wrist_r.p, tgt(Wt))));
const st = R.F.stats(poses.top), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal, trunk-to-leg bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Held through the taps');
set('Tap', 'setup', 'Hands under the shoulders'); set('Tap', 'peak', `Right wrist on top of the left shoulder (target missed by ${err} cm)`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Shifts ${Math.abs(r1(poses.actR.root.pos[2] - poses.top.root.pos[2]))} cm toward the support hand and rolls ${d(Math.abs(poses.actR.root.rot.roll || 0))}`);
set('Tempo', 'setup', 'Plank 0.6 s'); set('Tempo', 'peak', '1.4 s per tap (about 0.2 s touch), right then left');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} gap ${gap} err ${err} peak ${R.pk.toFixed(1)}`);
K.done(ex, ID, { slide: sw.leg, floor: sw.floor }, [[sw.arm < 0.15, `planted hand slides ${sw.arm}`], [gap > -0.5, `free hand into the body ${gap}`], [err < 3, `tap missed ${err}`]]);
if (process.env.DBG) for (const k of Object.keys(poses)) { const W = L.fk(poses[k], R.F.contacts); const g = require('./families/b6-20').shapeGap(W, ['forearm_r', 'hand_r'], K.BODY); console.log(k, JSON.stringify(poses[k].ch.shoulder_r), poses[k].ch.elbow_r.flex, JSON.stringify(g), 'legErr', r1(V.len(V.sub(W.ankle_r.p, poses[k].ik.leg_r.target)) * 1000) / 1000); }
