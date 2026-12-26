// Standing Top Grab Front Grab.
// Standing tall, feet planted. Straight arms in front at shoulder height, palms down, hands shoulder width: "grab" (close
// the hands as if on a bar). Reach the straight arms up overhead and grab again (palms forward, arms by the ears), then
// bring them back down to the front and grab. Bilateral, symmetric. The rig has no finger joints, so the grabs are shown
// as short holds at each end; the arm path is the exercise (family b7-26.js).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/standing-top-grab-front-grab.json');

const E0 = 90, E1 = 166;
const arm = (e, sq = 0) => ({ plane: L.r1(82 - 37 * Math.max(0, (e - 90) / 76)), elev: e, axial: 0, elbow: 6, pron: 90, protract: 4 + sq, elevate: L.r1(2 + 12 * Math.max(0, (e - 90) / 76)) });
const ease = (f) => f * f * (3 - 2 * f);
const poses = { front: S.arms(arm(E0)), frontG: S.arms(arm(E0 + 1, 2)), u33: S.arms(arm(E0 + (E1 - E0) * ease(0.33))), u66: S.arms(arm(E0 + (E1 - E0) * ease(0.66))), top: S.arms(arm(E1)), topG: S.arms(arm(E1 + 2)) };
const ph = (id) => S.phase(meta, id), pu = ph('up'), pd = ph('downfront'), pt = ph('top'), pf = ph('front'), pl = ph('hold');
const keyframes = S.keys([[0, 'front'], [(pf.start + pf.end) / 2, 'frontG'], [pu.start, 'front'], [pu.start + (pu.end - pu.start) * 0.33, 'u33'], [pu.start + (pu.end - pu.start) * 0.66, 'u66'], [pu.end, 'top'], [(pt.start + pt.end) / 2, 'topG'], [pt.end, 'top'],
  [pd.start + (pd.end - pd.start) * 0.33, 'u66'], [pd.start + (pd.end - pd.start) * 0.66, 'u33'], [pd.end, 'front'], [(pl.start + pl.end) / 2, 'frontG'], [meta.timeline.duration, 'front']]);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = H.setKin(ex);
  set('Shoulder flexion', 'setup', `Elevation ${E0}° in front (shoulder height), palms down`); set('Shoulder flexion', 'peak', `${E1}° overhead, palms forward`);
  set('Elbows', 'setup', '≈6°'); set('Elbows', 'peak', '≈6°');
  set('Trunk', 'setup', `≈${Math.round(I.trunk)}° from vertical`); set('Trunk', 'peak', 'Unchanged (no back arch)');
  set('Tempo', 'setup', 'Front grab 0.4 s'); set('Tempo', 'peak', '0.8 s up, 0.4 s top grab, 1 s down, 0.4 s front grab');
} });
