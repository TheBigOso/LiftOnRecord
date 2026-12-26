// Barbell Reverse Grip Decline Bench Press:
// bench press on a 20-degree decline bench (gear pack decline_bench) with an underhand (supinated) grip, palms
// toward the face, thumbs pointing out, a little wider than the shoulders (60 cm between the handle centres). Lying with the
// head at the low end, knees bent about 90 degrees with the feet hooked under the ankle roller near the high end (planted
// contacts), shoulder blades drawn back. The lying base is authored flat and moved onto the board (gear-benches boardFrame;
// as author-smith-decline-bench-press.js), the roller fitted over the insteps. The free bar lowers to the lower chest with
// the elbows tucked about 25 degrees from the trunk, touches lightly and presses back up over the shoulders; bench-press
// stands at the head end. Bilateral. Family b8-13.js press (b6-01 pressPath underhand hands on the decline base).
const L = require('./lib');
const { r1, clone, V } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');
const GB = require('./families/gear-benches');
const C = require('./families/b3-chest');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-reverse-grip-decline-bench-press.json');

const ANGLE = 20, ANK_X = -26, KNEE = 88, GW = 60;
const lie0 = M.lie({ kneeFlex: 90, headRest: 'none' });
lie0.ch.sc_r = { protract: -6, elevate: -2 }; lie0.ch.sc_l = clone(lie0.ch.sc_r);
const FP = CA.plantFeet(lie0, KNEE);
const dx = ANK_X - FP.targets.r[0];
const flat = clone(FP.pose); flat.root.pos[0] = r1(flat.root.pos[0] + dx); for (const k in flat.ik) flat.ik[k].target[0] = r1(flat.ik[k].target[0] + dx);
const benchAt = (rollerAt, rollerUp) => GB.declineBench({ x: 0, params: { angle: ANGLE, rollerAt, rollerUp } });
const frame = GB.boardFrame(benchAt(10, 13)), contacts = frame.contacts(FP.contacts), base = frame.pose(flat);
const W0 = L.fk(base, contacts);
const rollerAt = r1(-(ANK_X + 7));
const footGap = (db) => GB.bodyClear(W0, db, { skip: /^(?!foot_|toe|shank_|calf_)/, parts: /^pad[5-7]$/ }).d;
let lo = 6, hi = 24; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (footGap(benchAt(rollerAt, m)) >= 0.3) hi = m; else lo = m; }
const db = benchAt(rollerAt, r1(hi + 0.05));
const S = W0.shoulder_r.p;
const B = { prop: db.prop, top: r1(V.sub(S, [0, 8, 0])[1]) };
F.press(meta, { GW, grip: 'under', bottomDX: +(process.env.BDX ?? 12), flare: 25, dip: 35, base: { B, base, contacts, foot: FP.targets.r }, rows: (set, i) => {
  set('Bench angle', 'setup', `${ANGLE}° decline, head at the low end`); set('Bench angle', 'peak', 'Upper back and head on the board');
  set('Elbow flare', 'setup', 'Underhand grip: palms toward the face, thumbs out'); set('Elbow flare', 'peak', `${Math.round(C.elbowFlare(i.Wb))}° from the trunk at the bottom`);
  set('Legs', 'setup', `Knees ${Math.round(CA.kneeOf(W0, 'r'))}°, feet under the roller`); set('Legs', 'peak', 'Unchanged (feet planted)');
} });
