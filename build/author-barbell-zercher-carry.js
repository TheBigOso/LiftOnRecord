// Barbell Zercher Carry: a loaded
// carry with the barbell cradled in the crooks of the elbows (Zercher hold): elbows bent hard and held forward-low against
// the ribs, hands clasped in front of the chest, upper back tight, trunk tall. Walk forward with short, controlled steps (a
// half step, three full steps and a closing step, about 1 m), then stand with the feet together; the loop restarts at the
// start mark. Planted feet use flat contacts; each step rolls the back foot onto its ball before it swings through. Gait
// from the barbell suitcase carry (b4-power gait); arms from b6-07 zercherArms in the upper-trunk frame (as
// author-barbell-zercher-bulgarian-split-squat.js); the bar is a body-mounted barbell between the two elbow joints, lifted
// into the crook by the attach offset, so it rides in the elbows exactly. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const G = require('./families/b6-03');
const G7 = require('./families/b6-07');
const EQ = require('./families/equip');
const meta = require('./meta/barbell-zercher-carry.json');

const F = P.makeFamily({ toe: 6, half: 10 });
const STEP = 50, PERIOD = 0.75, OFF = [2, 4.5, 0], BAR_L = 220;
const { keys: gk, travel } = P.gait(F, { step: STEP, period: PERIOD, knee: 7, sc: { protract: 2, elevate: 0 } });
const ARM = P.hangKey(1, 10, 6);
const keys = gk.map((k) => Object.assign(k, { arm: ARM }));
keys.splice(1, 0, { same: 'stand', t: 0.6 });
keys.push({ same: 'end', t: +(keys[keys.length - 1].t + 0.8).toFixed(3) });
const { poses, keyframes } = P.chain(F, keys, { both: false });
const zArms = (p) => { const Sz = L.fk(p).shoulder_r.p[2]; return G7.zercherArms(p, { at: [27, 2, 2.6 - Sz], elbow: [16, -20, -1], palm: [-0.7, 0.3, -0.65], wPalm: 0.5, wWrist: 0.5 }); };
let armCost = 0;
// one Zercher hold solved on the standing pose; the arm channels are relative to the upper trunk, so copying them to every
// gait key keeps the hands clasped at a constant distance and the bar in the elbows
const REF = zArms(poses.stand); armCost = REF.__armCost || 0; delete REF.__armCost;
const ARMJ = ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l'];
for (const k in poses) for (const j of ARMJ) poses[k].ch[j] = L.clone(REF.ch[j]);
const D = keyframes[keyframes.length - 1].t;
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.timeline = Object.assign({}, ex.timeline, { duration: D });
ex.props = [{ id: 'barbell', kind: 'barbell', size: [BAR_L, 45, 45], plates: 1, attach: { joint: 'elbow_r', with: 'elbow_l', offset: OFF } }];

const barC = (Wx) => V.add(V.scale(V.add(Wx.elbow_r.p, Wx.elbow_l.p), 0.5), OFF);
const db = { barClear: 1e9, barAt: null, plateFloor: 1e9, tilt: 0 };
const lr = F.report(ex);
const rep = H.loopReport(ex, { planted: [], probe: (Wx, pz, t) => {
  const c = barC(Wx), ax = V.norm(V.sub(Wx.elbow_r.p, Wx.elbow_l.p)), a = V.add(c, V.scale(ax, BAR_L / 2 - 30)), b = V.sub(c, V.scale(ax, BAR_L / 2 - 30));
  const bc = EQ.segmentClear(Wx, a, b, 2.5, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow|deltoid)_/ }); if (bc.d < db.barClear) { db.barClear = +bc.d.toFixed(2); db.barAt = [bc.id, +t.toFixed(2)]; }
  db.plateFloor = Math.min(db.plateFloor, +(c[1] - 22.5).toFixed(1));
  db.tilt = Math.max(db.tilt, +(Math.abs(Math.asin(ax[1])) * 180 / Math.PI).toFixed(1));
} });
const jump = P.jumps(ex), lim = G.limits(ex);
const set = G.setKin(ex), Wm = L.fk(poses.k2swing, F.contacts), W0 = L.fk(poses.stand, F.contacts);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm steps (stride ${2 * STEP} cm), ${travel} cm per loop`);
set('Cadence', 'setup', `${PERIOD} s per step`); set('Cadence', 'peak', `≈${Math.round(60 / PERIOD)} steps per minute`);
set('Trunk', 'setup', `≈${Math.round(P.trunkLean(W0))}° from vertical standing`); set('Trunk', 'peak', `≈${Math.round(P.trunkLean(Wm))}° mid-step; tall, no lean back against the front load`);
set('Bar', 'setup', `In the elbow crooks, elbows bent ≈${Math.round(180 - V.angle(V.sub(W0.shoulder_r.p, W0.elbow_r.p), V.sub(W0.wrist_r.p, W0.elbow_r.p)))}°, hands clasped in front of the chest; bar ${r1(barC(W0)[1])} cm high`); set('Bar', 'peak', `Within ${db.tilt}° of level; ≥${db.barClear} cm off the trunk and thighs`);
console.log(`Barbell Zercher Carry: wrote ${L.write(ex)} (${keyframes.length} keys, ${D} s)\n  ${JSON.stringify(db)} armCost ${armCost.toFixed(3)}\n  legs ${JSON.stringify(lr)} rep ${JSON.stringify(rep)} jump ${JSON.stringify(jump)} limits ${JSON.stringify(lim)}`);
if (lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (db.barClear < -0.5 || db.plateFloor < 0 || rep.floor < -0.5) { console.error('FAIL: bar into the body or plates through the floor'); process.exitCode = 1; }
if (db.tilt > 6) { console.error('FAIL: bar not level'); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
{ const W1 = L.fk(poses.end, F.contacts), trav = V.len(V.sub(W1.pelvis.p, W0.pelvis.p)); G.gateMeasure('barbell-zercher-carry', ex, r1(trav)); }
