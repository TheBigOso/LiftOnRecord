// Resistance Band Kneeling Cross Body Lat Pulldown: tall
// kneeling facing a rack, both knees on the floor about hip width, toes tucked, hips over the knees (planted leg contacts,
// b5-cablepush tallKneel), left hand on the hip. The band is looped round the LEFT rack upright high up, in front and
// across the body; the right hand holds it, arm reaching up and across toward the anchor, palm facing in. The elbow pulls
// down and out across the body to the side of the right ribs, the forearm staying in line with the band, the shoulder
// blade drawing down; then the arm reaches back up and across under control. The trunk stays square. Built like
// author-band-kneeling-one-arm-pulldown.js with the anchor moved across the body. authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const P = require('./families/b5-cablepush');
const BP = require('./families/b5-bandpull');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const meta = require('./families/b8-09').cloneMeta('band-kneeling-one-arm-pulldown', 'resistance-band-kneeling-cross-body-lat-pulldown', {
  name: 'Resistance Band Kneeling Cross Body Lat Pulldown', aliases: ['Kneeling cross-body band pulldown', 'Tall-kneeling diagonal band lat pulldown', 'Kneeling single-arm cross-body band pulldown'],
  ref: require('./families/b8-09').gv(19218, 'resistance-band-kneeling-cross-body-lat-pulldown-male', 'Resistance Band Kneeling Cross Body Lat Pulldown'),
  plane: 'Multiplanar', camera: 'front',
  cues: ['Tall kneeling facing a rack, knees about hip width, glutes squeezed. The band is looped round the left upright well above head height; hold it in the right hand, arm reaching up and across toward it, palm facing in. Left hand on the hip.',
    'Breathe out and pull the elbow down and out across the body to the side of the right ribs, the hand finishing in front of the shoulder.',
    'Squeeze the lat and draw the shoulder blade down; trunk tall and square to the front.',
    'Breathe in and let the arm reach back up and across toward the anchor, letting the shoulder blade rise at the top.'],
  mistakes: [['Twisting the trunk toward the band', 'Keep the chest square to the front; brace the trunk.'], ['Pulling with the hand instead of the elbow', 'Think of driving the elbow down to the right back pocket.'], ['Shrugging at the bottom', 'Finish with the shoulder blade down.'], ['Sitting back onto the heels', 'Keep the hips over the knees.']],
  kin: [['Arm path', 'Diagonal: from reaching up and across the body toward the anchor down to the elbow beside the ribs (clinical opinion)']],
});
const ENV = (k, d) => +(process.env[k] ?? d);

const kn = P.tallKneel({ toePitch: 78 }), contacts = kn.contacts;
let base = clone(kn.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
base = S2.leftOnHip(base);
const S0 = L.fk(base, contacts).shoulder_r.p;
const RK = G.rackAt({ x: r1(S0[0] + ENV('AX', 100)), z: r1(ENV('AZ', -35)), y: r1(S0[1] + ENV('AY', 70)) }), ANCHOR = RK.anchor;
const U0 = V.norm(V.sub(ANCHOR, S0)), U1 = V.norm([ENV('UX', -0.12), -0.95, ENV('UZ', 0.4)]);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], keys = [], err = [];
let g = { plane: 60, elev: 150, axial: 0, flex: 10, pron: 90 };
for (const f of FS) {
  const e = G.ease(f), p = clone(base);
  p.ch.sc_r = { protract: r1(4 - 10 * e), elevate: r1(16 - 20 * e) };
  const q = BP.armFrom(p, contacts, { u: BP.slerp(U0, U1, e), fTo: ANCHOR, palm: [0, 0, -1], guess: g });
  err.push(q.__err); g = F.armGuess(q); delete q.__err; keys.push(q);
}
const { poses, keyframes } = G.repKeys(meta, keys, FS);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [RK.rack, ...B5.bandProps({ anchor: ANCHOR, sides: ['r'], color: B5.COLOR.medium })];
const rep = G.bandCheck('resistance-band-kneeling-cross-body-lat-pulldown', ex, { minLine: 1 });
const N = FS.length - 1, Wb = L.fk(poses.k0, contacts), Wt = L.fk(poses[`k${N}`], contacts), set = H.setKin(ex), d = G.d0;
set('Arm path', 'setup', `Reaching up and across toward the left upright, ${d(G.humElev(Wb))} of elevation`); set('Arm path', 'peak', `Elbow beside the ribs (${d(G.humElev(Wt))}), hand in front of the shoulder`);
set('Elbow flexion', 'setup', d(G.elbowAng(Wb))); set('Elbow flexion', 'peak', d(G.elbowAng(Wt)));
set('Shoulder blade', 'setup', 'Raised (clavicle elevation 16°)'); set('Shoulder blade', 'peak', `Drawn down (clavicle elevation ${keys[N].ch.sc_r.elevate}°)`);
set('Kneeling', 'setup', `Tall kneeling, knees ${d(rep.kneeR[0])}, trunk ${d(G.trunkFromVertical(Wb))} from vertical, left hand on the hip`); set('Kneeling', 'peak', 'Unchanged (no lean or side bend)');
set('Band', 'setup', `Looped round the rack upright ${ANCHOR[1]} cm up, ${r1(ANCHOR[0] - S0[0])} cm in front, across the body at the left upright; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at the bottom`);
set('Tempo', 'setup', 'Pause 0.6 s in the stretch'); set('Tempo', 'peak', '1.1 s down, 0.4 s squeeze, 1.8 s up, 0.4 s pause');
console.log(`Resistance Band Kneeling Cross Body Lat Pulldown: wrote ${L.write(ex)}\n  anchor ${ANCHOR} err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
