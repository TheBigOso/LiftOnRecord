// Ring Inverted Row parallel to the floor:
// gymnastic rings hung from a pull-up bar at shoulder width; the heels rest on a box so that the body is level
// with the floor at the top of the row. Body straight from heels to head, overhand grip (palms toward the feet), arms
// long with the head a little below the feet. Pull the chest up to the rings until the body is parallel to the floor,
// squeeze the shoulder blades, lower under control. The body turns about the heels on the box; each ring rides its
// strap sphere (b7-17 leanRowX = gear-g3-bars.js leanRow with footY). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'ring-inverted-row-parallel-to-the-floor', ENV = (k, d) => +(process.env[k] ?? d);
const BOX = ENV('BOX', 50);

const meta = F.rowMeta({
  id: ID, name: 'Ring Inverted Row parallel to the floor', url: '', refTitle: 'Ring Inverted Row parallel to the floor',
  aliases: ['Feet-elevated ring row', 'Horizontal ring row', 'Ring row, body parallel'], bodyPart: 'Back (lats, upper back)', equipment: ['Gymnastic rings', 'Pull-up bar (anchor)', 'Plyo box or bench (feet)'], difficulty: 'Advanced',
  cues: ['Heels on the box, rings at shoulder width, overhand grip; arms long, body straight, head a little below the feet.', 'Breathe out and pull the chest to the rings until the body is level with the floor.', 'Squeeze the shoulder blades together; keep the hips up.', 'Breathe in and lower slowly to long arms.', 'Keep the glutes and abs tight; repeat.'],
  mistakes: [['Hips sagging', 'Squeeze the glutes; the body moves as one piece.'], ['Chin reaching for the rings', 'Pull the chest, not the head, to the rings.'], ['Shrugging', 'Shoulder blades back and down.'], ['Half reps', 'Arms fully long at the bottom.']],
  kinExtra: [['Elbow flexion', 'About 100-120 degrees at the top, elbows about 45 degrees from the trunk (clinical opinion)', []]],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Use a stable box that cannot slide.', 'Shoulder pain: lower the feet and shorten the range (clinical opinion).'], modify: ['Suspension straps with handles work the same way.'], regressions: ['Heels on the floor (ring row).'], progressions: ['Weight vest.', 'Pause 2 s at the top.'] },
});

const res = F.leanRowX(meta, {
  style: 'ring', alphaT: ENV('AT', 1), alphaLo: -30, footY: BOX, barY: 215, anchorDX: ENV('ADX', 4), anchorZ: (Ht) => Ht[2] + ENV('AZ', 2),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -6)), V.add(V.scale(n, ENV('HN', 20)), [0, 0, ENV('HZ', 4)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -12 * f), V.add(V.scale(nb, 14 * (1 - f) - 2 * f), [0, 0, 4 + 10 * f]))), wElbow: 0.15 + 0.35 * f, ring: 2 }),
  guess: [[90, 80, 0, 10, 0], [80, 60, -30, 20, 20], [100, 90, 20, 5, -20]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const box = { id: 'box', kind: 'box', center: [r1(res.target.r[0] + 6), 0, 0], size: [40, BOX, 56] };
ex.props.push(box);
let bc = { d: 1e9 }; for (const W of res.Ws) { const c = X.boxClear(W, box, /^(hand|thumb|foot|toe)_/); if (c.d < bc.d) bc = c; }
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res, { angleSetup: `≈${Math.abs(Math.round(res.alphaB))}° head-down with the arms long, heels on a ${BOX} cm box`, anglePeak: `≈${Math.round(res.alphaT)}°: level with the floor at the top` });
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° at the top`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} box clear ${r1(bc.d)} ${bc.id} lowest ${r1(H.lowPoint ? L.shapeMinY(Wb).y : 0)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (bc.d < 0) fails.push(`body through the box (${bc.id})`);
F.fail(ID, fails);
