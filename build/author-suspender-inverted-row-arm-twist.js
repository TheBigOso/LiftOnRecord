// Suspender Inverted Row Arm Twist:
// two suspension straps hang from one anchor on a pull-up bar; the athlete leans back under it with the body
// straight from heels to head, heels planted, a handle in each hand with a neutral grip (palms facing, thumbs toward the
// head), arms long. Row the chest up to the hands and twist the forearms on the way up so the palms turn to face the head
// (underhand) at the top, elbows close to the sides; squeeze, then lower and turn back to neutral. The body turns about
// the heels; each handle rides its strap sphere (b7-17 leanRowX). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'suspender-inverted-row-arm-twist', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.rowMeta({
  id: ID, name: 'Suspender Inverted Row Arm Twist', url: '', refTitle: 'Suspender Inverted Row Arm Twist',
  aliases: ['Suspension row with twist', 'TRX row with supination', 'Suspension neutral-to-underhand row'], bodyPart: 'Back', secondary: ['Biceps', 'Rear shoulders', 'Forearms', 'Core'],
  equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'upper_traps*'] },
  notes: { biceps: 'Bends the elbow and turns the palm up in the twist.' },
  labels: ['Arms long, palms in', 'Row and twist', 'Squeeze, palms up', 'Lower and untwist', 'Arms long'],
  cues: ['Lean back under the anchor, heels down, body straight; handles in a neutral grip, arms long.', 'Breathe out and row the chest up, twisting the palms to face you as the elbows pass the ribs.', 'Squeeze the shoulder blades; palms up, elbows close.', 'Breathe in, lower slowly and turn the palms back in.', 'Brace; repeat.'],
  mistakes: [['Twisting only at the wrist', 'Turn the whole forearm as the elbow bends.'], ['Hips sagging', 'Squeeze the glutes.'], ['Elbows flaring', 'Keep them close to the ribs.'], ['Shrugging', 'Shoulder blades back and down.']],
  kinExtra: [['Forearm rotation', 'Neutral grip at the bottom, palms up at the top (standard technique)', []], ['Elbow flexion', 'About 110-130 degrees at the top (standard technique)', []]],
  rx: { sets: '3', reps: '8-12', tempo: '1-1-2-0', progression: 'Lower the body angle' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Elbow or wrist pain in the twist: keep the neutral grip (clinical opinion).'], modify: [], regressions: ['Stand more upright.'], progressions: ['Feet on a box.', 'Pause 2 s at the top.'] },
});
const slerp = (a, b, f) => unit(V.add(V.scale(a, 1 - f), V.scale(b, f)));
const res = F.leanRowX(meta, {
  style: 'handle', alphaT: ENV('AT', 52), barY: 215, anchorDX: ENV('ADX', 6), anchorZ: 0,
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -12)), V.add(V.scale(n, ENV('HN', 15)), [0, 0, ENV('HZ', 2)]))),
  sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
  arm: (f, W, ub, nb, S) => ({ thumb: slerp(ub, [0, 0, 1], f), palm: slerp([0, 0, -1], ub, f), wDir: 0.8, elbow: V.add(S, V.add(V.scale(ub, -18 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, 5 + 1 * f]))), wElbow: 0.3 * f, extra: [(Wx, q) => [Math.max(0, q.ch.wrist_r.pron - 60) * 0.2, Math.min(0, q.ch.wrist_r.pron + 60) * 0.2]] }),
  guess: [[85, 80, 0, 25, 20], [70, 60, 20, 30, 0], [90, 90, -20, 25, 40]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const set = F.rowKin(ex, res, { strapNote: 'Two straps from one anchor' });
set('Forearm rotation', 'setup', `Neutral grip (wrist pron ${poses.r0.ch.wrist_r.pron}°)`); set('Forearm rotation', 'peak', `Palms toward the head (wrist pron ${poses[`r${N}`].ch.wrist_r.pron}°)`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the hands at the chest`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${X.elbowDeg(Wb)}->${X.elbowDeg(Wt)} pron ${Object.values(poses).map((p) => p.ch.wrist_r.pron)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
F.fail(ID, fails);
