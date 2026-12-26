// Squat to Kickback: stand tall,
// feet hip width, toes slightly out, hands on the hips. Squat to about parallel, stand, shift onto the left leg and kick
// the right leg straight back (hip extension about 20 degrees, knee soft, slight forward tip), set it down; squat again and
// kick the left leg back. Built on b8-27 squatLeg (two-foot squat keys and gear-g3attach standLeg kicks, left = mirror).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'squat-to-kickback';
const meta = require('./families/b8-27-meta').write(ID);
const LEGS = { lift: { hip: { flex: 4 }, knee: 12, ankle: 8 }, b40: { hip: { flex: -8, abd: 1 }, knee: 14, ankle: 0 }, back: { hip: { flex: -19, abd: 1 }, knee: 8, ankle: -18 }, backH: { hip: { flex: -20, abd: 1 }, knee: 7, ankle: -19 } };
const S = K.squatLeg({ legs: LEGS, hinge: { b40: 4, back: 8, backH: 8.5 }, squat: { s40: [45, 14, -4], s75: [80, 28, -9], bottom: [95, 40, -14], bot2: [93, 39, -13.5] } });
const { P, contacts } = S;
const sq = (ph) => [['mid', ph, 0], ['s40', ph, 0.18], ['s75', ph, 0.34], ['bottom', ph, 0.48], ['bot2', ph, 0.55], ['s75', ph, 0.7], ['s40', ph, 0.85]];
const kick = (ph, s) => [['mid', ph, 0], [`rel${s.toUpperCase()}`, ph, 0.08], [`${s}_lift`, ph, 0.25], [`${s}_b40`, ph, 0.42], [`${s}_back`, ph, 0.58], [`${s}_backH`, ph, 0.72], [`${s}_b40`, ph, 0.82], [`${s}_lift`, ph, 0.9], [`rel${s.toUpperCase()}`, ph, 0.97]];
const kl = [['mid', 'setup', 0], ...sq('squat'), ...kick('kickR', 'r'), ...sq('squat2'), ...kick('kickL', 'l'), ['mid', 'reset', 0], ['mid', 'end']];
const ex = H.module_(meta, contacts, P, K.kf(meta, kl));
const rep = K.footScan(ex);
const pk = X.fitMeasure(ex, 'kneeFlexion');
const G = require('./families/gear-g3attach');
const Wb = L.fk(P.bottom, contacts), Wk = L.fk(P.r_back, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', d(H.kneeOf(L.fk(P.mid, contacts), 'r'))); set('Knee flexion', 'peak', `${d(H.kneeOf(Wb, 'r'))} at the bottom`);
set('Hip extension', 'setup', 'Legs under the hips'); set('Hip extension', 'peak', `${-P.r_backH.ch.hip_r.flex}° each side (leg ${Math.round(-G.legFwd(Wk))}° behind vertical)`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', `${d(G.trunkLean(Wb))} forward in the squat, ${d(G.trunkLean(Wk))} on the kick`);
set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', '0.8 s down, 0.8 s up, 1.4 s kick; right then left');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [Math.min(rep.footR[0], rep.footL[0]) > -0.3, `free foot scrapes ${rep.footR[0]} ${rep.footL[0]}`], [rep.dorsiR[1] < 34, `dorsi ${rep.dorsiR[1]}`]]);
console.log(`Squat to Kickback: wrote ${L.write(ex)} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
