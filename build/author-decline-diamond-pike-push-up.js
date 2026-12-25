// Decline Diamond Pike Push-up:
// balls of the feet on a 45 cm bench, hips high so the body forms an inverted V over the hands, hands together on the
// floor in a diamond (thumbs and index fingers touching, fingers turned in about 40 degrees). Bend the elbows back and
// lower the top of the head toward the floor a little in front of the hands, then press back up. Bilateral. Built from
// author-pike-push-up.js (root x / y / pitch solve per key, straight legs, head height on the way down) with the feet
// raised on a bench and the hands of author-diamond-push-up.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const B = require('./families/b4-floorpush');
const Hh = require('./families/hips');
const X = require('./families/b6-14');
const HB = require('./families/b8-59');

const meta = HB.meta({
  id: 'decline-diamond-pike-push-up', name: 'Decline Diamond Pike Push-up', url: '',
  aliases: ['Feet-elevated diamond pike push-up', 'Elevated pike push-up, diamond hands', 'Decline close-hand pike press'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper chest', 'Core'], equipment: ['Body weight', 'Flat bench'], difficulty: 'Advanced',
  mechanics: 'Compound (shoulder and elbow, vertical press pattern)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'triceps*', 'lat_deltoid*'], synergist: ['pec*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'infraspinatus*', 'quads*', 'hamstrings*'] },
  notes: { ant_deltoid: 'Main mover: with the feet raised the press is close to vertical, like an overhead press (clinical opinion; Saeterbakken 2013 for vertical-press activity).', triceps: 'The diamond hands keep the elbows close and load the triceps more (clinical opinion; Intziegianni 2026 for diamond hands).', serratus: 'Holds the shoulder blades up and around the rib cage at the top.' },
  breathing: ['Inhale as you lower, exhale as you press up.', 'About 1.9 s down, short pause, about 1.1 s up'],
  rx: ['3', '4-10 (stop 1-2 reps before form breaks)', '2-0-1-0', '2 times a week', 'Higher box, then a wall handstand push-up'],
  phases: [['setup', 'Inverted V, feet on the bench', 0, 0.8, 'natural', 0.3, 'Balls of the feet on the bench, hips high over the hands, hands together in a diamond, arms straight.'],
    ['lower', 'Lower', 0.8, 2.7, 'inhale', 0.7, 'Bend the elbows back and lower the top of the head toward the floor just in front of the hands.'],
    ['bottom', 'Head near the floor', 2.7, 3.0, 'hold', 0.75, 'Head and hands form a small triangle; hips stay high.'],
    ['press', 'Press up', 3.0, 4.1, 'exhale', 1, 'Press the floor away until the arms are straight, pushing the hips back up.'],
    ['reset', 'Reset at the top', 4.1, 5.0, 'natural', 0.3, 'Arms straight, shoulders pushed up toward the ears; repeat.']],
  mistakes: [['Hips dropping into a push-up', 'Keep the hips stacked high over the hands.'], ['Head lowering straight onto the hands', 'Aim the head a little in front of the hands.'], ['Elbows flaring wide', 'Keep the elbows travelling back close to the sides.'], ['Feet slipping off the bench', 'Use a stable bench, toes tucked on its top.']],
  kin: [['Hip angle (trunk to legs)', 'Hips flexed so the body forms an inverted V (clinical opinion)', []], ['Elbow flexion', 'Arms straight but not locked at the top; about 90 degrees or more at the bottom (clinical opinion)', []],
    ['Trunk angle', 'Trunk steep so the press is close to vertical (clinical opinion; Saeterbakken 2013)', ['saeterbakken2013']], ['Head position at the bottom', 'Top of the head a few cm above the floor, slightly in front of the hands (clinical opinion)', []],
    ['Hand width', 'Thumbs and index fingers touching (Intziegianni 2026 for diamond hands)', ['intziegianni2026']], ['Tempo', 'Controlled: about 2 s down and 1 s up (clinical opinion)', []]],
  sources: ['saeterbakken2013', 'intziegianni2026'],
  safety: { cautions: ['Shoulder pain overhead: go back to the floor pike push-up.', 'Wrist pain: the turned-in hands load the wrists; widen the hands slightly.', 'Use a bench or box that cannot slide or tip.'], modify: ['Lower box.'], regressions: ['Pike push-up on the floor.', 'Decline pike push-up with normal hands.'], progressions: ['Higher box.', 'Wall handstand push-up.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'headPath', kind: 'path', joint: 'head_c1', from: 0.8, to: 2.7, label: 'Head lowers in front of the hands' }],
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'hipFlexion',
});
const H = { module_: (m, c, p, k) => HB.assemble(m, { contacts: c, poses: p, keyframes: k, props: PROPS }), loopReport: Hh.loopReport, setKin: (ex) => (pfx, f, v) => HB.setKin(ex, pfx, f, v), qArr: Hh.qArr, footQ: Hh.footQ };
const HAND_X = 0, HAND_Z = 12.5, YAW = 40, BENCH_H = 45;   // wrists about under the shoulder joints in width (|z| 18.9): hands shoulder width
const BALL_X = -74;              // balls of the feet (floor contact) behind the hands
const HEEL = 52;                 // heel raised (deg of foot pitch)
const HEAD_BOT = 5;              // bottom: lowest head shape this far above the floor
const HEAD_AHEAD = 12;           // ... and this far in front of the wrists (head and hands form a triangle)
const FOOT_Z = 9;
const TOP_ELBOW = 6, ALIGN = +(process.env.ALIGN ?? 25); // top: rig arm straight but not locked (elbow TOP_ELBOW deg), palms on the floor, trunk-to-arm angle ALIGN
const LEG_D = B.legLen(6);
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.3, 0.8], handRot: X.handYaw('r', YAW) }), Object.assign(L.handContact('l'), { pole: [-1, 0.3, -0.8], handRot: X.handYaw('l', YAW) }), L.legContact('r'), L.legContact('l')];
const WR = [HAND_X, B.PALM, HAND_Z], WL = [HAND_X, B.PALM, -HAND_Z];
const P0 = clone(L.POSES.plank().pose);
P0.ch.hip_r = { flex: 90, abd: 0, rot: 0 }; P0.ch.hip_l = { flex: 90, abd: 0, rot: 0 }; P0.ch.knee_r = { flex: 5 }; P0.ch.knee_l = { flex: 5 };
// Ankle target for a world-fixed heel-up foot whose lowest point (ball) rests on the floor at BALL_X
function heelUp(s, z) {
  const rot = H.qArr(H.footQ(HEEL, 0)), A0 = [0, 0, z];
  const lp = B.lowPoint(R.shapeWorld({ [`ankle_${s}`]: { p: A0, q: rot } }, B.shapeOf(`foot_${s}`)));
  return { target: [r1(BALL_X - lp[0]), +(BENCH_H + 0.05 - lp[1]).toFixed(2), z], handRot: rot };
}
const hr = { r: heelUp('r', FOOT_Z), l: heelUp('l', -FOOT_Z) };
contacts[2].handRot = hr.r.handRot; contacts[3].handRot = hr.l.handRot; contacts[2].pole = [1, 0.2, 0.1]; contacts[3].pole = [1, 0.2, -0.1];
const AR = hr.r.target, AL = hr.l.target;
const headLow = (W) => { let best = null; for (const id of ['hair', 'head', 'nose', 'jaw']) { const g = R.shapeWorld(W, B.shapeOf(id)), p = B.lowPoint(g); if (!best || p[1] < best[1]) best = p; } return best; };
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
function setUpper(p, u) { // u: 0 top .. 1 bottom
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  const nf = -4 - 8 * u; p.ch.neck_c7 = { rot: 0, flex: r1(nf * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nf * 0.5) }; // look a little forward as the head nears the floor
  p.ch.sc_r = { protract: r1(4 - 4 * u), elevate: r1(6 - 4 * u) }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
}
function solve(objs, u, guess) {
  const p = setUpper(clone(guess || P0), u);
  if (!guess) { p.root.pos = [-30, 100, 0]; p.root.rot = { pitch: -150 }; }
  const legs = (W) => [(B.dist(W.hip_r.p, AR) - LEG_D) * 4, (B.dist(W.hip_l.p, AL) - LEG_D) * 4];
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legs, ...objs], { iters: 500 });
  let q = s.pose;
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AR.slice(), weight: 1 }, leg_l: { target: AL.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
  q.__cost = s.cost;
  return q;
}
// Top: straight arms and the trunk in line with them (shoulders open)
const top = solve([(W) => [(B.dist(W.shoulder_r.p, WR) - L.reach(TOP_ELBOW)) * 4], (W) => [(V.angle(trunk(W), V.sub(WR, W.shoulder_r.p)) - ALIGN) * 0.5]], 0);
const Wt = L.fk(top, contacts), h0 = headLow(Wt);
const keyAt = (u, prev) => solve([(W) => { const h = headLow(W); return [(h[1] - (h0[1] + (HEAD_BOT - h0[1]) * u)) * 3, (h[0] - (h0[0] + (HAND_X + HEAD_AHEAD - h0[0]) * u)) * 1]; }], u, prev);
const ease = (f) => f * f * (3 - 2 * f);
const ph = meta.timeline.phases, Th = ph[0].end, Tb = ph[1].end, Tp = ph[2].end, Tr = ph[3].end, D = meta.timeline.duration;
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: Th, pose: 'top' }];
let prev = top; const N = 6;
for (let i = 1; i <= N; i++) { const q = keyAt(ease(i / N), prev); prev = q; const nm = i === N ? 'bottom' : `down${i}`; poses[nm] = q; keyframes.push({ t: +(Th + ((Tb - Th) * i) / N).toFixed(3), pose: nm }); }
poses.bottomHold = keyAt(0.985, poses.bottom); keyframes.push({ t: +((Tb + Tp) / 2).toFixed(3), pose: 'bottomHold' }, { t: Tp, pose: 'bottom' });
for (let i = 1; i < 4; i++) { const nm = `up${i}`; poses[nm] = keyAt(1 - ease(i / 4), poses.bottom); keyframes.push({ t: +(Tp + ((Tr - Tp) * i) / 4).toFixed(3), pose: nm }); }
keyframes.push({ t: Tr, pose: 'top' }, { t: D, pose: 'top' });
const costs = Object.entries(poses).map(([k, p]) => [k, +p.__cost.toFixed(4)]); for (const p of Object.values(poses)) delete p.__cost;

