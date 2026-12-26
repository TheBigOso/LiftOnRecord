// Isometric Slightly Pistol Squat:
// stand on the right foot with the left leg held straight out in front just off the floor and the arms reaching forward;
// sit the hips back into a shallow pistol (stance knee about 62 degrees), hold it still for 5 s (tiny breathing settles),
// then stand. The centre of mass stays over the middle of the right foot. Authored on the right leg (the player mirrors).
// Single-leg family (single.js) as in author-pistol-squat-to-box.js, shallow, without the box.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const H = require('./families/hips');
const B6 = require('./families/b6-13');
const ID = 'isometric-slightly-pistol-squat';
const meta = require('./families/b8-27-meta').write(ID);

const F = makeSingle({ toe: 6, half: 9 });
const FOOT = { c: 'flat', x: 0, z: 9 };
const CX = 4, CZ = 9;
const KNEE_TOP = 4, KNEE_BOTTOM = +(process.env.KB || 62);
// depth g: trunk hinges forward, the straight free leg rises in front, foot clear of the floor
const spec = (g, free) => ({ root: [r1(-12 * g), 85, 9], pitch: r1(-4 - 24 * g), spine: { l5: r1(-2 * g), t12: r1(-1 * g), t6: r1(2 * g) },
  feet: { r: FOOT, l: free || { c: 'flat', x: r1(30 + 42 * g), z: 3, lift: r1(16 + 2 * g), w: 0, pitch: r1(-10 + 20 * g) } }, arms: F.armsForward });
// free leg nearly straight (knee 6), the hip-ankle line FWD degrees forward of vertical: placed from the balanced hip (2 passes)
const FWD = (g) => 22 + 22 * g;
const at = (g) => {
  const knee = KNEE_TOP + (KNEE_BOTTOM - KNEE_TOP) * g;
  const bal = (sp) => (knee < 20 ? F.balanceTall(sp, { knee, cx: CX, cz: CZ }) : F.balance(sp, { knee, cx: CX, cz: CZ }));
  let s1 = bal(spec(g));
  for (let i = 0; i < 2; i++) { const free = F.freeFoot(s1, 'l', { knee: 6, fwd: FWD(g), dz: -5, pitch: r1(30 - FWD(g)) }); s1 = bal(Object.assign(spec(g, free), { root: s1.root.slice() })); }
  return F.pose(s1);
};
const TOE = 6, nFoot = [-Math.sin(TOE * Math.PI / 180), 0, Math.cos(TOE * Math.PI / 180)];
const kneeLine = (W) => L.V.dot(L.V.sub(W.knee_r.p, W.ankle_r.p), nFoot);
const legR = F.contacts.find((c) => c.id === 'leg_r');
{ let a = -1.5, b = 0.6; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; legR.pole = [1, 0, +m.toFixed(4)]; if (kneeLine(F.fk(at(1))) > 1.5) b = m; else a = m; } legR.pole = [1, 0, +((a + b) / 2).toFixed(4)]; }
const poses = { stand: at(0), d30: at(0.3), d60: at(0.6), d85: at(0.85), bottom: at(1), settle: at(1.03), r50: at(0.5), r85: at(0.15) };
const keyframes = require('./families/b8-27').kf(meta, [['stand', 'setup', 0], ['stand', 'setup', 1], ['d30', 'lower', 0.35], ['d60', 'lower', 0.62], ['d85', 'lower', 0.85], ['bottom', 'lower', 1],
  ['settle', 'hold', 0.3], ['bottom', 'hold', 0.55], ['settle', 'hold', 0.8], ['bottom', 'hold', 1], ['r50', 'rise', 0.5], ['r85', 'rise', 0.85], ['stand', 'rise', 1], ['stand', 'end']]);
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: clone(meta.props), contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [];
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
let freeMin = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 600), ex.contacts); freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'calf_l')); } }
const set = (p, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(p)); if (!k) throw new Error(p); k[f] = v; };
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°, held 5 s`);
set('Stance hip', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Stance hip', 'peak', `≈${Math.round(poses.bottom.ch.hip_r.flex)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Free leg', 'setup', `Straight out in front (knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°), foot ${r1(H.bottomOf(Wt, 'foot_l'))} cm up`); set('Free leg', 'peak', `Hip ≈${Math.round(poses.bottom.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wb, 'l'))}°, lowest ${r1(freeMin)} cm off the floor`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.5 s down, 5 s hold, 1.2 s up, 0.8 s reset');

const peak = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(F.fk(poses.settle), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(peak - 6), max: Math.ceil(peak + 4) };
const c1 = com(Wb);
console.log(`Isometric Slightly Pistol Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} com ${c1.map(r1)} dorsi ${r1(dorsiOf(Wb, 'r'))} freeMin ${r1(freeMin)} hipR ${poses.bottom.ch.hip_r.flex} hipL ${poses.bottom.ch.hip_l.flex}`);
const bad = [rep.slide > 0.05 && 'planted foot slides', dorsiOf(Wb, 'r') > 34.5 && 'ankle past its limit', freeMin < 1 && 'free foot touches the floor', rep.floor < -0.5 && 'below the floor'].filter(Boolean);
if (bad.length) { console.error('FAIL isometric-slightly-pistol-squat: ' + bad.join('; ')); process.exitCode = 1; }
