// Suspender YW Raise: straps
// with handles hang from a pull-up bar; the athlete faces the anchor and leans back with the body straight from heels to
// head, heels planted, arms long toward the anchor. Sweep the straight arms up and out into a Y overhead (the body
// rises), then pull the elbows down and back toward the ribs into a W (elbows bent, hands beside the head, shoulder
// blades squeezed down and together; the body rises further), then reverse W, Y and back to arms long. Each key's body
// angle puts the grip on its strap sphere: the grip follows a path in the trunk frame from the anchor direction to the
// Y (straight arm) and on to the W (elbow bent about 90 degrees) (b8-49.js armPath on b7-17 leanRowX). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const B = require('./families/b8-49');
const ID = 'suspender-yw-raise', ENV = (k, d) => +(process.env[k] ?? d);
const unit = B.unit;

const meta = F.rowMeta({
  id: ID, name: 'Suspender YW raise', url: '', refTitle: 'Suspender YW raise', equipment: ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'],
  aliases: ['TRX Y to W raise', 'Suspension Y-W', 'Strap Y to W pull'], bodyPart: 'Back and shoulders (lower and middle trapezius, rear deltoids)', secondary: ['Rotator cuff', 'Core'], mechanics: 'Compound (shoulder flexion-abduction, then shoulder extension with elbow flexion)', plane: 'Multiplanar',
  T: [0.5, 2.6, 3.0, 5.0, 5.5], labels: ['Arms long', 'Raise to Y, pull to W', 'Hold the W', 'Back through the Y', 'Arms long'], phaseIds: ['setup', 'raise', 'top', 'lower', 'reset'],
  muscles: { target: ['upper_traps*', 'rhomboids_midtrap*', 'post_deltoid*'], synergist: ['lat_deltoid*', 'infraspinatus*', 'serratus*', 'lats*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'biceps*', 'forearm_flexors*'] },
  notes: { upper_traps: 'Lower and upper trapezius rotate the shoulder blades up in the Y (Ekstrom 2003).', rhomboids_midtrap: 'Squeeze the shoulder blades together in the W.', post_deltoid: 'Pulls the arms back.', lat_deltoid: 'Raises the arms out to the Y.', infraspinatus: 'Turns the arm out in the W.', serratus: 'Rotates the shoulder blades upward in the Y.', lats: 'Pull the elbows down into the W.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.', biceps: 'Bends the elbows into the W.', forearm_flexors: 'Grip.' },
  cues: ['Face the anchor and lean back holding the handles, heels down, body straight, arms long.', 'Breathe out, sweep the straight arms up into a Y, then pull the elbows down and back into a W.', 'Hold the W; shoulder blades down and together, hands beside the head.', 'Breathe in, reach back up through the Y and lower the arms in front under control.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Shrugging in the Y', 'Reach long but keep the shoulder blades down.'], ['Elbows drifting forward in the W', 'Pull the elbows back toward the hips.'], ['Hips sagging', 'Squeeze the glutes; move as one piece.'], ['Arching the low back', 'Ribs in, abs braced.']],
  kinFirst: [['Body angle', 'The more upright the body, the easier the raise (clinical opinion)', []]],
  kinExtra: [['Arm path', 'Y about 120-150 degrees from the trunk targets the lower trapezius; the W adds retraction and external rotation (Ekstrom 2003)', ['ekstrom2003']], ['Elbow flexion', 'Straight in the Y, about 90 degrees in the W (standard technique)', []]],
  sources: ['ekstrom2003', 'fenwick2009'],
  rx: { sets: '2-3', reps: '8-12', tempo: '2-1-2-0', progression: 'Lower body angle' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain or pinching overhead: stand more upright and raise only as high as is pain-free (clinical opinion).'], modify: ['Gymnastic rings work the same way.'], regressions: ['Stand more upright.', 'Prone Y and W on the floor.'], progressions: ['Lean further back.', 'Pause in each letter.'] },
});

const REACH = L.reach(4) + 7.6, R0 = REACH - 1.5;
const Y = [0.75, 0.45, 0.5];
const E = unit([ENV('EU', -0.15), ENV('EN', -0.2), 1]), HW = unit([1, ENV('HN', 0.25), ENV('HZ', 0.15)]);
const GW = V.add(V.scale(E, 24.4), V.scale(HW, ENV('FR', 30))), RW = V.len(GW), DW = unit(GW);
const S1 = 0.5;
const res = F.leanRowX(meta, {
  style: 'handle', alphaT: ENV('AT', 55), barY: ENV('BY', 260), anchorDX: ENV('ADX', -90), anchorZ: (Ht) => Ht[2] + ENV('AZ', 4), reachFlex: 4, phaseIds: ['raise', 'top', 'lower'],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.scale(unit(V.add(V.scale(u, Y[0]), V.add(V.scale(n, Y[1]), [0, 0, Y[2]]))), R0)),
  solveKey: B.armPath({ reach: (f) => (f <= S1 ? R0 : R0 + (RW - R0) * (f - S1) / (1 - S1)), dir: (f, d0) => (f <= S1 ? B.slerp(d0, Y, f / S1) : B.slerp(Y, DW, (f - S1) / (1 - S1))) }),
  FS: [0, 0.07, 0.14, 0.21, 0.28, 0.35, 0.42, 0.5, 0.515, 0.53, 0.545, 0.56, 0.58, 0.62, 0.66, 0.7, 0.74, 0.78, 0.82, 0.86, 0.9, 0.95, 1],
  sc: (f) => (f <= S1 ? { protract: r1(4 - 8 * f / S1), elevate: r1(4 + 14 * f / S1) } : { protract: r1(-4 - 14 * (f - S1) / (1 - S1)), elevate: r1(18 - 22 * (f - S1) / (1 - S1)) }),
  arm: (f, W, ub, nb, S) => {
    const g = f <= S1 ? 0 : (f - S1) / (1 - S1);
    const toW = (d) => unit(V.add(V.scale(ub, d[0]), V.add(V.scale(nb, d[1]), [0, 0, d[2]])));
    const elbow = g > 0 ? V.add(S, V.scale(toW(B.slerp(Y, E, g)), 24.4)) : undefined;
    return { thumb: f <= S1 ? V.add(V.scale(ub, f / S1), V.scale(nb, 1 - f / S1)) : V.add(V.scale(ub, 1 - g), V.scale(V.scale(nb, -1), g * 0.3)), wDir: 0.4, elbow, wElbow: 1.2 * Math.min(1, 3 * g), ring: ENV('RW', 3), extra: [(Wx, q) => [q.ch.elbow_r.flex * 0.3 * Math.max(0, 1 - 3 * g)]] };
  },
  guess: [[90, 80, 0, 5, 90], [60, 120, 0, 5, 90], [100, 90, 20, 5, 60], [0, 90, 60, 90, 0]],
});
const { ex, poses, N, contacts } = res;
// the straight-arm Y keys leave the upper-arm twist free (shoulder axial vs forearm pronation); hand that twist over to
// the W branch gradually across the Y keys so the bend into the W does not flip the arm
const iy = 7;
for (const s of ['r', 'l']) {
  const d = poses[`r${iy + 1}`].ch[`shoulder_${s}`].axial - poses[`r${iy}`].ch[`shoulder_${s}`].axial;
  for (let i = 1; i <= iy; i++) { const k = d * i / iy, p = poses[`r${i}`]; p.ch[`shoulder_${s}`].axial = r1(p.ch[`shoulder_${s}`].axial + k); p.ch[`wrist_${s}`].pron = r1(p.ch[`wrist_${s}`].pron - k); }
}
const RL = require('./families/b7-18').relean(res);
const fails = res.fails.filter((m) => !/straps change length/.test(m));
if (RL.strap[1] - RL.strap[0] > 1.5) fails.push(`straps change length ${r1(RL.strap[1] - RL.strap[0])} cm`);
if (RL.sc.d < 0) fails.push('strap through the body');
res.lp.strap = RL.strap;
const Wb = L.fk(poses.r0, contacts), Wy = L.fk(poses[`r${iy}`], contacts), Wt = L.fk(poses[`r${N}`], contacts);
const armAng = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const set = F.rowKin(ex, res);
set('Arm path', 'setup', `Arms ≈${armAng(Wb)}° from the trunk, pointing at the anchor`); set('Arm path', 'peak', `Y ≈${armAng(Wy)}° from the trunk, then W with the elbows ${r1(Wt.shoulder_r.p[1] - Wt.elbow_r.p[1])} cm below the shoulders`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wy)}° in the Y`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° in the W`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} Y ${armAng(Wy)} elbowY ${X.elbowDeg(Wy)} elbowW ${X.elbowDeg(Wt)} peak ${pk.toFixed(1)} RW ${r1(RW)}\n  ${F.loopLine(res)}`);
if (X.elbowDeg(Wy) > 15) fails.push('elbows bend in the Y');
F.fail(ID, fails);
