// Kettlebell Clean and Push Press:
// one kettlebell in the right hand. From standing with the bell in front of the thigh, hinge to the hang, drive the hips and
// clean the bell to the rack (bell on the back of the forearm, elbow tucked, soft knees), stand tall, then a short dip and
// leg drive into a press to lockout overhead; back to the rack and down to the hang. The left arm stays relaxed at the side.
// Clean body keys, the in-between machinery and the overhead key from build/families/b4-power.js (as the dumbbell clean and
// press), solved for the right arm only, with a kettlebell rack key. The bell uses the 'rack' grip the whole loop, so in the
// hang it is drawn against the back of the hand rather than hanging below it (the player cannot change grips mid-loop).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-clean-and-push-press.json');

const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = KR;
A.stand = P.hangKey(4, 4, 5); A.h50 = P.hangKey(4, 4, 5); A.hang = P.hangKey(2, 3, 5);
const flat = Bd.stand.feet;
Bd.dip = { feet: flat, knee: 28, pitch: 1, sc: { protract: 4, elevate: 6 } }; A.dip = KR;
Bd.p50 = { feet: flat, knee: 6, pitch: 1, sc: { protract: 2, elevate: 10 } }; A.p50 = P.PRESS_MID;
Bd.top = { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } }; A.top = P.OVERHEAD;
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.5 }, K('h50', 0.85), K('hang', 1.2), { same: 'hang', t: 1.32 }, K('ext', 1.5, 2), K('pull', 1.63, 2), K('turn', 1.74, 1), K('catch', 1.85, 1),
  K('absorb', 2.02), K('rise', 2.45), K('rack', 2.85), K('dip', 3.15, 1), { same: 'dip', t: 3.25 }, K('p50', 3.55, 1), K('top', 3.85, 1), { same: 'top', t: 4.35 }, { ref: 'p50', t: 4.95, n: 1 }, { ref: 'rack', t: 5.45, n: 1 },
  { same: 'rack', t: 5.65 }, K('low1', 6.05, 1), K('low2', 6.4, 1), { ref: 'stand', t: 6.8, n: 1 }, { same: 'stand', t: 7.4 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// left arm relaxed at the side: the standing key's left arm and clavicle in every key (no re-solve)
const LEFT = P.leftRelaxed(poses.stand);
for (const k of Object.keys(poses)) for (const j of ['sc_l', 'shoulder_l', 'elbow_l', 'wrist_l']) poses[k].ch[j] = clone(LEFT.ch[j] || { protract: 2, elevate: -2 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r')]));
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }]);
const jump = P.jumps(ex);
const rep = F.report(ex);
const W = (n) => L.fk(poses[n], F.contacts), set = T.setKin(ex);
const Wc = W('absorb'), Wr = W('rack'), Wt = W('top'), Wd = W('dip');
const elevOf = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wc))}° forward`); set('Catch', 'peak', `Bell racked on the forearm, elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°`);
set('Dip', 'setup', `Knees ≈${Math.round(P.kneeOf(Wr, 'r'))}° in the rack`); set('Dip', 'peak', `Knees ≈${Math.round(P.kneeOf(Wd, 'r'))}°, pelvis ${r1(Wr.pelvis.p[1] - Wd.pelvis.p[1])} cm lower`);
set('Press', 'setup', `Upper arm ≈${Math.round(elevOf(Wr))}° from the trunk in the rack`); set('Press', 'peak', `≈${Math.round(elevOf(Wt))}° overhead, elbow ≈${Math.round(P.B.elbowOf(Wt, 'r'))}° (nearly straight)`);
set('Tempo', 'setup', 'Clean: 0.8 s hinge, explosive 0.5 s drive and rack'); set('Tempo', 'peak', '0.4 s dip, 0.6 s drive and press, 0.5 s lockout, 1.1 s back to the rack, 1.15 s down to the hang');
const pk = Math.max(rep.kneeR[1], rep.kneeL[1]); ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 5) };
console.log(`Kettlebell Clean and Push Press: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)} jump ${JSON.stringify(jump)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-clean-and-push-press', sc, { slide: rep.slide, maxJump: 40 }); // the shoulder plane swings quickly at low elevation in the explosive pull (as the dumbbell clean and press)
