// Sled Forward Angled Calf Raise: standing calf raise on
// a plate-loaded angled hack sled (prop kind 'sled', type hack_squat, src/gear/g3lower-sled.js), facing forward (away from
// the sled): the back rests on the carriage pad, reclined 30 degrees, shoulders under the shoulder pads and the hands on
// the carriage handles; the balls of the feet stand hip width on the fixed platform (tilted 10 degrees toes up), knees
// straight but soft. Each foot pivots about a fixed point under its ball (b4-calvesglutes ball construction on the tilted
// platform) as the heels rise about 35 degrees; the hips travel up a straight line parallel to the rails with the knees held
// at the same soft bend, so the carriage slides up and down the rails. Bilateral. Body set-up and carriage fitting from
// build/families/gear-g3lower.js hackSquat / hackAuthor.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const B = require('./families/b3-back');
const GL = require('./families/gear-lever');
const CG = require('./families/b4-calvesglutes');
const G = require('./families/gear-g3lower');
const B7 = require('./families/b7-01');
const ID = 'sled-forward-angled-calf-raise';
const meta = B7.metaFrom({
  id: ID, name: 'Sled Forward Angled Calf Raise', base: 'barbell-standing-leg-calf-raise',
  url: '',
  aliases: ['Hack squat machine calf raise', 'Angled sled standing calf raise', 'Hack sled calf raise'],
  set: {
    'exercise.equipment': ['Plate-loaded hack squat (angled sled) machine'],
    'exercise.safety.cautions': ['Release the carriage safety catches only once the shoulders are under the pads, and lock them again before stepping out.', 'Keep the balls of the feet firmly on the platform; a foot slipping off can drop the carriage.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Achilles or calf pain: smaller range, slower lowering, lighter load.'],
    'exercise.safety.regressions': ['Bodyweight standing calf raise.', 'Calf press on the leg press.'],
    'exercise.safety.progressions': ['Heavier plates.', 'Slower lowering (3 s).', 'Single-leg calf raise on the sled.'],
    'checks.measure': { name: 'rootTravel', min: 4, max: 14 },
  },
  cues: ['Stand in the hack sled facing forward, back on the pad and shoulders under the pads, hands on the handles; balls of the feet hip width on the platform, knees straight but soft. Release the catches.', 'Push through the balls of the feet and lift the heels as high as you can; the carriage slides up the rails.', 'Pause at the top and squeeze the calves.', 'Lower the heels slowly to a full stretch.', 'Heels down, re-brace before the next rep.'],
  mistakes: [['Bending the knees to help', 'Keep the knees straight but soft the whole rep.'], ['Bouncing out of the bottom', 'Lower under control and pause briefly in the stretch.'], ['Rolling onto the little toes', 'Press through the big-toe side; ankles in line with the knees.'], ['Short range', 'Rise as high as the ankle allows each rep.']],
  kin: [
    ['Ankle plantarflexion', 'Full heel rise, about 30-40 degrees of plantarflexion (clinical opinion)'],
    ['Knee', 'Straight knees bias the gastrocnemius (Hébert-Losier 2012)', ['heberlosier2012']],
    ['Back angle', 'Back on the pad, rails parallel to the trunk (machine design)'],
    ['Carriage travel', 'The carriage rises with the heels (machine design)'],
    ['Tempo', 'Pause at the top, slow lowering (clinical opinion)'],
  ],
});
const PL = 35, N = 6;
const hs = G.hackSquat({ lean: 30, beta: 16, kTop: 8, kBot: 20, pf: 10 });
const thigh = V.len(rig.byId.knee_r.offset), shank = V.len(rig.byId.ankle_r.offset);
const legLen = Math.sqrt(thigh * thigh + shank * shank + 2 * thigh * shank * Math.cos(8 * R.DEG));
const yawOf = (sd) => (sd === 'r' ? -hs.toe : hs.toe);
const A0 = (sd) => [hs.A[0], hs.A[1], sd === 'r' ? hs.stance : -hs.stance];
const ball = (sd) => V.add(A0(sd), Q.rot(H.footQ(-hs.pf, yawOf(sd)), CG.B_LOCAL));
const ankleFor = (sd, pitch) => V.sub(ball(sd), Q.rot(H.footQ(pitch, yawOf(sd)), CG.B_LOCAL));
const up = hs.dDown.map((v) => -v);
// hips travel up the rails (s >= 0) so the hip-to-ankle distance stays the soft-knee leg length
const sFor = (A) => { let a = -5, b = 30; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (V.len(V.sub(V.add(hs.H0, V.scale(up, m)), A)) < legLen) a = m; else b = m; } return (a + b) / 2; };
const s0 = sFor(ankleFor('r', -hs.pf));
const bodyAt = (f) => {
  const pitch = -hs.pf + PL * f, Ar = ankleFor('r', pitch), Al = ankleFor('l', pitch), s = sFor(Ar) - s0;
  const p = clone(hs.base); p.root.pos = V.add(hs.H0, V.scale(up, s)).map(r1);
  p.ik = { leg_r: { target: Ar.map(r1), weight: 1, handRot: H.qArr(H.footQ(pitch, yawOf('r'))) }, leg_l: { target: Al.map(r1), weight: 1, handRot: H.qArr(H.footQ(pitch, yawOf('l'))) } };
  return { p, s };
};
const Wt0 = L.fk(bodyAt(0).p, hs.contacts);
// carriage: follows the top of the shoulders; shoulder-pad height and back-pad gap tuned so both rest on the body
const sMax = bodyAt(1).s;
const mk = (shift, gap) => G.sled('hack_squat', { dirDeg: r1(hs.dirDeg), o: [0, 0], range: [-4, r1(sMax + 4)], follow: { joints: ['shoulder_r'], t: 0, shift: [0, shift, 0] }, pad: { len: 92, w: 40, t: 9, back: 78, gap }, platform: { x: hs.P0[0], y: hs.P0[1], w: 70, d: 50, angle: hs.pf } });
const o0 = (S) => { const tg = G.sledTarget(S, Wt0); S.P.o = [r1(tg[0]), r1(tg[1])]; S.prop.params.o = S.P.o; return S; };
const clearOf = (S, pick) => { const parts = G.GS.g3sParts(S.P), o = G.GS.g3sOrigin(S.P, G.sledTravel(S, Wt0)); let best = 1e9; for (const part of parts.car.filter(pick)) for (const pt of G.partPts(part, o)) for (const bid of G.BODY) { if (/^(hand|thumb|forearm|upperarm|biceps|deltoid)_/.test(bid)) continue; best = Math.min(best, EQ.pointShape(Wt0, pt, bid)); } return best; };
const isShoulderPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] === 16, isBackPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] > 50;
let lo = -4, hi = 20; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (clearOf(o0(mk(m, 30)), isShoulderPad) < 0.3) lo = m; else hi = m; }
const shift = r1(hi); let g0 = -5, g1 = 30; for (let i = 0; i < 30; i++) { const m = (g0 + g1) / 2; if (clearOf(o0(mk(shift, m)), isBackPad) < 0.3) g0 = m; else g1 = m; }
const S = o0(mk(shift, r1(g1)));
// hands on the carriage handles (constant arm angles: the trunk only translates)
const og = G.sledTarget(S, Wt0), grip = V.add(og, [10, -8, 26]);
const armed = G.armTo(bodyAt(0).p, 'r', grip, { axis: [0, 1, 0], palm: [0, 0, -1], contacts: hs.contacts, iters: 400, guesses: [[0, 30, 0, 90, 90], [20, 40, 40, 120, 90], [40, 60, 60, 120, 0], [-20, 20, -30, 60, 90], [60, 80, 0, 100, 90], [10, 90, 90, 140, 0], [-40, 40, 0, 130, 90]] });
const gErr = armed.__err; delete armed.__err; B.mirrorArm(armed);
const arms = {}; for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) arms[j] = clone(armed.ch[j]);
const poses = {};
for (let i = 0; i <= N; i++) { const p = bodyAt(i / N).p; Object.assign(p.ch, clone(arms)); poses[`p${i}`] = p; }
poses.top2 = clone(poses[`p${N}`]);
const ph = meta.timeline.phases;
const keyframes = CG.raiseKeys(N, { start: ph[0].end, rise: [ph[0].end, ph[1].end], lower: [ph[2].end, ph[3].end], end: meta.timeline.duration });
const ex = H.module_(meta, hs.contacts, poses, keyframes);
ex.props = [S.prop, ...GL.handProps()];
const rep = G.sledTrack(ex, S, { planted: [], skip: { car: /^(hand|thumb|forearm)_/ } });
let drift = 0; H.loopReport(ex, { probe: (W) => { for (const sd of ['r', 'l']) drift = Math.max(drift, V.len(V.sub(V.add(W[`ankle_${sd}`].p, Q.rot(W[`ankle_${sd}`].q, CG.B_LOCAL)), ball(sd)))); } });
require('./families/eq-cable').limits(ex.poses);
const Wb = L.fk(poses.p0, hs.contacts), Wt = L.fk(poses[`p${N}`], hs.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Ankle plantarflexion', 'setup', `Heels down, ankle ${d(poses.p0.ch.ankle_r.dorsi)} (foot flat on the ${hs.pf}° platform)`); set('Ankle plantarflexion', 'peak', `Ankle ${d(poses[`p${N}`].ch.ankle_r.dorsi)}: heels up ${PL}°`);
set('Knee', 'setup', `${d(H.kneeOf(Wb, 'r'))} (soft)`); set('Knee', 'peak', `${d(H.kneeOf(Wt, 'r'))}`);
set('Back angle', 'setup', `Back on the pad, trunk ${hs.lean}° back from vertical`); set('Back angle', 'peak', 'Unchanged: the trunk slides up the rails without tipping');
set('Carriage travel', 'setup', 'Carriage low, heels down'); set('Carriage travel', 'peak', `${r1(rep.sled.travel[1] - rep.sled.travel[0])} cm up the rails`);
set('Tempo', 'setup', `Heels down ${ph[0].end} s`); set('Tempo', 'peak', `${r1(ph[1].end - ph[0].end)} s up, ${r1(ph[2].end - ph[1].end)} s hold, ${r1(ph[3].end - ph[2].end)} s down`);
console.log(`Sled Forward Angled Calf Raise: wrote ${L.write(ex)}\n  sMax ${r1(sMax)} shift ${shift} gap ${S.P.pad.gap} gripErr ${gErr.toFixed(2)} ballDrift ${drift.toFixed(2)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled })}`);
G.sledGate(ID, rep, { minCar: -1.0, minFixed: -1.0 });
if (gErr > 0.5) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
if (drift > 0.5) { console.error(`FAIL: balls of the feet slide ${drift.toFixed(2)} cm`); process.exitCode = 1; }
