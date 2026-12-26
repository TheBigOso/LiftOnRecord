// Kettlebell Deck Squat:
// one kettlebell held by the horns against the chest (goblet). Squat all the way down, sit
// the hips back to the floor and roll back onto the upper back with the knees tucked toward the chest and the chin tucked,
// then roll forward with momentum, plant the feet back under the hips and drive up out of the deep squat to standing.
// Feet planted in the squat (IK contacts at weight 1); during the roll the legs are drawn from their channels (contacts at
// weight 0) and every rolling key is set on the floor (lowest body point at 0). Bilateral. Squat keys from the squat
// family (squat.js, as the kettlebell goblet pulse squat) with the b7-10 goblet arms; rolling keys solved here.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b8-39');
const { D, T, CB } = B;
const meta = D.mkMeta('kettlebell-goblet-pulse-squat', {
  id: 'kettlebell-deck-squat', name: 'Kettlebell Deck Squat', url: '',
  aliases: ['Goblet deck squat', 'Kettlebell rock-back squat', 'Squat to roll-back with a kettlebell'],
  exercise: { type: 'Strength and mobility (deep squat with a roll back)', bodyPart: 'Thighs, hips, back and waist', secondaryBodyParts: ['Hips (glutes)', 'Waist (abdominals, hip flexors)', 'Back'],
    mechanics: 'Compound (deep squat, controlled roll onto the back, roll up and stand)', difficulty: 'Intermediate',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'core'], synergist: ['hip_flexors_r', 'hip_flexors_l', 'adductors_r', 'adductors_l', 'obliques_r', 'obliques_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'biceps_r', 'biceps_l', 'ant_deltoid_r', 'ant_deltoid_l', 'calves_r', 'calves_l'] } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [110, 140], label: 'Deep squat before the roll' }],
});
const DUR = 7.6;
B.timeline(meta, DUR, [['setup', 'Stand, kettlebell at the chest', 0, 0.6], ['squat', 'Squat deep', 0.6, 2.0, 'inhale'], ['sit', 'Sit back to the floor', 2.0, 2.6], ['roll', 'Roll back, knees tucked', 2.6, 3.4, 'exhale'], ['up', 'Roll forward, feet down', 3.4, 4.6, 'inhale'], ['stand', 'Drive up to stand', 4.6, 6.2, 'exhale'], ['reset', 'Reset', 6.2, DUR]], [
  'Feet about shoulder width, toes out, a kettlebell held by the horns against your chest, elbows down.',
  'Squat all the way down, chest up, knees out over the toes.',
  'Sit the hips back and down to the floor just behind the heels.',
  'Roll back onto the upper back, knees tucked toward the chest, chin tucked, bell pinned to the chest.',
  'Roll forward with control, reach the knees forward and plant the feet back under the hips in the deep squat.',
  'Drive up out of the bottom to stand tall.',
  'Reset and repeat.',
]);
for (const s of ['r', 'l']) { B.actFrom(meta, `hip_flexors_${s}`, 'core', 0.8); B.actFrom(meta, `obliques_${s}`, 'core', 0.6); B.actFrom(meta, `hamstrings_${s}`, `glute_max_${s}`, 0.5); B.actFrom(meta, `biceps_${s}`, 'core', 0.5); B.actFrom(meta, `ant_deltoid_${s}`, 'core', 0.5); B.actFrom(meta, `calves_${s}`, `quads_${s}`, 0.3); }
meta.activation.core = [[0, 0.2], [2.0, 0.4], [2.6, 0.5], [3.4, 0.6], [4.0, 0.85], [4.6, 0.6], [6.2, 0.3], [DUR, 0.2]];
for (const s of ['r', 'l']) meta.activation[`quads_${s}`] = [[0, 0.1], [2.0, 0.6], [2.6, 0.3], [3.4, 0.15], [4.6, 0.7], [5.4, 0.9], [6.2, 0.2], [DUR, 0.1]];
B.actPhases(meta, { setup: 0.15, squat: 0.7, sit: 0.5, roll: 0.8, up: 0.9, stand: 1, reset: 0.15 }, { keep: ['core', 'quads_r', 'quads_l'] });
meta.exercise.mistakes = [
  ['Rolling onto the neck', 'Tuck the chin and roll only to the upper back.'],
  ['Flopping back onto the floor', 'Sit down under control, then roll.'],
  ['Feet landing too far forward to stand', 'Pull the heels in close to the hips as you roll forward.'],
  ['Kettlebell leaving the chest', 'Keep it pinned to the sternum, elbows in.'],
  ['Pushing off the floor with a hand', 'Use the roll-forward momentum and the legs to stand.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.kinematics = [
  { measure: 'Knee flexion', setup: '', peak: '', norm: 'Deep squat about 120-140° (clinical opinion)', sources: [] },
  { measure: 'Roll', setup: '', peak: '', norm: 'Onto the upper back, never the neck', sources: [] },
  { measure: 'Trunk', setup: '', peak: '', norm: '', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
];
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { cautions: ['Use a mat; roll onto the upper back, never the neck. Avoid with neck or low-back problems that dislike flexion.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Body weight deck squat.', 'Roll back and stand with a hand assist.'], progressions: ['Heavier bell.', 'Single-leg deck squat.'] });
meta.checks = { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'kneeFlexion', min: 0, max: 999 } };

const STANCE = 19.5, TOE = 16;
const GB = T.goblet(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose);
const SQ = F.author({ stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: +(process.env.KB ?? 128), pitchBottom: -30, backBottom: -18, kneeOut: 1.5, spine: { l5: -2, t12: 0, t6: 2 }, arms: 'none', armsFn: GB.apply, lead: 1.5, settle: 0,
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, r50: 0.5 }, keyframes: [] }, meta);
const ex = SQ.ex, contacts = ex.contacts, P = SQ.poses;
const off = (p) => { const q = clone(p); for (const k of Object.keys(q.ik || {})) q.ik[k] = Object.assign({}, q.ik[k], { weight: 0 }); return q; };
const mirrorLeg = (q) => { for (const j of ['hip', 'knee', 'ankle']) { const r = q.ch[`${j}_r`]; q.ch[`${j}_l`] = clone(r); } return q; };
const lowPt = (W) => { let m = { y: 1e9 }; for (const s of L.rig.shapes) for (const id of (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id])) { if (/^(hand|thumb|forearm|upperarm)_/.test(id)) continue; const y = CB.bottomOf(W, id); if (y < m.y) m = { y, id }; } return m; };
// rolling key: trunk pitch back (root pitch +), rounded spine, hips and knees tucked; set on the floor with the contact
// point at x = cx (the roll travels back along the back)
function rollKey(base, { pitch, spine, hip, knee, ankle = -15, neck = 18, cx }) {
  let q = off(base); q.root.rot = { pitch, yaw: 0, roll: 0 };
  q.ch.spine_l5 = { rot: 0, flex: spine * 0.6, latFlex: 0 }; q.ch.spine_t12 = { rot: 0, flex: spine, latFlex: 0 }; q.ch.spine_t6 = { rot: 0, flex: spine, latFlex: 0 };
  q.ch.hip_r = Object.assign({}, q.ch.hip_r, { flex: hip }); q.ch.knee_r = { flex: knee }; q.ch.ankle_r = { dorsi: ankle }; mirrorLeg(q);
  q.ch.neck_c7 = { rot: 0, flex: neck * 0.5 }; q.ch.head_c1 = { rot: 0, flex: neck * 0.5 };
  q = GB.apply(q);
  const r = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [(W) => { const m = lowPt(W); return [m.y * 3]; }, (W) => { let best = null; for (const j of ['pelvis', 'spine_l5', 'spine_t12', 'spine_t6', 'neck_c7']) { if (!best || W[j].p[1] < best[1]) best = W[j].p; } return [(best[0] - cx) * 0.5]; }], { iters: 300 });
  return r.pose;
}
const Wb = L.fk(P.bottom, contacts);
const cx0 = r1(Wb.pelvis.p[0] - 6);
const KP = JSON.parse(process.env.KP || '{}');
const PS = {
  sit: Object.assign({ pitch: 12, spine: 10, hip: 112, knee: 140, ankle: 10, neck: 10, cx: cx0 }, KP.sit || {}),
  sr: Object.assign({ pitch: 34, spine: 13, hip: 112, knee: 143, ankle: -8, neck: 16, cx: cx0 - 6 }, KP.s1 || {}),
  roll1: Object.assign({ pitch: 72, spine: 17, hip: 104, knee: 140, ankle: -20, neck: 24, cx: cx0 - 14 }, KP.r1 || {}),
  roll2: Object.assign({ pitch: 120, spine: 22, hip: 95, knee: 132, ankle: -18, neck: 35, cx: cx0 - 30 }, KP.r2 || {}),
};
const lerpP = (A, Bp, f) => Object.fromEntries(Object.keys(A).map((k) => [k, A[k] + (Bp[k] - A[k]) * f]));
// rolling keys every half step, each set on the floor (parameter interpolation, not channel interpolation)
const seq = ['sit', 'sr', 'roll1', 'roll2'], rk = {};
for (let i = 0; i < seq.length; i++) { rk[seq[i]] = rollKey(P.bottom, PS[seq[i]]); if (i) for (const f of [0.33, 0.67]) rk[`${seq[i - 1]}_${seq[i]}_${Math.round(f * 100)}`] = rollKey(P.bottom, lerpP(PS[seq[i - 1]], PS[seq[i]], f)); }
Object.assign(ex.poses, rk, { bottomOff: off(P.bottom) });
// between the squat bottom and the sit: channel mean, lifted so nothing is below the floor
{ const a = ex.poses.bottomOff, b = rk.sit, m = clone(a); m.root.pos = a.root.pos.map((v, i) => (v + b.root.pos[i]) / 2); m.root.rot = { pitch: ((a.root.rot.pitch || 0) + b.root.rot.pitch) / 2, yaw: 0, roll: 0 };
  for (const j of Object.keys(m.ch)) for (const c of Object.keys(m.ch[j])) if (b.ch[j] && typeof b.ch[j][c] === 'number') m.ch[j][c] = (a.ch[j][c] + b.ch[j][c]) / 2;
  const lo = lowPt(L.fk(m, contacts)).y; m.root.pos[1] -= Math.min(0, lo - 0.3); ex.poses.sitMid = m; }
