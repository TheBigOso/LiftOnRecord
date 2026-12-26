// Suspender Internal Rotation:
// read here as a suspension-strap 90/90 internal rotation. The athlete faces away from a pull-up bar, a handle in each
// hand, and leans forward on the balls of the feet with the body straight, upper arms out to the sides at shoulder height
// and elbows bent 90 degrees. From forearms pointing up (shoulders turned out, hands beside the head), rotate the
// forearms forward and down to point straight ahead (internal rotation) with the elbows fixed; the body rises as the
// hands move forward on the straps; then let the forearms rotate back up under control. Each key's body angle puts the
// grip on its strap sphere while the elbow stays at a fixed point beside the shoulder (b8-49.js armPath on b7-17 leanRowX,
// press mode with a prone body). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const B = require('./families/b8-49');
const ID = 'suspender-internal-rotation', ENV = (k, d) => +(process.env[k] ?? d);
const unit = B.unit;

const meta = F.rowMeta({
  id: ID, name: 'Suspender Internal Rotation', url: '', refTitle: 'Suspender Internal Rotation', equipment: ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'],
  aliases: ['TRX 90/90 internal rotation', 'Suspension shoulder internal rotation', 'Strap internal rotation press'], bodyPart: 'Chest and shoulders (internal rotators)', secondary: ['Rotator cuff (subscapularis)', 'Core'], mechanics: 'Isolation (shoulder internal rotation at 90 degrees of abduction)', plane: 'Transverse', difficulty: 'Intermediate',
  T: [0.6, 1.8, 2.2, 4.0, 4.6], labels: ['Forearms up', 'Rotate forward', 'Hold', 'Rotate back up', 'Forearms up'], phaseIds: ['setup', 'rotate', 'top', 'return', 'reset'],
  muscles: { target: ['pec*', 'lats*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'glute_max*', 'quads*', 'infraspinatus*', 'triceps*', 'forearm_flexors*'], lengthened: ['infraspinatus*'] },
  notes: { pec: 'Internally rotates the upper arm; the subscapularis (not drawn separately) works with it.', lats: 'Internally rotates and holds the upper arm down at shoulder height.', ant_deltoid: 'Helps internal rotation and holds the arm up.', serratus: 'Holds the shoulder blades on the ribs as the body leans on the straps.', core: 'Braces the trunk so the body stays in one line.', glute_max: 'Keeps the hips extended.', quads: 'Keep the knees straight.', infraspinatus: 'Controls the return as the forearms rotate back up (lengthening).', triceps: 'Holds the elbow angle.', forearm_flexors: 'Grip.' },
  cues: ['Face away from the anchor holding the handles, lean forward on the balls of the feet, upper arms out at shoulder height, elbows at 90 degrees, forearms pointing up.', 'Breathe out and rotate the forearms forward and down until they point straight ahead; the elbows stay where they are and the body rises.', 'Hold; shoulders down, body straight.', 'Breathe in and let the forearms rotate back up under control.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Elbows drifting down or in', 'Keep the upper arms level with the shoulders.'], ['Turning it into a press', 'The elbow angle stays at 90 degrees; only the forearms rotate.'], ['Hips sagging', 'Squeeze the glutes; move as one piece.'], ['Shrugging', 'Shoulders down, away from the ears.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the rotation (clinical opinion)', []]],
  kinExtra: [['Shoulder rotation', 'From external rotation (forearms up) to neutral (forearms forward) at 90 degrees of abduction (standard rehab position)', []], ['Elbow flexion', 'About 90 degrees throughout (standard technique)', []]],
  sources: ['reinold2004', 'mcgill1998'],
  rx: { sets: '2-3', reps: '10-15', tempo: '2-1-2-0', progression: 'Lean further forward' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain or instability in the turned-out position: stand more upright and shorten the range (clinical opinion).', 'Keep a split stance at first so you can step out if a hand slips.'], modify: ['Stand more upright.'], regressions: ['Band internal rotation at the side.', 'Cable internal rotation.'], progressions: ['Lean further forward.', 'Slower return.'] },
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['toe_r', 'toe_l'] },
});

const UA = 24.4, FA = ENV('FA', 31.5);
const E = unit([ENV('EU', -0.05), ENV('EN', 0.12), 1]);
const fore = (f) => B.slerp([1, 0, 0], [0, 1, 0.05], f);
const gOff = (f) => V.add(V.scale(E, UA), V.scale(fore(f), FA));
const res = F.leanRowX(meta, {
  style: 'handle', press: true, alphaT: ENV('AT', 50), barY: ENV('BY', 215), anchorDX: ENV('ADX', 75), anchorZ: (Ht) => Ht[2] + ENV('AZ', 18), reachFlex: 5, phaseIds: ['rotate', 'top', 'return'],
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 },
  topHand: (W, u, n) => { const g = gOff(1); return V.add(W.shoulder_r.p, V.add(V.scale(u, g[0]), V.add(V.scale(n, g[1]), [0, 0, g[2]]))); },
  solveKey: B.armPath({ reach: (f) => V.len(gOff(f)), dir: (f) => gOff(f) }), FS: [0, 0.04, 0.08, 0.12, 0.18, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 1],
  sc: (f) => ({ protract: r1(4 + 4 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], wDir: 0.3, elbow: V.add(S, V.scale(unit(V.add(V.scale(ub, E[0]), V.add(V.scale(nb, E[1]), [0, 0, E[2]]))), UA)), wElbow: 1.2, ring: ENV('RW', 0) }),
  guess: [[90, 90, 60, 90, 0], [90, 90, -30, 90, 0], [80, 100, 90, 90, 90]],
  swivel: true,
});
const { ex, poses, N, contacts } = res;
const RL = require('./families/b7-18').relean(res);
const fails = res.fails.filter((m) => !/straps change length|handle off/.test(m));
if (RL.strap[1] - RL.strap[0] > 1.5) fails.push(`straps change length ${r1(RL.strap[1] - RL.strap[0])} cm`);
if (RL.sc.d < 0) fails.push('strap through the body');
res.lp.strap = RL.strap;
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const foreAng = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), V.sub(W.neck_c7.p, W.pelvis.p)));
const set = F.rowKin(ex, res, { angleSetup: `≈${Math.round(res.alphaB)}° above the floor, on the balls of the feet`, anglePeak: `≈${Math.round(res.alphaT)}°` });
set('Shoulder rotation', 'setup', `Forearms ≈${foreAng(Wb)}° from the trunk line (pointing up past the head)`); set('Shoulder rotation', 'peak', `≈${foreAng(Wt)}° (pointing ahead)`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}°`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}°`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} fore ${foreAng(Wb)}->${foreAng(Wt)} elbow ${X.elbowDeg(Wb)}/${X.elbowDeg(Wt)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
