// High Knee Squat (VERSION 2):
// stand tall, feet hip width, hands together at the chest. Squat to about parallel, drive up onto the
// left leg and bring the right knee up to hip height (hip about 100 degrees, knee bent, toes up), set it down; squat again
// and drive the left knee up. Built on b8-27 squatLeg (two-foot squat keys and gear-g3attach standLeg knee drives, left =
// mirror); arms from the b6-12 chest clasp.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'high-knee-squat-version-2';
const C12 = require('./families/b6-12');
const { clone } = L;
let ARM = null;
const arms = (p) => { if (!ARM) { const a = C12.claspArms(p); ARM = {}; for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) for (const sd of ['r', 'l']) ARM[`${j}_${sd}`] = clone(a.ch[`${j}_${sd}`]); } Object.assign(p.ch, clone(ARM)); return p; };
const meta = require('./families/b8-27-meta').write(ID);
const LEGS = { lift: { hip: { flex: 12 }, knee: 25, ankle: 0 }, k50: { hip: { flex: 55, abd: 2 }, knee: 70, ankle: -8 }, top: { hip: { flex: 100, abd: 3 }, knee: 98, ankle: 5 }, topH: { hip: { flex: 103, abd: 3 }, knee: 100, ankle: 5 } };
const S = K.squatLeg({ arms, legs: LEGS, hinge: { lift: 2, k50: 1, top: -1, topH: -1 }, squat: { s40: [45, 14, -4], s75: [80, 28, -9], bottom: [95, 40, -14], bot2: [93, 39, -13.5] } });
const { P, contacts } = S;
const sq = (ph) => [['mid', ph, 0], ['s40', ph, 0.18], ['s75', ph, 0.34], ['bottom', ph, 0.48], ['bot2', ph, 0.55], ['s75', ph, 0.7], ['s40', ph, 0.85]];
const kick = (ph, s) => [['mid', ph, 0], [`rel${s.toUpperCase()}`, ph, 0.07], [`${s}_lift`, ph, 0.2], [`${s}_k50`, ph, 0.33], [`${s}_top`, ph, 0.48], [`${s}_topH`, ph, 0.62], [`${s}_k50`, ph, 0.78], [`${s}_lift`, ph, 0.9], [`rel${s.toUpperCase()}`, ph, 0.97]];
const kl = [['mid', 'setup', 0], ...sq('squat'), ...kick('driveR', 'r'), ...sq('squat2'), ...kick('driveL', 'l'), ['mid', 'reset', 0], ['mid', 'end']];
const ex = H.module_(meta, contacts, P, K.kf(meta, kl));
const rep = K.footScan(ex);
const pk = X.fitMeasure(ex, 'kneeFlexion');
const G = require('./families/gear-g3attach');
const Wb = L.fk(P.bottom, contacts), Wk = L.fk(P.r_top, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', d(H.kneeOf(L.fk(P.mid, contacts), 'r'))); set('Knee flexion', 'peak', `${d(H.kneeOf(Wb, 'r'))} at the bottom`);
set('Hip flexion', 'setup', 'Legs under the hips'); set('Hip flexion', 'peak', `${P.r_topH.ch.hip_r.flex}° on the knee drive (knee ${Math.round(Wk.knee_r.p[1] - Wk.hip_r.p[1])} cm from hip height)`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', `${d(G.trunkLean(Wb))} forward in the squat, ${d(G.trunkLean(Wk))} on the kick`);
set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', '0.75 s down, 0.75 s up, 1.2 s knee drive; right then left');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [Math.min(rep.footR[0], rep.footL[0]) > -0.3, `free foot scrapes ${rep.footR[0]} ${rep.footL[0]}`], [rep.dorsiR[1] < 34, `dorsi ${rep.dorsiR[1]}`]]);
console.log(`High Knee Squat: wrote ${L.write(ex)} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
