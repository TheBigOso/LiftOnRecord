// Dumbbell Wide Squat: wide stance (ankle centres 56 cm, about
// 1.5x the rig's shoulder width), toes out 28 degrees, a dumbbell held at each shoulder (neutral grip, the rear plate
// resting on the front of the shoulder, elbows forward: the b4-squats2 rack hold of the dumbbell front squat; dumbbells
// hanging at the sides ran into the thighs in this stance, so the shoulder hold is used). 2 s down with the knees pushed
// out over the toes to thighs about parallel, the trunk fairly upright, short pause, 1.2 s up. Both feet planted.
// Built on the batch 2 squat solve (build/families/squat.js author) with the dumbbell front squat's rack arms.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const S = require('./families/b3-shoulders');
const K = require('./families/b4-squats2');
const G = require('./families/b6-06');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-wide-squat.json');
const ID = meta.exercise.id;

const STANCE = +(process.env.ST ?? 28), TOE = +(process.env.TOE ?? 28);
let armErr = 0;
const armsFn = (p, f) => { const q = K.rackArms(p, { wristFlex: -50, level: 1 }); armErr = Math.max(armErr, q.__err.wrist); delete q.__err; return q; };
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: +(process.env.KB ?? 106), pitchBottom: +(process.env.PB ?? -28), backBottom: +(process.env.BB ?? -14), kneeOut: +(process.env.KO ?? 1.5),
  spine: { l5: -4, t12: -3, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
ex.props = S.DUMBBELLS.map((d) => JSON.parse(JSON.stringify(d)));

const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'], skip: (s, id) => new RegExp(`^(deltoid|upperarm|biceps)_${s}$`).test(id) });
const kin = ex.exercise.kinematics, set = (prefix, field, v) => { const k = kin.find((x) => x.measure.startsWith(prefix)); if (k) k[field] = v; };
const Wt = L.fk(poses.stand, contacts);
set('Stance width', 'setup', `${2 * STANCE} cm between ankle centres (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', `Unchanged; knee ${r.kneeLine[1]} cm outside the foot axis at the bottom`);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Dumbbells', 'setup', 'At the front of the shoulders, palms in, elbows forward'); set('Dumbbells', 'peak', `Stay on the shoulders (≥${rep.clear.d} cm from the body on the rig shapes)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
const pk = B.fitMeasure(ex, 4);
delete r.Wb; delete r.Wt;
console.log(`Dumbbell Wide Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  clear ${JSON.stringify(rep.clear)} dbFloor ${rep.dbFloor} jump ${JSON.stringify(rep.jump)} slide ${rep.slide} armErr ${r1(armErr)} peak ${pk}`);
K.gate(ID, rep);
G.fail(ID, G.limits(ex.poses));
