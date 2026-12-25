// Cable Kneeling One Arm Lat Pulldown: tall kneeling
// facing a cable tower, both knees on the floor about hip width, toes tucked, hips over the knees (planted leg contacts,
// b5-cablepush tallKneel). The high pulley is in line with the right shoulder, well above head height and a little in
// front; the right hand holds a D-handle (cable attachment 'handle'), arm reaching up toward the pulley, palm facing in,
// shoulder blade raised; the left hand rests on the hip. The elbow pulls down to the side of the ribs, the hand finishing
// in front of the shoulder with the forearm in line with the cable (b5-bandpull armFrom), the shoulder blade drawing down;
// then the arm reaches back up under control. Body and arm path copied from author-band-kneeling-one-arm-pulldown.js;
// cable props and checks from build/families/b7-06.js. authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const P = require('./families/b5-cablepush');
const BP = require('./families/b5-bandpull');
const G = require('./families/b6-10');
const K = require('./families/b7-06');
const B7 = require('./families/b7-01');
const ID = 'cable-kneeling-one-arm-lat-pulldown';
const meta = B7.metaFrom({
  id: ID, name: 'Cable Kneeling One Arm Lat Pulldown', base: 'band-kneeling-one-arm-pulldown',
  url: '',
  aliases: ['Kneeling single-arm cable pulldown', 'Tall-kneeling one-arm cable lat pulldown', 'Cable one-arm pulldown, kneeling'],
  set: {
    'exercise.equipment': ['Cable machine (high pulley)', 'D-handle', 'Mat (optional, under the knees)'],
    'exercise.prescription.load': 'The stack load is user-chosen: pick a weight you can pull for the target reps with 1-3 reps in reserve.',
    'exercise.prescription.progression': 'More reps, a longer squeeze, then a heavier stack.',
    'exercise.safety.cautions': [...K.CABLE_SAFETY, 'Knee discomfort: kneel on a mat or a folded towel.', 'Shoulder pain at the top: stop the reach short of full overhead (clinical opinion).', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter stack.', 'Both arms together (cable kneeling pulldown).'],
    'exercise.safety.progressions': ['Heavier stack.', 'Pause 2 s at the bottom.', 'Half-kneeling one-arm pulldown.'],
    'exercise.muscleNotes.forearm_flexors_r': 'Grip the handle.',
  },
  cues: ['Tall kneeling facing the cable tower, knees about hip width, glutes squeezed. The pulley is set well above head height; hold the D-handle in the right hand, arm reaching up toward it, palm facing in. Left hand on the hip.', null, null, 'Breathe in and let the arm reach back up toward the pulley, letting the shoulder blade rise at the top.', null],
  kin: [
    ['Arm path', 'From reaching up toward the pulley (about 130-140 degrees of elevation) down to the elbow beside the ribs (clinical opinion)'],
    ['Elbow flexion', 'Nearly straight at the top to about 130-145 degrees at the bottom, the forearm in line with the cable (clinical opinion)'],
    ['Shoulder blade', 'Elevated and upwardly rotated at the reach, depressed at the bottom (clinical opinion)'],
    ['Kneeling', 'Tall kneeling, hips over the knees; pulldown-type pulls load the lats strongly (Lehman 2004).', ['lehman2004']],
    ['Cable', 'High pulley in front of and above the working shoulder, cable in line with the forearm (clinical opinion)'],
    ['Tempo', 'About 1 s down and 2 s up (clinical opinion)'],
  ],
});
const kn = P.tallKneel({ toePitch: 78 }), contacts = kn.contacts;
let base = clone(kn.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
base = S2.leftOnHip(base);
const S0 = L.fk(base, contacts).shoulder_r.p;
const ANCHOR = [r1(S0[0] + 70), r1(S0[1] + 75), r1(S0[2] + 6)];
const U0 = V.norm(V.sub(ANCHOR, S0)), U1 = V.norm([-0.12, -0.95, 0.4]);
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
ex.props = [K.tower(ANCHOR, [8, 0]), K.handle(ANCHOR)];
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
require('./families/eq-cable').limits(poses);
const N = FS.length - 1, Wb = L.fk(poses.k0, contacts), Wt = L.fk(poses[`k${N}`], contacts), set = H.setKin(ex), d = G.d0;
set('Arm path', 'setup', `Reaching up toward the pulley, ${d(G.humElev(Wb))} of elevation`); set('Arm path', 'peak', `Elbow beside the ribs (${d(G.humElev(Wt))}), hand in front of the shoulder`);
set('Elbow flexion', 'setup', d(G.elbowAng(Wb))); set('Elbow flexion', 'peak', d(G.elbowAng(Wt)));
set('Shoulder blade', 'setup', 'Raised (clavicle elevation 16°)'); set('Shoulder blade', 'peak', `Drawn down (clavicle elevation ${keys[N].ch.sc_r.elevate}°)`);
set('Kneeling', 'setup', `Tall kneeling, trunk ${d(G.trunkFromVertical(Wb))} from vertical, left hand on the hip`); set('Kneeling', 'peak', 'Unchanged (no lean or side bend)');
set('Cable', 'setup', `High pulley ${ANCHOR[1]} cm up, ${r1(ANCHOR[0] - S0[0])} cm in front of the right shoulder`); set('Cable', 'peak', `Clear of the body by at least ${rep.lines.handle_r.d} cm`);
set('Tempo', 'setup', 'Pause in the stretch'); set('Tempo', 'peak', '1.1 s down, 0.4 s squeeze, 1.8 s up');
console.log(`Cable Kneeling One Arm Lat Pulldown: wrote ${L.write(ex)}\n  anchor ${ANCHOR} err ${JSON.stringify(err.map((e) => e && e.grip))}\n  ${JSON.stringify(rep)}`);
