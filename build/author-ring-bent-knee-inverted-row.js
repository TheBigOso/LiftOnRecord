// Ring Bent Knee Inverted Row:
// gymnastic rings hang from a pull-up bar at shoulder width. The athlete hangs under them with the feet flat on the
// floor, knees bent about 90 degrees, and the body straight from the knees to the head (hips extended), overhand grip
// (palms toward the feet), arms long. Pull the chest up to the rings, elbows about 45 degrees from the body, squeeze the
// shoulder blades, lower under control. The knees-to-head line turns about the knees while the feet stay flat (b7-17
// leanRowX with a custom pivot: the root is placed so the knee joint stays put; leg contacts keep the feet flat and the
// IK bends the knees). Bilateral.
const L = require('./lib');
const { V, r1, rig } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'ring-bent-knee-inverted-row', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.rowMeta({
  id: ID, name: 'Ring Bent Knee Inverted Row', url: '', refTitle: 'Ring Bent Knee Inverted Row',
  aliases: ['Bent-knee ring row', 'Ring row, feet flat', 'Table-top ring row'], bodyPart: 'Back (lats, upper back)', equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'], difficulty: 'Beginner',
  cues: ['Rings at shoulder width, overhand grip; feet flat, knees bent about 90 degrees, body straight from knees to head, arms long.', 'Breathe out and pull the chest up to the rings, elbows about 45 degrees from the body.', 'Squeeze the shoulder blades together; keep the hips up.', 'Breathe in and lower under control to long arms.', 'Keep the glutes tight; repeat.'],
  mistakes: [['Hips sagging', 'Squeeze the glutes: knees, hips and shoulders stay in line.'], ['Pulling with the chin', 'Lead with the chest; keep the neck long.'], ['Shrugging', 'Shoulder blades back and down.'], ['Feet sliding', 'Keep the feet flat and the knees over the ankles.']],
  kinExtra: [['Elbow flexion', 'About 100-120 degrees at the top, elbows about 45 degrees from the trunk (clinical opinion)', []], ['Knee flexion', 'About 90 degrees: the bent knees shorten the lever and make the row easier (clinical opinion)', []]],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain: shorten the range (clinical opinion).'], modify: ['Suspension straps with handles work the same way.'], regressions: ['Raise the rings.'], progressions: ['Straight legs (ring row).', 'Feet on a box.'] },
});

// custom pivot: knee joint fixed at K, feet flat at A (one shank length away), body straight from knee to head
const LB = X.leanBody({ half: 11, ankle: 0, knee: 0 });
const SHANK = V.len(rig.byId.ankle_r.offset), DXA = ENV('DXA', 10), HALF = r1(L.fk(LB.at0(0)).hip_r.p[2]);
const K = { r: [100, r1(L.ANKLE_H + Math.sqrt(SHANK * SHANK - DXA * DXA)), HALF], l: [100, r1(L.ANKLE_H + Math.sqrt(SHANK * SHANK - DXA * DXA)), -HALF] };
const target = { r: [100 + DXA, L.ANKLE_H, HALF], l: [100 + DXA, L.ANKLE_H, -HALF] };
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, 0), pole: [0.2, 1, 0] }));
const bodyAt = (alpha) => { const p = LB.at0(alpha), W = L.fk(p), d = V.sub(K.r, W.knee_r.p); p.root.pos = V.add(p.root.pos, [d[0], d[1], 0]).map(r1); p.ik = { leg_r: { target: target.r, weight: 1 }, leg_l: { target: target.l, weight: 1 } }; return p; };

const res = F.leanRowX(meta, {
  style: 'ring', custom: { bodyAt, contacts, target }, alphaT: ENV('AT', 8), alphaLo: -35, barY: 215, anchorDX: ENV('ADX', 4), anchorZ: (Ht) => Ht[2] + ENV('AZ', 2),
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -6)), V.add(V.scale(n, ENV('HN', 20)), [0, 0, ENV('HZ', 4)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -12 * f), V.add(V.scale(nb, 14 * (1 - f) - 2 * f), [0, 0, 4 + 10 * f]))), wElbow: 0.15 + 0.35 * f, ring: 2 }),
  guess: [[90, 80, 0, 10, 0], [80, 60, -30, 20, 20], [100, 90, 20, 5, -20]],
});
const { ex, poses, N } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
let kneeErr = 0; for (const W of res.Ws) kneeErr = Math.max(kneeErr, V.len(V.sub(W.knee_r.p, K.r)));
const set = F.rowKin(ex, res, { angleSetup: `Knees-to-head line ≈${Math.abs(Math.round(res.alphaB))}° below level with the arms long, feet flat`, anglePeak: `≈${Math.round(res.alphaT)}° above level at the top` });
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° at the top`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}° with the arms long`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top (feet flat)`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} kneeErr ${kneeErr.toFixed(2)} knee ${Math.round(H.kneeOf(Wb, 'r'))}-${Math.round(H.kneeOf(Wt, 'r'))} lowest ${r1(L.shapeMinY(Wb).y)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (kneeErr > 1) fails.push(`knees drift ${kneeErr.toFixed(1)} cm`);
F.fail(ID, fails);
if (process.env.DBG) for (const k of [0, 60, 120]) console.log(res.Ws[k].knee_r.p.map(r1), K.r, res.Ws[k].hip_r.p.map(r1), res.Ws[k].ankle_r.p.map(r1));