const sit = rk.sit, r1k = rk.roll1;
const down = [[2.6, 'sit'], [2.667, 'sit_sr_33'], [2.733, 'sit_sr_67'], [2.8, 'sr'], [2.867, 'sr_roll1_33'], [2.933, 'sr_roll1_67'], [3.0, 'roll1'], [3.133, 'roll1_roll2_33'], [3.267, 'roll1_roll2_67'], [3.4, 'roll2']];
const up = down.slice().reverse().map(([t, k]) => [+(3.55 + (3.4 - t) * 1.0).toFixed(3), k]); // mirror in time (roll forward)
ex.keyframes = B.kfs([[0, 'stand'], [0.6, 'stand'], [1.1, 's33'], [1.55, 's66'], [2.0, 'bottom'], [2.15, 'bottomOff'], [2.38, 'sitMid'], ...down, ...up, [4.45, 'sitMid'], [4.55, 'bottomOff'], [4.7, 'bottom'], [5.2, 'r50'], [5.7, 's66'], [6.2, 'stand'], [DUR, 'stand']]);
ex.keyframes = ex.keyframes.filter((k, i, a) => !(k.pose === 'r50' && false));
// the bell rides on the chest: free kettlebell fixed in the spine_t6 frame at the goblet handle (handle across, bell along
// the trunk), so it stays against the sternum when lying back (a world-hanging goblet bell would sink into the chest)
const Wst = L.fk(P.stand, contacts), gh = T.gobletBell(Wst).handle, t6 = Wst.spine_t6;
const OFF6 = V.add(Q.rot(Q.conj(t6.q), V.sub(gh, t6.p)), [2.5, 0, 0]).map(r1);
const KBP = D.kbFree('kb', { hold: 'joint', joint: 'spine_t6', offset: OFF6, hang: false });
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(cx0 - 20), 0, 0], size: [140, 1, 70] }, KBP];
T.finishRef(ex);
for (const p of Object.values(ex.poses)) { for (const j of Object.values(p.ch)) for (const c of Object.keys(j)) if (typeof j[c] === 'number') j[c] = r1(j[c]); if (p.ch.head_c1 && p.ch.head_c1.flex < -28) p.ch.head_c1.flex = -28; }
const set = T.setKin(ex), W2 = L.fk(ex.poses.roll2, contacts), lp = lowPt(W2);
set('Knee flexion', 'setup', 'Standing'); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}° in the bottom of the squat`);
set('Roll', 'setup', 'Sit back to the floor behind the heels'); set('Roll', 'peak', `Back to the upper back (lowest point ${lp.id}), knees tucked, chin tucked`);
set('Trunk', 'setup', 'Upright in the squat'); set('Trunk', 'peak', `Rolled ≈${Math.round(V.angle(V.sub(W2.neck_c7.p, W2.pelvis.p), [0, 1, 0]))}° from vertical`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.4 s down, 0.6 s sit, 0.8 s roll back, 1.2 s roll forward to the squat, 1.6 s up');
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
console.log('roll keys', JSON.stringify({ sit: lowPt(L.fk(sit, contacts)).id, r1: lowPt(L.fk(r1k, contacts)).id, r2: lp.id }));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 25 });
const rep = D.check(ex, { kbs: [{ free: KBP.params, skip: /^(hand|thumb|forearm)_/ }] });
console.log('chest bell', JSON.stringify(rep.bell), 'offset', OFF6);
if (rep.bell.body.d < -0.5 || rep.bell.floor < 0) { console.error('FAIL bell', JSON.stringify(rep.bell)); process.exitCode = 1; }
