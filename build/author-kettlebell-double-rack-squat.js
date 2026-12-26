// Kettlebell Double Rack Squat: a
// kettlebell racked at each shoulder (grip 'rack': handle in the palm, bell on the back of the forearm, elbows tucked against
// the ribs; build/families/b7-10.js rackBoth, solved once and carried with the trunk), feet about shoulder width, toes out
// 15 degrees. 2 s down to thighs about parallel with the trunk upright, short pause, 1.2 s up. Both feet planted. Bilateral.
// Squat family (squat.js) as author-dumbbell-front-squat.js with the kettlebell rack in place of the dumbbells.
const L = require('./lib');
const F = require('./families/squat');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-double-rack-squat.json');

const STANCE = 19.5, TOE = 15;
const RACK = T.rackBoth(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose);
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 116, pitchBottom: -28, backBottom: -15, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 1 }, arms: 'none', armsFn: RACK.apply, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
ex.props = [T.kbRack('r'), T.kbRack('l')];
T.finishRef(ex);
const SK = (sd) => new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${sd}$`);
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r', skip: SK('r') }, { type: 'rack', side: 'l', skip: SK('l') }]);
const set = T.setKin(ex), Wt = L.fk(poses.stand, contacts);
set('Stance width', 'setup', `${2 * STANCE} cm (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Dumbbells', 'setup', 'Bells racked on the backs of the forearms, fists in front of the shoulders, elbows tucked'); set('Dumbbells', 'peak', `Unchanged: the rack rides with the trunk (bells ≥${Math.min(...sc.bells.map((b) => b.body.d))} cm from the chest and thighs)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
ex.checks.measure = { name: 'kneeFlexion', min: r.knee[1] - 10, max: r.knee[1] + 6 };
delete r.Wb; delete r.Wt;
console.log(`Kettlebell Double Rack Squat: wrote ${L.write(ex)}\n  rack ${JSON.stringify(RACK.err)}\n  ${JSON.stringify(r)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-double-rack-squat', sc, { slide: r.feet });
