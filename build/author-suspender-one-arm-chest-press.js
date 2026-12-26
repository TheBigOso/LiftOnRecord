// Suspender One Arm Chest Press:
// the athlete faces away from a suspension anchor on a pull-up bar, one handle in the right hand (overhand, palm down),
// the left hand on the hip, leaning forward on the balls of the feet with the body straight. From a long right arm in
// front of the chest, lower the chest beside the hand (elbow about 45 degrees from the body) without letting the trunk
// twist, then press back out. The body turns about the planted feet; the handle rides its strap sphere about the anchor
// behind (b7-17 leanRowX, press mode, single arm). Authored on the right; the player mirrors it.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'suspender-one-arm-chest-press', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Suspender One Arm Chest Press', url: '', refTitle: 'Suspender One Arm Chest Press',
  aliases: ['Single-arm suspension chest press', 'TRX one-arm chest press', 'One-arm suspension push-up'], bodyPart: 'Chest', secondary: ['Triceps', 'Front shoulders', 'Core (anti-rotation)'],
  equipment: ['Suspension trainer (single strap with handle)', 'Pull-up bar (anchor)'], mechanics: 'Compound (shoulder and elbow, one side)', side: 'right', laterality: 'Unilateral', difficulty: 'Advanced',
  muscles: { target: ['pec_r'], synergist: ['triceps_r', 'ant_deltoid_r'], stabilizer: ['core', 'obliques*', 'serratus_r', 'glute_max*', 'quads*', 'forearm_flexors_r'] },
  notes: { pec_r: 'Lowers and presses the body (Calatayud 2015).', triceps_r: 'Straightens the elbow.', ant_deltoid_r: 'Helps press the arm forward.', core: 'Holds the body in one line.', obliques: 'Stop the trunk twisting toward the free side.', serratus_r: 'Spreads the shoulder blade at the end of the press.', glute_max: 'Keep the hips in line.', quads: 'Keep the knees straight.', forearm_flexors_r: 'Grip the handle.' },
  labels: ['Arm long', 'Lower', 'Bottom', 'Press', 'Arm long'], phaseIds: ['setup', 'lower', 'bottom', 'press', 'reset'], breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], w: [0.3, 0.7, 0.9, 1, 0.3],
  cues: ['Face away from the anchor, right handle in front of the chest, left hand on the hip; lean forward on the balls of the feet, body straight.', 'Breathe in and lower the chest beside the hand, elbow about 45 degrees from the body.', 'Keep the hips and shoulders square to the floor.', 'Breathe out and press the handle forward to a long arm.', 'Brace; repeat, then switch sides.'],
  mistakes: [['Trunk twisting toward the free side', 'Keep the shoulders and hips square.'], ['Hips sagging', 'Squeeze the glutes and brace.'], ['Elbow flaring out', 'Keep it about 45 degrees from the body.'], ['Leaning too far for your strength', 'Step the feet back toward the anchor to make it easier.']],
  kinFirst: [['Body angle', 'The lower the body, the more of the body weight goes through the arm (Calatayud 2015)', ['calatayud2015']]],
  kinExtra: [['Elbow flexion', 'About 90 degrees at the bottom (standard technique)', []]],
  sources: ['calatayud2015', 'patterson2015'],
  rx: { sets: '3', reps: '6-10 per arm', tempo: '2-1-1-0', progression: 'Walk the feet forward (lower the body angle)' },
  safety: { cautions: ['Check the anchor and the strap before each set; anchor only to a sturdy bar.', 'Shoulder pain at the bottom: shorten the range (clinical opinion).'], modify: [], regressions: ['Both hands (suspension chest press).', 'Stand more upright.'], progressions: ['Lower body angle.', 'Feet narrower.'] },
});
let hip = null;
const res = F.leanRowX(meta, {
  style: 'handle', single: true, press: true, alphaT: ENV('AT', 50), alphaB: ENV('AB', 57), barY: 215, anchorDX: ENV('ADX', 70), anchorZ: (Ht) => Ht[2] + ENV('AZ', 2),
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 },
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -10)), V.add(V.scale(n, ENV('HN', 22)), [0, 0, ENV('HZ', 10)]))),
  sc: (f) => ({ protract: r1(10 - 16 * f), elevate: 0 }),
  hbHint: [1, -0.3, 0], swivel: true, phaseIds: ['lower', 'bottom', 'press'],
  leftArm: (p) => { if (!hip) hip = H.handsOnHips(clone(p)); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) p.ch[j] = clone(hip.ch[j]); },
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(nb, 1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -10 * f), V.add(V.scale(nb, 10 * f), [0, 0, 14 * f]))), wElbow: 0.4 * f }),
  guess: [[90, 80, 0, 10, 0], [70, 60, 20, 30, 0], [100, 90, -20, 5, 20]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wl = L.fk(poses.r0, contacts), Wc = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res, { strapNote: 'One strap', angleSetup: `≈${Math.round(res.alphaB)}° above the floor with the arm long, on the balls of the feet`, anglePeak: `≈${Math.round(res.alphaT)}° at the bottom of the press` });
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wl)}° (arm long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wc)}° with the hand beside the chest`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${X.elbowDeg(Wl)}->${X.elbowDeg(Wc)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
