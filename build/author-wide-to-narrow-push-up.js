// Wide to Narrow Push Up:
// a wide-hand push-up, then walk the hands in one at a time (right, then left) to a narrow grip under the chest,
// do a narrow push-up with the elbows tucked back, and walk the hands back out (right, then left). Feet planted on the
// balls of the feet throughout, body in one line. Bilateral. Two push families (push.js makePush) with the same feet and
// different hand widths; while a hand moves its contact is released (weight 0) and the arm is FK, lifted a few cm.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const H = require('./families/hips');
const P = require('./families/b8-64');
const ID = 'wide-to-narrow-push-up';
const meta = P.derive('push-up', ID, {
  url: '', name: 'Wide to Narrow Push Up',
  aliases: ['Wide and narrow push-up combo', 'Wide-to-close push-up', 'Hand-walk push-up (wide and narrow)'], difficulty: 'Intermediate',
  mechanics: 'Compound (horizontal shoulder flexion and elbow extension at two hand widths)',
  retime: { setup: [0, 0.6], lower: [0.6, 2.0], bottom: [2.0, 2.2], press: [2.2, 3.4], reset: [3.4, 8.8] },
  labels: { lower: 'Wide push-up: lower', bottom: 'Chest near the floor', press: 'Press up', reset: 'Walk in, narrow push-up, walk out' },
  cueText: { c1: 'High plank with the hands wide (about 1.5x shoulder width), on the balls of the feet, body in one line.', c2: 'Wide push-up: lower the whole body as one piece, elbows out at about 45-60 degrees.', c3: 'Chest a few centimetres above the floor.', c4: 'Push the floor away until the arms are straight.', c5: 'Walk the hands in under the chest one at a time, do a narrow push-up with the elbows tucked back, then walk the hands back out.' },
  kinNorm: { 'Hand width': 'Wide: about 1.5x shoulder width; narrow: inside shoulder width, under the chest. Wider hands shift work toward the chest, narrower toward the triceps (Kim 2016; Marcolin 2015)', 'Elbow tuck': 'Wider in the wide push-up, tucked close to the body in the narrow one (clinical opinion)' },
  dropKin: ['Load on the hands'],
  addMistake: [{ id: 'm6', mistake: 'Hips swaying while the hands walk', fix: 'Brace and keep the hips square as each hand moves.' }],
});
// four push-up phases + the long combined last phase: activation for the second push-up inside 'reset'
for (const k of Object.keys(meta.activation)) { const c = meta.activation[k]; const pk = Math.max(...c.map((x) => x[1])), lo = c[0][1]; meta.activation[k] = [[0, lo], [0.6, lo], [2.0, pk], [2.2, pk], [3.4, lo], [4.4, lo * 1.3], [5.8, pk], [6.0, pk], [7.2, lo], [8.8, lo]]; }
require('fs').writeFileSync(require('path').join(__dirname, 'meta', `${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
const WZ = 33, NZ = 12, HX = 46, BOT = 11;
const POLE = [-1, 0.32, 0.4];
const Fw = makePush({ handY: 0, handZ: WZ, ankleZ: 8, footTilt: -8, flarePole: POLE });
const Fn = makePush({ handY: 0, handZ: NZ, ankleZ: 8, footTilt: -8, flarePole: POLE });
const T = { hold: 0.6, down: 1.4, pause: 0.2, up: 1.2, D: 3.4 };
const A = Fw.rep(HX, { topElbow: 8, botChest: BOT, T }), B = Fn.rep(HX - 2, { topElbow: 8, botChest: BOT + 1, T });
const poses = {}, keys = [];
for (const [n, p] of Object.entries(A.poses)) poses[`w_${n}`] = p;
for (const [n, p] of Object.entries(B.poses)) poses[`n_${n}`] = p;
for (const k of A.keyframes) keys.push([k.t, `w_${k.pose}`]);
const contacts = Fw.contacts;
const tgt = (F, s, x) => [r1(x), r1(F.handY + 2.6), s === 'r' ? F.handZ : -F.handZ];
// a hand move from target a to b on the body pose `body` (the other hand as it is): lifted halfway (weight 0, FK) and planted at b
const G = [{ shoulder_r: { plane: 90, elev: 78, axial: 0 }, elbow_r: { flex: 8 } }, { shoulder_r: { plane: 80, elev: 70, axial: 10 }, elbow_r: { flex: 20 } }];
const gs = (s) => G.map((g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k.replace('_r', `_${s}`), clone(v)])));
function fitAt(body, s, at, w) { let q = clone(body); q.ik[`arm_${s}`] = { target: at, weight: 1 }; q = H.fitArm(q, s, contacts[s === 'r' ? 0 : 1], at, gs(s)); delete q.__cost; return q; }
// targets change only between weight-0 keys: peel (hand 1 cm up over a), lift (halfway, 6 cm up), pre (1 cm over b), put (b)
function moveHand(body, s, a, b) {
  const up = (v, h) => V.add(v, [0, h, 0]).map(r1);
  const peel = fitAt(body, s, up(a, 2)); peel.ik[`arm_${s}`] = { target: a.slice(), weight: 0 };
  const lift = fitAt(body, s, up(V.scale(V.add(a, b), 0.5), 6)); lift.ik[`arm_${s}`] = { target: a.slice(), weight: 0 };
  const pre = fitAt(body, s, up(b, 2)); pre.ik[`arm_${s}`] = { target: b.slice(), weight: 0 };
  const put = fitAt(body, s, b); put.ik[`arm_${s}`] = { target: b.slice(), weight: 1 };
  return { peel, lift, pre, put };
}
// walk in: right then left (body of the wide top), finishing on the narrow top
// full arm channels (wrist included) on every push-up key, so FK and IK keys blend cleanly
for (const [n, p0] of Object.entries(poses)) { let q = p0; for (const sd of ['r', 'l']) { const t = q.ik[`arm_${sd}`].target; q = fitAt(q, sd, t); } q.ik = clone(p0.ik); poses[n] = q; }
const wTop = poses.w_top, nTop = poses.n_top;
const inR = moveHand(wTop, 'r', tgt(Fw, 'r', HX), tgt(Fn, 'r', HX - 2));
const inL = moveHand(inR.put, 'l', tgt(Fw, 'l', HX), tgt(Fn, 'l', HX - 2));
const nTopW = clone(nTop); nTopW.root = clone(wTop.root); // walk out on the wide-top body (the wide hands are in reach)
const outR = moveHand(nTopW, 'r', tgt(Fn, 'r', HX - 2), tgt(Fw, 'r', HX));
const outL = moveHand(outR.put, 'l', tgt(Fn, 'l', HX - 2), tgt(Fw, 'l', HX));
const nm = { inR, inL, outR, outL };
for (const [k, m] of Object.entries(nm)) for (const ph of ['peel', 'lift', 'pre', 'put']) poses[`${k}_${ph}`] = m[ph];
delete poses.inL_put; delete poses.outL_put;   // the last hand down is the next push-up's top pose
const walk = (a, b, t0) => [[t0 + 0.08, `${a}_peel`], [t0 + 0.24, `${a}_lift`], [t0 + 0.4, `${a}_pre`], [t0 + 0.5, `${a}_put`], [t0 + 0.58, `${b}_peel`], [t0 + 0.74, `${b}_lift`], [t0 + 0.9, `${b}_pre`]];
keys.push(...walk('inR', 'inL', 3.4));
for (const k of B.keyframes) keys.push([+(4.4 + k.t).toFixed(3), `n_${k.pose}`]);
keys.push(...walk('outR', 'outL', 7.8), [8.8, 'w_top']);
// drop duplicate times (the rep keyframes end and start on the top)
const keyframes = []; for (const [t, pose] of keys) { if (keyframes.length && Math.abs(keyframes[keyframes.length - 1].t - t) < 1e-6) { keyframes[keyframes.length - 1].pose = pose; continue; } keyframes.push({ t, pose }); }
const ex = P.M.module_(meta, contacts, poses, keyframes);
// unwrap the rotary arm channels along the timeline (first visit of each pose); after module_ (which wraps every channel)
{ const seen = new Set(); let prev = null; for (const k of keyframes) { const q = poses[k.pose]; if (prev && !seen.has(k.pose)) for (const sd of ['r', 'l']) for (const [j, c] of [[`wrist_${sd}`, 'pron'], [`shoulder_${sd}`, 'axial'], [`shoulder_${sd}`, 'plane']]) { const a = prev.ch[j]?.[c]; if (a == null || q.ch[j]?.[c] == null) continue; let x = q.ch[j][c]; while (x - a > 180) x -= 360; while (x - a < -180) x += 360; q.ch[j][c] = r1(x); } seen.add(k.pose); prev = q; } }

P.setMeasure(ex, 'trunkFlexion', 4);
const sw = Fw.sweep(ex);
let handMin = 1e9; const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz) => { for (const s of ['r', 'l']) if ((pz.ik[`arm_${s}`].weight ?? 1) < 0.999) handMin = Math.min(handMin, H.bottomOf(W, `hand_${s}`)); } });
const tw = Fw.stats(poses.w_top), bw = Fw.stats(poses.w_bottom), tn = Fn.stats(poses.n_top), bn = Fn.stats(poses.n_bottom);
const d = (v) => `≈${Math.round(v)}°`, set = P.M.setKin(ex);
set('Elbow flexion', 'setup', `${d(tw.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bw.elbow)} at the bottom of the wide push-up, ${d(bn.elbow)} in the narrow one`);
set('Elbow tuck', 'setup', `${d(tw.flare)} at the top`); set('Elbow tuck', 'peak', `${d(bw.flare)} wide, ${d(bn.flare)} narrow`);
set('Hand width', 'setup', `Wrists ${2 * WZ} cm apart (shoulder joints ${Math.round(tw.shW)} cm), then ${2 * NZ} cm`); set('Hand width', 'peak', 'Each hand lifts and moves while the other stays planted');
set('Body line', 'setup', `Trunk ${d(tw.bodyAng)} above horizontal; bend ${tw.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bw.bodyAng)} above horizontal; bend ${bw.bend.toFixed(1)}°`);
set('Wrist extension', 'setup', d(tw.wristExt)); set('Wrist extension', 'peak', `${d(bw.wristExt)} at the bottom`);
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', 'Each push-up 1.4 s down, 0.2 s pause, 1.2 s up; each hand walk about 0.5 s');
console.log(`Wide to Narrow Push Up: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, handMin: r1(handMin), leg: sw.leg, lim: P.limits(poses) })}`);
P.fail(ID, [rep.slide > 0.05 && 'planted contact slides', rep.floor < -0.5 && 'below the floor', handMin < -0.5 && 'moving hand drags on the floor', P.limits(poses).length && 'limits']);
if (process.env.DBG) for (const n of ['w_top', 'inR_peel', 'inR_lift', 'inR_pre', 'inR_put']) { const p = poses[n]; const q = clone(p); q.ik = {}; const W = L.fk(q); const Wi = L.fk(p, contacts); console.log(n, 'FK wrist', W.wrist_r.p.map(r1), 'IK wrist', Wi.wrist_r.p.map(r1), 'tgt', p.ik.arm_r.target, p.ik.arm_r.weight, 'handMin', r1(H.bottomOf(Wi, 'hand_r')), JSON.stringify(p.ch.shoulder_r), JSON.stringify(p.ch.wrist_r)); }
