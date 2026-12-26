// Medicine Ball Split Stance Torso Twist:
// standing in a split stance (right foot forward, both feet flat and planted, knees soft), a medicine ball held
// in both hands in front of the chest with the arms nearly straight. Keeping the hips mostly square and the feet planted,
// rotate the trunk and the ball to the right, back through the middle, then to the left, and back. The rotation is
// shared between the pelvis (a little) and the thoracic and lumbar spine (most); the arms are solved onto the ball each
// key with the ball axis turned with the shoulders (gear-g3attach armsOnBall). Authored with the right foot forward; the
// player mirrors it.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const GB = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'medicine-ball-split-stance-torso-twist', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Medicine Ball Split Stance Torso Twist', url: '', refTitle: 'Medicine Ball Split Stance Torso Twist',
  aliases: ['Split-stance med ball rotation', 'Staggered-stance ball twist', 'Standing medicine ball trunk rotation'], bodyPart: 'Waist (obliques)', secondary: ['Core', 'Shoulders'], equipment: ['Medicine ball'],
  mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['obliques*', 'core'], synergist: ['spinal_extensors*', 'ant_deltoid*', 'lat_deltoid*'], stabilizer: ['glute_max*', 'glute_med*', 'quads*', 'calves*', 'forearm_flexors*'] },
  notes: { obliques: 'Rotate the trunk each way: the external oblique of one side works with the internal oblique of the other (Saeterbakken 2012).', core: 'Braces the trunk and controls the turn.', spinal_extensors: 'Keep the trunk tall while it turns.', ant_deltoid: 'Hold the ball out in front.', lat_deltoid: 'Help hold the arms up.', glute_max: 'Keep the hips steady in the split stance.', glute_med: 'Keep the pelvis level.', quads: 'Hold the soft knees.', calves: 'Balance on the staggered feet.', forearm_flexors: 'Grip the ball.' },
  breathing: ['Breathe out as you turn to each side, breathe in through the middle.', 'About 1 s to each side, 0.8 s back'],
  rx: { sets: '2-3', reps: '8-12 per side', tempo: 'Controlled turns', progression: 'Heavier ball; arms longer' },
  phases: [
    { id: 'setup', label: 'Split stance, ball in front', end: 0.6, cue: 'Right foot forward, feet planted, knees soft; ball in front of the chest, arms nearly straight.', w: 0.2 },
    { id: 'right', label: 'Turn right', end: 1.6, breath: 'exhale', cue: 'Turn the trunk and the ball to the right; hips stay mostly square.', w: 0.85 },
    { id: 'center1', label: 'Back to the middle', end: 2.4, breath: 'inhale', cue: 'Turn back through the middle under control.', w: 0.4 },
    { id: 'left', label: 'Turn left', end: 3.4, breath: 'exhale', cue: 'Turn the trunk and the ball to the left.', w: 0.85 },
    { id: 'center2', label: 'Back to the middle', end: 4.2, breath: 'inhale', cue: 'Back to the middle.', w: 0.4 },
    { id: 'reset', label: 'Hold', end: 4.6, cue: 'Reset; repeat.', w: 0.2 },
  ],
  mistakes: [['Turning only with the arms', 'Move the ball by turning the trunk; arms stay in front of the chest.'], ['Hips swinging around', 'Keep the hips mostly square; turn from the ribs.'], ['Slumping', 'Stay tall through the turn.'], ['Feet shifting', 'Keep both feet planted.']],
  kin: [['Trunk rotation', 'About 40-50 degrees of shoulder-line rotation each way, mostly thoracic (clinical opinion)', []], ['Pelvis', 'Hips nearly square; a little pelvic turn (clinical opinion)', []], ['Arms', 'Arms nearly straight, ball in front of the chest (standard technique)', []], ['Ball', 'Held between the hands', []], ['Tempo', 'Controlled, about 1 s each way (Saeterbakken 2012)', ['saeterbakken2012']]],
  safety: { cautions: ['Low-back pain: smaller turns, lighter ball (clinical opinion).'], modify: ['Ball close to the chest (shorter lever).'], regressions: ['No ball, arms crossed.'], progressions: ['Heavier ball; arms straight.'] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [130, 0.6, 90] }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const STANCE = GB.stance({ front: 'r', step: ENV('STEP', 50), width: 24, drop: ENV('DROP', 7), toeOut: 8 });
