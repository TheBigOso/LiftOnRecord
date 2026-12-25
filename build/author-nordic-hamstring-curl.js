// Nordic Hamstring Curl:
// kneeling on a floor pad with the ankles hooked under a padded roller (standing in for a partner holding the ankles),
// body upright from the knees to the head, arms crossed on the chest. Lean forward from the knees slowly (about 3 s)
// with the hips extended (knee-hip-shoulder in one line, a slight hip bend near the bottom). Near the bottom the arms
// uncross and the hands reach for the floor, catching in a push-up position with the elbows soft and the chest about
// 10 cm off the floor; hold briefly, a light push with the hands, the arms re-cross on the chest by the time the body is
// about 45 degrees up, and the hamstrings curl the body back to upright. Bilateral.
// GYM-242: local variant of g3-benches.nordic (that family is shared and not changed here): the slow 3 s lowering, the
// late arm release and the hand catch with re-crossed arms on the way up are solved in this file. The pad and roller are
// the gear-pack decline_bench set flat; the shins are planted and the body line turns about the knees.
const L = require('./lib');
const { R, V, clone, r1 } = L;
const H = require('./families/hips');
const GB = require('./families/gear-benches');
const M4 = require('./families/b4-core2');
const BODY = L.rig.shapes.map((s) => s.id).filter((id) => !/^(hand_|thumb_|forearm_)/.test(id));
const F = require('./families/g3-benches');
const { dg, fail, inFrame, copyArm, armsAt, crossArms, setMeasure } = F;

const M = require('./families/b7-18-meta');
const spec = M.S['nordic-hamstring-curl'];
spec.breathing = ['Breathe in as you lower slowly, hold at the catch, breathe out as you push off and curl back up.', 'About 3 s down, 1.8 s up'];
spec.phases = [
  ['setup', 'Kneel tall', 0, 0.6, 'natural', 0.3, 'Kneel on the pad, ankles under the roller, body upright from the knees to the head, arms crossed.'],
  ['lower', 'Lower', 0.6, 3.6, 'inhale', 0.95, 'Lean forward slowly from the knees in one line, resisting with the hamstrings; near the bottom uncross the arms and reach for the floor.'],
  ['catch', 'Catch', 3.6, 4, 'hold', 0.9, 'Catch yourself on the hands in a push-up position, elbows soft, chest just off the floor.'],
  ['push', 'Push off', 4, 4.4, 'exhale', 0.85, 'Give a light push with the hands to start back up.'],
  ['curl', 'Curl up', 4.4, 5.8, 'exhale', 0.95, 'Cross the arms again and pull back up to upright with the hamstrings, hips straight.'],
  ['reset', 'Kneel tall', 5.8, 6.4, 'natural', 0.3, 'Reset; repeat.'],
];
spec.guides = [{ id: 'headPath', kind: 'path', joint: 'head_c1', from: 0.6, to: 3.6, label: 'Body turns about the knees' }, { id: 'knee', kind: 'jointAngle', joint: 'knee_r', label: 'Knee flexion' }];
spec.planted = ['leg_r', 'leg_l'];
if (!spec.kin.some((k) => k[0] === 'Hands')) spec.kin = spec.kin.concat([['Hands', 'Arms crossed, released near the bottom to catch on the floor, crossed again on the way up (standard coaching)']]);
const meta = M.write('nordic-hamstring-curl');

