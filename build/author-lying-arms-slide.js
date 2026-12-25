// Lying Arms Slide:
// lying on the back on a mat, knees bent, feet flat (planted), low back relaxed on the floor. The arms rest on the floor in a
// "W" (upper arms out from the sides below shoulder level, elbows bent about 90 degrees, backs of the hands on the floor
// beside the head) and slide along the floor overhead into a "Y" with nearly straight arms, then slide back down to the W,
// keeping the elbows and hands in contact with the floor. Two reps per loop. Bilateral. Supine base from b4-core2 / core-a;
// arm keys solved with b3-shoulders.solveArm onto elbow and wrist targets on the floor plane (re-levelled so the arm shapes
// rest just on the mat).
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const M = require('./families/b4-core2');
const CA = require('./families/core-a');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-30');
const ID = 'lying-arms-slide';

const meta = B.meta({
  id: ID, name: 'Lying Arms Slide', aliases: ['Supine floor slide', 'Floor angels', 'Lying W to Y slide'],
  bodyPart: 'Shoulders (rotator cuff, scapular muscles)', secondary: ['Upper back (lower and middle trapezius)'], equipment: ['Body weight', 'Mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder elevation with external rotation, scapular upward rotation; unloaded)', plane: 'Frontal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['rhomboids_midtrap*', 'infraspinatus*', 'serratus*'], synergist: ['lat_deltoid*', 'post_deltoid*', 'upper_traps*'], stabilizer: ['core', 'triceps*'], lengthened: ['pec*', 'lats*'] },
  notes: { 'rhomboids_midtrap*': 'Middle and lower trapezius keep the shoulder blades down and back as the arms slide overhead (clinical opinion; Ekstrom 2003 for trapezius exercises).', 'infraspinatus*': 'The cuff holds the arms turned out so the backs of the hands stay on the floor (clinical opinion).', 'serratus*': 'Serratus anterior rotates the shoulder blades upward as the arms reach overhead (clinical opinion).', 'pec*': 'The chest and lats lengthen as the arms slide up (clinical opinion).' },
  breathing: ['Breathe out as the arms slide up, breathe in as they slide down.', 'About 1.5 s up, 1.5 s down'],
  rx: ['2', '8-12', 'Slow, about 1.5 s each way', 'Daily or as a warm-up', 'Slower slides and a short hold at the top, then the standing wall slide'],
  phases: [
    ['setup', 'Arms in a W', 0, 0.6, 'natural', 0.2, 'Lie on the back, knees bent, feet flat; arms on the floor in a W, elbows bent about 90 degrees.'],
    ['up', 'Slide up to a Y', 0.6, 2.1, 'exhale', 1, 'Slide the arms up along the floor into a Y, keeping the elbows and backs of the hands down.'],
    ['down', 'Slide back to the W', 2.1, 3.6, 'inhale', 0.6, 'Slide back down to the W, drawing the elbows toward the ribs.'],
    ['rep2', 'Second rep', 3.6, 6.6, 'natural', 0.8, 'Repeat: up to the Y and back to the W.'],
    ['reset', 'Reset', 6.6, 7.2, 'natural', 0.2, 'Relax the arms in the W and repeat.'],
  ],
  mistakes: [['Arching the low back as the arms go overhead', 'Keep the ribs down and the low back relaxed on the floor; stop the slide earlier.'], ['Elbows or hands lifting off the floor', 'Slide only as far as they stay down.'], ['Shrugging toward the ears', 'Let the shoulder blades glide, neck long.'], ['Rushing', 'Slow, smooth slides.']],
  kin: [['Shoulder elevation', 'From the W (upper arms below shoulder level) to a Y overhead (clinical opinion)', []], ['Elbow flexion', 'About 90 degrees in the W to nearly straight in the Y (clinical opinion)', []], ['Floor contact', 'Elbows and hands stay on the floor (clinical opinion)', []], ['Trunk', 'Low back relaxed on the floor, ribs down (clinical opinion)', []], ['Tempo', 'About 1.5 s each way (clinical opinion)', []]],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Pinching at the front or top of the shoulder: slide only to the comfortable range.', 'Tingling in the hands: stop and reduce the range.'], modify: ['Pillow under the head if the neck is uncomfortable.'], regressions: ['Smaller slide.', 'One arm at a time.'], progressions: ['Hold the Y for 3 s.', 'Standing wall slide.'] },
  camera: 'top', cameraOver: { top: { yaw: 90, pitch: 62, label: 'Top' }, threeQuarter: { yaw: 40, pitch: 30, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 80] }],
});

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const Fp = CA.plantFeet(lie0, 90);
const base = clone(Fp.pose), contacts = Fp.contacts;
base.ch.sc_r = { protract: 0, elevate: 0 }; base.ch.sc_l = { protract: 0, elevate: 0 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const D2R = Math.PI / 180;
const ARM_IDS = ['upperarm_r', 'biceps_r', 'forearm_r', 'hand_r'];
// A: upper arm angle from the feet direction (+X) in the floor plane; EL: elbow flexion; the forearm turns toward the head
function key(A, EL, sc, guess) {
  const ps = clone(base); ps.ch.sc_r = clone(sc); const S = L.fk(ps, contacts).shoulder_r.p;
  let ey = S[1] - 1, wy = S[1] - 1, q = null;
  for (let it = 0; it < 5; it++) {
    const h = Math.max(-0.95, Math.min(0.95, (ey - S[1]) / L.UA)), k = Math.sqrt(1 - h * h);
    const E = V.add(S, V.scale([Math.cos(A * D2R) * k, h, Math.sin(A * D2R) * k], L.UA));
    const fa = (A + EL) * D2R, hf = Math.max(-0.95, Math.min(0.95, (wy - E[1]) / L.FA)), kf = Math.sqrt(1 - hf * hf);
    const Wt = V.add(E, V.scale([Math.cos(fa) * kf, hf, Math.sin(fa) * kf], L.FA - 0.3));
    const p = clone(base); p.ch.sc_r = clone(sc);
    q = F.solveArm(p, { wrist: Wt, elbow: E, wElbow: 3, palm: [0, 1, 0.3], wPalm: 0.5, guess });
    const W = L.fk(q, contacts);
    const lowE = Math.min(CA.bottomOf(W, 'upperarm_r'), CA.bottomOf(W, 'biceps_r')), lowW = Math.min(CA.bottomOf(W, 'forearm_r'), CA.bottomOf(W, 'hand_r'));
    ey -= lowE - 0.4; wy -= lowW - 0.4;
  }
  const err = q.__err; delete q.__err; delete q.__cost; B.mirrorArm(q);
  q.__e = err; return q;
}
const G0 = { plane: 0, elev: 70, axial: -90, flex: 90, pron: 0 };
const poses = {}; let g = G0;
const SEQ = [['w', 62, 95, [-4, -6]], ['m1', 85, 70, [-2, 0]], ['m2', 110, 42, [0, 8]], ['m3', 130, 22, [2, 14]], ['y', 145, 10, [4, 18]]];
const errs = {};
for (const [n, A, EL, sc] of SEQ) { const q = key(A, EL, { protract: sc[0], elevate: sc[1] }, g); errs[n] = q.__e; delete q.__e; poses[n] = q; g = { plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, flex: q.ch.elbow_r.flex, pron: q.ch.wrist_r.pron }; }
// unwrap axial / pron along the sequence
for (const c of [['shoulder_r', 'axial'], ['wrist_r', 'pron'], ['shoulder_r', 'plane']]) for (let i = 1; i < SEQ.length; i++) { const a = poses[SEQ[i - 1][0]].ch[c[0]][c[1]], q = poses[SEQ[i][0]]; let x = q.ch[c[0]][c[1]]; while (x - a > 180) x -= 360; while (x - a < -180) x += 360; q.ch[c[0]][c[1]] = r1(x); B.mirrorArm(q); }
const up = [0.6, 0.95, 1.3, 1.7, 2.1], dn = [2.1, 2.5, 2.9, 3.25, 3.6];
const names = SEQ.map((s) => s[0]);
const kf = [[0, 'w']];
for (const off of [0, 3.0]) { up.forEach((t, i) => kf.push([+(t + off).toFixed(2), names[i]])); kf.push([+(2.3 + off).toFixed(2), 'y']); dn.slice(1).forEach((t, i) => kf.push([+(t + 0.2 + off).toFixed(2), names[3 - i]])); }
kf.push([7.2, 'w']);
const keyframes = kf.filter((k, i, a) => i === 0 || k[0] > a[i - 1][0]).map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
let armLow = 1e9, armHigh = -1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const id of ARM_IDS) { const b = CA.bottomOf(W, id); armLow = Math.min(armLow, b); } armHigh = Math.max(armHigh, Math.min(CA.bottomOf(W, 'forearm_r'), CA.bottomOf(W, 'hand_r'))); } });
const Ww = L.fk(poses.w, contacts), Wy = L.fk(poses.y, contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const set = H.setKin(ex);
set('Shoulder elevation', 'setup', `W: upper arm ${B.deg(humElev(Ww))} from the trunk`); set('Shoulder elevation', 'peak', `Y: ${B.deg(humElev(Wy))} from the trunk`);
set('Elbow flexion', 'setup', B.deg(elb(Ww))); set('Elbow flexion', 'peak', B.deg(elb(Wy)));
set('Floor contact', 'setup', 'Upper arm, forearm and hand on the mat'); set('Floor contact', 'peak', `Arm shapes stay within ${r1(armLow)} to ${r1(armHigh)} cm of the floor`);
set('Trunk', 'setup', 'Supine, knees bent, feet planted'); set('Trunk', 'peak', 'Unchanged (pelvis still)');
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.5 s up, 0.2 s at the top, 1.5 s down; two reps');
B.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errs, armLow: r1(armLow), armHigh: r1(armHigh), slide: rep.slide, floor: rep.floor, jump: B.jumps(ex), lim: B.limits(poses), w: poses.w.ch.shoulder_r, y: poses.y.ch.shoulder_r })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', armHigh > 3 && 'hands off the floor', B.limits(poses).length && 'limits']);
