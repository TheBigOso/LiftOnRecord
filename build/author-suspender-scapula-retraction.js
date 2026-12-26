// Suspender Scapula Retraction:
// a suspension-strap scapular row. Straps with handles hang from a pull-up bar; the athlete faces the anchor and leans
// back with the body straight from heels to head, heels planted, arms straight toward the anchor, palms facing. Keeping
// the elbows locked, squeeze the shoulder blades back and together: the chest rises a few cm toward the handles with no
// elbow bend; hold, then let the shoulder blades spread forward again under control. Each key's body angle puts the grip
// on its strap sphere with the arm pointing at the anchor at a constant length while only the shoulder girdle moves
// (b8-49.js armPath on b7-17 leanRowX). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const B = require('./families/b8-49');
const ID = 'suspender-scapula-retraction', ENV = (k, d) => +(process.env[k] ?? d);
const unit = B.unit;

const meta = F.rowMeta({
  id: ID, name: 'Suspender Scapula Retraction', url: '', refTitle: 'Suspender Scapula Retraction', equipment: ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'],
  aliases: ['TRX scapular retraction', 'Suspension scapular row', 'Strap scap pull'], bodyPart: 'Back (mid trapezius, rhomboids)', secondary: ['Rear shoulders', 'Core'], mechanics: 'Isolation (scapular retraction, straight arms)', plane: 'Sagittal', difficulty: 'Beginner',
  T: [0.6, 1.6, 2.4, 3.6, 4.2], labels: ['Arms long', 'Squeeze the shoulder blades', 'Hold', 'Let the shoulder blades spread', 'Arms long'], phaseIds: ['setup', 'retract', 'top', 'release', 'reset'],
  muscles: { target: ['rhomboids_midtrap*'], synergist: ['upper_traps*', 'post_deltoid*', 'lats*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'biceps*', 'forearm_flexors*'] },
  notes: { rhomboids_midtrap: 'Draw the shoulder blades back and together; the main movers here (Ekstrom 2003).', upper_traps: 'The lower and middle fibres help set the shoulder blades back and down; should not shrug.', post_deltoid: 'Holds the upper arm in line.', lats: 'Keep the shoulders down.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.', biceps: 'Steadies the straight elbow.', forearm_flexors: 'Grip.' },
  cues: ['Face the anchor and lean back holding the handles, heels down, body straight, arms long, palms facing.', 'Breathe out and squeeze the shoulder blades back and together; the chest rises a little, the elbows stay straight.', 'Hold the squeeze; shoulders down, away from the ears.', 'Breathe in and let the shoulder blades spread forward slowly.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Bending the elbows into a row', 'Keep the arms straight; only the shoulder blades move.'], ['Shrugging', 'Draw the shoulder blades back and down.'], ['Hips sagging', 'Squeeze the glutes; move as one piece.'], ['Pushing the chin forward', 'Keep the neck long and in line with the body.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the squeeze (clinical opinion)', []]],
  kinExtra: [['Shoulder girdle', 'Retraction from a protracted start; mid-trapezius and rhomboids work hardest in retraction (Ekstrom 2003)', ['ekstrom2003']], ['Elbow flexion', 'Elbows straight throughout (standard technique)', []]],
  sources: ['ekstrom2003', 'fenwick2009'],
  rx: { sets: '2-3', reps: '10-15', tempo: '1-2-2-0', progression: 'Lower body angle, then longer holds' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder or neck pain: stand more upright (clinical opinion).'], modify: ['Gymnastic rings work the same way.'], regressions: ['Stand more upright.', 'Band pull-apart.'], progressions: ['Lean further back.', 'Suspension row.'] },
});

const REACH = L.reach(4) + 7.6, BAR = ENV('BY', 240);
const res = F.leanRowX(meta, {
  style: 'handle', alphaT: ENV('AT', 45), barY: BAR, reachFlex: 4, phaseIds: ['retract', 'top', 'release'],
  anchorAt: (W, u, n) => { const d = unit(V.add(n, V.scale(u, ENV('DU', 0.12)))), h = V.add(W.shoulder_r.p, V.scale(d, REACH - 1.5)), t = (BAR - 1.6 - h[1]) / d[1]; return [h[0] + t * d[0], BAR - 1.6, h[2] + ENV('AZ', 2)]; },
  topHand: (W, u, n, pre) => V.add(W.shoulder_r.p, V.scale(unit(V.sub(pre, W.shoulder_r.p)), REACH - 1.5)),
  solveKey: B.armPath({ reach: () => REACH - 1.5, dir: (f, d0) => d0 }), FS: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1],
  sc: (f) => ({ protract: r1(14 - 30 * f), elevate: r1(2 - 6 * f) }),
  arm: (f, W, ub, nb) => ({ thumb: ub, wDir: 0.4, wElbow: 0, ring: ENV('RW', 3), extra: [(Wx, q) => [q.ch.elbow_r.flex * 0.3]] }),
  guess: [[90, 80, 0, 5, 90], [60, 100, 0, 5, 90], [100, 90, 20, 5, 60]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res);
set('Shoulder girdle', 'setup', `Shoulder blades spread (protraction ${poses.r0.ch.sc_r.protract}°)`); set('Shoulder girdle', 'peak', `Squeezed back (protraction ${poses[`r${N}`].ch.sc_r.protract}°); chest ${r1(Wt.neck_c7.p[1] - Wb.neck_c7.p[1])} cm higher`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}°`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° (straight)`);
const pk = F.fit(ex, 'trunkFlexion', 2);
const elbowMax = Math.max(...Object.values(poses).map((p) => p.ch.elbow_r.flex));
console.log(`${ID}: wrote ${L.write(ex)} elbowMax ${elbowMax} peak ${pk.toFixed(1)} rise ${r1(Wt.neck_c7.p[1] - Wb.neck_c7.p[1])}\n  ${F.loopLine(res)}`);
if (elbowMax > 12) fails.push(`elbows bend ${elbowMax}`);
F.fail(ID, fails);