function nordicCatch(meta, opt = {}) {
  const id = meta.exercise.id, TOP = 6, KMIN = opt.kmin, HIPB = opt.hipBottom ?? 12;
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  let base = { root: { pos: [0, 80, 0], rot: { pitch: 0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: { rot: 0, flex: 2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 4 },
    sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 }, hip_r: { flex: 0, abd: 2, rot: 0 }, hip_l: { flex: 0, abd: 2, rot: 0 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, ankle_r: { dorsi: -62 }, ankle_l: { dorsi: -62 },
    shoulder_r: { plane: 0, elev: 10, axial: 0 }, shoulder_l: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 }, elbow_l: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
  const shinLow = (W) => Math.min(...['shank_r', 'shank_l', 'calf_r', 'calf_l'].map((sid) => M4.bottomOf(W, sid)));
  base = L.solvePose(base, ['root.pos.1'], [(W) => [(shinLow(W) - TOP - 0.2) * 3]]).pose;
  base = crossArms(base); const armErr0 = base.__err; delete base.__err; delete base.__cost;
  const Wb = L.fk(base), KNEE = Wb.knee_r.p.slice(), ANK = { r: Wb.ankle_r.p.map(r1), l: Wb.ankle_l.p.map(r1) };
  const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { label: `${sd === 'r' ? 'Right' : 'Left'} foot (under the roller)`, pole: [0.2, -1, 0], handRot: Wb[`ankle_${sd}`].q.map((v) => +v.toFixed(6)) }));
  base.ik = { leg_r: { target: ANK.r, weight: 1 }, leg_l: { target: ANK.l, weight: 1 } };
  const toeX = Math.min(Wb.toe_r.p[0], Wb.ankle_r.p[0]) - 8, frontX = KNEE[0] + 14, padLen = r1(frontX - toeX);
  const benchK = (rUp) => GB.declineBench({ x: r1(toeX), rotY: 180, params: { angle: 0, topH: TOP, padLen, padW: 44, rollerAt: r1(Wb.ankle_r.p[0] - toeX + 3), rollerUp: rUp } });
  const footGap = (db) => GB.bodyClear(Wb, db, { skip: /^(?!foot_|shank_|calf_)/, parts: /^pad[5-7]$/ }).d;
  let lo = 4, hi = 30; for (let i = 0; i < 20; i++) { const mm = (lo + hi) / 2; if (footGap(benchK(mm)) >= 0.3) hi = mm; else lo = mm; }
  const db = benchK(r1(hi + 0.05));
  function key(k, hip) {
    const q = clone(base);
    for (const sd of ['r', 'l']) { q.ch[`knee_${sd}`].flex = r1(k); q.ch[`hip_${sd}`].flex = r1(hip); }
    let s2 = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [L.obj.at('knee_r', KNEE, 3), L.obj.at('ankle_r', Wb.ankle_r.p, 2)]).pose;
    for (const sd of ['r', 'l']) s2 = H.fitLeg(s2, sd, contacts.find((c) => c.id === `leg_${sd}`), ANK[sd], { abd: base.ch[`hip_${sd}`].abd, rot: 0, handRot: contacts[0].handRot });
    return s2;
  }
  // knee flexion of each key (90 = kneeling upright); hip bend grows near the bottom
  const kAt = (f) => 90 - (90 - KMIN) * f, hAt = (f) => HIPB * f * f;
  const FS = [0, 0.25, 0.5, 0.78, 1], poses = {};
  FS.forEach((f, i) => { poses[`k${i}`] = key(kAt(f), hAt(f)); });
  // arms re-crossed on the chest after a key changed its trunk angle
  const recross = (q) => { const a = crossArms(q); delete a.__err; delete a.__cost; for (const sd of ['r', 'l']) copyArm(q, a, sd); return q; };
  for (const nm of Object.keys(poses)) recross(poses[nm]);
  // k3 (knee about 40): the arms have uncrossed and reach down and forward for the floor
  const reach = (q, f) => { const W = L.fk(q); const a = armsAt(q, { g: V.add(inFrame(W, 'shoulder_r', [0, 0, 0]), [30 * f + 10, -40 * f - 10, 2]), palm: [0.2, -1, 0], thumb: [0, 0, -1] }, { g: V.add(inFrame(W, 'shoulder_l', [0, 0, 0]), [30 * f + 10, -40 * f - 10, -2]), palm: [0.2, -1, 0], thumb: [0, 0, 1] }); delete a.__err; delete a.__cost; for (const sd of ['r', 'l']) copyArm(q, a, sd); return q; };
  reach(poses.k3, 0.5);
  // catch: hands planted on the floor beside the shoulders, elbows soft
  const bot = poses.k4, Wbot = L.fk(bot);
  const HT = { r: [r1(Wbot.shoulder_r.p[0] + 6), 2.6, r1(Wbot.shoulder_r.p[2] * 1.15)], l: [r1(Wbot.shoulder_l.p[0] + 6), 2.6, r1(Wbot.shoulder_l.p[2] * 1.15)] };
  const hc = ['r', 'l'].map((sd) => Object.assign(L.handContact(sd), { label: `${sd === 'r' ? 'Right' : 'Left'} hand (floor, at the catch)` }));
  contacts.push(...hc);
  const plant = (q) => { q.ik = Object.assign({}, q.ik, { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 } }); for (const sd of ['r', 'l']) { q = H.fitArm(q, sd, hc.find((c) => c.id === `arm_${sd}`), HT[sd], [{ [`shoulder_${sd}`]: { plane: 80, elev: 80, axial: 0 }, [`elbow_${sd}`]: { flex: 30 } }]); delete q.__cost; } return q; };
  poses.k4 = plant(poses.k4);
  poses.push = plant(key(kAt(0.86), hAt(0.86)));
  // on the way up the arms come off the floor and re-cross on the chest by about 45 degrees of body line
  const fRise = (90 - (opt.riseKnee ?? 48)) / (90 - KMIN);
  poses.rise = recross(key(kAt(fRise), hAt(fRise)));
  for (const nm of Object.keys(poses)) if (!poses[nm].ik.arm_r) poses[nm].ik = Object.assign({}, poses[nm].ik, { arm_r: { target: HT.r, weight: 0 }, arm_l: { target: HT.l, weight: 0 } });
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const at = (pid, f) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * f).toFixed(3);
  // lowering keys spaced so the body line turns at an even pace through the 3 s
  const kf = [['k0', 0], ['k0', at('lower', 0)], ['k1', at('lower', 0.27)], ['k2', at('lower', 0.53)], ['k3', at('lower', 0.8)], ['k4', at('lower', 1)], ['k4', at('catch', 1)], ['push', at('push', 1)],
    ['rise', at('curl', 0.38)], ['k1', at('curl', 0.75)], ['k0', at('curl', 1)], ['k0', meta.timeline.duration]];
  const keyframes = kf.map(([pose, t]) => ({ t, pose }));
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [db.prop];
  const pr = { body: { d: 1e9 }, legs: [1e9, -1e9], low: 1e9, kneeDrift: 0, chest: 1e9 };
  const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], probe: (W, pz, t) => {
    const b = GB.bodyClear(W, db, { skip: /^(foot_|toe|calf_|shank_|hand_|thumb_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
    const sl = GB.shapePlane(W, 'shank_r', { o: db.surfaces.pad.o, n: [0, 1, 0] }); pr.legs = [Math.min(pr.legs[0], sl), Math.max(pr.legs[1], sl)];
    pr.low = Math.min(pr.low, ...BODY.map((sid) => H.bottomOf(W, sid))); { const hl = Math.min(...['hand_r', 'hand_l', 'thumb_r', 'thumb_l'].map((sid) => H.bottomOf(W, sid))); if (hl < (pr.handLow ?? 1e9)) { pr.handLow = hl; pr.handT = +t.toFixed(2); } } pr.kneeDrift = Math.max(pr.kneeDrift, V.len(V.sub(W.knee_r.p, KNEE)));
    pr.chest = Math.min(pr.chest, ...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((sid) => H.bottomOf(W, sid)));
  } });
  const W0 = L.fk(poses.k0, contacts), W4 = L.fk(poses.k4, contacts);
  const lineAng = (W) => Math.atan2(W.neck_c7.p[1] - W.knee_r.p[1], W.neck_c7.p[0] - W.knee_r.p[0]) / R.DEG;
  const Wr = L.fk(poses.rise, contacts);
  const set = H.setKin(ex);
  set('Knee flexion', 'setup', `${dg(poses.k0.ch.knee_r.flex)} (kneeling upright)`); set('Knee flexion', 'peak', `${dg(poses.k4.ch.knee_r.flex)} at the catch`);
  set('Body line', 'setup', `${dg(lineAng(W0))} from the floor`); set('Body line', 'peak', `${dg(lineAng(W4))} from the floor at the catch`);
  set('Hip', 'setup', 'Extended (knee, hip and shoulder in line)'); set('Hip', 'peak', `${dg(HIPB)} of hip bend at the bottom`);
  set('Anchor', 'setup', 'Ankles hooked under the padded roller at the end of the pad'); set('Anchor', 'peak', 'Ankles stay fixed; the body turns about the knees');
  set('Hands', 'setup', 'Arms crossed on the chest'); set('Hands', 'peak', `Catch on the floor (elbows soft); arms crossed again by ${dg(lineAng(Wr))} of body line on the way up`);
  setMeasure(ex, 'kneeFlexion');
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ params: db.prop.params, armErr0, slide: rep.slide, body: pr.body, shinPad: pr.legs.map(r1), low: r1(pr.low), chestLow: r1(pr.chest), handLow: r1(pr.handLow), handT: pr.handT, riseLine: r1(lineAng(Wr)), kneeDrift: r1(pr.kneeDrift), knee: rep.kneeR, measure: ex.checks.measure, hands: HT })}`);
  fail(id, [[rep.slide <= 0.05, 'planted contacts slide'], [pr.body.d >= -1, `body into the pad ${JSON.stringify(pr.body)}`], [pr.legs[0] >= -1 && pr.legs[1] <= 1.5, `shins off the pad ${pr.legs.map(r1)}`], [pr.low >= 1, 'body on the floor'], [pr.handLow >= -0.4, 'hands into the floor'], [pr.kneeDrift < 1.6, 'knees move']]);
  return ex;
}

module.exports = { ex: nordicCatch(meta, { kmin: 16, riseKnee: 48 }) };
