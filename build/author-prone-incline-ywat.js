// Prone Incline YWAT: lying face down
// on an adjustable bench set to 45 degrees, chest on the pad, chin just over the top, on the balls of the feet. From the
// arms hanging down, raise straight arms into a Y (overhead and out, thumbs up), back down; pull the elbows back and down
// into a W (shoulder blades squeezed); back down; sweep the straight arms back beside the hips into an A; back down; and
// raise them straight out to the sides into a T. Bilateral, body weight (or very light dumbbells). Body set-up from
// gear-g3-bars.js proneIncline (as author-ez-barbell-anti-gravity-press.js); each arm key is an FK solve of the right arm
// (b7-38 armTo: wrist target, palm direction, elbow wish) mirrored to the left.
const L = require('./lib');
const { V, R, Q, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-38');
const F8 = require('./families/b8-63');

const ID = 'prone-incline-ywat';
const SEG = 1.6; // seconds per letter (up, hold, down)
const names = [['Y', 'Y raise'], ['W', 'W pull'], ['A', 'A sweep'], ['T', 'T raise']];
const phases = [['setup', 'Chest on the pad, arms hanging', 0, 0.6, 'natural', 0.2, 'Lie face down on a 45 degree bench, chest on the pad, arms hanging straight down.']];
const cue = { Y: 'Raise the straight arms up and out into a Y, thumbs up, in line with the body.', W: 'Pull the elbows back and down beside the ribs into a W, squeezing the shoulder blades together.', A: 'Sweep the straight arms back beside the hips into an A, palms facing the body.', T: 'Raise the straight arms out to the sides into a T, thumbs up.' };
names.forEach(([k, lab], i) => phases.push([`${k}`, lab, +(0.6 + i * SEG).toFixed(2), +(0.6 + (i + 1) * SEG).toFixed(2), 'exhale', 0.9, `${cue[k]} Lower back to hanging.`]));
phases.push(['rest', 'Arms hanging', +(0.6 + 4 * SEG).toFixed(2), +(0.6 + 4 * SEG + 0.5).toFixed(2), 'natural', 0.2, 'Relax the arms down, then repeat the sequence.']);
const meta = F8.spec({
  id: ID, name: 'Prone Incline YWAT', url: '', camera: 'threeQuarter',
  aliases: ['Incline Y-W-A-T raises', 'Chest-supported YWAT', 'Prone incline letter raises'], bodyPart: 'Shoulders', secondary: ['Upper back (lower and middle trapezius, rhomboids)', 'Rotator cuff'],
  equipment: ['Body weight', 'Adjustable bench'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder raises in four positions, chest supported)', plane: 'Multiplanar',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'upper_traps*'], stabilizer: ['serratus*', 'spinal_extensors*', 'triceps*'] },
  level: { rhomboids_midtrap: 0.7, post_deltoid: 0.65, infraspinatus: 0.5 },
  notes: { rhomboids_midtrap: 'Draw the shoulder blades together and down in every letter; prone raises like these are among the highest middle and lower trapezius exercises measured (Ekstrom 2003).', post_deltoid: 'Lifts the straight arms back in the T and the A.', infraspinatus: 'Turns the arms out (thumbs up) in the Y, W and T.', lat_deltoid: 'Helps lift the arms out to the sides.', upper_traps: 'Rotates the shoulder blades up in the Y.', serratus: 'Holds the shoulder blades against the ribs.', spinal_extensors: 'Keep the chest on the pad and the spine long.', triceps: 'Keep the elbows straight in the Y, A and T.' },
  breathing: ['Breathe out as the arms lift, in as they lower.', 'About 1.6 s per letter'],
  rx: ['2-3', '5-8 rounds of the four letters', 'Slow, with a short hold in each letter', '2-4 times a week', 'Hold 1-2 kg dumbbells, then longer holds'],
  phases,
  kin: [['Bench angle', '30-45 degree incline, chest supported (clinical opinion)'], ['Y', 'Arms overhead about 120-135 degrees from the trunk, out at about 30 degrees (clinical opinion; Ekstrom 2003 for the prone Y)', ['ekstrom2003']], ['W', 'Elbows bent about 90 degrees, pulled back beside the ribs (clinical opinion)'], ['A', 'Arms straight back beside the hips (clinical opinion)'], ['T', 'Arms straight out at 90 degrees, thumbs up (Ekstrom 2003 for the prone T)', ['ekstrom2003']], ['Tempo', 'About 1.6 s per letter (clinical opinion)']],
  mistakes: [['Shrugging the shoulders up', 'Keep the shoulders down away from the ears.'], ['Lifting the chest off the pad', 'Keep the chest on the pad; only the arms move.'], ['Bending the elbows in the Y, A and T', 'Keep the arms long.'], ['Swinging the arms', 'Lift slowly and pause in each letter.']],
  sources: ['ekstrom2003'], planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
  safety: { cautions: ['Shoulder pain overhead: make the Y smaller or skip it.', 'Use a stable bench.'], regressions: ['Fewer letters.', 'Smaller range.'], progressions: ['1-2 kg dumbbells.', 'Longer holds.'] },
});
const ANG = 45, PI = X.proneIncline({ ang: ANG, along: 21 });
const { body, contacts, bench, boxes, dir } = PI;
const W0 = L.fk(body, contacts), S = W0.shoulder_r.p;
// "back" direction: from the chest toward the back (away from the pad), and the right side
const back = V.norm(V.sub(Q.rot(W0.spine_t6.q, [-1, 0, 0]), [0, 0, 0])), side = [0, 0, 1];
const up = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const comb = (a, b, c) => V.norm(V.add(V.add(V.scale(up, a), V.scale(side, b)), V.scale(back, c)));
const RCH = L.reach(6);
const SC = { hang: { protract: 8, elevate: 2 }, Y: { protract: -6, elevate: 16 }, W: { protract: -18, elevate: -6 }, A: { protract: -14, elevate: -4 }, T: { protract: -16, elevate: 0 } };
function key(name, f = 1) {
  const p = clone(body), sc0 = SC.hang, sc1 = SC[name] || sc0;
  p.ch.sc_r = { protract: r1(sc0.protract + (sc1.protract - sc0.protract) * f), elevate: r1(sc0.elevate + (sc1.elevate - sc0.elevate) * f) };
  const Wp = L.fk(p, contacts), Sp = Wp.shoulder_r.p;
  const down = V.norm(V.add([0, -1, 0], V.scale(side, 0.12)));
  const tgtDir = { Y: comb(0.84, 0.5, 0.2), A: comb(-0.86, 0.38, 0.34), T: comb(0.0, 0.94, 0.34), hang: down }[name];
  let q;
  if (name === 'W') {
    const E = V.add(Sp, V.scale(comb(-0.45, 0.8, 0.4), 24 * f + 6 * (1 - f)));
    const tgt = V.add(Sp, V.add(V.scale(comb(0.25, 0.85, 0.45), 30 * f), V.scale(down, 46 * (1 - f))));
    q = F.armTo(p, 's' === 's' ? 'r' : 'r', tgt, { elbow: 95 * f + 6 * (1 - f), elbowW: 0.05, extra: (W) => V.sub(W.elbow_r.p, E).map((v) => v * 0.6 * f), palm: f > 0.5 ? V.scale(up, -1) : null, guess: [{ plane: 60, elev: 80, axial: 40, elbow: 90 }, { plane: 40, elev: 70, axial: 70, elbow: 90 }, { plane: 90, elev: 60, axial: 0, elbow: 10 }] });
  } else {
    const v = V.norm(V.add(V.scale(down, 1 - f), V.scale(tgtDir, f)));
    const palm = name === 'Y' || name === 'T' ? V.scale(up, -1) : name === 'A' ? V.scale(side, -1) : null;
    q = F.armTo(p, 'r', V.add(Sp, V.scale(v, RCH)), { elbow: 6, elbowW: 0.05, palm: palm && f > 0.4 ? palm : null, guess: [{ plane: 90, elev: 60, axial: 0, elbow: 6 }, { plane: 60, elev: 120, axial: 0, elbow: 6 }, { plane: 20, elev: 90, axial: 30, elbow: 6 }, { plane: 0, elev: 40, axial: 0, elbow: 6 }, { plane: -40, elev: 50, axial: 0, elbow: 6 }] });
  }
  delete q.__cost;
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  return q;
}
const poses = { hang: key('hang', 0) }, keyframes = [{ t: 0, pose: 'hang' }, { t: 0.6, pose: 'hang' }];
names.forEach(([k], i) => {
  const t0 = 0.6 + i * SEG;
  poses[`${k}1`] = key(k, 0.35); poses[`${k}2`] = key(k, 0.7); poses[k] = key(k, 1);
  keyframes.push({ t: +(t0 + 0.18).toFixed(3), pose: `${k}1` }, { t: +(t0 + 0.36).toFixed(3), pose: `${k}2` }, { t: +(t0 + 0.55).toFixed(3), pose: k }, { t: +(t0 + 0.85).toFixed(3), pose: k }, { t: +(t0 + 1.08).toFixed(3), pose: `${k}2` }, { t: +(t0 + 1.3).toFixed(3), pose: `${k}1` }, { t: +(t0 + SEG).toFixed(3), pose: 'hang' });
});
keyframes.push({ t: meta.timeline.duration, pose: 'hang' });
const ex = H.module_(meta, contacts, poses, keyframes);
X.wrapPoses ? X.wrapPoses(ex.poses) : require('./families/b6-14').wrapPoses(ex.poses);
ex.props = [bench.prop];
// arm clearance from the bench boxes and the floor
let bc = { d: 1e9 };
const tl = R.buildTimeline(ex);
for (let i = 0; i <= 300; i++) { const t = (i / 300) * ex.timeline.duration, W = R.evalPose(L.rig, tl.pose(t), contacts); for (const s of ['r', 'l']) for (const j of [`elbow_${s}`, `wrist_${s}`, `handtip_${s}`]) for (const b of boxes) { const d = X.obbDist(W[j].p, b) - 3.5; if (d < bc.d) bc = { d: r1(d), j, box: b.id, t: r1(t) }; } }
const ang = (W, n) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const Wk = (n) => L.fk(poses[n], contacts);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const set = F8.trySet(ex);
set('Bench angle', 'setup', `${ANG}° pad, chest on the pad`); set('Bench angle', 'peak', 'Unchanged (only the arms move)');
set('Y', 'setup', 'Arms hanging'); set('Y', 'peak', `Arm ${ang(Wk('Y'))}° from the trunk line toward the feet (overhead), elbow ${elb(Wk('Y'))}°`);
set('W', 'setup', 'Arms hanging'); set('W', 'peak', `Elbow ${elb(Wk('W'))}°, elbows back beside the ribs`);
set('A', 'setup', 'Arms hanging'); set('A', 'peak', `Arm ${ang(Wk('A'))}° from the trunk line, beside the hips`);
set('T', 'setup', 'Arms hanging'); set('T', 'peak', `Arm ${ang(Wk('T'))}° from the trunk line, straight out to the side`);
set('Tempo', 'setup', '0.6 s hanging'); set('Tempo', 'peak', `${SEG} s per letter: 0.55 s up, 0.3 s hold, 0.75 s down`);
F8.dashKin(ex);
const fails = [];
if (bc.d < 0) fails.push(`arm into the bench ${JSON.stringify(bc)}`);
F.finish(ex, ID, { measure: 'trunkFlexion', bad: fails });
console.log('  bench clearance', JSON.stringify(bc), 'angles', ['Y', 'W', 'A', 'T'].map((n) => `${n} ${ang(Wk(n))}/${elb(Wk(n))}`).join(' '));
