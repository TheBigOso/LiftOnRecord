// Suspender Prone Ts: the
// suspension-strap T raise. Straps with handles hang from close anchors on a pull-up bar; the athlete faces the anchor
// and leans back with the body straight from heels to head (prone to the straps), heels planted, arms long in front at
// chest height. With straight elbows, open the arms out to the sides into a T at shoulder height while the palms turn
// down; the body rises about the heels; squeeze the shoulder blades together, then bring the arms back in front. Each
// key's body angle puts the grip on its strap sphere at a constant arm length (b7-17 armSweep), as in
// author-ring-split-fly.js but with strap handles and locked elbows. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const G = require('./families/gear-bars');
const F = require('./families/b7-17');
const ID = 'suspender-prone-ts', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.rowMeta({
  id: ID, name: 'Suspender Prone Ts', url: '', refTitle: 'Suspender Prone Ts', equipment: ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'],
  aliases: ['TRX T raise', 'Suspension T fly', 'Strap prone T'], bodyPart: 'Shoulders (rear deltoids)', secondary: ['Upper back', 'Core'], mechanics: 'Isolation (horizontal abduction, straight arms)', plane: 'Transverse',
  labels: ['Arms long in front', 'Open into a T', 'Hold the T', 'Bring the arms together', 'Arms long'], phaseIds: ['setup', 'open', 'top', 'close', 'reset'],
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'triceps*'] },
  notes: { post_deltoid: 'Opens the straight arms out to the sides (Schoenfeld 2013).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the T (Oyama 2010).', infraspinatus: 'Turns the arm out and steadies the shoulder.', lat_deltoid: 'Helps hold the arms up at shoulder height.', upper_traps: 'Steadies the shoulder girdle; should not shrug.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.', triceps: 'Keep the elbows long.' },
  cues: ['Face the anchor and lean back holding the handles, heels down, body straight, arms long in front at chest height.', 'Breathe out and open the straight arms out to the sides into a T, palms turning down; the body rises.', 'Hold the T; squeeze the shoulder blades together.', 'Breathe in and bring the arms back together in front under control.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Bending the elbows into a row', 'Keep the arms straight; stand more upright if needed.'], ['Shrugging', 'Shoulder blades back and down.'], ['Hips sagging', 'Squeeze the glutes; move as one piece.'], ['Arms dropping toward the hips', 'Open at shoulder height.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the fly (clinical opinion)', []]],
  kinExtra: [['Arm angle', 'Arms about 90 degrees from the trunk, opened in the transverse plane, work the rear deltoids and mid-trapezius (Schoenfeld 2013, Oyama 2010)', ['schoenfeld2013', 'oyama2010']], ['Elbow flexion', 'Elbows straight (standard technique)', []]],
  sources: ['schoenfeld2013', 'oyama2010'],
  rx: { sets: '2-3', reps: '10-15', tempo: '2-1-2-0', progression: 'Lower body angle' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain: stand more upright and shorten the range (clinical opinion).'], modify: ['Gymnastic rings work the same way.'], regressions: ['Stand more upright.'], progressions: ['Lean further back.', 'Pause 2 s in the T.'] },
});

const REACH = L.reach(4) + 7.6, D1 = [ENV('DU', 0.12), ENV('DN', 0.3), ENV('DZ', 0.95)];
const res = F.leanRowX(meta, {
  style: 'handle', alphaT: ENV('AT', 55), barY: ENV('BY', 240), anchorDX: ENV('ADX', -20), anchorZ: () => ENV('AZ', 12), reachFlex: 4, phaseIds: ['open', 'top', 'close'],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.scale(unit(V.add(V.scale(u, D1[0]), V.add(V.scale(n, D1[1]), [0, 0, D1[2]]))), REACH - 1.5)),
  solveKey: F.armSweep({ reach: REACH - 1.5, d1: D1 }), FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  sc: (f) => ({ protract: r1(6 - 20 * f), elevate: r1(2) }),
  arm: (f, W, ub, nb, S) => ({ thumb: V.add(V.scale(ub, 1 - 0.8 * f), V.scale(nb, 0.2 + 0.8 * f)), wDir: 0.4, wElbow: 0, ring: ENV('RW', 3), extra: [(Wx, q) => [q.ch.elbow_r.flex * 0.3]] }),
  guess: [[90, 80, 0, 5, 90], [60, 120, 0, 5, 90], [100, 90, 20, 5, 60]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const armAng = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const set = F.rowKin(ex, res);
set('Arm angle', 'setup', `Arms ≈${armAng(Wb)}° from the trunk, pointing at the anchor`); set('Arm angle', 'peak', `Arms opened ${Math.round(V.angle(V.sub(Wt.wrist_r.p, Wt.shoulder_r.p), V.sub(Wt.wrist_l.p, Wt.shoulder_l.p)))}° apart at the T, ≈${armAng(Wt)}° from the trunk`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}°`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° (straight)`);
const pk = F.fit(ex, 'trunkFlexion', 3);
const elbowMax = Math.max(...Object.values(poses).map((p) => p.ch.elbow_r.flex));
console.log(`${ID}: wrote ${L.write(ex)} arm ${armAng(Wb)}->${armAng(Wt)} elbowMax ${elbowMax} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (elbowMax > 12) fails.push(`elbows bend ${elbowMax}`);
F.fail(ID, fails);
