// Reverse Plank on Elbows: the
// supine forearm plank. Sitting back on a mat propped on the forearms (elbows under the shoulders, forearms flat and
// pointing toward the feet, palms down), legs straight, heels on the mat. Press the forearms and heels down and lift the
// hips until shoulders, hips and heels make one straight line, face up; hold with steady breathing, lower the hips.
// Solve as author-reverse-plank-leg-lift.js (root height, pitch and hip flexion so the heels rest on the mat and the body
// is straight) with the forearm geometry of author-front-plank.js: the shoulders sit one upper arm above the elbow points
// in every key (elbow-sphere residual), so a downward pole keeps the elbows planted. Forearms and heels planted.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/prone');
const BP = require('./families/b6-18');
const C = require('./families/core-a');
const H = require('./families/hips');
const X = require('./families/b6-14');
const M = require('./families/b8-26');
const meta = M.metaFrom('reverse-plank-leg-lift', {
  id: 'reverse-plank-on-elbows', name: 'Reverse Plank on Elbows', url: '',
  breathing: { pattern: 'Breathe out as the hips lift, breathe steadily through the hold, in as they lower.', cadence: 'About one breath every 3 s in the hold' },
  rx: { sets: '3', reps: '1 hold per set', tempo: 'Hold 10-30 s, build toward 45 s', frequency: '2-3 times a week', progression: 'Longer holds, then Reverse Plank Leg Lift' },
  aliases: ['Reverse forearm plank', 'Supine elbow plank', 'Reverse elbow bridge'],
  bodyPart: 'Waist (core) and hips', difficulty: 'Beginner', mechanics: 'Isometric (hip extension hold)',
  phases: [
    { id: 'setup', label: 'Propped on the forearms', end: 1.0, w: 0.2, cue: 'Sit back on the forearms, elbows under the shoulders, forearms pointing to the feet, legs straight, heels down.' },
    { id: 'lift', label: 'Lift the hips', end: 2.2, breath: 'exhale', w: 0.9, cue: 'Breathe out, press the forearms and heels down and lift the hips until shoulders, hips and heels line up.' },
    { id: 'hold', label: 'Hold one straight line', end: 8.2, w: 1, cue: 'Squeeze the glutes, keep the chest open and the neck long, breathe steadily.' },
    { id: 'lower', label: 'Lower the hips', end: 9.4, breath: 'inhale', w: 0.4, cue: 'Lower the hips to the mat under control.' },
    { id: 'reset', label: 'Rest', end: 10.0, w: 0.1, cue: 'Rest briefly, then repeat.' },
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes and hamstrings to hold the line.'], ['Shoulders shrugging to the ears', 'Press the forearms down and keep the chest open.'], ['Head dropping back', 'Keep the neck long, eyes up toward the ceiling or the feet.'], ['Holding the breath', 'Breathe steadily through the hold.']],
  kin: { 'Hip flexion': 'Hips extended to about neutral (0 degrees) in the hold (clinical opinion)', Arms: ['Forearms', 'Elbows under the shoulders, forearms flat and parallel (clinical opinion)'] },
  safety: { modify: ['Shoulder discomfort: hands on the floor with straight arms instead.'], regressions: ['Glute bridge.', 'Shorter holds.'], progressions: ['Reverse Plank Leg Lift.', 'Longer holds.'] },
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
});

let p = clone(C.lie({ kneeFlex: 0 }).pose); delete p.ik;
for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: -25 }; p.ch[`sc_${s}`] = { protract: -4, elevate: -2 }; }
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
P.head(p, 14);
const ELB_Y = P.ELBOW_Y, PLANE = +(process.env.PLANE || -56), ELEV = +(process.env.ELEV || 78);
for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: PLANE, elev: ELEV, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 90 }; }
const heel = (W) => C.minOf(W, ['foot_r', 'calf_r']);
const solU = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex'], [
  (W) => [(W.elbow_r.p[1] - ELB_Y) * 3, (heel(W) - 0.2) * 3, (BP.bodyLine(W) - 2) * 0.2],
  (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex]], { iters: 500 });
p = solU.pose; p.root.pos[1] = +p.root.pos[1].toFixed(3); p.root.rot = { yaw: 0, pitch: +p.root.rot.pitch.toFixed(3), roll: 0 };
const W0 = L.fk(p);
const r3 = BP.r3;
const E = { r: [r3(W0.elbow_r.p[0]), ELB_Y, r3(W0.elbow_r.p[2])], l: [r3(W0.elbow_l.p[0]), ELB_Y, r3(W0.elbow_l.p[2])] };
const WT = {}; for (const s of ['r', 'l']) { const dy = P.PALM - ELB_Y; WT[s] = [r3(E[s][0] + Math.sqrt(P.FA ** 2 - dy * dy)), P.PALM, E[s][2]]; }
const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
const poleOf = (s) => { const mid = V.scale(V.add(W0[`shoulder_${s}`].p, WT[s]), 0.5); return V.norm(V.sub(E[s], mid)).map((v) => +v.toFixed(3)); };
const handQ = (s) => P.qArr(s === 'r' ? L.handRotR : Q.mirrorZ(L.handRotR));
const contacts = [
  Object.assign(L.handContact('r'), { label: 'Right forearm', pole: poleOf('r'), handRot: handQ('r') }),
  Object.assign(L.handContact('l'), { label: 'Left forearm', pole: poleOf('l'), handRot: handQ('l') }),
  Object.assign(L.legContact('r'), { pole: [0.3, 1, 0.05], handRot: P.qArr(W0.ankle_r.q) }),
  Object.assign(L.legContact('l'), { pole: [0.3, 1, -0.05], handRot: P.qArr(W0.ankle_l.q) }),
];
p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };

