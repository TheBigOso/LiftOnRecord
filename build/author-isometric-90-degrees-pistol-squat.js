// Isometric 90 degrees Pistol Squat:
// standing on the right foot with the left leg held straight out in front and the arms reaching forward, sit
// the hips back and down on one leg until the right knee is bent about 90 degrees, hold there about 4 s (isometric, with
// small breathing settles), then stand back up on the same leg. Built from author-pistol-squat-to-box.js (single.js
// balance: the centre of mass over the stance foot) with the depth set by a 90 degree knee and no box. Authored on the
// right leg (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const H = require('./families/hips');
const B6 = require('./families/b6-13');
const M = require('./families/b8-26');
const meta = M.metaFrom('pistol-squat-to-box', {
  id: 'isometric-90-degrees-pistol-squat', name: 'Isometric 90 degrees Pistol Squat', url: '',
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.4, label: 'Hips sit back and down' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 95], label: 'Stance knee about 90' }],
  equipment: ['Body weight'], breathing: { pattern: 'Breathe in as you sit down, breathe steadily in the hold, breathe out as you stand up.', cadence: 'About 1.6 s down, 4 s hold, 1.2 s up' },
  rx: { sets: '3', reps: '3-5 holds per leg', tempo: '2 s down, 4-10 s hold, 1-2 s up', progression: 'Longer holds, then a deeper angle, then the full pistol squat.' },
  aliases: ['Single-leg squat hold at 90 degrees', 'Pistol squat isometric hold', 'Half pistol hold'],
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'calves_r', 'hip_flexors_l'], stabilizer: ['glute_med_r', 'spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'quads_l'] },
  notes: { quads_r: 'Hold the stance knee at 90 degrees.', glute_max_r: 'Holds the hip in the sit-back position.', adductors_r: 'Help hold the hip flexed under load.', calves_r: 'Balance over the foot.', hip_flexors_l: 'Hold the free leg up in front.', glute_med_r: 'Keeps the pelvis level and the knee over the foot.', core: 'Keeps the trunk steady.', quads_l: 'Keep the free knee straight.' },
  difficulty: 'Intermediate', mechanics: 'Isometric (single-leg squat hold)',
  phases: [
    { id: 'setup', label: 'Balance on the right leg', end: 0.8, w: 0.2, cue: 'Stand on the right foot, left leg straight out in front, arms reaching forward.' },
    { id: 'lower', label: 'Sit down to 90 degrees', end: 2.4, breath: 'inhale', w: 0.8, cue: 'Sit the hips back and down on one leg until the knee is bent about 90 degrees.' },
    { id: 'hold', label: 'Hold', end: 6.4, w: 1, cue: 'Hold still: knee over the toes, chest up, free leg off the floor; breathe steadily.' },
    { id: 'rise', label: 'Stand on one leg', end: 7.6, breath: 'exhale', w: 0.6, cue: 'Drive through the whole foot and stand tall on the same leg.' },
    { id: 'reset', label: 'Reset', end: 8.4, w: 0.2, cue: 'Balance, then repeat; switch legs after the set.' },
  ],
  mistakes: [['Knee caving inward', 'Keep the knee over the second toe.'], ['Heel lifting', 'Keep the whole foot down; sit back.'], ['Free foot touching down', 'Hold the free leg up; hold a support lightly if needed.'], ['Going deeper than 90 degrees', 'Stop and hold with the thigh about level.']],
  kin: { 'Box height': ['Hold depth', 'Stance knee about 90 degrees, held still (clinical opinion)'] },
  safety: { cautions: ['Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Stand near a wall or support in case you lose balance.', 'Knee pain in single-leg flexion: hold a shallower angle.'], regressions: ['Hold a support with one hand.', 'Shorter holds or a shallower angle.'], progressions: ['Longer holds.', 'Full pistol squat.'] },
  props: [],
});

const F = makeSingle({ toe: 6, half: 9 });
const FOOT = { c: 'flat', x: 0, z: 9 };
const CX = 4, CZ = 9;
const KNEE_TOP = 4, KNEE_BOTTOM = +(process.env.KB || 90);
// depth g: trunk hinges forward, the straight free leg rises in front, foot clear of the floor
const spec = (g, free) => ({ root: [r1(-24 * g), 85, 9], pitch: r1(-4 - 38 * g), spine: { l5: r1(-2 * g), t12: r1(-1 * g), t6: r1(2 * g) },
  feet: { r: FOOT, l: free || { c: 'flat', x: r1(30 + 42 * g), z: 3, lift: r1(16 + 2 * g), w: 0, pitch: r1(-10 + 20 * g) } }, arms: F.armsForward });
