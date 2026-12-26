// Squat Jerk:
// the barbell in the front rack (grip just outside the shoulders), feet hip width. A short straight
// dip (knees about 20 degrees, trunk upright), drive up onto the balls of the feet so the bar leaves the shoulders, then
// drop under it and catch it on locked arms over the shoulders in a full overhead squat (feet stay planted); stand up with
// the bar overhead, then lower it back to the front of the shoulders. Bilateral. Built on the b6-02 oly() kit used by the
// clean and jerk author (power-family bodies with flat or rolling feet, both arms solved onto the bar at every key and
// in-between on one continuous branch): the jerk's catch is moved down to a full squat with the shoulders kept over
// mid-foot, and the recovery is a standing up from the overhead squat.
const L = require('./lib');
const { V, r1 } = L;
const G = require('./families/b8-42');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');

const rows = [['setup', 'Bar in the front rack', 0.8], ['dip', 'Dip', 1.2, 'inhale'], ['drive', 'Drive up', 1.45, 'hold'], ['catch', 'Drop under: catch in a full squat', 1.95, 'hold'], ['bottom', 'Hold the overhead squat', 2.35, 'hold'],
  ['stand', 'Stand up with the bar overhead', 3.6, 'exhale'], ['top', 'Bar locked out overhead', 4.0, 'natural'], ['lower', 'Lower to the shoulders', 4.9, 'inhale'], ['reset', 'Front rack, reset', 5.6, 'natural']];
