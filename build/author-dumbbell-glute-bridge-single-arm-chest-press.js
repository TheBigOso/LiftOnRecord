// Dumbbell Glute Bridge Single Arm Chest Press.
// Supine on a mat, knees bent, feet flat and hip width (planted leg contacts); one dumbbell in the right
// hand at the chest with the back of the upper arm on the floor (elbow about 45 degrees from the trunk, forearm vertical,
// palm toward the feet); the free left arm rests on the floor about 40 degrees out from the side (planted hand contact).
// Drive the hips up into a glute bridge until knees, hips and shoulders form one line; hold the bridge and press the
// dumbbell up over the shoulder, pause, lower until the upper arm touches the floor, then lower the hips. Authored right.
// The contralateral version (author-dumbbell-contralateral-glute-bridge-single-arm-chest-press.js) bridges on the left
// foot with the right leg held straight, in line with the left thigh. Body and press path as the two-arm glute bridge chest
// press (author-dumbbell-glute-bridge-chest-press.js: glute bridge roll, floor press path in the trunk frame).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b3-chest');
const B = require('./families/b4-floorpush');
const G = require('./families/b6-03');
const CA = require('./families/core-a');
const M = require('./families/b7-13');
const UB = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'traps_r'), H.bottomOf(W, 'traps_l'));

