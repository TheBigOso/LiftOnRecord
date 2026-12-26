// Ring Single Arm Rear Delt Row:
// one gymnastic ring hangs from a pull-up bar in front of the right shoulder. The athlete leans back with the
// body straight from heels to head, heels planted, the right hand on the ring with an overhand grip (palm toward the
// feet), the left hand on the hip. Pull the ring to the chest with the elbow wide, about level with the shoulder (upper
// arm well out from the trunk), squeeze the shoulder blade back, lower to a long arm. The body turns about the heels;
// the ring rides its strap sphere (b7-17 leanRowX, single-arm mode). Authored on the right; the player mirrors it.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'ring-single-arm-rear-delt-row', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Ring Single Arm Rear Delt Row', url: '', refTitle: 'Ring Single Arm Rear Delt Row',
  aliases: ['One-arm ring rear delt row', 'Single-arm ring high row', 'One-arm suspension face row'], bodyPart: 'Shoulders (rear deltoid)', secondary: ['Upper back', 'Core'], side: 'right', plane: 'Transverse', laterality: 'Unilateral',
  muscles: { target: ['post_deltoid_r', 'rhomboids_midtrap_r'], synergist: ['infraspinatus_r', 'lats_r', 'biceps_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'upper_traps_r'] },
  notes: { post_deltoid_r: 'Pulls the upper arm back and out (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draws the shoulder blade back at the finish (Oyama 2010).', infraspinatus_r: 'Turns the upper arm out and steadies the shoulder.', lats_r: 'Helps pull the arm back.', biceps_r: 'Bends the elbow.', forearm_flexors_r: 'Grip.', core: 'Braces the trunk.', obliques: 'Stop the body twisting toward the free side.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keep the hips extended.', hamstrings: 'Help hold the hips up.', upper_traps_r: 'Steadies the shoulder girdle; should not shrug.' },
  cues: ['One ring in front of the right shoulder; right hand overhand on it, left hand on the hip; lean back, heels down, body straight.', 'Breathe out and pull the ring to the chest, elbow wide and level with the shoulder.', 'Squeeze the shoulder blade back; keep the hips and shoulders square.', 'Breathe in and lower slowly to a long arm.', 'Brace; repeat, then switch sides.'],
  mistakes: [['Body twisting open toward the ring', 'Keep the hips and shoulders square to the anchor.'], ['Elbow dropping to the ribs', 'Keep it high and wide.'], ['Shrugging', 'Pull the shoulder blade back, not up.'], ['Hips sagging', 'Squeeze the glutes.']],
  kinExtra: [['Elbow flare', 'Upper arm about 70-90 degrees out from the trunk at the top shifts the work toward the rear deltoid (Schoenfeld 2013, Oyama 2010)', ['schoenfeld2013', 'oyama2010']], ['Elbow flexion', 'About 100-120 degrees at the top (clinical opinion)', []]],
  sources: ['schoenfeld2013', 'oyama2010'],
  rx: { sets: '2-3', reps: '8-12 per arm', tempo: '1-1-2-0', progression: 'Lower body angle' },
  safety: { cautions: ['Check the anchor and the strap before each set; anchor only to a sturdy bar.', 'Shoulder pain: stand more upright and shorten the range (clinical opinion).'], modify: ['A suspension handle works the same way.'], regressions: ['Stand more upright, or use both rings.'], progressions: ['Lean further back.', 'Pause 2 s at the top.'] },
});

let hip = null;
const res = F.leanRowX(meta, {
  style: 'ring', single: true, alphaT: ENV('AT', 52), barY: 230, anchorDX: ENV('ADX', 4), anchorZ: (Ht) => Ht[2] + ENV('AZ', 2),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, 1), V.add(V.scale(n, 24), [0, 0, 8]))),
  sc: (f) => ({ protract: r1(6 - 18 * f), elevate: r1(2 * f) }),
  leftArm: (p) => { if (!hip) hip = H.handsOnHips(clone(p)); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) p.ch[j] = clone(hip.ch[j]); },
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -3 * f), V.add(V.scale(nb, 14 * (1 - f) - 3 * f), [0, 0, 6 + 16 * f]))), wElbow: 0.15 + 0.35 * f, ring: 2 }),
  guess: [[90, 80, 0, 10, 0], [80, 60, -30, 20, 20], [100, 90, 20, 5, -20]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const flare = Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), V.sub(Wt.pelvis.p, Wt.neck_c7.p)));
const set = F.rowKin(ex, res, { strapNote: 'One strap and ring' });
set('Elbow flare', 'setup', 'Arm long toward the ring'); set('Elbow flare', 'peak', `Upper arm ≈${flare}° from the trunk, hand at the chest`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arm long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° at the top`);
// free hand stays on the hip (no contact; check it does not pass into the trunk)
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} flare ${flare} peak ${pk.toFixed(1)} leftArm ${JSON.stringify(poses.r0.ch.shoulder_l)}\n  ${F.loopLine(res)}`);
if (flare < 60) fails.push(`elbow not wide (${flare})`);
F.fail(ID, fails);
