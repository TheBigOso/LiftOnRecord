// Elbow Closed Arms Pulse. Standing
// tall, feet planted. Arms raised in front, elbows bent 90 degrees and pressed together at about shoulder height,
// forearms vertical and hands up, palms facing each other. Pulse the closed elbows up about 10 degrees and back, six
// quick pulses, keeping them together. Bilateral, symmetric. The shoulder plane is solved so the forearms just touch.
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/elbow-closed-arms-pulse.json');

const E0 = 84, E1 = 95;
const arm = (pl, e) => ({ plane: pl, elev: e, axial: -88, elbow: 92, protract: 12, elevate: 4 + (e - E0) * 0.2 });
let lo = 90, hi = 138;
for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; const g = Math.min(...[E0, E1].map((e) => S.armArmGap(L.fk(S.arms(arm(m, e)), S.contacts)))); if (g > -0.6) lo = m; else hi = m; }
const PL = L.r1(lo);
const poses = { low: S.arms(arm(PL, E0)), high: S.arms(arm(PL, E1)), set0: S.arms({ plane: 70, elev: 70, axial: -60, elbow: 80, protract: 4, elevate: 2 }) };
const ph = (id) => S.phase(meta, id), pp = ph('pulse');
const list = [[0, 'low'], [pp.start, 'low']];
const N = 6, dt = (pp.end - pp.start) / N;
for (let i = 0; i < N; i++) list.push([pp.start + dt * (i + 0.5), 'high'], [pp.start + dt * (i + 1), 'low']);
list.push([meta.timeline.duration, 'low']);
delete poses.set0;
S.standModule(meta, poses, S.keys(list), { set: (ex, I) => {
  const set = H.setKin(ex), W = I.W('low');
  set('Elbow position', 'setup', `Elbows ≈92°, shoulder plane ${PL}° so the forearms touch (wrists ${S.wristGap(W)} cm apart)`); set('Elbow position', 'peak', 'Unchanged (elbows stay together)');
  set('Pulse', 'setup', `Shoulder elevation ${E0}°`); set('Pulse', 'peak', `${E1}° at the top of each pulse`);
  set('Trunk', 'setup', `≈${Math.round(I.trunk)}° from vertical`); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', `${N} pulses of ${L.r1(dt)} s, hold 0.6 s`);
} });