const tl = G.timeline(rows);
const TT = [0, ...tl.phases.map((p) => p.end)];
const lv = (a) => a; // levels at TT: start, setup end, dip, drive, catch, bottom, stand, top, lower, reset
const meta = G.mkMeta('barbell-overhead-squat', {
  id: 'squat-jerk', name: 'Squat Jerk', url: '',
  aliases: ['Barbell squat jerk', 'Jerk caught in a full squat', 'Squat jerk from the front rack'],
  exercise: { equipment: ['Barbell', 'Squat rack (to unrack the bar)'], difficulty: 'Advanced', mechanics: 'Compound (Olympic lift)', bodyPart: 'Thighs', secondaryBodyParts: ['Shoulders', 'Hips', 'Core', 'Upper arms'],
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l'], synergist: ['calves_r', 'calves_l', 'adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l'] } },
  timeline: tl,
  cues: [
    { phase: 'setup', text: 'Bar in the front rack on the shoulders, hands just outside them, elbows a little in front of the bar; feet hip width, weight over mid-foot, brace.' },
    { phase: 'dip', text: 'Dip straight down a short way (knees about 20 degrees), trunk upright, heels down.' },
    { phase: 'drive', text: 'Drive hard through the legs onto the balls of the feet so the bar leaves the shoulders; move the head back to let it pass.' },
    { phase: 'catch', text: 'Push yourself down under the bar and catch it on locked arms over the shoulders in a full squat, feet flat, chest up.' },
    { phase: 'bottom', text: 'Stabilise the overhead squat: arms locked, bar over mid-foot, push up into the bar.' },
    { phase: 'stand', text: 'Stand up with the bar locked overhead, keeping it over mid-foot; breathe out past the hardest part.' },
    { phase: 'top', text: 'Stand tall with the bar locked out; show control.' },
    { phase: 'lower', text: 'Bend the elbows and lower the bar to the front of the shoulders, knees soft to absorb it.' },
    { phase: 'reset', text: 'Reset the rack and the brace for the next rep.' },
  ],
  mistakes: [
    ['Pressing the bar out instead of dropping under it', 'Drive the bar up with the legs, then push yourself down under it; the arms lock as you land.'],
    ['Soft elbows in the catch', 'Punch into locked arms the moment the feet land.'],
    ['Bar forward of mid-foot in the squat', 'Push the head through the arms and keep the chest up.'],
    ['Dip leaning forward', 'Dip straight down with the trunk upright and the weight over mid-foot.'],
    ['Heels lifting in the catch', 'Land flat-footed; work on ankle mobility or wear lifting shoes.'],
  ],
  safety: { cautions: ['Learn it with a PVC pipe or empty bar under a coach first; it needs good overhead squat mobility.', 'If the catch fails, push the bar away (forward or back) and step out; use bumper plates on a platform.', 'Avoid with shoulder pain overhead or poor overhead squat control.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Limited mobility: catch in a power position (quarter squat) instead: power jerk.'], regressions: ['Overhead squat.', 'Push press.', 'Power jerk.'], progressions: ['Heavier bar in small steps.', 'Squat jerk from behind the neck.', 'Clean and squat jerk.'] },
  activation: G.actCurves(TT, {
    quads_r: lv([0.15, 0.15, 0.45, 0.9, 0.7, 0.75, 0.95, 0.2, 0.3, 0.15]), quads_l: lv([0.15, 0.15, 0.45, 0.9, 0.7, 0.75, 0.95, 0.2, 0.3, 0.15]),
    glute_max_r: lv([0.1, 0.1, 0.35, 0.85, 0.55, 0.6, 0.9, 0.2, 0.25, 0.1]), glute_max_l: lv([0.1, 0.1, 0.35, 0.85, 0.55, 0.6, 0.9, 0.2, 0.25, 0.1]),
    calves_r: lv([0.15, 0.15, 0.25, 0.9, 0.35, 0.35, 0.45, 0.2, 0.2, 0.15]), calves_l: lv([0.15, 0.15, 0.25, 0.9, 0.35, 0.35, 0.45, 0.2, 0.2, 0.15]),
    adductors_r: lv([0.05, 0.05, 0.2, 0.5, 0.45, 0.5, 0.6, 0.1, 0.15, 0.05]), adductors_l: lv([0.05, 0.05, 0.2, 0.5, 0.45, 0.5, 0.6, 0.1, 0.15, 0.05]),
    hamstrings_r: lv([0.05, 0.05, 0.15, 0.45, 0.3, 0.35, 0.5, 0.1, 0.1, 0.05]), hamstrings_l: lv([0.05, 0.05, 0.15, 0.45, 0.3, 0.35, 0.5, 0.1, 0.1, 0.05]),
    ant_deltoid_r: lv([0.35, 0.35, 0.35, 0.7, 0.8, 0.75, 0.7, 0.65, 0.6, 0.35]), ant_deltoid_l: lv([0.35, 0.35, 0.35, 0.7, 0.8, 0.75, 0.7, 0.65, 0.6, 0.35]),
    lat_deltoid_r: lv([0.2, 0.2, 0.2, 0.5, 0.65, 0.6, 0.55, 0.5, 0.4, 0.2]), lat_deltoid_l: lv([0.2, 0.2, 0.2, 0.5, 0.65, 0.6, 0.55, 0.5, 0.4, 0.2]),
    triceps_r: lv([0.1, 0.1, 0.1, 0.6, 0.85, 0.7, 0.6, 0.55, 0.3, 0.1]), triceps_l: lv([0.1, 0.1, 0.1, 0.6, 0.85, 0.7, 0.6, 0.55, 0.3, 0.1]),
    upper_traps_r: lv([0.25, 0.25, 0.25, 0.6, 0.7, 0.7, 0.65, 0.6, 0.4, 0.25]), upper_traps_l: lv([0.25, 0.25, 0.25, 0.6, 0.7, 0.7, 0.65, 0.6, 0.4, 0.25]),
    serratus_r: lv([0.15, 0.15, 0.15, 0.45, 0.6, 0.6, 0.55, 0.5, 0.3, 0.15]), serratus_l: lv([0.15, 0.15, 0.15, 0.45, 0.6, 0.6, 0.55, 0.5, 0.3, 0.15]),
    core: lv([0.45, 0.45, 0.6, 0.7, 0.75, 0.75, 0.8, 0.6, 0.55, 0.45]), obliques_r: lv([0.25, 0.25, 0.35, 0.4, 0.45, 0.45, 0.5, 0.35, 0.3, 0.25]), obliques_l: lv([0.25, 0.25, 0.35, 0.4, 0.45, 0.45, 0.5, 0.35, 0.3, 0.25]),
    spinal_extensors_r: lv([0.3, 0.3, 0.4, 0.55, 0.6, 0.6, 0.7, 0.4, 0.35, 0.3]), spinal_extensors_l: lv([0.3, 0.3, 0.4, 0.55, 0.6, 0.6, 0.7, 0.4, 0.35, 0.3]),
    rhomboids_midtrap_r: lv([0.25, 0.25, 0.25, 0.3, 0.45, 0.45, 0.45, 0.4, 0.3, 0.25]), rhomboids_midtrap_l: lv([0.25, 0.25, 0.25, 0.3, 0.45, 0.45, 0.45, 0.4, 0.3, 0.25]),
    forearm_flexors_r: lv([0.3, 0.3, 0.3, 0.45, 0.5, 0.5, 0.5, 0.45, 0.4, 0.3]), forearm_flexors_l: lv([0.3, 0.3, 0.3, 0.45, 0.5, 0.5, 0.5, 0.45, 0.4, 0.3]),
  }),
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 1.2, to: 1.95, label: 'Bar drives up as the body drops under it' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 130], label: 'Full squat in the catch' }],
  kinematics: [
    { measure: 'Dip', setup: '', peak: '', norm: 'Short, straight dip of about 10% of height (common coaching)', sources: [] },
    { measure: 'Catch', setup: '', peak: '', norm: 'Full squat with the bar locked out over mid-foot (common coaching)', sources: [] },
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Full-depth squat in the catch (common coaching)', sources: [] },
    { measure: 'Grip', setup: '', peak: '', norm: 'Hands just outside the shoulders (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Explosive dip and drive, controlled stand (common coaching)', sources: [] },
  ],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});
