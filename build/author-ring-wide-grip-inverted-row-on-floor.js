// Ring Wide Grip Inverted Row on floor:
// gymnastic rings hung low from a pull-up bar, anchored wide (one strap per ring). The athlete lies almost flat
// under them, heels on the floor, body straight, arms long, an overhand grip on the rings well outside the shoulders
// (palms toward the feet). Pull the chest up between the rings with the elbows wide, squeeze the shoulder blades, lower
// until the back is just off the floor. The body turns about the heels; each ring rides its strap sphere and is turned in
// the hand to sit along its strap (b7-17 leanRowX = gear-g3-bars.js leanRow). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'ring-wide-grip-inverted-row-on-floor', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Ring Wide Grip Inverted Row on floor', url: '', refTitle: 'Ring Wide Grip Inverted Row on floor',
  aliases: ['Wide-grip ring row from the floor', 'Low ring wide row', 'Ring inverted row, wide grip'], bodyPart: 'Back (upper back, lats)', equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'], plane: 'Transverse',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*', 'lats*'], synergist: ['infraspinatus*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'upper_traps*'] },
  notes: { rhomboids_midtrap: 'Draw the shoulder blades together at the top.', post_deltoid: 'Pulls the upper arm back and out (wide grip).', lats: 'Pull the upper arm down and back.', infraspinatus: 'Steadies the shoulder.', biceps: 'Bends the elbow.', forearm_flexors: 'Grip.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help the glutes hold the hips up.', upper_traps: 'Steadies the shoulder girdle; should not shrug.' },
  cues: ['Rings low and wide; lie under them, overhand grip outside the shoulders, heels down, body straight.', 'Breathe out and pull the chest up between the rings, elbows wide.', 'Squeeze the shoulder blades together; keep the neck long.', 'Breathe in and lower until the back is just off the floor.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Hips sagging to the floor', 'Squeeze the glutes; the body moves as one piece.'], ['Elbows dropping to the ribs', 'Keep them wide, about level with the shoulders.'], ['Shrugging', 'Pull the shoulder blades back, not up.'], ['Resting on the floor between reps', 'Stop just above it and keep the tension.']],
  kinExtra: [['Elbow flare', 'Upper arms about 70-90 degrees out from the trunk at the top shift the work toward the rear deltoids and mid-trapezius (Schoenfeld 2013, Oyama 2010)', ['schoenfeld2013', 'oyama2010']], ['Elbow flexion', 'About 100-120 degrees at the top (clinical opinion)', []]],
  sources: ['fenwick2009', 'schoenfeld2013', 'oyama2010'],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain: narrow the grip and shorten the range (clinical opinion).'], modify: ['Suspension straps with handles work the same way.'], regressions: ['Raise the rings so the body is more upright.'], progressions: ['Feet on a box.', 'Pause 2 s at the top.'] },
});

const res = F.leanRowX(meta, {
  style: 'ring', alphaT: ENV('AT', 21), alphaLo: 3, barY: 215, anchorDX: ENV('ADX', 2), anchorZ: (Ht) => Ht[2] + ENV('AZ', 3),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -3)), V.add(V.scale(n, ENV('HN', 20)), [0, 0, ENV('HZ', 22)]))),
  sc: (f) => ({ protract: r1(6 - 18 * f), elevate: r1(2 * f) }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -4 * f), V.add(V.scale(nb, 14 * (1 - f) - 4 * f), [0, 0, 8 + 18 * f]))), wElbow: 0.15 + 0.35 * f, ring: 2 }),
  guess: [[90, 80, 0, 10, 0], [80, 60, -30, 20, 20], [100, 90, 20, 5, -20]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const flare = Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), V.sub(Wt.pelvis.p, Wt.neck_c7.p)));
const backY = Math.min(...['chest', 'traps_r', 'traps_l', 'ribcage'].map((id) => require('./families/hips').bottomOf(Wb, id)));
const set = F.rowKin(ex, res, { angleSetup: `≈${Math.round(res.alphaB)}° above the floor (back ${r1(backY)} cm off it), heels down` });
set('Elbow flare', 'setup', `Arms long, hands ${Math.round(2 * res.Ht[2])} cm apart (wide)`); set('Elbow flare', 'peak', `Upper arms ≈${flare}° from the trunk at the top`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° at the top`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} flare ${flare} back ${r1(backY)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (flare < 55) fails.push(`elbows not wide (${flare})`);
F.fail(ID, fails);
