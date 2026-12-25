// Lying Hip Adduction: side-lying
// on the right side on a mat, head resting on the outstretched right arm, left hand planted on the floor in front of the
// chest, the top (left) leg bent with its foot flat on the floor in front of the bottom knee (planted). The straight bottom
// (right) leg lifts off the mat by hip adduction (about 20 degrees), pauses, and lowers slowly. Built lying on the left
// side with the side-lying base of author-hip-abduction.js, then every key mirrored so the working leg is the right one.
// authoredSide 'right'.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('lying-hip-adduction');
const ENV = (k, d) => +(process.env[k] ?? d);
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
function body() {
  return { root: { pos: [0, 20, 0], rot: { yaw: -90, roll: -90 } }, ch: {
    spine_l5: zero(), spine_t12: zero(), spine_t6: zero(), neck_c7: { rot: 0, flex: 4, latFlex: -12 }, head_c1: { rot: 0, flex: 4, latFlex: -10 },
    sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 0, elevate: 12 },
    shoulder_l: { plane: 80, elev: 168, axial: 0 }, elbow_l: { flex: 12 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
    hip_l: { flex: 4, abd: 0, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -12 },
    hip_r: { flex: 60, abd: 0, rot: 0 }, knee_r: { flex: 90 }, ankle_r: { dorsi: 0 } } };
}
const base = L.solvePose(body(), ['root.pos.1', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.hip_l.abd', 'ch.hip_l.flex'], [
  (W) => [(H.bottomOf(W, 'pelvis') - 0.6) * 3, H.bottomOf(W, 'deltoid_l') * 3, (H.bottomOf(W, 'thigh_l') - 0.4) * 2, Math.min(0, H.bottomOf(W, 'thigh_l') - 0.1) * 8, (H.bottomOf(W, 'shank_l') - 0.6) * 2, Math.min(0, H.bottomOf(W, 'foot_l')) * 4,
    ...['ribcage', 'chest', 'abdomen', 'buttock_l', 'upperarm_l', 'hand_l', 'forearm_l'].map((id) => Math.min(0, H.bottomOf(W, id)) * 4)],
  L.obj.reg('ch.spine_l5.latFlex', 0, 0.05), L.obj.reg('ch.spine_t12.latFlex', 0, 0.05), L.obj.reg('ch.spine_t6.latFlex', 0, 0.05), L.obj.reg('ch.hip_l.flex', 4, 0.1)], { iters: 400 }).pose;
const Wb = L.fk(base);
// top (right) foot flat on the floor in front of the bottom knee (front of the body is +Z here), toes turned toward the front
const FOOT = [r1(Wb.knee_l.p[0] + ENV('FX', -10)), L.ANKLE_H, r1(Wb.knee_l.p[2] + ENV('FZ', 16))];
const HAND = [r1(Wb.spine_t12.p[0] + 6), 2.7, r1(Wb.shoulder_r.p[2] + 2)];
const cFoot = H.legC('r', { rot: H.footQ(0, -110), pole: [0.3, 0.6, 1] }), cHand = H.handC('r', [-0.3, 1, 0.6]);
let top = clone(base); top.ik = { leg_r: { target: FOOT.slice(), weight: 1 }, arm_r: { target: HAND.slice(), weight: 1 } };
top = H.fitLeg(top, 'r', cFoot, FOOT, { handRot: cFoot.handRot });
top = H.fitArm(top, 'r', cHand, HAND, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete top.__cost;
const A0 = base.ch.hip_l.abd, ADD = ENV('ADD', 20);
const lift = (f) => { const q = clone(top); q.ch.hip_l = { flex: r1(base.ch.hip_l.flex - 2 * f), abd: r1(A0 - ADD * f), rot: 0 }; return q; };
const raw = { rest: lift(0), u1: lift(0.25), u2: lift(0.5), u3: lift(0.75), top: lift(1), hold: lift(1.04), d1: lift(0.7), d2: lift(0.4), d3: lift(0.15), touch: lift(0.02) };
const poses = {}; for (const [n, p] of Object.entries(raw)) poses[n] = K.mirrorPose(p);
K.wrapAll(poses);
const mzc = (c, s) => Object.assign(clone(c), { id: c.id.replace(/_r$/, `_${s}`), chain: c.chain.map((j) => j.replace(/_r$/, `_${s}`)), label: c.label.replace('Right', 'Left'), pole: [c.pole[0], c.pole[1], -c.pole[2]], ...(c.handRot ? { handRot: H.qArr(Q.mirrorZ(c.handRot)) } : {}) });
const contacts = [mzc(cHand, 'l'), mzc(cFoot, 'l')];
const keyframes = K.kfAt(meta, [['setup', 0, 'rest'], ['setup', 1, 'rest'], ['up', 0.25, 'u1'], ['up', 0.5, 'u2'], ['up', 0.75, 'u3'], ['up', 1, 'top'], ['hold', 0.5, 'hold'], ['hold', 1, 'top'], ['down', 0.3, 'd1'], ['down', 0.6, 'd2'], ['down', 0.85, 'd3'], ['down', 0.97, 'touch'], ['down', 1, 'rest']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }];
ex.checks.plantedContacts = ['arm_l', 'leg_l'];
let shinGap = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'leg_l'], probe: (W) => { shinGap = Math.min(shinGap, V.len(V.sub(W.knee_r.p, W.ankle_l.p))); } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const legUp = (W) => r1(Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], Math.hypot(W.knee_r.p[0] - W.hip_r.p[0], W.knee_r.p[2] - W.hip_r.p[2])) / R.DEG);
K.kinFill(ex, {
  'Hip adduction': [`≈${Math.round(poses.rest.ch.hip_r.abd)}° (bottom leg on the mat)`, `≈${Math.round(poses.top.ch.hip_r.abd)}° channel: thigh ${legUp(Wt)}° up from level, ankle ${r1(Wt.ankle_r.p[1] - Wr.ankle_r.p[1])} cm off the mat`],
  'Hip flexion': [`≈${Math.round(poses.rest.ch.hip_r.flex)}°`, `≈${Math.round(poses.top.ch.hip_r.flex)}°`], 'Top leg': [`Hip ≈${Math.round(poses.rest.ch.hip_l.flex)}°, knee ≈${Math.round(H.kneeOf(Wr, 'l'))}°, foot flat in front of the bottom knee`, 'Stays planted'], Tempo: ['Rest 0.8 s', '1.2 s up, 0.5 s hold, 1.7 s down'],
});
K.measureFit(ex, 'hipFlexion', 5);
const fails = []; if (rep.slide > 0.05) fails.push(`planted contact slides ${rep.slide}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`Lying Hip Adduction: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, at: rep.floorAt, slide: rep.slide, A0, topLeg: [poses.rest.ch.hip_l, poses.rest.ch.knee_l, poses.rest.ch.ankle_l], legUp: legUp(Wt), shinGap: r1(shinGap), measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