const EDGE = BALL_X + 3;   // the ball of the foot rests 3 cm inside the bench's far edge
const PROPS = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 61] }, { id: 'bench', kind: 'bench', center: [r1(EDGE - 15), 0, 0], size: [30, BENCH_H, 110] }];
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const Wb = L.fk(poses.bottom, contacts), hb = headLow(Wb);
const hipAng = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(V.scale(V.add(W.ankle_r.p, W.ankle_l.p), 0.5), V.scale(V.add(W.hip_r.p, W.hip_l.p), 0.5)));
const trunkH = (W) => { const t = trunk(W); return Math.atan2(-t[1], t[0]) / R.DEG; };
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip angle', 'setup', `${d(hipAng(Wt))} between trunk and legs`); set('Hip angle', 'peak', `${d(hipAng(Wb))} at the bottom (hips stay high)`);
set('Elbow flexion', 'setup', `${d(B.elbowFlexOf(Wt))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(B.elbowFlexOf(Wb))} at the bottom`);
set('Trunk angle', 'setup', `Trunk ${d(trunkH(Wt))} below horizontal (head down)`); set('Trunk angle', 'peak', `${d(trunkH(Wb))} at the bottom`);
set('Head position at the bottom', 'setup', `Head between the arms`); set('Head position at the bottom', 'peak', `Lowest head point ${r1(hb[1])} cm above the floor, ${r1(hb[0] - HAND_X)} cm in front of the wrists`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart, fingers turned in ${YAW}° (diamond); feet on a ${BENCH_H} cm bench, balls ${HAND_X - BALL_X} cm behind the hands`); set('Hand width', 'peak', 'Unchanged (hands and feet planted)');
set('Tempo', 'setup', `Top ${Th} s`); set('Tempo', 'peak', `${r1(Tb - Th)} s down, ${r1(Tp - Tb)} s pause, ${r1(Tr - Tp)} s up, ${r1(D - Tr)} s at the top`);
const swp = Hh.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
HB.finish(ex, meta, { pad: 4, extra: { costs, feet: AR, edge: EDGE, top: { hipAng: +hipAng(Wt).toFixed(0), trunk: +trunkH(Wt).toFixed(0) }, bottom: { hipAng: +hipAng(Wb).toFixed(0), elbow: +B.elbowFlexOf(Wb).toFixed(0), head: hb.map(r1) } } });