function build(meta, { contra = false } = {}) {
  const lie = H.lieBase();
  const W0 = L.fk(lie), SX = W0.shoulder_r.p[0], P0 = lie.root.rot.pitch, L5 = lie.ch.spine_l5.flex;
  function trunk(dP, l5) {
    const p = clone(lie); p.root.rot.pitch = r1(P0 + dP); p.ch.spine_l5.flex = r1(l5);
    return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.neck_c7.flex', 'ch.head_c1.flex'], [
      (W) => [(UB(W) - 0.2) * 2, Math.min(0, H.bottomOf(W, 'neck') - 0.5) * 6, Math.min(0, UB(W)) * 6, Math.min(0, H.bottomOf(W, 'buttock_r') - 0.1) * 4, Math.min(0, H.bottomOf(W, 'hair') - 0.3) * 6, Math.min(0, H.bottomOf(W, 'thigh_l') - 0.05) * 8, (W.shoulder_r.p[0] - SX) * 2],
      (W, q) => [(q.ch.head_c1.flex - q.ch.neck_c7.flex * 0.5) * 0.3, (q.ch.neck_c7.flex - (-22 + dP * 0.6)) * 0.1, Math.max(0, q.ch.neck_c7.flex - 39) * 3, Math.max(0, q.ch.head_c1.flex - 29) * 3, Math.max(0, -27 - q.ch.neck_c7.flex) * 3, Math.max(0, -27 - q.ch.head_c1.flex) * 3]], { iters: 400 }).pose;
  }
  const l5At = (f) => L5 + (0 - L5) * f;
  const sagBelow = (W) => { const a = W.shoulder_l.p, k = W.knee_l.p, h = W.hip_l.p, d = V.norm([k[0] - a[0], k[1] - a[1], 0]); return -((h[0] - a[0]) * -d[1] + (h[1] - a[1]) * d[0]); };
  const Z_FOOT = contra ? 7 : 10, legs = contra ? ['l'] : ['r', 'l'];
  const legCs = [H.legC('r', { pole: [0.15, 1, 0.04] }), H.legC('l', { pole: [0.15, 1, -0.04] })].filter((c) => legs.includes(c.id.slice(-1)));
  const hc = CA.handContacts().find((c) => c.id === 'arm_l');
  const contacts = [...legCs, hc];
  const withFeet = (p, ax) => { const q = clone(p); q.ik = {}; for (const s of legs) q.ik[`leg_${s}`] = { target: [ax, L.ANKLE_H, s === 'r' ? Z_FOOT : -Z_FOOT], weight: 1 }; return q; };
  // free right leg (contralateral version): straight, in line with the left thigh
  const freeLeg = (q) => { if (!contra) return q; const W = L.fk(q, contacts), th = V.sub(W.knee_l.p, W.hip_l.p), ang = Math.atan2(th[1], th[0]) / L.R.DEG; q.ch.hip_r = { flex: r1(q.ch.hip_l.flex), abd: 2, rot: 0 }; q.ch.knee_r = { flex: 3 }; q.ch.ankle_r = { dorsi: -15 }; return q; };
  const kneeS = legs.includes('r') ? 'r' : 'l';
  function topFor(ax) { let lo = 5, hi = 70; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(withFeet(trunk(m, l5At(1)), ax), legCs); if (sagBelow(W) > 0) lo = m; else hi = m; } return r1((lo + hi) / 2); }
  let a = 30, b = 60, AX = 45, DP_TOP = 0;
  for (let i = 0; i < 25; i++) { AX = (a + b) / 2; DP_TOP = topFor(AX); const W = L.fk(withFeet(trunk(DP_TOP, l5At(1)), AX), legCs); if (H.kneeOf(W, kneeS) > 90) a = AX; else b = AX; }
  AX = r1(AX); DP_TOP = topFor(AX);
  // left hand target: on the floor, about 40 degrees out from the side (from the lying pose; the shoulders barely move)
  const tg = CA.handTargets(lie, { abd: 40, flex: 12, wristY: 2.6 }).l;
  function body(f) {
    let p = withFeet(trunk(DP_TOP * f, l5At(f)), AX);
    p.ch.sc_r = clone(C.SC); p.ch.sc_l = clone(C.SC);
    for (const s of legs) p = H.fitLeg(p, s, legCs.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target);
    p = freeLeg(p);
    p = CA.fitArm(p, 'l', tg, [hc]); p.ik = Object.assign(p.ik || {}, { arm_l: { target: tg, weight: 1 } });
    return p;
  }
  const FLARE = 45, TOP = [0.02, 1, 0.02];
  const axOf = (p) => V.scale(C.trunkFrame(L.fk(p, contacts)).w, -1);
  const armMinYR = (W) => { const id = ['upperarm_r', 'forearm_r', 'elbow_r'].filter((s) => L.rig.shapes.find((x) => x.id === s)); return Math.min(...id.map((s) => H.bottomOf(W, s))); };
  const dipFor = (p) => r1(B.bisect((dip) => armMinYR(L.fk(C.pressPath(p, { flare: FLARE, dip, topDir: TOP, ax: axOf(p), n: 1 })[0].pose, contacts)) - 0.05, 0, 65));
  const fin = (q, src) => { const o = C.strip(q); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) o.ch[j] = clone(src.ch[j]); return G.posElev(o); };
  const bottomArms = (p) => { const dip = dipFor(p); return { pose: fin(C.pressPath(p, { flare: FLARE, dip, topDir: TOP, ax: axOf(p), n: 1 })[0].pose, p), dip }; };
  const poses = {}, dips = {};
  for (const [n, f] of [['lie', 0], ['u25', 0.25], ['u50', 0.5], ['u75', 0.75]]) { const r = bottomArms(body(f)); poses[n] = r.pose; dips[n] = r.dip; }
  const top = body(1), DIP = dipFor(top);
  C.pressPath(top, { flare: FLARE, dip: DIP, topDir: TOP, ax: axOf(top), n: 6 }).forEach((k, i) => { poses[`p${i}`] = fin(k.pose, top); });
  poses.pHold = clone(poses.p6); poses.pHold.ch.elbow_r.flex = r1(poses.p6.ch.elbow_r.flex + 2);
  const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.15, pose: 'u25' }, { t: 1.5, pose: 'u50' }, { t: 1.8, pose: 'u75' }, { t: 2.1, pose: 'p0' }, { t: 2.4, pose: 'p0' }];
  for (let i = 1; i <= 6; i++) keyframes.push({ t: +(2.4 + 1.1 * i / 6).toFixed(3), pose: `p${i}` });
  keyframes.push({ t: 3.85, pose: 'pHold' });
  for (let i = 5; i >= 0; i--) keyframes.push({ t: +(3.85 + 1.5 * (6 - i) / 6).toFixed(3), pose: `p${i}` });
  keyframes.push({ t: 5.65, pose: 'u75' }, { t: 6.0, pose: 'u50' }, { t: 6.35, pose: 'u25' }, { t: 6.7, pose: 'lie' }, { t: 7.2, pose: 'lie' });
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [{ id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }];
  const sw = B.floorSweep(ex, { grips: [{ side: 'r', grip: 'handle' }] });
  const lim = G.limits(ex);
  const rep = H.loopReport(ex, { planted: ex.checks.plantedContacts });
  const Wl = L.fk(poses.lie, contacts), Wt = L.fk(poses.p0, contacts), Wp = L.fk(poses.p6, contacts);
  const lineAt = (W) => { const xy = (v) => [v[0], v[1], 0]; return V.angle(xy(V.sub(W[`knee_${kneeS}`].p, W[`hip_${kneeS}`].p)), xy(V.sub(W[`shoulder_${kneeS}`].p, W[`hip_${kneeS}`].p))); };
  const set = G.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  set('Hip extension', 'setup', `Hip ${d(poses.lie.ch[`hip_${kneeS}`].flex)} flexed lying`); set('Hip extension', 'peak', `Hip ${d(poses.p0.ch[`hip_${kneeS}`].flex)} in the bridge (knee-hip-shoulder line ${d(lineAt(Wt))}), hips up ${r1(Wt.hip_l.p[1] - Wl.hip_l.p[1])} cm`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(Wl, kneeS))}${contra ? ' (left, planted); right leg straight' : ''}`); set('Knee flexion', 'peak', `${d(H.kneeOf(Wt, kneeS))} in the bridge`);
  set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wt))} with the upper arm on the floor`); set('Elbow flexion', 'peak', `${d(C.elbowFlexOf(Wp))} at the top (arm straight, not locked)`);
  set('Free arm', 'setup', 'Left arm on the floor about 40° out from the side, palm down'); set('Free arm', 'peak', 'Unchanged (hand planted)');
  set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.3 s bridge up, 0.3 s settle, 1.1 s press, 0.35 s hold, 1.5 s lower, 1.05 s hips down, 0.5 s rest');
  const travel = V.len(V.sub(Wt.pelvis.p, Wl.pelvis.p));
  ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
  console.log(`${meta.exercise.name}: feet x ${AX}, roll ${DP_TOP}°, dips ${JSON.stringify(dips)} wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)}\n  ${JSON.stringify(rep)} limits ${JSON.stringify(lim)} travel ${r1(travel)}`);
  if (sw.slide > 0.05 || rep.slide > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
  if (sw.floor < -0.5 || sw.dbFloor < 0 || sw.dbBody > 0.5) { console.error('FAIL: floor or dumbbell collision'); process.exitCode = 1; }
  if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
  return ex;
}
function spec(contra) {
  return {
    id: contra ? 'dumbbell-contralateral-glute-bridge-single-arm-chest-press' : 'dumbbell-glute-bridge-single-arm-chest-press',
    name: contra ? 'Dumbbell Contralateral Glute Bridge Single Arm Chest Press' : 'Dumbbell Glute Bridge Single Arm Chest Press',
    url: contra ? '' : '',
    aliases: contra ? ['Single-leg glute bridge with opposite-arm dumbbell press', 'Contralateral bridge floor press'] : ['Glute bridge one-arm dumbbell floor press', 'Bridge single-arm chest press'],
    bodyPart: 'Chest (pectoralis major)', secondary: ['Hips (glutes)', 'Upper arms (triceps)', 'Core (obliques)'], equipment: ['Dumbbell', 'Mat'],
    difficulty: contra ? 'Advanced' : 'Intermediate', mechanics: 'Compound (shoulder and elbow, with a hip extension hold)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
    muscles: { target: ['pec_r', 'triceps_r', contra ? 'glute_max_l' : 'glute_max*'], synergist: ['ant_deltoid_r', contra ? 'hamstrings_l' : 'hamstrings*', 'serratus_r'], stabilizer: ['obliques*', 'core', 'spinal_extensors*', ...(contra ? ['hip_flexors_r'] : []), 'infraspinatus_r'] },
    notes: {
      pec_r: 'Presses the dumbbell up from the floor; the floor stops the elbow at about the back line, so the press starts with the upper arm level with the trunk.',
      triceps_r: 'Straightens the elbow; it does much of the work in a floor press (clinical opinion).',
      glute_max_r: 'Holds the hips up in the bridge.', glute_max_l: contra ? 'Holds the hips up on one leg; single-leg bridges raise gluteus maximus activity versus the two-leg bridge (Lehecka 2017).' : 'Holds the hips up in the bridge.',
      ant_deltoid_r: 'Helps press the arm up.', hamstrings_r: 'Help hold the bridge.', hamstrings_l: 'Help hold the bridge.', serratus_r: 'Moves the shoulder blade as the arm reaches up.',
      obliques_r: 'Stop the pelvis and trunk rotating with the one-sided load.', obliques_l: 'Stop the pelvis and trunk rotating with the one-sided load.',
      core: contra ? 'Resists the diagonal twist of pressing with one arm while bridging on the opposite leg.' : 'Resists the twist of pressing with one arm.',
      spinal_extensors_r: 'Hold the bridge line.', spinal_extensors_l: 'Hold the bridge line.', hip_flexors_r: 'Hold the free right leg up, straight and in line.', infraspinatus_r: 'Rotator cuff: keeps the shoulder centred.',
    },
    breathing: ['Breathe out as you bridge, then again as you press; breathe in as you lower.', 'About 1.3 s up, 1.1 s press, 1.5 s down'],
    rx: ['2-3 per side', contra ? '6-10' : '8-12', 'Controlled; hold the bridge through the press', '1-2 times a week', contra ? 'Add reps, then weight' : 'Add reps, then weight; contralateral single-leg version'],
    phases: [['setup', 'Lying, dumbbell at the chest', 0, 0.8, 'inhale', 0.3, contra ? 'Lie on your back, left foot flat, right leg straight and lifted in line with the left thigh. Dumbbell at the right side of the chest, upper arm on the floor; left arm on the floor out to the side.' : 'Lie on your back, knees bent, feet flat. Dumbbell at the right side of the chest, upper arm on the floor; left arm on the floor out to the side.'],
      ['bridge', 'Bridge up', 0.8, 2.4, 'exhale', 0.8, contra ? 'Drive through the left heel and lift the hips until knee, hips and shoulders are in line; right leg stays straight and level.' : 'Drive through the heels and lift the hips until knees, hips and shoulders are in line.'],
      ['press', 'Press', 2.4, 3.85, 'exhale', 1, 'Hold the bridge and press the dumbbell straight up over the shoulder; hips stay level.'],
      ['lower', 'Lower the dumbbell', 3.85, 5.35, 'inhale', 0.75, 'Lower until the upper arm touches the floor, hips still up.'],
      ['down', 'Hips down', 5.35, 7.2, 'inhale', 0.3, 'Lower the hips to the mat and repeat; switch sides after the set.']],
    mistakes: [['Hips dropping or tilting as you press', contra ? 'Squeeze the left glute; keep the pelvis level, the right leg in line.' : 'Squeeze the glutes and keep both hips level.'],
      ['Arching the low back instead of extending the hips', 'Ribs down; the lift comes from the glutes.'],
      ['Elbow flared out wide', 'Keep it about 45 degrees from the body.']],
    kin: [['Hip extension', contra ? 'Knee, hip and shoulder in one line; single-leg bridges raise gluteus maximus activity' : 'Knees, hips and shoulders in one line at the top (clinical opinion)', contra ? ['lehecka2017'] : []],
      ['Knee flexion', 'About 90 degrees on the planted leg in the bridge (clinical opinion)'],
      ['Elbow flexion', 'Upper arm on the floor at the bottom, arm straight but not locked at the top (clinical opinion)'],
      ['Free arm', 'Resting on the floor out to the side (clinical opinion)'],
      ['Tempo', 'Controlled; the bridge is held through the whole press (clinical opinion)']],
    sources: ['lehecka2017', 'saeterbakken2012'],
    safety: { cautions: ['Lower the dumbbell to the floor beside you, not over the face, before lowering the hips at the end of the set.', 'Stop if the low back or hamstring cramps; reset with both feet down.'],
      modify: [contra ? 'Both feet down (glute bridge single-arm press).' : 'Hips down: plain single-arm floor press.'], regressions: ['Single-arm dumbbell floor press.', 'Glute bridge hold.'],
      progressions: [contra ? 'Pause 2 s at the top of each press.' : 'Contralateral version: bridge on the opposite leg.'] },
    camera: 'side', planted: contra ? ['leg_l', 'arm_l'] : ['leg_r', 'leg_l', 'arm_l'],
    guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 2.4, to: 3.85, label: 'Press up over the shoulder' }],
  };
}
module.exports = { build, spec };
if (require.main === module) build(M.meta(spec(false)), { contra: false });
