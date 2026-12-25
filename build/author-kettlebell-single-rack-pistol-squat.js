// Kettlebell Single Rack Pistol Squat:
// one kettlebell racked at the right shoulder (grip 'rack', elbow
// tucked; b7-10 rackRight), the left arm reaching forward at shoulder height for balance. Standing on the right foot with
// the left leg held straight out in front, sit down on one leg to a full-depth pistol, hold briefly, stand back up on the
// same leg. The free leg rises as the hips drop and stays off the floor; the centre of mass stays over the middle of the
// right foot. Authored on the right leg (the player mirrors). Copied from author-kettlebell-double-rack-pistol-squat.js
// (single.js) with one racked bell and the free arm forward (build/families/b8-11.js).
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const H = require('./families/hips');
const T = require('./families/b7-10');
const B = require('./families/b8-11');
const meta = B.meta('kettlebell-double-rack-pistol-squat', {
  id: 'kettlebell-single-rack-pistol-squat', name: 'Kettlebell Single Rack Pistol Squat',
  aliases: ['Single kettlebell rack pistol', 'One-bell racked pistol squat', 'Kettlebell front rack pistol (single)'],
  exercise: { equipment: ['Kettlebell'] },
  cues: [
    'Clean one kettlebell to the right rack; stand on the right foot with the left leg straight out in front, left arm reaching forward.',
    'Breathe in and sit down on one leg, knee tracking over the toes, free leg and free arm reaching forward.',
    'Hold the bottom briefly with the buttocks near the heel; the racked elbow stays tight.',
    'Breathe out and drive through the whole foot to stand on the same leg.',
    'Stand tall, find your balance, go again; switch legs and the rack side after the set.',
  ],
  mistakes: [
    ['Heel lifting at the bottom', 'Limit depth to what the ankle allows, or raise the heel on a small plate.'],
    ['Free heel touching the floor', 'Keep the free leg active and straight; lower only as far as you can hold it up.'],
    ['Twisting toward the bell', 'Keep the shoulders square and the racked elbow tucked.'],
    ['Knee caving in', 'Push the knee out over the middle toes.'],
  ],
  safety: { regressions: ['Pistol squat to box.', 'Goblet pistol squat with one bell.'], progressions: ['Heavier bell.', 'Double kettlebell rack pistol squat.'] },
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'hip_flexors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'rhomboids_midtrap_r'] },
});

const F = makeSingle({ toe: 6, half: 9 });
const FOOT = { c: 'flat', x: 0, z: 9 };
const CX = 4, CZ = 9;
const KNEE_TOP = 4, KNEE_BOTTOM = +(process.env.KB || 126);
const RR = T.rackRight(L.POSES.standing({ stance: 9, toeOut: 6 }).pose);
// right arm racked (fixed channels, rides with the trunk); left arm reaching forward at shoulder height (lunge.js armsForward)
const RACK = { apply: (p) => { const q = F.armsForward(p); for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) q.ch[`${j}_r`] = clone(RR.arms[`${j}_r`]); return q; } };
// depth g: trunk hinges forward, the straight free leg rises in front, foot clear of the floor
const spec = (g, free) => ({ root: [r1(-24 * g), 85, 9], pitch: r1(-3 - +(process.env.PB || 36) * g), spine: { l5: r1(-2 * g), t12: r1(-1 * g), t6: r1(2 * g) },
  feet: { r: FOOT, l: free || { c: 'flat', x: r1(30 + 42 * g), z: 3, lift: r1(16 + 2 * g), w: 0, pitch: r1(-10 + 20 * g) } }, arms: RACK.apply });
// free leg nearly straight (knee 6), the hip-ankle line FWD degrees forward of vertical: placed from the balanced hip (2 passes)
const FWD = (g) => 22 + +(process.env.FW || 62) * g;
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
{ const sp = spec(1); const s1 = F.balance(sp, { knee: KNEE_BOTTOM + 0.8, cx: CX, cz: CZ }); const free = F.freeFoot(s1, 'l', { knee: 6, fwd: FWD(1), dz: -5, pitch: r1(30 - FWD(1)) }); poses.settle = F.pose(F.balance(Object.assign(spec(1, free), { root: s1.root.slice() }), { knee: KNEE_BOTTOM + 0.8, cx: CX, cz: CZ })); }
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 'd25' }, { t: 1.85, pose: 'd50' }, { t: 2.35, pose: 'd75' }, { t: 2.65, pose: 'd92' }, { t: 2.9, pose: 'bottom' },
  { t: 3.15, pose: 'settle' }, { t: 3.4, pose: 'bottom' }, { t: 3.95, pose: 'r50' }, { t: 4.4, pose: 'r85' }, { t: 4.7, pose: 'stand' }, { t: 5.8, pose: 'stand' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r')]));
const SK = (sd) => new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${sd}$`);
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r', skip: SK('r') }]);
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
let freeMin = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 600), ex.contacts); freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'calf_l')); } }
const set = T.setKin(ex);
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Stance hip', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Stance hip', 'peak', `≈${Math.round(poses.bottom.ch.hip_r.flex)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Free leg', 'setup', `Straight out in front (knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°), foot ${r1(H.bottomOf(Wt, 'foot_l'))} cm up`); set('Free leg', 'peak', `Hip ≈${Math.round(poses.bottom.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wb, 'l'))}°, lowest ${r1(freeMin)} cm off the floor`);
set('Rack', 'setup', 'Right fist in front of the shoulder, elbow tucked, bell on the back of the forearm; left arm forward'); set('Rack', 'peak', 'Unchanged: the rack rides with the trunk');
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '2.1 s down, 0.5 s hold at the bottom, 1.3 s up, 1.1 s reset');
const peak = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(F.fk(poses.settle), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(peak - 6), max: Math.ceil(peak + 4) };
const c1 = com(Wb);
console.log(`Kettlebell Single Rack Pistol Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} com ${c1.map(r1)} dorsi ${r1(dorsiOf(Wb, 'r'))} freeMin ${r1(freeMin)} hipR ${poses.bottom.ch.hip_r.flex} hipL ${poses.bottom.ch.hip_l.flex}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-single-rack-pistol-squat', sc, { slide: rep.slide, extra: [dorsiOf(Wb, 'r') > 34.5 && 'ankle past its limit', freeMin < 1 && 'free foot touches the floor', rep.kneeR && rep.kneeR[1] > 150 && 'knee past its limit'] });
