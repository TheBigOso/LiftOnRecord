// Half Chest Fly. Standing tall, feet
// planted, straight arms in front at shoulder height with the palms together. Open the arms only halfway (about 45
// degrees of shoulder plane), pause, and bring the hands back together with a squeeze: the inner half of a fly.
// Bilateral, symmetric. Closed plane solved so the hands just meet (family b7-26.js).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/half-chest-fly.json');

const ELEV = 90, CLOSE = S.meetPlane(ELEV), OPEN = L.r1(CLOSE - 48);
const ease = (f) => f * f * (3 - 2 * f);
const at = (f) => S.arms(S.flyArm(CLOSE + (OPEN - CLOSE) * f, ELEV));
const poses = { closed: at(0), squeeze: S.arms(S.flyArm(CLOSE, ELEV, { sq: 3 })), o33: at(ease(0.33)), o66: at(ease(0.66)), open: at(1) };
const ph = (id) => S.phase(meta, id), po = ph('open'), pc = ph('close'), ps = ph('squeeze');
const keyframes = S.keys([[0, 'squeeze'], [ph('front').end, 'closed'], [po.start + (po.end - po.start) * 0.33, 'o33'], [po.start + (po.end - po.start) * 0.66, 'o66'], [po.end, 'open'], [pc.start, 'open'],
  [pc.start + (pc.end - pc.start) * 0.33, 'o66'], [pc.start + (pc.end - pc.start) * 0.66, 'o33'], [pc.end, 'closed'], [(ps.start + ps.end) / 2 + 0.1, 'squeeze'], [meta.timeline.duration, 'squeeze']]);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = H.setKin(ex), Wc = I.W('closed'), Wo = I.W('open');
  set('Arm height', 'setup', 'Arm elevation 90° (shoulder height)'); set('Arm height', 'peak', 'Unchanged');
  set('Range', 'setup', `Hands together in front (plane ${CLOSE}°, wrists ${S.wristGap(Wc)} cm apart)`); set('Range', 'peak', `Open halfway to plane ${OPEN}° (wrists ${S.wristGap(Wo)} cm apart)`);
  set('Elbows', 'setup', '≈8° (soft)'); set('Elbows', 'peak', '≈8°');
  set('Tempo', 'setup', 'Squeeze 0.4 s'); set('Tempo', 'peak', '1 s out, 0.2 s pause, 1.2 s in, 0.4 s squeeze');
} });
