// Dumbbell Tricep Kickback with Stork Stance:
// balance on the right foot (stork stance: the left knee bent, the left foot lifted behind about mid-shin
// height), knee soft, hinge the trunk forward about 45 degrees with a flat back. A dumbbell in each hand (neutral grip),
// upper arms held back along the trunk beside the ribs (constant shoulder channels); only the elbows move, from about
// 90 degrees (forearms hanging) to straight back, squeeze, and back slowly. The centre of mass stays over the stance foot
// (b3 single family balance). Arms bilateral, authored standing on the right leg (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const B = require('./families/b3-legs');
const G = require('./families/b6-03');
const { makeSingle, com } = require('./families/single');
const X = require('./families/b8-47');
const both = (...a) => a.flatMap((m) => [`${m}_r`, `${m}_l`]);
const meta = X.derive({
  base: 'dumbbell-kickback', bilateral: true, id: 'dumbbell-tricep-kickback-with-stork-stance', name: 'Dumbbell Tricep Kickback with Stork Stance', url: '',
  aliases: ['Single-leg triceps kickback', 'Stork-stance dumbbell kickback', 'One-leg bent-over kickback', 'Balance kickback with dumbbells'],
  equipment: ['Dumbbell (pair)'], difficulty: 'Intermediate', laterality: 'Bilateral arms, single-leg stance', authoredSide: 'right',
  secondaryBodyParts: ['Glutes and hamstrings (single-leg balance)', 'Core'],
  muscles: { stabilizer: [...both('post_deltoid', 'lats', 'rhomboids_midtrap', 'forearm_flexors'), 'core', ...both('spinal_extensors'), 'glute_med_r', 'glute_max_r', 'hamstrings_r', 'calves_r'] },
  act: { glute_med_r: [0.2, 0.35], glute_max_r: [0.15, 0.25], hamstrings_r: [0.2, 0.3], calves_r: [0.15, 0.3] },
  notes: { glute_med_r: 'Keeps the pelvis level over the stance leg.', glute_max_r: 'Holds the hip hinge on the stance leg.', hamstrings_r: 'Hold the hinge on the stance leg (isometric).', calves_r: 'Fine balance at the ankle.', core: 'Holds the trunk still and flat while balancing.' },
  phases: [['setup', 'Stork stance, elbows bent', 0.6, 'natural', 'Stand on the right foot, left foot lifted behind, knee soft. Hinge forward about 45 degrees, back flat; upper arms back beside the ribs, elbows bent 90 degrees, dumbbells hanging.', 0.15],
    ['extend', 'Straighten the elbows', 1.0, 'exhale', 'Breathe out and straighten both elbows, pushing the dumbbells back; upper arms stay still.', 0.85],
    ['squeeze', 'Squeeze, arms straight', 0.6, 'hold', 'Squeeze the triceps with the arms straight back; stay balanced.', 1],
    ['return', 'Return under control', 1.8, 'inhale', 'Breathe in and bend the elbows slowly back to 90 degrees.', 0.35],
    ['reset', 'Reset', 0.6, 'natural', 'Keep the left foot up and repeat; switch legs halfway through the set.', 0.15]],
  mistakes: [['Swinging the upper arms', 'Pin the upper arms beside the ribs; only the elbows move.'], ['Losing balance and putting the foot down', 'Soft stance knee, eyes on a spot on the floor, lighter dumbbells.'], ['Rounding the back in the hinge', 'Hinge from the hips with a flat back.'], ['Hips twisting open', 'Keep both hip bones pointing at the floor.']],
  kin: { 'Stance': { norm: 'On one leg, stance knee soft, the other foot lifted behind (clinical opinion).', sources: [] }, 'Trunk inclination': { norm: 'About 40-50 degrees forward of vertical, flat back (clinical opinion).' } },
  checks: { plantedContacts: ['leg_r'], stillJoints: ['ankle_r', 'toe_r', 'pelvis'] },
  safety: { cautions: ['Stop if sharp pain at the elbow or shoulder occurs.', 'Keep a wall or bench within reach for balance.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Both feet down (bent-over two-arm kickback).', 'Lighter dumbbells.', 'Free hand on a bench for balance, one arm at a time.'], progressions: ['Heavier dumbbells.', 'Longer squeeze at the top.'] },
});

