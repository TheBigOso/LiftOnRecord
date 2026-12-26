// Standing Forearm Pronation with an Asymmetrically Weighted Bar:
// standing tall, right elbow at the side bent to 90 degrees, forearm forward, the bar held
// at its unloaded end with the loaded end pointing up (thumb up, palm in); the forearm turns the palm down so the loaded
// end lowers toward the midline (pronation), then turns back a little past vertical; three reps. Left hand on the hip.
// Standing base, planted feet and hand-on-hip from author-standing-alternate-glute-kickback.js; the bar is this package's
// gear plug-in (src/gear/b8-53-asymbar.js, helpers build/families/gear-b8-53.js).
const B = require('./families/b8-53');
const { r1, clone, dg, L, V, R, rig } = B;
const GA = require('./families/gear-b8-53');
const meta = B.meta('standing-forearm-pronation-with-an-asymmetrically-weighted-bar');
const S = B.src('standing-alternate-glute-kickback'), C = S.contacts, base = S.poses.mid;
const SUP = 80, PRO = 160, BAR = Object.assign({}, GA.PARAMS, { length: 38 });   // a shorter lever for the elbow-bent position
const key = (pr) => { const p = clone(base); p.ch.shoulder_r = { plane: 0, elev: 6, axial: 0 }; p.ch.elbow_r = { flex: 90 }; p.ch.wrist_r = { pron: r1(pr), flex: 0, dev: 0 }; p.ch.sc_r = { protract: 2, elevate: 0 }; return p; };
const poses = { s: key(SUP), n: key(90), m: key((SUP + PRO) / 2), p: key(PRO), pH: key(PRO + 2) };
const rep = (I, O, last) => [['m', I, 0.5], ['p', I, 0.92], ['pH', I, 1], ['m', O, 0.5], [last ? 'n' : 's', O, 1]];
const list = [['n', 'setup', 0], ['s', 'setup', 1], ...rep('in1', 'out1'), ...rep('in2', 'out2'), ...rep('in3', 'out3', true), ['n', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: [GA.prop('r', { length: 38 })] });
let clr = { d: 1e9 }, flo = 1e9; const tl = R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) { const W = R.evalPose(rig, tl.pose((i / 200) * tl.duration), C); const c = GA.barClear(W, 'r', BAR); if (c.d < clr.d) clr = c; flo = Math.min(flo, c.floor); }
const tilt = (n) => { const b = GA.barAt(L.fk(poses[n], C), 'r', BAR); return Math.acos(Math.max(-1, Math.min(1, b.dir[1]))) / Math.PI * 180; };
B.finish(ex, { kinRows: {
  'Forearm rotation': ['Neutral, thumb up (bar vertical)', `From ${dg(90 - SUP)} supinated to ${dg(PRO - 90)} pronated: loaded end tips from ${dg(tilt('s'))} to ${dg(tilt('p'))} off vertical`],
  Elbow: ['90° at the side', 'Unchanged (elbow still)'],
  Tempo: ['Set 0.6 s', '0.9 s turn in, 1 s back, three reps'],
}, extra: [[clr.d > 0.5, `bar hits the body ${JSON.stringify(clr)}`], [flo > 2, `bar near the floor (${flo})`]] });
console.log('  bar clear', JSON.stringify(clr), 'floor', flo, 'tilt', r1(tilt('s')), r1(tilt('p')));
