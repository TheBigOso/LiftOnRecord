// Smith Wide Shrug: standing tall facing the Smith bar,
// feet hip width (planted leg contacts), knees soft. Both hands hold the bar overhand (palms facing back) with a wide grip
// about 82 cm between the hands, the bar resting in front of the thighs with the arms long. The shoulder girdles rise
// straight up toward the ears (sc elevate about 0 to 24 degrees), hold, then lower slowly; the arms stay long and the bar
// rides up and down the vertical rails. Built as a free-bar loop (b3-shoulders standing, barbell.js armsOnBar, the arm
// channels held while the shoulder girdles elevate) and turned into a Smith move with build/families/gear-g3lower.js
// smithify (mode 'arms', rails vertical); sweep and failures as in its smithAuthor.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const F = require('./families/b3-shoulders');
const BB = require('./families/barbell');
const C = require('./families/eq-cable');
const SG = require('./families/gear-smith');
const G = require('./families/gear-g3lower');
const B7 = require('./families/b7-01');
const ID = 'smith-wide-shrug';
const meta = B7.metaFrom({
  id: ID, name: 'Smith Wide Shrug', base: 'trap-bar-standing-shrug',
  url: '',
  aliases: ['Smith machine wide-grip shrug', 'Wide-grip Smith shrug', 'Smith machine shrug, wide grip'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.safety.cautions': ['Set the safety stops just below the bar height with the arms long, and unhook the bar by turning it off the pegs; re-hook it after the set.', 'Stop if neck pain, tingling or headache occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Dumbbell shrug.', 'Lighter load.'],
    'exercise.safety.progressions': ['Heavier load.', 'Longer pause at the top.'],
    'exercise.muscleNotes.rhomboids_midtrap_r': 'Hold the shoulder blades from tipping forward with the wide grip.', 'exercise.muscleNotes.rhomboids_midtrap_l': 'Hold the shoulder blades from tipping forward with the wide grip.',
  },
  cues: ['Face the Smith bar, feet hip width; take it overhand with the hands well outside the hips, unhook it and stand tall, bar in front of the thighs, arms long.', 'Breathe out and lift the shoulders straight up toward the ears.', null, null, 'Stay tall and repeat; hook the bar back on the pegs at the end.'],
  kin: [
    ['Shoulder girdle elevation', 'Shoulders rise straight up as far as comfortable (clinical opinion)'],
    ['Grip', 'Wide overhand grip, hands well outside the hips (clinical opinion)'],
    ['Arm position', 'Arms long and a little out from the sides; about 30 degrees of abduction raised trapezius activity in a shrug study (Pizzari 2014)', ['pizzari2014']],
    ['Bar path', 'Straight up and down the rails (machine design)'],
    ['Tempo', 'About 1 s up, a 1 s hold and a slower lowering (clinical opinion)'],
  ],
});
const st = F.standing({ stance: 12, knee: 5 });
const base = clone(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const HALF = 41, W0 = L.fk(base, st.contacts);
// bar just in front of the thighs, at the height where the arms hang nearly straight
let thighX = -1e9; for (const id of ['thigh_r', 'thigh_l', 'quad_r', 'quad_l']) { for (let x = 0; x < 40; x += 0.25) { if (EQ.pointShape(W0, [x, W0.hip_r.p[1] - 18, W0.hip_r.p[2] * (id.endsWith('_l') ? -1 : 1)], id) > 0) { thighX = Math.max(thighX, x); break; } } }
const BX = r1(thighX + 8);
const guesses = [[16, 31, 52, 10, 105], [32, 28, -37, 8, 178], [15, 42, 73, 30, 86]];
const Y0 = r1(W0.hip_r.p[1] - 5.5); // the lowest bar height the hands reach with the elbows soft (wide grip)
const sh0 = W0.shoulder_r.p[1];
const N = 8, ease = (f) => f * f * (3 - 2 * f), poses = {}, names = [];
let worst = 0, arm = null;
for (let i = 0; i <= N; i++) {
  const e = ease(i / N), p = clone(base); p.ch.sc_r = { protract: r1(2 - 2 * e), elevate: r1(24 * e) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.neck_c7 = { rot: 0, flex: r1(-2 * e) };
  const dy = L.fk(p, st.contacts).shoulder_r.p[1] - sh0;
  const q = BB.armsOnBar(p, [BX, r1(Y0 + dy), HALF], { palm: [-1, 0, 0], guesses, dirW: 0.6 });
  worst = Math.max(worst, q.__cost); delete q.__cost; guesses.unshift([q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron]);
  if (!arm) arm = q;
  poses[`s${i}`] = q; names.push(`s${i}`);
}
if (process.env.DBG) console.log('thighX', thighX, 'BX', BX, 'Y0', Y0, 'worst', worst, JSON.stringify(poses.s0.ch.elbow_r), JSON.stringify(poses[`s${N}`].ch.elbow_r));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const kf = [{ t: 0, pose: 's0' }];
names.forEach((n, i) => kf.push({ t: +(ph.raise.start + ((ph.raise.end - ph.raise.start) * i) / N).toFixed(3), pose: n }));
kf.push({ t: ph.hold.end, pose: `s${N}` });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(ph.lower.start + ((ph.lower.end - ph.lower.start) * (N - i)) / N).toFixed(3), pose: `s${i}` });
kf.push({ t: D, pose: 's0' });
const free = H.module_(meta, st.contacts, poses, kf);
free.props = [{ id: 'barbell', kind: 'barbell', size: [220, 45], plates: 1, attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'bar' } }];
const r = G.smithify(free, { mode: 'arms', incline: 0 });
const ex = G.attachMeta(r.ex, meta);
const Ws = L.fk(poses.s0, st.contacts), Wt = L.fk(poses[`s${N}`], st.contacts), set = H.setKin(ex);
set('Shoulder girdle elevation', 'setup', 'Relaxed (sc elevate 0°)'); set('Shoulder girdle elevation', 'peak', `sc elevate 24°: shoulders rise ${r1(Wt.shoulder_r.p[1] - Ws.shoulder_r.p[1])} cm`);
set('Grip', 'setup', `Overhand, ${r1(EQ.barAt(Ws, 'bar').width)} cm between the hands`); set('Grip', 'peak', 'Unchanged');
set('Arm position', 'setup', `Arms long (elbow ${r1(C.elbowAng(Ws))}°), hands outside the hips`); set('Arm position', 'peak', 'Unchanged');
set('Bar path', 'setup', `Smith vertical rails, bar ${r1(r.bot)} cm high at the bottom`); set('Bar path', 'peak', `${r1(r.top)} cm at the top (${r1(r.top - r.bot)} cm); hands' midpoint within ${r.fit.keyWorst} cm of the rail line`);
set('Tempo', 'setup', 'Stand tall 0.8 s'); set('Tempo', 'peak', '1 s up, 1 s hold, 1.5 s down');
G3fill(ex);
function G3fill(e) { require('./families/gear-g3m').fillDash(e); }
C.limits(ex.poses);
const sw = SG.sweep(ex, r.sm, { skip: /^(hand|thumb|forearm)_/ });
console.log(`Smith Wide Shrug: wrote ${L.write(ex)}\n  rail ${JSON.stringify(r.line)} keys ${Object.keys(ex.poses).length} gripErr ${r.fit.gripWorst}\n  sweep ${JSON.stringify(sw)}`);
SG.fail(sw, {});