const contacts = STANCE.contacts, BALL = 24, WIDTH = BALL + 3;
const unit = (v) => V.scale(v, 1 / V.len(v));
function body(turn) { // turn > 0 = to the right (deg of shoulder-line rotation, shared 20% pelvis, 80% spine)
  let p = clone(STANCE.pose);
  const yaw = -0.2 * turn, sp = 0.8 * turn;
  p.root.rot = Object.assign({}, p.root.rot, { yaw: r1(yaw) });
  p.ch.spine_l5 = { rot: r1(Math.max(-6, Math.min(6, sp * 0.12))), flex: 0, latFlex: 0 };
  const rest = sp - p.ch.spine_l5.rot;
  p.ch.spine_t12 = { rot: r1(rest * 0.5), flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: r1(rest * 0.5), flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: r1(turn * 0.15), flex: 0 }; p.ch.head_c1 = { rot: r1(turn * 0.1), flex: 0 };
  for (const s of ['r', 'l']) p = H.fitLeg(p, s, contacts.find((c) => c.id === `leg_${s}`), STANCE.targets[s]);
  p.ik = { leg_r: { target: STANCE.targets.r.map(r1), weight: 1 }, leg_l: { target: STANCE.targets.l.map(r1), weight: 1 } };
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
}
let guess = { plane: 70, elev: 80, axial: 0, elbow: 25, pron: 0, flex: 0, dev: 0 }, worst = 0;
function key(turn) {
  const b = body(turn), W = L.fk(b, contacts), right = unit(V.sub(W.shoulder_r.p, W.shoulder_l.p)), fwd = unit(V.cross([0, 1, 0], right));
  const mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), C = V.add(mid, V.add(V.scale(fwd, ENV('REACH', 40)), [0, -12, 0]));
  const a = G.armsOnBall(b, C, WIDTH, { side: right, guess, cont: 0.04, extra: (Wx, q) => [q.ch.wrist_r.flex * 0.1, q.ch.wrist_r.dev * 0.15] }), sh = a.ch.shoulder_r;
  // armsOnBall copies the right arm to the left: right with the trunk turned the arms stay symmetric to the chest
  guess = { plane: sh.plane, elev: sh.elev, axial: sh.axial, elbow: a.ch.elbow_r.flex, pron: a.ch.wrist_r.pron, flex: a.ch.wrist_r.flex, dev: a.ch.wrist_r.dev };
  worst = Math.max(worst, a.__err); delete a.__err; delete a.__cost; return a;
}
const TURN = ENV('TURN', 45), ease = (x) => x * x * (3 - 2 * x);
const poses = { c: key(0) };
for (const s of [1, -1]) for (let i = 1; i <= 4; i++) poses[`${s > 0 ? 'r' : 'l'}${i}`] = key(s * TURN * ease(i / 4));
const ph = meta.timeline.phases.map((p) => p.end);
const keyframes = [{ t: 0, pose: 'c' }, { t: ph[0], pose: 'c' }];
const add = (t, n) => keyframes.push({ t: +t.toFixed(3), pose: n });
for (let i = 1; i <= 4; i++) add(ph[0] + (ph[1] - ph[0]) * i / 4, `r${i}`);
for (let i = 3; i >= 1; i--) add(ph[1] + (ph[2] - ph[1]) * (4 - i) / 4, `r${i}`); add(ph[2], 'c');
for (let i = 1; i <= 4; i++) add(ph[2] + (ph[3] - ph[2]) * i / 4, `l${i}`);
for (let i = 3; i >= 1; i--) add(ph[3] + (ph[4] - ph[3]) * (4 - i) / 4, `l${i}`); add(ph[4], 'c'); add(ph[5], 'c');
const ex = H.module_(meta, contacts, poses, keyframes);
const ball = G.medBall({ d: BALL });
ex.props = ex.props.concat([ball]);
let width = [1e9, -1e9], ballClr = { d: 1e9 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { const b = G.medBallAt(W, ball); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; const c = G.medBallClear(W, ball); if (c.d < ballClr.d) ballClr = c; } });
const Wc = L.fk(poses.c, contacts), Wr = L.fk(poses.r4, contacts);
const shLine = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / L.R.DEG; };
const pelLine = (W) => { const d = V.sub(W.hip_r.p, W.hip_l.p); return Math.atan2(-d[0], d[2]) / L.R.DEG; };
const set = H.setKin(ex);
set('Trunk rotation', 'setup', `Shoulders square (${Math.round(shLine(Wc))}°)`); set('Trunk rotation', 'peak', `Shoulder line turned ≈${Math.round(shLine(Wr) - shLine(Wc))}° each way`);
set('Pelvis', 'setup', 'Square'); set('Pelvis', 'peak', `Pelvis turns ≈${Math.round(pelLine(Wr) - pelLine(Wc))}°`);
set('Arms', 'setup', `Elbows ≈${Math.round(poses.c.ch.elbow_r.flex)}°, ball ${ENV('REACH', 40)} cm in front of the shoulders`); set('Arms', 'peak', 'Unchanged; the ball turns with the chest');
set('Ball', 'setup', `Between the hands (${width[0].toFixed(0)} cm apart)`); set('Ball', 'peak', 'Held throughout');
set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', '1 s to each side, 0.8 s back through the middle');
const pk = F.fit(ex, 'rootTravel', 2);
console.log(`${ID}: wrote ${L.write(ex)} armErr ${worst.toFixed(2)} turn ${Math.round(shLine(Wr) - shLine(Wc))} pelvis ${Math.round(pelLine(Wr) - pelLine(Wc))} width ${width.map((v) => v.toFixed(1))} ball ${JSON.stringify(ballClr)} travel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
const fails = [];
if (rep.slide > 0.05) fails.push('feet slide');
if (width[1] - width[0] > 1.5) fails.push('hands leave the ball');
if (worst > 1) fails.push('arm solve misses the ball');
if (ballClr.d < -1) fails.push('ball through the body');
require('./families/b6-14').finishChecks(ex, ID, rep);
F.fail(ID, fails);
