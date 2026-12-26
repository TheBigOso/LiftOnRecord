// Isometric Wrist Extension. Standing
// tall, feet planted. Right elbow at the side bent 90 degrees, forearm forward and level, palm down. The left hand rests
// across the back of the right hand and presses down while the right wrist pushes up into it without moving (isometric
// wrist extension), held about 5 s, then released. Authored on the right (the player mirrors it). The hands are solved
// onto their positions (family b7-26.js armToHand); the hold shows only a slight tension rise (0.5 cm).
const L = require('./lib');
const { clone } = L;
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/isometric-wrist-extension.json');

const W0 = L.fk(S.base, S.contacts), SH = W0.shoulder_r.p;
const C = [SH[0] + 38, SH[1] - 25, SH[2] - 6], DY = 3.6; // right hand centre: forearm forward from an elbow at the side
const right = (lift = 0) => S.armToHand(clone(S.base), 'r', { center: [C[0], C[1] + lift, C[2]], palm: [0, -1, 0], fingers: [1, 0, -0.3], elbow: [SH[0] + 1, SH[1] - 25, SH[2] + 7] });
const withLeft = (p, lift = 0) => S.armToHand(p, 'l', { center: [C[0] + 1, C[1] + DY + lift, C[2]], palm: [0, -1, 0], fingers: [0.7, 0, 0.7], elbow: [SH[0] + 8, SH[1] - 28, -20] });
const errs = {};
const fin = (n, p) => { errs[n] = p.__err; delete p.__err; return p; };
const r0 = fin('r0', right()), r1 = fin('r1', right(0.5));
const poses = { rest: r0, place: fin('place', withLeft(clone(r0), 6)), hold: fin('hold', withLeft(clone(r0))), push: fin('push', withLeft(clone(r1), 0.5)) };
S.setArm(poses.rest, 'l', S.down);
const keyframes = S.keys([[0, 'rest'], [0.6, 'place'], [1.0, 'hold'], [1.6, 'push'], [3.5, 'push'], [3.6, 'push'], [5.6, 'push'], [6.0, 'hold'], [6.5, 'place'], [7.0, 'rest']]);
S.standModule(meta, poses, keyframes, { armGap: -2.2, set: (ex, I) => {
  const set = H.setKin(ex), p = ex.poses.hold;
  set('Elbow', 'setup', `Right elbow ≈${Math.round(p.ch.elbow_r.flex)}° at the side, forearm forward, palm down`); set('Elbow', 'peak', 'Unchanged');
  set('Wrist', 'setup', `Right wrist flex ${p.ch.wrist_r.flex}°, deviation ${p.ch.wrist_r.dev}° (level)`); set('Wrist', 'peak', 'Held still (isometric); 0.5 cm of tension rise only');
  set('Resistance', 'setup', 'Left hand across the back of the right hand, palm down'); set('Resistance', 'peak', 'Left hand presses down while the right pushes up');
  set('Hold', 'setup', 'Placed in 1 s'); set('Hold', 'peak', 'About 5 s push, 1 s release');
} });
console.log('  hand errors', JSON.stringify(errs));
