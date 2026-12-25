// Standing Switching Vertical Stacked Hand.
// Standing tall, feet planted. Elbows bent and held up and out, hands stacked one directly above the other in
// front of the sternum: the right palm presses down on the back of the left hand while the left hand pushes up. Press
// hard, release, separate the hands a few cm and switch so the left hand is on top, press again, and switch back.
// Bilateral, alternating. Each hand is solved onto its stack position (family b7-26.js armToHand); palms down,
// fingers pointing across the body.
const L = require('./lib');
const { V, clone } = L;
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/standing-switching-vertical-stacked-hand.json');

const W0 = L.fk(S.base, S.contacts), C7 = W0.neck_c7.p;
const X = 33, Y = 118, DY = 3.6; // stack centre in front of the sternum; hand centres DY apart (hand thickness)
const sc = (p) => { for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: 8, elevate: 2 }; return p; };
function stackPose(top, { lift = 0, apart = 0 } = {}) {
  let p = sc(clone(S.base)); const err = [];
  for (const s of ['r', 'l']) {
    const z = s === 'r' ? 1 : -1, up = s === top ? DY / 2 : -DY / 2;
    const center = [X, Y + up + lift + (s === top ? apart * 0.4 : -apart * 0.4), z * apart];
    p = S.armToHand(p, s, { center, palm: [0, -1, 0], fingers: [0.15, 0, -z], elbow: [X - 18, Y + 2, z * 30] });
    err.push(p.__err); delete p.__err;
  }
  p.__err = Math.max(...err);
  return p;
}
const poses = { rTop: stackPose('r'), rTopSq: stackPose('r', { lift: 0.6 }), apartA: stackPose('r', { apart: 12, lift: 1 }), lTop: stackPose('l'), lTopSq: stackPose('l', { lift: 0.6 }), apartB: stackPose('l', { apart: 12, lift: 1 }) };
const errs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, p.__err])); for (const p of Object.values(poses)) delete p.__err;
const keyframes = S.keys([[0, 'rTop'], [0.8, 'rTopSq'], [1.6, 'rTop'], [1.85, 'apartA'], [2.15, 'apartB'], [2.4, 'lTop'], [3.2, 'lTopSq'], [4.0, 'lTop'], [4.25, 'apartB'], [4.55, 'apartA'], [4.8, 'rTop']]);
// the hands are meant to touch: allow the stacked hands to rest on each other
S.standModule(meta, poses, keyframes, { armGap: -2.2, set: (ex, I) => {
  const set = H.setKin(ex), W = I.W('rTop');
  set('Hand position', 'setup', `Hand centres ${X} cm in front of the pelvis at ${Y} cm height (sternum), ${DY} cm apart vertically`); set('Hand position', 'peak', 'Unchanged during each press');
  set('Elbows', 'setup', `Right ≈${Math.round(ex.poses.rTop.ch.elbow_r.flex)}°, left ≈${Math.round(ex.poses.rTop.ch.elbow_l.flex)}°, held up and out`); set('Elbows', 'peak', 'Unchanged');
  set('Switch', 'setup', 'Right hand on top'); set('Switch', 'peak', 'Hands separate about 12 cm and the left comes on top');
  set('Tempo', 'setup', '1.6 s press'); set('Tempo', 'peak', '0.8 s switch, 1.6 s press, 0.8 s switch back');
} });
console.log('  hand errors', JSON.stringify(errs));