const F = makeSingle({ toe: 6, half: 9 });
const FOOT = { c: 'flat', x: 0, z: 9 }, CX = 4, CZ = 9;
const PITCH = +(process.env.PITCH ?? -46), KNEE = 14;
const UP = +(process.env.UP ?? -10), OUT = +(process.env.OUT ?? 0.35);
// both arms: upper arm back, level with the floor, beside the ribs; forearm hanging at the bent key (b3-triceps upperArm)
function armSet(p, flex) {
  const q = clone(p);
  const W0 = L.fk(q), dn = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), side = [0, 0, 1], bk = V.norm(V.cross(side, dn)); // bk: away from the back
  const UA = V.norm(V.add(V.add(V.scale(dn, Math.cos(UP * Math.PI / 180)), V.scale(bk, Math.sin(UP * Math.PI / 180))), [0, 0, OUT]));
  const ua = T.upperArm(q, 'r', UA, [0, -1, 0], [[0, 10, 0], [90, 10, 0], [-60, 20, 0], [0, 20, 90], [0, 20, -90]]);
  q.ch.shoulder_r = ua.ch; q.ch.sc_r = { protract: -4, elevate: 0 }; q.ch.elbow_r = { flex: 90 };
  const W = L.fk(q), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(q, 'r', fa, [0, 0, -1]); q.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 };
  q.ch.elbow_r = { flex: r1(flex) };
  return T.mirrorArm(q);
}
const spec = { root: [-12, 85, 9], pitch: PITCH, spine: { l5: -2, t12: -1, t6: 1 }, feet: { r: FOOT, l: { c: 'flat', x: +(process.env.LX ?? -60), z: -8, lift: +(process.env.LL ?? 30), w: 0, pitch: 50 } }, arms: (p) => armSet(p, 90) };
const bal = F.balance(spec, { knee: KNEE, cx: CX, cz: CZ });
const body = F.pose(bal);
const at = (flex) => armSet(body, flex);
const BOT = 92, TOP = 5;
const poses = { bent: at(BOT), mid: at(48), straight: at(TOP), squeeze: at(TOP - 1.5) };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'bent' }, { t: ph.extend.start, pose: 'bent' }, { t: +((ph.extend.start + ph.extend.end) / 2).toFixed(2), pose: 'mid' }, { t: ph.extend.end, pose: 'straight' }, { t: +(ph.squeeze.start + 0.3).toFixed(2), pose: 'squeeze' }, { t: ph.squeeze.end, pose: 'straight' },
  { t: +((ph.return.start + ph.return.end) / 2).toFixed(2), pose: 'mid' }, { t: ph.return.end, pose: 'bent' }, { t: meta.timeline.duration, pose: 'bent' }];
const ex = H.module_(meta, F.contacts.filter((c) => c.id === 'leg_r'), poses, keyframes);
const SZ = [28, 11, 11];
ex.props = [{ id: 'dbR', kind: 'dumbbell', size: SZ, attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: SZ, attach: { joint: 'wrist_l', grip: 'handle' } }];
const pr = { body: 1e9, floor: 1e9 };
const DS = { length: SZ[0], diameter: SZ[1] }, DBF = require('./families/dumbbell');
const rep = H.loopReport(ex, { planted: ['leg_r'], probe: (W, _p, t) => {
  for (const s of ['r', 'l']) { const b = T.dumbbellBody(W, s, 'handle', /^(ribcage|abdomen|pelvis|buttock_[rl]|thigh_[rl]|quad_[rl]|chest|pecs_[rl]|shank_[rl]|calf_[rl]|foot_[rl])$/, DS); if (b.d < pr.body) { pr.body = +b.d.toFixed(2); pr.bodyId = b.id; pr.at = +t.toFixed(2); } pr.floor = Math.min(pr.floor, DBF.dumbbellMinY(W, s, 'handle', DS)); }
} });
const Wb = L.fk(poses.bent, ex.contacts), Ws = L.fk(poses.straight, ex.contacts), c = com(Wb);
const uaTrunk = V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), V.sub(Wb.pelvis.p, Wb.neck_c7.p));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wb, 'r'))} (forearms hanging)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Ws, 'r'))} (arms straight back)`);
set('Upper arm to trunk', 'setup', `${d(uaTrunk)} from the trunk line (along the trunk, beside the ribs)`); set('Upper arm to trunk', 'peak', 'Unchanged (shoulder channels constant)');
set('Trunk inclination', 'setup', `${d(F.trunkLean(Wb))} forward of vertical`); set('Trunk inclination', 'peak', 'Unchanged');
set('Stance', 'setup', `On the right foot, knee ${d(F.kneeOf(Wb, 'r'))}; left foot ${r1(Wb.ankle_l.p[1])} cm up behind, knee ${d(F.kneeOf(Wb, 'l'))}`); set('Stance', 'peak', `Unchanged; centre of mass ${r1(c[0] - CX)} cm from the middle of the foot`);
set('Tempo', 'setup', 'Elbows bent 0.6 s'); set('Tempo', 'peak', '1.0 s out, 0.6 s squeeze, 1.8 s back, 0.6 s reset');
const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 6), max: Math.ceil(tf + 6) };
console.log(`Dumbbell Tricep Kickback with Stork Stance: wrote ${L.write(ex)}\n  root ${JSON.stringify(body.root)} com ${c.map(r1)} arm ${JSON.stringify(poses.bent.ch.shoulder_r)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (pr.body < 0 || pr.floor < 0) { console.error('FAIL: dumbbell clearance'); process.exitCode = 1; }
const lim = G.limits(ex); if (Object.keys(lim).length) { console.error('FAIL: joint limits ' + JSON.stringify(lim)); process.exitCode = 1; }
