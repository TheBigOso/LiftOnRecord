// Suspender One Leg Chest Press:
// the athlete faces away from a suspension anchor on a pull-up bar, a handle in each hand (overhand), and leans forward on
// the ball of the right foot with the left leg lifted straight behind, body straight from the head to the lifted heel.
// From long arms in front of the chest, lower the chest between the hands (elbows about 45 degrees from the body) and
// press back out, keeping the hips level and the left leg up. The body turns about the planted right foot; each handle
// rides its strap sphere about the anchor behind (b7-17 leanRowX, press mode). Authored with the left leg lifted (the
// right foot is the support); the player mirrors it.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'suspender-one-leg-chest-press', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Suspender One Leg Chest Press', url: '', refTitle: 'Suspender One Leg Chest Press',
  aliases: ['Single-leg suspension chest press', 'TRX chest press with leg lift', 'One-leg suspension push-up'], bodyPart: 'Chest', secondary: ['Triceps', 'Front shoulders', 'Core', 'Glutes'],
  equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'], mechanics: 'Compound (shoulder and elbow)', side: 'right', laterality: 'Bilateral arms, single-leg support', difficulty: 'Advanced',
  muscles: { target: ['pec_r', 'pec_l'], synergist: ['triceps*', 'ant_deltoid*'], stabilizer: ['core', 'obliques*', 'serratus*', 'glute_max_l', 'glute_med_r', 'hamstrings_l', 'quads_r', 'forearm_flexors*'] },
  notes: { pec_r: 'Lowers and presses the body (Calatayud 2015).', pec_l: 'Lowers and presses the body.', triceps: 'Straighten the elbows.', ant_deltoid: 'Help press the arms forward.', core: 'Holds the body in one line on a single support (Behm 2010).', obliques: 'Stop the hips rotating toward the lifted leg.', serratus: 'Spread the shoulder blades at the end of the press.', glute_max_l: 'Holds the left leg up behind.', hamstrings_l: 'Help hold the left leg up.', glute_med_r: 'Keeps the pelvis level over the support foot.', quads_r: 'Keep the support knee straight.', forearm_flexors: 'Grip the handles.' },
  labels: ['Arms long, leg up', 'Lower', 'Bottom', 'Press', 'Arms long'], phaseIds: ['setup', 'lower', 'bottom', 'press', 'reset'], breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], w: [0.3, 0.7, 0.9, 1, 0.3],
  cues: ['Face away from the anchor, handles in front of the chest; lean forward on the right foot and lift the left leg straight behind.', 'Breathe in and lower the chest between the hands, elbows about 45 degrees from the body.', 'Keep the hips level and the left leg up.', 'Breathe out and press the handles forward to long arms.', 'Brace; repeat, then switch legs.'],
  mistakes: [['Hips rotating open', 'Keep both hip bones facing the floor.'], ['Lifted leg dropping', 'Squeeze the glute and keep it in line.'], ['Hips sagging', 'Brace the abs.'], ['Elbows flaring', 'Keep them about 45 degrees from the body.']],
  kinFirst: [['Body angle', 'The lower the body, the harder the press (Calatayud 2015)', ['calatayud2015']]],
  kinExtra: [['Lifted leg', 'Left leg straight behind, in line with the trunk (standard technique)', []], ['Elbow flexion', 'About 90 degrees at the bottom (standard technique)', []]],
  sources: ['calatayud2015', 'behm2010'],
  rx: { sets: '3', reps: '8-12 per leg', tempo: '2-1-1-0', progression: 'Walk the foot forward (lower the body angle)' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain at the bottom: shorten the range (clinical opinion).'], modify: [], regressions: ['Both feet down (suspension chest press).'], progressions: ['Lower body angle.'] },
  checks: { plantedContacts: ['leg_r'], stillJoints: ['ankle_r'] },
});
const HIP = ENV('HIP', -14);
const res = F.leanRowX(meta, {
  style: 'handle', press: true, alphaT: ENV('AT', 42), alphaB: ENV('AB', 50), barY: 215, anchorDX: ENV('ADX', 70), anchorZ: (Ht) => Ht[2] + ENV('AZ', 0),
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 10 },
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -10)), V.add(V.scale(n, ENV('HN', 22)), [0, 0, ENV('HZ', 18)]))),
  sc: (f) => ({ protract: r1(10 - 16 * f), elevate: 0 }),
  bodyTweak: (p) => { p.ch.hip_l = { flex: HIP, abd: 0, rot: 0 }; p.ch.knee_l = { flex: 4 }; p.ch.ankle_l = { dorsi: -10 }; p.ik.leg_l.weight = 0; },
  hbHint: [1, -0.3, 0], swivel: true, phaseIds: ['lower', 'bottom', 'press'],
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(nb, 1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -10 * f), V.add(V.scale(nb, 10 * f), [0, 0, 14 * f]))), wElbow: 0.4 * f }),
  guess: [[90, 80, 0, 10, 0], [70, 60, 20, 30, 0], [100, 90, -20, 5, 20]],
});
const { ex, poses, N, contacts, Ws } = res;
const fails = res.fails.filter((s) => s !== 'heels slide');
let slide = 0, footLow = 1e9;
const H = require('./families/hips');
for (const W of Ws) { slide = Math.max(slide, V.len(V.sub(W.ankle_r.p, res.target.r))); footLow = Math.min(footLow, H.bottomOf(W, 'foot_l')); }
if (slide > 0.05) fails.push(`support foot slides ${slide}`);
if (footLow < 8) fails.push(`lifted foot too low ${footLow}`);
const Wl = L.fk(poses.r0, contacts), Wc = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res, { angleSetup: `≈${Math.round(res.alphaB)}° above the floor with the arms long, on the right foot`, anglePeak: `≈${Math.round(res.alphaT)}° at the bottom of the press` });
set('Lifted leg', 'setup', `Left hip ${HIP}° (extended), left foot ${r1(H.bottomOf(Wl, 'foot_l'))} cm off the floor`); set('Lifted leg', 'peak', `Left foot ${r1(H.bottomOf(Wc, 'foot_l'))} cm off the floor at the bottom`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wl)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wc)}° with the hands beside the chest`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${X.elbowDeg(Wl)}->${X.elbowDeg(Wc)} slide ${slide.toFixed(3)} footLow ${r1(footLow)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