const O = W6.oly({ GW: +(process.env.GW ?? 58), env: process.env });
const { F, flat, roll, sc, ARM, K, poses, errs, seq } = O;
const KC = +(process.env.KC ?? 112), PC = +(process.env.PC ?? -24), SHX = +(process.env.SHX ?? 3);
const CFG = {
  rack: { feet: flat, knee: 5, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  dip: { feet: flat, knee: 22, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
  drive: { feet: roll(20), knee: 5, pitch: 1, sc: sc(2, 14), neck: [-8, -10] },
  jcatch: { feet: flat, knee: KC, pitch: PC, shX: SHX, spine: { l5: 4, t12: 0, t6: -4 }, sc: sc(2, 24), neck: [-2, -2] },
  jhold: { feet: flat, knee: KC + 2, pitch: PC - 0.5, shX: SHX, spine: { l5: 4, t12: 0, t6: -4 }, sc: sc(2, 24), neck: [-2, -2] },
  jmid: { feet: flat, knee: 60, pitch: -14, shX: SHX + 1, spine: { l5: 2, t12: 0, t6: -2 }, sc: sc(1, 24), neck: [-2, -2] },
  jstand: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  lr1: { feet: flat, knee: 10, pitch: 0, sc: sc(2, 14), neck: [-8, -10] },
  rack2: { feet: flat, knee: 8, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
};
const ph = Object.fromEntries(tl.phases.map((p) => [p.id, p]));
let k = O.addK('rack', O.solve(CFG.rack, ARM.rack, false), 0);
seq.push({ t: ph.setup.end, name: 'rack' });
k = O.link(k, 'dip', CFG.dip, ARM.rack, 3, ph.dip.start, ph.dip.end);
k = O.link(k, 'drive', CFG.drive, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.75, 0.88], ph.drive.start, ph.drive.end, true);
k = O.link(k, 'jcatch', CFG.jcatch, ARM.ptop, [0.04, 0.09, 0.15, 0.22, 0.3, 0.39, 0.48, 0.58, 0.68, 0.78, 0.88, 0.95], ph.catch.start, ph.catch.end);
k = O.link(k, 'jhold', CFG.jhold, ARM.ptop, 1, ph.bottom.start, (ph.bottom.start + ph.bottom.end) / 2);
seq.push({ t: ph.bottom.end, name: 'jcatch' });
k = O.link(K.jcatch, 'jmid', CFG.jmid, ARM.ptop, 5, ph.stand.start, (ph.stand.start + ph.stand.end) / 2);
k = O.link(k, 'jstand', CFG.jstand, ARM.ptop, 5, (ph.stand.start + ph.stand.end) / 2, ph.stand.end);
seq.push({ t: ph.top.end, name: 'jstand' });
k = O.link(k, 'lr1', CFG.lr1, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93], ph.lower.start, ph.lower.start + 0.4, true);
k = O.link(k, 'rack2', CFG.rack2, ARM.rack, [0.07, 0.15, 0.25, 0.37, 0.5, 0.63, 0.76, 0.88], ph.lower.start + 0.4, ph.lower.end);
seq.push({ t: tl.duration, name: 'rack' });
const keyframes = [{ t: 0, pose: 'rack' }, ...seq.map((x) => ({ t: x.t, pose: x.name }))].sort((a, b) => a.t - b.t);
// the chain starts from the rack (not after a clean), so the forearm channel sits one full turn up: shift every key by the
// same whole turns (no change to the drawn pose or to the interpolation between keys) to keep it inside the schema range
for (const s of ['r', 'l']) { const vs = Object.values(poses).map((p) => p.ch[`wrist_${s}`].pron), mid = (Math.max(...vs) + Math.min(...vs)) / 2, k = Math.round(mid / 360); if (k) for (const p of Object.values(poses)) p.ch[`wrist_${s}`].pron = r1(p.ch[`wrist_${s}`].pron - 360 * k); }
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const Wn = (n) => L.fk(poses[n], F.contacts), Wr = Wn('rack'), Wd = Wn('dip'), Wc = Wn('jcatch'), Wt = Wn('jstand');
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const bc = EQ.barAt(Wc, BB.GRIP), set = H.setKin(ex);
set('Dip', 'setup', `Front rack, knees ${G.deg(B.kneeOf(Wr, 'r'))}`); set('Dip', 'peak', `Knees ${G.deg(B.kneeOf(Wd, 'r'))}, trunk upright`);
set('Catch', 'setup', 'Drive onto the balls of the feet, bar past the face'); set('Catch', 'peak', `Full squat, arms locked (elbows ${G.deg(B.elbowOf(Wc, 'r'))}), bar ${r1(bc.c[0] - O.MIDFOOT)} cm from mid-foot, trunk ${G.deg(B.trunkLean(Wc))} from vertical`);
set('Knee flexion', 'setup', G.deg(B.kneeOf(Wr, 'r'))); set('Knee flexion', 'peak', `${G.deg(B.kneeOf(Wc, 'r'))} in the catch`);
set('Grip', 'setup', `Overhand, ${O.GW} cm between the handle centres`); set('Grip', 'peak', 'Constant');
set('Tempo', 'setup', 'Front rack 0.8 s'); set('Tempo', 'peak', '0.4 s dip, 0.25 s drive, 0.5 s drop under, 0.4 s hold, 1.25 s stand, 0.4 s lockout, 0.9 s down');
G.measureRange(ex, meta, { pad: 6 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'], maxJump: 14 });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/, widthMax: 2.0 });
rep.maxErr = Math.max(...Object.values(errs)); rep.errAt = Object.entries(errs).sort((a, b) => b[1] - a[1])[0];
if (rep.maxErr > 0.6) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Squat Jerk');
