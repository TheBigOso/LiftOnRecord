// Cable Standing Alternating Diagonal Chest Press (VERSION 3):
// standing facing away from two cable towers, feet
// about hip width (planted leg contacts), knees soft, slight forward lean with the trunk braced. A D-handle in each hand on
// its own cable from a LOW pulley behind and out to the side (tower_r on the right, tower_l on the left), pronated grip.
// Both handles start beside the chest. The right arm presses on a diagonal, forward, upward and in toward the midline (a
// low-to-high press finishing in front of the face), returns to the chest, then the left arm does the same; the resting
// handle stays beside the chest. Built like author-cable-standing-chest-press.js (b5-cablepush pressPath, mirrored for the
// left arm) with the alternating key layout of b7-04 altFly. Family build/families/b8-32.js (meta, checks).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const SH = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const P = require('./families/b5-cablepush');
const F = require('./families/b8-32');
const ID = 'cable-standing-alternating-diagonal-chest-press-version-3';
const ENV = (k, d) => +(process.env[k] ?? d);
const PH = [
  ['setup', 'Handles at the chest', 0, 0.5, 'natural', 0.35, 'Stand facing away from the low pulleys, feet hip width, knees soft, slight forward lean; a handle beside each side of the chest, palms down.'],
  ['rightPress', 'Right arm presses', 0.5, 1.7, 'exhale', 0.95, 'Breathe out and press the right handle forward, up and in on a diagonal until it finishes in front of the face.'],
  ['rightHold', 'Right squeeze', 1.7, 2.0, 'hold', 1, 'Squeeze the upper chest, trunk square.'],
  ['rightReturn', 'Right arm returns', 2.0, 3.4, 'inhale', 0.55, 'Breathe in and bring the right handle back beside the chest along the same line.'],
  ['leftPress', 'Left arm presses', 3.4, 4.6, 'exhale', 0.95, 'Breathe out and press the left handle on the same diagonal.'],
  ['leftHold', 'Left squeeze', 4.6, 4.9, 'hold', 1, 'Squeeze, trunk square.'],
  ['leftReturn', 'Left arm returns', 4.9, 6.3, 'inhale', 0.55, 'Breathe in and bring the left handle back to the chest.'],
  ['reset', 'Reset', 6.3, 6.7, 'natural', 0.35, 'Both handles at the chest; repeat with the right.'],
];
const meta = F.meta({
  id: ID, name: 'Cable Standing Alternating Diagonal Chest Press (VERSION 3)', aliases: ['Alternating low-to-high cable chest press', 'Standing alternating incline cable press', 'Alternating diagonal cable press'],
  ref: F.gv(24418, 'cable-standing-alternating-diagonal-chest-press-version-3', 'Cable Standing Alternating Diagonal Chest Press (VERSION 3)'),
  bodyPart: 'Chest (upper)', secondary: ['Shoulders (front deltoid)', 'Upper arms (triceps)', 'Waist (obliques, anti-rotation)'], equipment: ['Cable machine (two low pulleys)', 'Two D-handles'],
  difficulty: 'Intermediate', mechanics: 'Compound (one-arm diagonal press, alternating)', plane: 'Transverse', laterality: 'Bilateral, alternating',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'obliques*', 'forearm_flexors*'], lengthened: ['pec*'] },
  notes: { pec: 'Prime mover: presses the arm forward, up and in; the upward line favours the upper (clavicular) fibres (clinical opinion).', ant_deltoid: 'Lifts and presses the arm forward.', triceps: 'Straightens the elbow.', serratus: 'Reaches the shoulder blade forward at the end of each press.', core: 'Braces the trunk against the one-sided pull.', obliques: 'Stop the trunk turning as one arm presses.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out on each press, breathe in as the handle returns.', 'About 1.2 s press, 0.3 s squeeze, 1.4 s back per arm'],
  rx: ['2-4', '8-12 each side', '1.2-0.3-1.4 per arm (press-squeeze-return, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: PH.map(([id, label, s, e, b, eff, cue]) => [id, label, s, e, b, eff, cue]),
  mistakes: [['Trunk turning toward the pressing arm', 'Brace; the shoulders stay square.'], ['Pressing straight forward', 'Aim up and in, finishing in front of the face.'], ['Letting the resting handle drift forward', 'Keep it parked beside the chest.'], ['Arching the low back', 'Ribs down, glutes on, slight forward lean.']],
  kin: [['Elbow flexion', 'From about 90-110 degrees at the chest to nearly straight (clinical opinion)'], ['Press line', 'Forward, upward (about 25-35 degrees above horizontal) and in toward the midline (from the exercise name)'], ['Cable', 'Low pulleys behind and out to the sides (clinical opinion)'], ['Trunk', 'Square and braced; standing cable presses demand more trunk work than lying presses (Saeterbakken 2012)', ['saeterbakken2012']], ['Tempo', 'About 1.2 s press and 1.4 s return per arm (clinical opinion)']],
  sources: ['saeterbakken2012'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain overhead: finish the press at chin height.'], modify: ['Split stance for more stability.'], regressions: ['Both arms together.', 'Lighter stack.'], progressions: ['Heavier stack.', 'Narrower stance.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Diagonal press, up and in' }],
});
const ANCHOR = [ENV('AX', -10), ENV('AY', 50), ENV('AZ', 120)];
const st = SH.standing({ stance: 14, knee: 10, lean: ENV('LEAN', 10) });
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
const G0 = [r1(S[0] + ENV('G0X', 20)), r1(S[1] - 14), r1(S[2] + 10)], G1 = [r1(S[0] + ENV('G1X', 46)), r1(S[1] + ENV('G1Y', 16)), ENV('G1Z', 6)];
const raw = P.pressPath(base, st.contacts, { G0, G1, n: 6, g1: { plane: 95, elev: 110, axial: -80, pron: 175, flex: 15 } }), path = raw.map((k) => ({ f: k.f, pose: P.strip(k.pose) }));
const N = path.length - 1, poses = {};
const withLeft = (p, armPose) => { const q = clone(p); for (const j of F.ARMJ) if (armPose.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(armPose.ch[`${j}_r`]); return q; };
for (let i = 0; i <= N; i++) { poses[`R${i}`] = withLeft(path[i].pose, path[0].pose); poses[`L${i}`] = withLeft(path[0].pose, path[i].pose); }
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const kf = [{ t: 0, pose: 'R0' }, { t: 0.5, pose: 'R0' }];
for (const [s, p0, p1, h1, r1_] of [['R', 0.5, 1.7, 2.0, 3.4], ['L', 3.4, 4.6, 4.9, 6.3]]) {
  for (let i = 1; i <= N; i++) kf.push({ t: +(p0 + (p1 - p0) * inv(i / N)).toFixed(3), pose: `${s}${i}` });
  poses[`${s}h`] = clone(poses[`${s}${N}`]); kf.push({ t: h1, pose: `${s}h` });
  for (let i = N - 1; i >= 0; i--) kf.push({ t: +(h1 + (r1_ - h1) * inv(1 - i / N)).toFixed(3), pose: i === 0 ? (s === 'R' ? 'L0' : 'rest') : `${s}${i}` });
}
poses.rest = clone(poses.R0); kf.push({ t: 6.7, pose: 'R0' });
const ex = H.module_(meta, st.contacts, poses, kf);
ex.props = [...P.towers(ANCHOR, { offset: [-8, 10] }), ...P.handles(ANCHOR)];
const rep = F.check(ID, ex, { minLine: 0.5 });
const Wt = L.fk(poses[`R${N}`], st.contacts), Wb = L.fk(poses.R0, st.contacts), set = H.setKin(ex), d = F.d;
const g1 = EQ.gripPoint(Wt, 'r', 'handle').p, g0 = EQ.gripPoint(Wb, 'r', 'handle').p, dv = V.sub(g1, g0), up = Math.atan2(dv[1], Math.hypot(dv[0], dv[2])) / Math.PI * 180;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} with the handle at the chest`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the end of the press`);
set('Press line', 'setup', `Handle beside the chest, ${r1(g0[2])} cm out from the midline`); set('Press line', 'peak', `${d(up)} above horizontal, finishing ${r1(g1[2])} cm from the midline in front of the face`);
set('Cable', 'setup', `Pulleys ${ANCHOR[1]} cm high, ${-ANCHOR[0]} cm behind the hips, ${2 * ANCHOR[2]} cm apart`); set('Cable', 'peak', `Cables clear of the body by at least ${rep.line.d} cm`);
set('Trunk', 'setup', `${P.leanText(Wb)}, braced`); set('Trunk', 'peak', 'Unchanged (square to the front)');
set('Tempo', 'setup', 'Both handles at the chest 0.5 s'); set('Tempo', 'peak', '1.2 s press, 0.3 s squeeze, 1.4 s return, each arm in turn');
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  worst grip ${raw.worstGrip} G0 ${G0} G1 ${G1} up ${r1(up)}\n  ${JSON.stringify(rep)}`);
