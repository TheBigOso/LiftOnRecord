// Suspender Y Lateral Raise: suspension trainer
// straps with handles hang from a pull-up bar; the athlete leans back under them with the body straight from heels to head, heels planted,
// arms long and straight toward the anchor, handles in the hands with the thumbs up. Keeping the elbows straight, sweep the
// arms up and out overhead into a Y; the body rises about the heels as the arms go up; pause, then lower the arms back
// in front under control. Each hand stays on its strap sphere at a straight arm's length from the shoulder (b7-17
// leanRowX gripAt: the circle where the strap sphere meets the arm sphere). Bilateral. Same build as author-ring-y-raise.js with strap handles (gear-bars.js rings style 'handle').
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const G = require('./families/gear-bars');
const F = require('./families/b7-17');
const ID = 'suspender-y-lateral-raise', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.rowMeta({
  id: ID, name: 'Suspender Y Lateral Raise', url: '', refTitle: 'Suspender Y Lateral Raise', equipment: ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'],
  aliases: ['TRX Y raise', 'Suspension trainer Y fly', 'Strap Y lateral raise'], bodyPart: 'Shoulders (lower trapezius, rear and side deltoids)', secondary: ['Upper back', 'Core'], mechanics: 'Isolation (shoulder flexion and abduction, straight arms)', plane: 'Multiplanar',
  labels: ['Arms long in front', 'Sweep up into a Y', 'Hold the Y', 'Lower in front', 'Arms long'], phaseIds: ['setup', 'raise', 'top', 'lower', 'reset'],
  muscles: { target: ['upper_traps*', 'lat_deltoid*', 'post_deltoid*'], synergist: ['rhomboids_midtrap*', 'ant_deltoid*', 'serratus*', 'infraspinatus*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'triceps*'] },
  notes: { upper_traps: 'Upper and lower trapezius rotate the shoulder blades up as the arms go overhead (Ekstrom 2003).', lat_deltoid: 'Raises the arms out to the Y.', post_deltoid: 'Holds the arms back in line with the body.', rhomboids_midtrap: 'Set the shoulder blades back.', ant_deltoid: 'Helps lift the arms overhead.', serratus: 'Rotates the shoulder blades upward.', infraspinatus: 'Steadies the shoulder.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.', triceps: 'Keep the elbows straight.' },
  cues: ['Lean back under the anchor holding the handles, heels down, body straight, arms long toward the anchor, thumbs up.', 'Breathe out and sweep the straight arms up and out into a Y overhead; the body rises.', 'Hold the Y; shoulder blades back and down, ribs in.', 'Breathe in and lower the arms in front under control.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Bending the elbows', 'Keep the arms long; stand more upright if needed.'], ['Arching the low back at the top', 'Ribs in; squeeze the glutes.'], ['Shrugging to the ears', 'Reach long but keep the shoulder blades down.'], ['Dropping the hips', 'The body moves as one piece.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the raise (clinical opinion)', []]],
  kinExtra: [['Arm angle', 'Arms about 120-150 degrees from the trunk in a Y work the lower trapezius (Ekstrom 2003)', ['ekstrom2003']], ['Elbow flexion', 'Elbows straight throughout (standard technique)', []]],
  sources: ['ekstrom2003'],
  rx: { sets: '2-3', reps: '8-12', tempo: '2-1-2-0', progression: 'Lower body angle' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain or pinching overhead: stand more upright and raise only as high as is pain-free (clinical opinion).'], modify: ['Gymnastic rings work the same way.'], regressions: ['Stand more upright.'], progressions: ['Lean further back.', 'Pause 2 s in the Y.'] },
});

const REACH = L.reach(4) + 7.6, D1 = [ENV('DU', 0.75), ENV('DN', 0.45), ENV('DZ', 0.5)];
const res = F.leanRowX(meta, {
  style: 'handle', alphaT: ENV('AT', 55), barY: ENV('BY', 260), anchorDX: ENV('ADX', -90), anchorZ: (Ht) => Ht[2] + ENV('AZ', 4), reachFlex: 4, phaseIds: ['raise', 'top', 'lower'],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.scale(unit(V.add(V.scale(u, D1[0]), V.add(V.scale(n, D1[1]), [0, 0, D1[2]]))), REACH - 1.5)),
  solveKey: F.armSweep({ reach: REACH - 1.5, d1: D1 }), FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  sc: (f) => ({ protract: r1(4 - 8 * f), elevate: r1(4 + 16 * f) }),
  arm: (f, W, ub, nb, S) => ({ thumb: V.add(V.scale(ub, f), V.scale(nb, 1 - f)), wDir: 0.4, wElbow: 0, ring: ENV('RW', 3), extra: [(Wx, q) => [q.ch.elbow_r.flex * 0.3]] }),
  guess: [[90, 80, 0, 5, 90], [60, 120, 0, 5, 90], [100, 90, 20, 5, 60]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const armAng = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const set = F.rowKin(ex, res);
set('Arm angle', 'setup', `Arms ≈${armAng(Wb)}° from the trunk, pointing at the anchor`); set('Arm angle', 'peak', `≈${armAng(Wt)}° from the trunk in the Y`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}°`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° (straight)`);
const pk = F.fit(ex, 'trunkFlexion', 3);
const elbowMax = Math.max(...Object.values(poses).map((p) => p.ch.elbow_r.flex));
console.log(`${ID}: wrote ${L.write(ex)} arm ${armAng(Wb)}->${armAng(Wt)} elbowMax ${elbowMax} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (elbowMax > 15) fails.push(`elbows bend ${elbowMax}`);
F.fail(ID, fails);
