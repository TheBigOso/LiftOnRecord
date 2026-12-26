// Band Shrug: standing tall on the middle of the band, feet
// hip width (planted leg contacts), one band end under the ball of each foot (anchorJoint toe_r / toe_l) and a handle in
// each hand just in front of the thighs, palms facing in, arms long. The shoulder girdles elevate straight up (sc elevate
// about 25 degrees), hold 1 s, lower slowly to a slight stretch; the band tightens as the shoulders rise. Arms stay long;
// both feet planted. Bilateral. Built like author-dumbbell-shrug.js with the dumbbells swapped for feet bands.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const B8 = require('./families/b8-09');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const meta = B8.cloneMeta('dumbbell-shrug', 'band-shrug', {
  name: 'Band Shrug', aliases: ['Resistance band shrug', 'Standing band shrug', 'Banded trap shrug'],
  ref: B8.gv(13782, 'band-shrug', 'Band shrug'), equipment: ['Resistance band (two, or one long band under both feet)'],
  cues: ['Stand tall on the middle of the band, feet hip width; a band end in each hand just in front of the thighs, palms facing in, arms long.', null, null, 'Breathe in and lower slowly against the band to a full stretch.'],
  mistakes: [['Rolling the shoulders in circles', 'Move straight up and straight down.'], ['Bending the elbows to help', 'Keep the arms long; let the shoulders do the lifting.'], ['Poking the head forward', 'Keep the chin tucked and the neck long.'], ['Letting the band snap the shoulders down', 'Lower slowly over about 1.5 s.']],
  kin: [['Band', 'Each band under the ball of its own foot; elastic resistance can give muscle activity comparable to free weights (Andersen 2010)']],
});

const F = makeFamily({ toe: 6, half: 10 });
const SIZE = [32, 12, 12];
const spec = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const p0 = F.pose(spec);
const S0 = L.fk(p0).shoulder_r.p, HANG = L.reach(6), FX = +(process.env.FX ?? 9), ZOUT = +(process.env.ZO ?? 7);
// dumbbells hang just in front of the shoulders and beside the thighs; the hand target follows the shoulder straight up
const base = [S0[0] + FX, S0[1] - Math.sqrt(HANG * HANG - FX * FX - ZOUT * ZOUT), S0[2] + ZOUT];
let guess = [30, 12, 0, 6, 60];
function at(elev) {
  const p = clone(p0);
  p.ch.sc_r = { protract: 0, elevate: r1(elev) }; p.ch.sc_l = { ...p.ch.sc_r };
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: 0 };
  const S = L.fk(p).shoulder_r.p;
  const q = B.holdArm(p, [base[0], base[1] + (S[1] - S0[1]), base[2]], { palm: [0, 0, -1], axis: [1, 0, 0], tw: [3, 3, 0.4], axialW: 0.05,
    guesses: [guess], extra: [L.obj.reg('ch.elbow_r.flex', 6, 0.5)] });
  guess = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron]; // continuous branch
  return B.mirrorArm(q);
}
// The shoulder plane turns from abduction toward flexion as the clavicle rises: keys every ~3.6 degrees follow the path.
const LOW = -3, HIGH = 28, N = 8;
const poses = {}, names = [];
for (let i = 0; i <= N; i++) { const n = `e${i}`; poses[n] = at(LOW + (HIGH - LOW) * i / N); names.push(n); }
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'e0' }];
const T0 = 0.8, T1 = 1.8, T2 = 2.8, T3 = 4.3, D = 5.0;
for (let i = 0; i <= N; i++) keyframes.push({ t: +(T0 + (T1 - T0) * inv(i / N)).toFixed(3), pose: names[i] });
for (let i = N; i >= 0; i--) keyframes.push({ t: +(T2 + (T3 - T2) * inv((N - i) / N)).toFixed(3), pose: names[i] });
keyframes.push({ t: D, pose: 'e0' });
poses.down = poses.e0; poses.up = poses[`e${N}`];
const props = B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium });
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

const rep = B.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'pelvis'] });
const brep = G.bandCheck('band-shrug', ex, { minLine: 0.5, skip: /^(hand|thumb|forearm|foot)_/ });
const Wd = F.fk(poses.down), Wu = F.fk(poses.up);
const rise = Wu.shoulder_r.p[1] - Wd.shoulder_r.p[1], handRise = Wu.wrist_r.p[1] - Wd.wrist_r.p[1], drift = Wu.wrist_r.p[2] - Wd.wrist_r.p[2];
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Shoulder girdle', 'setup', `Clavicle ${LOW}° (slight stretch)`); set('Shoulder girdle', 'peak', `Clavicle +${HIGH}°: shoulders rise ≈${r1(rise)} cm, hands ≈${r1(handRise)} cm`);
set('Arm position', 'setup', `Arms hang by the sides, elbows ≈${Math.round(B.elbowOf(Wd, 'r'))}°`); set('Arm position', 'peak', `Elbows ≈${Math.round(B.elbowOf(Wu, 'r'))}°, hands ${r1(drift)} cm wider`);
set('Band', 'setup', `One band per hand under the ball of each foot; strands ${brep.strand[0]} cm`); set('Band', 'peak', `Strands ${brep.strand[1]} cm at the top; at least ${r1(brep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.0 s up, 1.0 s hold, 1.5 s down, 0.7 s reset');
console.log(`Band Shrug: wrote ${L.write(ex)}\n  rise ${r1(rise)} cm, hands ${r1(handRise)} cm, drift ${r1(drift)} cm; ${JSON.stringify(rep)} ${JSON.stringify(brep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }

