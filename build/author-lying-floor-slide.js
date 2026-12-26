// Lying Floor Slide: the
// floor version of the wall slide ("floor angel"). Supine on a mat, knees bent, feet flat, lower back gently pressed
// down. The arms rest on the mat in a W (elbows bent about 90 degrees, upper arms about 60 degrees out from the sides,
// backs of the hands down). Keeping the elbows and backs of the hands in contact with the mat, the arms slide up into a
// Y overhead until the elbows are nearly straight, then slide back down to the W, squeezing the shoulder blades down
// and back. Bilateral, body weight. Each key's upper arm is fitted so the elbow rests on the mat and the forearm so the
// hand rests on it (b7-23.js armKey).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');
const CA = require('./families/core-a');

const m = F.meta({
  id: 'lying-floor-slide', name: 'Lying Floor Slide', aliases: ['Floor angel', 'Supine floor slide', 'Floor wall slide', 'Lying snow angel (arms)'],
  bodyPart: 'Upper back (lower and middle trapezius) and shoulders', secondary: ['Rotator cuff', 'Serratus anterior'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (shoulder abduction with external rotation and scapular upward rotation, supine)', plane: 'Frontal', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'serratus*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'lats*'], stabilizer: ['core', 'upper_traps*'], lengthened: ['pec*', 'lats*'] },
  notes: { rhomboids_midtrap: 'Lower and middle trapezius draw the shoulder blades down and back as the arms slide down to the W.', serratus: 'Rotates the shoulder blades upward as the arms slide overhead.', infraspinatus: 'Keeps the forearms and backs of the hands down on the mat (external rotation).', lat_deltoid: 'Slides the arms up into the Y.', lats: 'Pull the arms back down to the W; stretched at the top.', core: 'Keeps the ribs down and the lower back from arching.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe in as the arms slide up, out as they slide down.', 'About 2 s each way'],
  rx: ['2-3', '8-12', 'About 2 s up, short hold, 2 s down', 'Daily to 4 times a week', 'Longer holds at the top, then the standing wall slide'],
  phases: [['setup', 'Lie on your back', 0, 1, 'natural', 0.05, 'Lie on your back, knees bent, arms on the mat in a W, backs of the hands down.'],
    ['up', 'Slide up', 1, 3, 'inhale', 0.5, 'Slide the arms up into a Y, keeping the elbows and hands on the mat.'],
    ['top', 'Top', 3, 3.5, 'natural', 0.5, 'Ribs down, lower back quiet.'],
    ['down', 'Slide down', 3.5, 5.5, 'exhale', 0.6, 'Slide back to the W, drawing the shoulder blades down and back.'],
    ['reset', 'Reset', 5.5, 6.5, 'natural', 0.05, 'Relax, then repeat.']],
  mistakes: [['Hands or elbows lifting off the mat', 'Slide only as high as you can keep contact.'], ['Lower back arching', 'Keep the ribs down and the lower back gently on the mat.'], ['Shrugging at the top', 'Keep the shoulders away from the ears.'], ['Rushing', 'Slow, smooth slides.']],
  kin: [['Arm path', 'From a W (elbows about 90 degrees) up to a Y with the elbows nearly straight (clinical opinion)'], ['Contact', 'Elbows and backs of the hands stay on the mat (clinical opinion)'], ['Shoulder blades', 'Upward rotation as the arms go up, down and back as they come down (clinical opinion)'], ['Trunk', 'Pelvis and lower back still (clinical opinion)'], ['Tempo', 'About 2 s each way (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Tingling in the hands at the top: stop lower.', 'Shoulder pinching: smaller range.'], modify: ['Smaller range.', 'Small pillow under the head.'], regressions: ['Seated scapula adduction.'], progressions: ['Standing wall slide.', 'Floor W raise (prone).'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 3, label: 'Arms slide up to a Y' }], still: ['pelvis'], camera: 'top',
  props: [{ id: 'mat', kind: 'mat', center: [-12, 0, 0], size: [200, 0.6, 160] }],
});
const B = CA.lie({ kneeFlex: 90 }).pose;
const SC = (f) => ({ protract: r1(-6 + 8 * f), elevate: r1(-3 + 15 * f) });
// u: upper-arm angle from the side, fo: forearm angle; plu / plf fitted so the elbow then the hand rest on the mat
function key(u, fo, f) {
  const k = (plu, plf) => ({ up: [u, plu], fore: [fo, plf], palm: [1, 0, 0], wPalm: 1, sc: SC(f), guess: { plane: 0, elev: u, axial: 60, flex: Math.max(5, fo - u), pron: 0 } });
  const plu = F.fitPl(B, (x) => k(x, x), 0.4, { part: 'arm', lo: -70, hi: 10 });
  const fk = (x) => { const W = L.fk(F.armKey(B, k(plu, x))); return Math.min(P.bottomOf(W, 'forearm_r'), P.bottomOf(W, 'hand_r')); };
  const plf = r1(F.solve1(fk, -70, 10, 0.3, 18));
  return k(plu, plf);
}
const keys = { w: key(60, 150, 0), m1: key(85, 155, 0.3), m2: key(112, 160, 0.65), y: key(140, 163, 1), yH: key(143, 164, 1.05) };
const { ex, poses, rep } = F.drill(m, {
  base: B, props: m.props, still: ['pelvis'], keys,
  seq: [[0, 'w'], [1, 'w'], [1.7, 'm1'], [2.4, 'm2'], [3, 'y'], [3.5, 'yH'], [4.2, 'm2'], [4.9, 'm1'], [5.5, 'w'], [6.5, 'w']],
  measure: { name: 'hipFlexion', min: 0, max: 0 },
  probe: { hand: (W) => P.bottomOf(W, 'hand_r'), elbowY: (W) => P.bottomOf(W, 'upperarm_r'), elbow: (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)) },
});
const hip = poses.w.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const contact = Math.max(...Object.values(poses).map((p) => { const W = L.fk(p); return Math.max(P.bottomOf(W, 'hand_r'), P.bottomOf(W, 'upperarm_r')); }));
if (contact > 1.5) { console.error(`FAIL lying-floor-slide: arm off the mat in a key (${r1(contact)} cm)`); process.exitCode = 1; }
const ang = (n) => { const W = L.fk(poses[n]), d = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.round(Math.atan2(Math.abs(d[2]), d[0]) / L.R.DEG); };
const set = F.setKin(ex);
set('Arm path', 'setup', `W: elbows ≈${Math.round(rep.elbow[1])}° bent, upper arms ${180 - ang('w')}° from the trunk`); set('Arm path', 'peak', `Y: elbows ≈${Math.round(rep.elbow[0])}°, upper arms ${180 - ang('yH')}° from the trunk`);
set('Contact', 'setup', 'Elbows and backs of the hands on the mat'); set('Contact', 'peak', `Every key within ${r1(contact)} cm of the mat (hands ${rep.hand[0]}-${rep.hand[1]} cm through the slide)`);
set('Shoulder blades', 'setup', `Clavicle elevation ${poses.w.ch.sc_r.elevate}°, protraction ${poses.w.ch.sc_r.protract}° (down and back)`); set('Shoulder blades', 'peak', `${poses.yH.ch.sc_r.elevate}° and ${poses.yH.ch.sc_r.protract}° at the top (upward rotation)`);
set('Trunk', 'setup', 'Pelvis and back on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '2 s up, 0.5 s hold, 2 s down, 1 s rest');
F.write(ex);
console.log('  ', JSON.stringify({ contact: r1(contact), hand: rep.hand, elbowY: rep.elbowY, elbow: rep.elbow, floor: rep.floor, jump: rep.jump, err: rep.err }));