// free leg nearly straight (knee 6), the hip-ankle line FWD degrees forward of vertical: placed from the balanced hip (2 passes)
const FWD = (g) => 22 + 56 * g;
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
const poses = { stand: at(0), d25: at(0.3), d50: at(0.55), d75: at(0.8), d92: at(0.93), bottom: at(1), r50: at(0.55), r85: at(0.15) };
poses.settle = (() => { const b = poses.bottom; const q = L.clone(b); return q; })(); // placeholder replaced below
{ const sp = spec(1); const s1 = F.balance(sp, { knee: KNEE_BOTTOM + 0.8, cx: CX, cz: CZ }); const free = F.freeFoot(s1, 'l', { knee: 6, fwd: FWD(1), dz: -5, pitch: r1(30 - FWD(1)) }); poses.settle = F.pose(F.balance(Object.assign(spec(1, free), { root: s1.root.slice() }), { knee: KNEE_BOTTOM + 0.8, cx: CX, cz: CZ })); }
{ const sp = spec(1); const s1 = F.balance(sp, { knee: KNEE_BOTTOM - 1.2, cx: CX, cz: CZ }); const free = F.freeFoot(s1, 'l', { knee: 6, fwd: FWD(1), dz: -5, pitch: r1(30 - FWD(1)) }); poses.ease = F.pose(F.balance(Object.assign(spec(1, free), { root: s1.root.slice() }), { knee: KNEE_BOTTOM - 1.2, cx: CX, cz: CZ })); }
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.2, pose: 'd25' }, { t: 1.6, pose: 'd50' }, { t: 2.0, pose: 'd75' }, { t: 2.2, pose: 'd92' }, { t: 2.4, pose: 'bottom' },
  { t: 3.4, pose: 'settle' }, { t: 4.4, pose: 'ease' }, { t: 5.4, pose: 'settle' }, { t: 6.4, pose: 'bottom' }, { t: 6.95, pose: 'r50' }, { t: 7.35, pose: 'r85' }, { t: 7.6, pose: 'stand' }, { t: 8.4, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const FRONT = -1e9, BOX_H = 0;
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
let freeMin = 1e9, boxPen = 0, boxAt = null;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 600), ex.contacts); freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'calf_l'));
  for (const id of ['buttock_r', 'buttock_l', 'thigh_r', 'thigh_l', 'pelvis']) { const lp = B6.lowPt(W, id); if (lp[0] < FRONT && lp[0] > FRONT - 40 && BOX_H - lp[1] > boxPen) { boxPen = BOX_H - lp[1]; boxAt = id; } } } }
const set = (p, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(p)); if (!k) throw new Error(p); k[f] = v; };
set('Hold depth', 'setup', 'Standing tall on the right leg'); set('Hold depth', 'peak', `Stance knee ≈${Math.round(F.kneeOf(Wb, 'r'))}° held 4 s; buttocks ${r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l')))} cm above the floor`);
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Stance hip', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Stance hip', 'peak', `≈${Math.round(poses.bottom.ch.hip_r.flex)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Free leg', 'setup', `Straight out in front (knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°), foot ${r1(H.bottomOf(Wt, 'foot_l'))} cm up`); set('Free leg', 'peak', `Hip ≈${Math.round(poses.bottom.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wb, 'l'))}°, lowest ${r1(freeMin)} cm off the floor`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.6 s down, 4 s hold, 1.2 s up, 0.8 s reset');

const peak = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(F.fk(poses.settle), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(peak - 4), max: Math.ceil(peak + 4) };
const c1 = com(Wb);
console.log(`Isometric 90 degrees Pistol Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} com ${c1.map(r1)} dorsi ${r1(dorsiOf(Wb, 'r'))} freeMin ${r1(freeMin)} boxPen ${r1(boxPen)} ${boxAt} hipR ${poses.bottom.ch.hip_r.flex} hipL ${poses.bottom.ch.hip_l.flex}`);
const bad = [rep.slide > 0.05 && 'planted foot slides', dorsiOf(Wb, 'r') > 34.5 && 'ankle past its limit', freeMin < 1 && 'free foot touches the floor', boxPen > 0.8 && 'buttocks sink into the box', rep.floor < -0.5 && 'below the floor'].filter(Boolean);
if (bad.length) { console.error('FAIL isometric-90-degrees-pistol-squat: ' + bad.join('; ')); process.exitCode = 1; }
