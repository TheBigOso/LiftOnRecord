// Standing Stacked Arms Lift. Standing
// tall, feet planted. Arms raised to shoulder height in front, elbows bent about 90 degrees, forearms level and stacked
// one on the other in front of the chest (right on top). Squeeze the forearms together and lift the whole stack up to
// about eye height, hold, and lower back to shoulder height. Bilateral. The right arm sits 8 degrees higher than the
// left so the forearms rest on each other (family b7-26.js).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/standing-stacked-arms-lift.json');

const PL = 90, DE = 8, E0 = 90, E1 = 112;
const stack = (e, extra = {}) => { const r = { plane: PL, elev: e + DE, axial: 0, elbow: 95, protract: 6, elevate: 3 + (e - E0) * 0.15, ...extra }; return S.arms(r, { ...r, elev: e - DE }); };
const ease = (f) => f * f * (3 - 2 * f);
const poses = { low: stack(E0), l33: stack(E0 + (E1 - E0) * ease(0.33)), l66: stack(E0 + (E1 - E0) * ease(0.66)), high: stack(E1), highSq: stack(E1, { protract: 8 }) };
const ph = (id) => S.phase(meta, id), pl = ph('lift'), pw = ph('lower'), pt = ph('top');
const keyframes = S.keys([[0, 'low'], [pl.start, 'low'], [pl.start + (pl.end - pl.start) * 0.33, 'l33'], [pl.start + (pl.end - pl.start) * 0.66, 'l66'], [pl.end, 'high'], [(pt.start + pt.end) / 2, 'highSq'], [pt.end, 'high'],
  [pw.start + (pw.end - pw.start) * 0.33, 'l66'], [pw.start + (pw.end - pw.start) * 0.66, 'l33'], [pw.end, 'low'], [meta.timeline.duration, 'low']]);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = H.setKin(ex), Wl = I.W('low'), Wh = I.W('high'), y = (W) => Math.round((W.wrist_r.p[1] + W.wrist_l.p[1]) / 2 - W.shoulder_r.p[1]);
  set('Shoulder elevation', 'setup', `${E0}° (stack at shoulder height, wrists ${y(Wl)} cm from it)`); set('Shoulder elevation', 'peak', `${E1}° (stack ${y(Wh)} cm above shoulder height, about chin level)`);
  set('Stack', 'setup', `Elbows ≈95°, shoulder plane ${PL}°, right arm ${DE}° above the left so the forearms rest on each other`); set('Stack', 'peak', 'Unchanged (forearms stay pressed together)');
  set('Trunk', 'setup', `≈${Math.round(I.trunk)}° from vertical`); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', 'Stack 0.6 s'); set('Tempo', 'peak', '1 s up, 0.4 s hold, 1.2 s down, 0.4 s at shoulder height');
} });
