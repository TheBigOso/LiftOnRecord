// Bodyweight Standing Straight Arm Chest Low Fly. Standing tall, feet planted.
// Straight arms (elbows soft) out to the sides at about 38° below shoulder height, palms forward. Sweep the arms forward and in on that line
// until the hands meet in front of the lower belly, squeeze briefly, then open back out. Bilateral, symmetric. The closing shoulder plane
// is solved so the hands just meet (family b7-26.js flyRep / meetPlane).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/bodyweight-standing-straight-arm-chest-low-fly.json');

const ELEV = 52, OPEN = -10;
const CLOSE = S.meetPlane(ELEV);
const { poses, keyframes } = S.flyRep(meta, ELEV, OPEN, CLOSE);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = H.setKin(ex), Wc = I.W('closed'), Wo = I.W('open'), y = (W) => Math.round(W.wrist_r.p[1] - W.shoulder_r.p[1]);
  set('Arm height', 'setup', `Arm elevation ${ELEV}° (wrists ${y(Wo)} cm from shoulder height)`); set('Arm height', 'peak', `Unchanged at the close (wrists ${y(Wc)} cm from shoulder height)`);
  set('Range', 'setup', `Shoulder plane ${OPEN}° (arms a little behind the frontal plane)`); set('Range', 'peak', `Plane ${CLOSE}°: hands meet in front of the lower belly (wrists ${S.wristGap(Wc)} cm apart)`);
  set('Elbows', 'setup', '≈8° (soft)'); set('Elbows', 'peak', '≈8°');
  set('Tempo', 'setup', 'Open 0.6 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s squeeze, 1.3 s out, 0.4 s open');
} });
