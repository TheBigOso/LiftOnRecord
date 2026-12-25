// Standing Wrist Radial Deviation with an Asymmetrically Weighted Bar:
// standing tall, right arm straight by the side, the bar held at its
// unloaded end in a neutral grip with the loaded end pointing forward; only the wrist moves, tipping the loaded end up
// (radial deviation) and lowering it past level (slight ulnar deviation); three reps. Left hand on the hip. Standing base,
// planted feet and hand-on-hip from author-standing-alternate-glute-kickback.js; the bar is this package's gear plug-in
// (src/gear/b8-53-asymbar.js, helpers build/families/gear-b8-53.js).
const B = require('./families/b8-53');
const { r1, clone, dg, L, V, R, rig } = B;
const GA = require('./families/gear-b8-53');
const meta = B.meta('standing-wrist-radial-deviation-with-an-asymmetrically-weighted-bar');
const S = B.src('standing-alternate-glute-kickback'), C = S.contacts, base = S.poses.mid;
const UL = -12, RAD = 20;
const key = (dev) => { const p = clone(base); p.ch.shoulder_r = { plane: 0, elev: 7, axial: 0 }; p.ch.elbow_r = { flex: 3 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: r1(dev) }; p.ch.sc_r = { protract: 2, elevate: 0 }; return p; };
const poses = { lo: key(UL), m: key((UL + RAD) / 2), hi: key(RAD), hiH: key(RAD + 1), rest: key(0) };
const rep = (U, Dn, last) => [['m', U, 0.5], ['hi', U, 0.92], ['hiH', U, 1], ['m', Dn, 0.5], [last ? 'rest' : 'lo', Dn, 1]];
const list = [['rest', 'setup', 0], ['lo', 'setup', 1], ...rep('up1', 'down1'), ...rep('up2', 'down2'), ...rep('up3', 'down3', true), ['rest', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: [GA.prop('r')] });
let clr = { d: 1e9 }, flo = 1e9; const tl = R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) { const W = R.evalPose(rig, tl.pose((i / 200) * tl.duration), C); const c = GA.barClear(W); if (c.d < clr.d) clr = c; flo = Math.min(flo, c.floor); }
const ang = (n) => { const b = GA.barAt(L.fk(poses[n], C)); return Math.asin(b.dir[1]) / Math.PI * 180; };
B.finish(ex, { kinRows: {
  'Wrist deviation': [`Neutral (bar ${dg(ang('rest'))} from level)`, `From ${dg(-UL)} ulnar to ${dg(RAD)} radial: loaded end from ${dg(ang('lo'))} to ${dg(ang('hi'))} above level`],
  Arm: ['Straight by the side, palm facing in', 'Unchanged (elbow still)'],
  Tempo: ['Set 0.6 s', '0.9 s up, 1 s down, three reps'],
}, extra: [[clr.d > 0.5, `bar hits the body ${JSON.stringify(clr)}`], [flo > 2, `bar near the floor (${flo})`]] });
console.log('  bar clear', JSON.stringify(clr), 'floor', flo, 'angles', r1(ang('lo')), r1(ang('hi')));
