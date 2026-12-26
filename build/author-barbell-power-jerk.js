// Barbell Power Jerk:
// the jerk on its own from the front rack. Bar on the front of the shoulders (overhand, 58 cm between
// the handle centres), feet hip width; short upright dip (knees about 24 degrees), explosive drive onto the balls of the
// feet that launches the bar off the shoulders, then the lifter punches under it: the arms lock out overhead as the body
// drops into a quarter squat (knees about 32 degrees, heels down) to catch it; stand up with the bar locked over the back
// of the neck, then lower it to the shoulders, softening the knees to cushion it. Feet stay planted (no split). Built with
// the b6-02.js oly() kit as in author-barbell-clean-and-jerk.js (its jerk keys), lowering as there. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const M8 = require('./families/b8-15');
const ID = 'barbell-power-jerk';
const meta = M8.derive({
  id: ID, base: 'push-press', name: 'Barbell Power Jerk', url: M8.gv(11620, ID),
  aliases: ['Power jerk', 'Push jerk', 'Jerk from the rack (power catch)'],
  bodyPart: 'Shoulders (full body)', difficulty: 'Advanced', secondaryBodyParts: ['Legs (quads, glutes, calves)', 'Arms (triceps)', 'Upper back (trapezius)', 'Core'],
  mechanics: 'Compound (dip and leg drive, then a fast drop under the bar to locked arms)',
  phaseLabels: [null, null, null, 'Punch under and catch', 'Stand with the bar locked', null, null],
  cues: [null, null, 'Drive hard up through the legs onto the balls of the feet; the bar leaves the shoulders from the leg drive.', 'Punch yourself down under the bar: arms lock out overhead as you land in a quarter squat, heels down, feet in place.', 'Stand up with the arms locked, bar over the back of the neck and the middle of the feet.', null, null],
  mistakes: [['Pressing the bar out slowly instead of dropping under it', 'Drive, then punch under fast: the arms lock as the feet land.'], ['Dipping forward onto the toes', 'Dip straight down with the weight on the whole foot, trunk upright.'], ['Catching with soft, bent elbows', 'Lock the elbows hard in the catch; re-grip if needed.'], ['Bar in front of the head at the catch', 'Head through: bar over the back of the neck and the mid-foot.']],
  kin: { Press: { norm: 'The bar is driven off the shoulders and caught on locked arms in a quarter squat, feet in place (common coaching standard)' } },
  safety: { cautions: ['Learn the jerk with a dowel or empty bar under coaching; use bumper plates and a clear platform.', 'Know how to miss: push the bar forward and step back out from under it.', 'Shoulder pain overhead or poor overhead mobility: use the push press or landmine press instead.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Push press.', 'Jerk dip squat (dip and drive only).'], progressions: ['Split jerk.', 'Jerk from behind the neck.'] },
  prescription: { reps: '1-3', sets: '3-6', tempo: 'Fast dip and drive, fast drop under, controlled lowering', progression: 'Add load in small steps while the catch stays locked and balanced.' },
  checks: { measure: { name: 'kneeFlexion', min: 25, max: 45 } },
});
const O = W6.oly({ GW: +(process.env.GW ?? 58), env: process.env });
const { F, flat, roll, sc, ARM, K, poses, errs, seq } = O;
const T = M8.T_(meta), D = meta.timeline.duration;
const CFG = {
  rack: { feet: flat, knee: 5, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  dip: { feet: flat, knee: 24, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
  drive: { feet: roll(20), knee: 5, pitch: 1, sc: sc(2, 14), neck: [-8, -10] },
  jcatch: { feet: flat, knee: 32, pitch: -4, sc: sc(0, 24), neck: [-2, -2] },
  jstand: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  lr1: { feet: flat, knee: 10, pitch: 0, sc: sc(2, 14), neck: [-8, -10] },
  rack2: { feet: flat, knee: 12, pitch: -1, sc: sc(4, 8), neck: [0, 0] },
};
let k = O.addK('rack', O.solve(CFG.rack, ARM.rack, false));
O.state.guess = k.guess.slice(); k = O.addK('rack', O.solve(CFG.rack, ARM.rack, true));
k = O.link(k, 'dip', CFG.dip, ARM.rack, 3, T.dip[0], T.dip[1]);
k = O.link(k, 'drive', CFG.drive, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.75, 0.88], T.dip[1], T.drive[1], true);
k = O.link(k, 'jcatch', CFG.jcatch, ARM.ptop, [0.05, 0.12, 0.2, 0.3, 0.4, 0.55, 0.7, 0.85], T.drive[1], T.press[0] + 0.3);
k = O.link(k, 'jstand', CFG.jstand, ARM.ptop, 3, T.press[0] + 0.3, T.press[1]);
const up = seq.slice();
seq.length = 0;
const tL = T.lower[0];
k = O.link(K.jstand, 'lr1', CFG.lr1, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93], tL, tL + 0.5, true);
k = O.link(k, 'rack2', CFG.rack2, ARM.rack, [0.07, 0.15, 0.25, 0.37, 0.5, 0.63, 0.76, 0.88], tL + 0.5, T.lower[1]);
k = O.link(k, 'rackE', CFG.rack, ARM.rack, 3, T.lower[1], T.reset[0] + 0.5);
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'rack' }, { t: T.setup[1], pose: 'rack' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.lockout[1], pose: 'jstand' });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: D, pose: 'rackE' });
// the loop closes on the re-solved rack key: start on it too
keyframes[0].pose = 'rackE'; keyframes[1].pose = 'rackE';
{ const used = new Set(keyframes.map((k) => k.pose)); for (const n of Object.keys(poses)) if (!used.has(n)) delete poses[n]; }
// forearm rotation: the solves keep one continuous branch, which can sit a whole turn up; shift every pose by the same
// whole turns so the channel lies in the schema range (as in author-push-press.js)
{ const all = Object.values(poses).flatMap((p) => ['wrist_r', 'wrist_l'].map((j) => p.ch[j].pron)), turns = Math.round((Math.min(...all) + Math.max(...all)) / 2 / 360);
  if (turns) for (const p of Object.values(poses)) for (const j of ['wrist_r', 'wrist_l']) p.ch[j].pron = r1(p.ch[j].pron - 360 * turns); }
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/;
const sw = BB.sweep(ex, { skip: SKIP, probe: M8.headProbe }, 900);
const rest = BB.sweep(ex, {}, 300);
const jump = O.P.jumps(ex);
M8.fit(ex, 'kneeFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), Wr = Wn('rackE'), Wd = Wn('dip'), Wj = Wn('jcatch'), Wt = Wn('jstand');
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const bt = EQ.barAt(Wt, BB.GRIP), d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Dip', 'setup', 'Rack: bar on the front of the shoulders, knees soft'); set('Dip', 'peak', `Knees ${d(B.kneeOf(Wd, 'r'))}, trunk ${d(B.trunkLean(Wd))} from vertical`);
set('Drive', 'setup', 'From the bottom of the dip'); set('Drive', 'peak', `Onto the balls of the feet (foot pitch ${CFG.drive.feet.r.pitch}°)`);
set('Press', 'setup', `Catch: knees ${d(B.kneeOf(Wj, 'r'))}, elbows ${d(B.elbowOf(Wj, 'r'))}`); set('Press', 'peak', `Standing: upper arm ${d(humElev(Wt))} from the trunk line, bar ${r1(bt.c[0] - O.MIDFOOT)} cm from mid-foot`);
set('Grip', 'setup', `Overhand, ${O.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Tempo', 'setup', `Dip ${r1(T.dip[1] - T.dip[0])} s, drive ${r1(T.drive[1] - T.drive[0])} s`); set('Tempo', 'peak', `Catch and stand ${r1(T.press[1] - T.press[0])} s, lockout ${r1(T.lockout[1] - T.lockout[0])} s, lower ${r1(T.lower[1] - T.lower[0])} s`);
const maxErr = Math.max(...Object.values(errs));
console.log(`Barbell Power Jerk: wrote ${L.write(ex)}\n  maxErr ${maxErr}\n  sweep ${JSON.stringify(sw)}\n  rest ${rest.barBody} jump ${JSON.stringify(jump)} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.5 || maxErr > 0.6) bad.push('grip width');
if (sw.barFloor < -0.1 || sw.barBody < -0.3 || rest.barBody < -2 || sw.head < 0) bad.push('bar through the body');
if (sw.slide > 0.05) bad.push('feet slide');
M8.fail(ID, bad);
