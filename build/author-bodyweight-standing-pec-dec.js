// Bodyweight Standing Pec Dec. Standing
// tall, feet planted. Goalpost arms: upper arms out at shoulder height, elbows bent 90 degrees, forearms vertical, palms
// forward. Swing the arms in like a machine pec deck until the forearms meet in front of the face, squeeze, open back out.
// Bilateral, symmetric. The closed shoulder plane is solved so the forearms just touch (family b7-26.js).
const L = require('./lib');
const { r1 } = L;
const S = require('./families/b7-26');
const meta = require('./meta/bodyweight-standing-pec-dec.json');

const open = { plane: -8, elev: 88, axial: -88, elbow: 90, protract: -6, elevate: 3 };
const shut = (plane) => ({ plane, elev: +(process.env.EL ?? 90), axial: -90, elbow: 88, protract: 10, elevate: 4 });
// closed plane: forearms touching (gap about 0)
const GAP = +(process.env.GAP ?? 1);
let lo = 90, hi = 138;
for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; const g = S.armArmGap(L.fk(S.arms(shut(m)), S.contacts)); if (g > GAP) lo = m; else hi = m; }
const PC = r1(lo);
const poses = { open: S.arms(open), mid: S.arms(S.lerpArm(open, shut(PC), 0.5)), closed: S.arms(shut(PC)), squeeze: S.arms({ ...shut(PC), protract: 11 }) };
const ph = (id) => S.phase(meta, id);
const keyframes = S.keys([[0, 'open'], [ph('close').start, 'open'], [(ph('close').start + ph('close').end) / 2, 'mid'], [ph('close').end, 'closed'], [(ph('squeeze').start + ph('squeeze').end) / 2, 'squeeze'], [ph('squeeze').end, 'closed'], [(ph('return').start + ph('return').end) / 2, 'mid'], [ph('return').end, 'open'], [meta.timeline.duration, 'open']]);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = require('./families/hips').setKin(ex), Wc = I.W('closed');
  set('Shoulder position', 'setup', 'Upper arms out at shoulder height, elbows 90°, forearms vertical (goalpost)'); set('Shoulder position', 'peak', `Shoulder plane ${PC}° (arms swung in front), elbows still at shoulder height`);
  set('Range', 'setup', 'Arms about 8° behind the frontal plane'); set('Range', 'peak', `Forearms meet in front of the face (wrists ${S.wristGap(Wc)} cm apart)`);
  set('Trunk', 'setup', `≈${Math.round(I.trunk)}° from vertical`); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', 'Open 0.6 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s squeeze, 1.3 s out, 0.4 s open');
} });
