// Kettlebell Ipsilateral Reverse Lunge High Knee: one kettlebell in the right hand hanging at arm length beside the
// thigh (neutral grip), left hand on the hip; the left foot steps straight back onto its ball, lower until the right (front)
// knee is about 90 degrees and the back knee is just above the floor, drive through the right heel and swing the left knee
// up to hip height (a high knee, balanced on the right leg), pause, then lower the left foot beside the right. The
// bell is on the same side as the working (front) leg (ipsilateral loading).
// Copied from author-bodyweight-rear-lunge.js (lunge.js: the right foot stays planted, the left steps back onto its ball)
// with the kettlebell hold from build/families/b7-10.js. Authored right leg working.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-ipsilateral-reverse-lunge-high-knee.json');

const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80; // left ankle lands 80 cm behind the right (same split as the Split Squat)
const S = F.split('r', 0, BACK);
const standFeet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const stand = F.stand(standFeet, { knee: 4 });
const HOLD = T.hangRight(F.pose(stand), { left: 'hip', out: 10, fwd: 1 });
const armsP = (s) => Object.assign(s, { arms: HOLD.apply });
// single-leg stance on the right while the left foot swings (root height from the right knee)
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const KX = +(process.env.KX ?? 34), KL = +(process.env.KL ?? 38); // high knee: left ankle ahead of and above the hip line
const P = (s) => F.pose(armsP(clone(s)));
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  kneePass: P(swing({ c: 'flat', x: -38, lift: 9, w: 0, pitch: 12 }, -4, 9, 1.5, -5)),
  knee50: P(swing({ c: 'flat', x: 14, lift: 18, w: 0, pitch: 12 }, 0, 6, 1.5, -3)),
  knee: P(swing({ c: 'flat', x: KX, lift: KL, w: 0, pitch: 22 }, 0, 4, 1.5, -1)),
  kneeHold: P(swing({ c: 'flat', x: KX + 1, lift: KL + 1.5, w: 0, pitch: 22 }, 0, 4, 1.5, -1)),
  kneeDown: P(swing({ c: 'flat', x: 10, lift: 14, w: 0, pitch: 10 }, 0, 5, 1.5, -2)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
  land: P(stand),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.25, pose: 'reach' }, { t: 1.45, pose: 'touch' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.6, pose: 'top' },
  { t: 3.75, pose: 'unload' }, { t: 3.88, pose: 'kneePass' }, { t: 4.02, pose: 'knee50' }, { t: 4.2, pose: 'knee' }, { t: 4.6, pose: 'kneeHold' }, { t: 4.95, pose: 'kneeDown' }, { t: 5.15, pose: 'preLand' }, { t: 5.3, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbHand('r')]));
const sc = T.holdScan(ex, [{ type: 'handle', side: 'r' }]);
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom);
const set = T.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(F.fk(poses.stand), 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(F.fk(poses.stand)))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.7 s up into a 0.6 s knee drive, 0.4 s hold, 0.7 s down to stand');
{ const Wk = F.fk(poses.knee); set('High knee', 'setup', '–'); set('High knee', 'peak', `Left hip ≈${Math.round(poses.knee.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wk, 'l'))}°; standing knee ≈${Math.round(F.kneeOf(Wk, 'r'))}°`); }
set('Load', 'setup', 'Kettlebell in the right hand at arm length, beside the right thigh'); set('Load', 'peak', `Bell ${sc.bells[0].body.d} cm or more from the body, ${sc.bells[0].floor} cm min off the floor`);
console.log(`Kettlebell Ipsilateral Reverse Lunge High Knee: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-ipsilateral-reverse-lunge-high-knee', sc, { slide: rep.slide, peak: [Math.max(rep.kneeR[1], rep.kneeL[1]), ex.checks.measure] });
