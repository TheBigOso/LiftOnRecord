// Reverse plank. Reverse plank
// on a mat: hands flat on the mat a little outside and slightly toward the feet from the shoulders, fingers pointing
// toward the feet (planted), arms straight, heels on the mat (planted), hips lifted so the body is one straight line from
// the shoulders to the heels, face up. Held with steady breathing: on each breath the hips settle a few mm and are
// squeezed back up into line. Base solve and contacts from author-reverse-plank-leg-lift.js (no leg lift).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./families/b8-28-meta').derive('reverse-plank-leg-lift', {
  id: 'reverse-plank', name: 'Reverse plank', url: '',
  aliases: ['Reverse plank hold', 'Supine plank (straight arms)', 'Back plank'],
  ex: { bodyPart: 'Back (posterior chain) and glutes', difficulty: 'Beginner', mechanics: 'Isometric posterior chain hold (anti-sag)', secondaryBodyParts: ['Hips (glutes, hamstrings)', 'Shoulders (posterior deltoid)', 'Arms (triceps)'],
    breathing: { pattern: 'Breathe steadily through the hold; squeeze the glutes on each exhale.', cadence: 'About one breath every 3 s' },
    prescription: { sets: '2-3', reps: '1 hold per set', tempo: 'Hold 15-45 s', frequency: '2-3 times a week', progression: 'Longer holds, then the reverse plank leg lift' } },
  phases: [['Lift into the plank', 0.8, 'natural', 'Sit with straight legs, hands on the mat a little outside the shoulders, fingers toward the feet; lift the hips until the body is straight from the shoulders to the heels.'],
    ['Hold', 2.8, 'exhale', 'Squeeze the glutes and keep the hips up; chest open, shoulders down away from the ears.'],
    ['Hold', 2.8, 'exhale', 'Keep breathing; the line from the shoulders to the heels stays straight.'],
    ['Hold', 0.6, 'natural', 'Hold the reverse plank.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes and push the heels into the floor.'], ['Shoulders shrugging up to the ears', 'Push the floor away and draw the shoulders down.'], ['Head dropping back', 'Keep the neck long, eyes up and slightly forward.']],
  kin: [['Body line', 'Straight from the shoulders to the heels (clinical opinion)', [], 'Straight', 'Held; the hips settle under 1 cm on each breath'], ['Arms', 'Straight, hands under and a little outside the shoulders (clinical opinion)', [], 'Straight', 'Unchanged (hands planted)'], ['Tempo', 'Hold 15-45 s (clinical opinion)', [], '0.8 s set', 'Two 2.8 s breaths, 0.6 s hold']],
  mod: (m) => { m.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l']; m.guides = []; },
});

const DX = +(process.env.DX || 18), DZ = +(process.env.DZ || 14), ELB = 4;
let p = clone(C.lie({ kneeFlex: 0 }).pose); delete p.ik;
for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; p.ch[`sc_${s}`] = { protract: -6, elevate: -4 }; }
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
P.head(p, 12);
const ARM = L.reach(ELB);
const heel = (W) => C.minOf(W, ['foot_r', 'calf_r']);
const sol = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex'], [
  (W) => [(W.shoulder_r.p[1] - P.PALM - Math.sqrt(ARM * ARM - DX * DX - DZ * DZ)) * 2, (heel(W) - 0.2) * 3, (B.bodyLine(W) - 2) * 0.2],
  (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex]], { iters: 500 });
p = sol.pose; p.root.pos[1] = r1(p.root.pos[1]); p.root.rot.pitch = r1(p.root.rot.pitch); for (const s of ['r', 'l']) p.ch[`hip_${s}`].flex = r1(p.ch[`hip_${s}`].flex);
const W0 = L.fk(p);
const HT = { r: [r1(W0.shoulder_r.p[0] + DX), P.PALM, r1(W0.shoulder_r.p[2] + DZ)], l: [r1(W0.shoulder_l.p[0] + DX), P.PALM, r1(W0.shoulder_l.p[2] - DZ)] };
const AT = { r: W0.ankle_r.p.map(B.r3), l: W0.ankle_l.p.map(B.r3) };
const contacts = [Object.assign(L.handContact('r'), { pole: [0.4, 0.2, 1], handRot: P.qArr(L.handRotR) }), Object.assign(L.handContact('l'), { pole: [0.4, 0.2, -1], handRot: P.qArr(Q.mirrorZ(L.handRotR)) }),
  Object.assign(L.legContact('r'), { pole: [0.3, 1, 0.05], handRot: P.qArr(W0.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, 1, -0.05], handRot: P.qArr(W0.ankle_l.q) })];
p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: -40, elev: 70, axial: 60 }; p.ch[`elbow_${s}`] = { flex: ELB }; p.ch[`wrist_${s}`] = { pron: 0, flex: -60, dev: 0 }; }
let base = P.fitAll(p, contacts);
base = K.fitArmLim(K.fitArmLim(base, 'r', contacts), 'l', contacts); const fitCost = base.__fitCost; delete base.__fitCost;
const lineHip = base.ch.hip_r.flex;
const S0 = L.fk(base, contacts).shoulder_r.p, PY = L.fk(base, contacts).pelvis.p[1];
// breathing settle: the pelvis drops dy cm while the body pivots about the shoulders (arms stay straight on their hands)
const settle = (dy) => { let q = clone(base); delete q.ik; q = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [...V.sub(W.shoulder_r.p, S0).map((v) => v * 4), (W.pelvis.p[1] - PY - dy) * 4]], { iters: 300 }).pose; delete q.__cost; q.ik = clone(base.ik); let f = P.fitAll(q, contacts); f = K.fitArmLim(K.fitArmLim(f, 'r', contacts), 'l', contacts); delete f.__fitCost; return f; };
const poses = { hold: base, sag: settle(-0.8), lift: settle(0.3) };
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const br = (ph) => { const a = ph.start, d = ph.end - ph.start; return [['sag', a + d * 0.4], ['lift', a + d * 0.75], ['hold', ph.end]]; };
const keyframes = K.keysFrom([['hold', 0], ['hold', T.right.start], ...br(T.right), ...br(T.left), ['hold', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
let footMin = 1e9;
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 0 };
K.finish('reverse-plank', ex, { fns: { line: (W) => B.bodyLine(W, 'l'), elbow: (W) => P.elbowAngle(W, 'r'), butt: (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']) },
  extra: () => [footMin < -0.3 && 'lifting foot dips into the mat', fitCost > 0.05 && `arm fit off (${fitCost.toFixed(3)})`] });
console.log('  base', JSON.stringify(base.root), 'arm', JSON.stringify(base.ch.shoulder_r), base.ch.elbow_r.flex, JSON.stringify(base.ch.wrist_r), 'fitCost', fitCost.toFixed(4), 'line', r1(B.bodyLine(L.fk(base, contacts))));
