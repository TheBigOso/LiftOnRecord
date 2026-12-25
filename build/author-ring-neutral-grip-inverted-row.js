// Ring Neutral Grip Inverted Row:
// gymnastic rings hang from a pull-up bar at shoulder width. The athlete leans back under them with the body straight from
// heels to head, heels planted, a neutral grip on the rings (palms facing each other, thumbs toward the head), arms long.
// Pull the chest up between the rings, elbows close to the sides, squeeze the shoulder blades, lower under control. The
// body turns about the heels; each ring rides its strap sphere (b7-17 leanRowX). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'ring-neutral-grip-inverted-row', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Ring Neutral Grip Inverted Row', url: '', refTitle: 'Ring Neutral Grip Inverted Row',
  aliases: ['Ring hammer grip row', 'Neutral grip ring row', 'Ring inverted row (palms in)'], bodyPart: 'Back', secondary: ['Biceps', 'Rear shoulders', 'Core'],
  cues: ['Lean back under the rings, heels down, body straight; palms face each other, arms long.', 'Breathe out and pull the chest up between the rings, elbows close to the sides.', 'Squeeze the shoulder blades together; keep the body in one line.', 'Breathe in and lower slowly to long arms.', 'Brace; repeat.'],
  mistakes: [['Hips sagging', 'Squeeze the glutes; move as one piece.'], ['Elbows flaring wide', 'Keep them close to the ribs with the palms facing.'], ['Shrugging', 'Shoulder blades back and down.'], ['Head poking forward', 'Keep the neck long.']],
  kinExtra: [['Elbow flexion', 'About 90-110 degrees at the top, rings beside the lower chest (standard technique)', []]],
  rx: { sets: '3', reps: '8-12', tempo: '1-1-2-0', progression: 'Lower the body angle, then raise the feet' },
});
const res = F.leanRowX(meta, {
  style: 'ring', alphaT: ENV('AT', 50), barY: 225, anchorDX: ENV('ADX', 6), anchorZ: (Ht) => Ht[2] + ENV('AZ', 2),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -12)), V.add(V.scale(n, ENV('HN', 14)), [0, 0, ENV('HZ', 3)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: ub, palm: [0, 0, -1], wDir: 0.8, elbow: V.add(S, V.add(V.scale(ub, -18 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, 6 + 2 * f]))), wElbow: 0.3 * f, ring: 2 }),
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res, { strapNote: 'One strap per ring' });
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the rings beside the chest`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${X.elbowDeg(Wb)}->${X.elbowDeg(Wt)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