const sphere = (W) => ['r', 'l'].flatMap((s) => V.sub(W[`elbow_${s}`].p, E[s]).map((v) => v * 6));
const K = require('./families/b7-37');
const finish = (q) => { const a = K.fitArmLim(K.fitArmLim(P.fitAll(q, contacts), 'r', contacts), 'l', contacts); delete a.__fitCost; return a; };
const D0 = { r: V.len(V.sub(W0.hip_r.p, AT.r)), l: V.len(V.sub(W0.hip_l.p, AT.l)) };
const legReach = (W) => ['r', 'l'].map((s) => Math.max(0, V.len(V.sub(W[`hip_${s}`].p, AT[s])) - D0[s] + 0.2) * 4);
const top = finish(p);
// hips resting on the mat: pelvis down, shoulders stay on their elbow spheres, legs pivot on the heels
const butt = (W) => C.minOf(W, ['buttock_r', 'buttock_l']);
const down = BP.solve(top, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex'], [sphere, legReach, (W) => [(butt(W) - 0.3) * 3], (W, q) => [(q.ch.hip_r.flex - q.ch.hip_l.flex) * 0.5, (q.root.rot.pitch - top.root.rot.pitch) * 0.02]], contacts, 600).pose;
const ease = BP.ease;
function between(u) {
  const q = clone(top);
  q.root.rot.pitch = r3(down.root.rot.pitch + (top.root.rot.pitch - down.root.rot.pitch) * u);
  for (const s of ['r', 'l']) q.ch[`hip_${s}`] = { flex: r3(down.ch[`hip_${s}`].flex + (top.ch[`hip_${s}`].flex - down.ch[`hip_${s}`].flex) * u), abd: 0, rot: 0 };
  q.root.pos = [r3(down.root.pos[0] + (top.root.pos[0] - down.root.pos[0]) * u), r3(down.root.pos[1] + (top.root.pos[1] - down.root.pos[1]) * u), 0];
  return finish(BP.solve(q, ['root.pos.0', 'root.pos.1'], [sphere, legReach], contacts).pose);
}
const PEL = W0.pelvis.p[1];
function breath(dy) { const q = clone(top); return finish(BP.solve(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [sphere, legReach, (W) => [(W.pelvis.p[1] - PEL - dy) * 3]], contacts).pose); }
const poses = { down: finish(down), u1: between(ease(0.25)), u2: between(0.5), u3: between(ease(0.75)), top, inhale: breath(-0.6), exhale: breath(0.3) };
const keyframes = [{ t: 0, pose: 'down' }, { t: 1.0, pose: 'down' }, { t: 1.3, pose: 'u1' }, { t: 1.6, pose: 'u2' }, { t: 1.9, pose: 'u3' }, { t: 2.2, pose: 'top' },
  { t: 3.7, pose: 'inhale' }, { t: 5.2, pose: 'exhale' }, { t: 6.7, pose: 'inhale' }, { t: 8.2, pose: 'top' }, { t: 8.5, pose: 'u3' }, { t: 8.8, pose: 'u2' }, { t: 9.1, pose: 'u1' }, { t: 9.4, pose: 'down' }, { t: 10.0, pose: 'down' }];
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wd = L.fk(poses.down, contacts), Wt = L.fk(top, contacts), set = H.setKin(ex), deg = (v) => `≈${Math.round(v)}°`;
set('Body line', 'setup', `Hips on the mat (${deg(BP.bodyLine(Wd))} bend at the hips)`); set('Body line', 'peak', `${deg(BP.bodyLine(Wt))} off straight (shoulder-hip-ankle)`);
set('Hip flexion', 'setup', deg(poses.down.ch.hip_r.flex)); set('Hip flexion', 'peak', deg(top.ch.hip_r.flex));
set('Forearms', 'setup', `Elbows under the shoulders, ${Math.round(2 * E.r[2])} cm apart`); set('Forearms', 'peak', `Unchanged; elbow ${deg(P.elbowAngle(Wt, 'r'))}`);
set('Tempo', 'setup', '1 s propped'); set('Tempo', 'peak', '1.2 s lift, 6 s hold, 1.2 s lower');

X.fitMeasure(ex, 'hipFlexion', 3);
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] })));
console.log(`Reverse Plank on Elbows: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} top ${JSON.stringify(top.root)} hip ${top.ch.hip_r.flex} down hip ${poses.down.ch.hip_r.flex} butt ${r1(butt(Wd))} elbow ${r1(P.elbowAngle(Wt, 'r'))} sh ${JSON.stringify(top.ch.shoulder_r)}`);
X.finishChecks(ex, 'reverse-plank-on-elbows', { slide: sw.slide, floor: sw.floor });
if (sw.drift > 0.3) { console.error('FAIL: elbow drifts'); process.exitCode = 1; }
