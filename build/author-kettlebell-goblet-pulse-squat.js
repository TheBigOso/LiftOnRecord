// Kettlebell Goblet Pulse Squat: one
// kettlebell held by the horns against the chest (build/families/b7-10.js goblet), feet about shoulder width, toes out 18
// degrees. Lower to just below parallel, then three short pulses in the bottom range (rise a few centimetres, sink back),
// then drive up to standing. Both feet planted. Bilateral. Squat family (squat.js) as author-dumbbell-goblet-squat.js.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-goblet-pulse-squat.json');

const STANCE = 19.5, TOE = 18;
const GB = T.goblet(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const P0 = ph.pulse.start, P1 = ph.pulse.end, dp = (P1 - P0) / 6;
const pulses = []; for (let i = 0; i < 3; i++) pulses.push({ t: r1((P0 + dp * (2 * i + 1)) * 100) / 100, pose: 'pulseUp' }, { t: r1((P0 + dp * (2 * i + 2)) * 100) / 100, pose: 'bottom' });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 116, pitchBottom: -32, backBottom: -17, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 0 }, arms: 'none', armsFn: GB.apply, lead: 1.5, settle: 0,
  depths: { stand: 0, l33: 0.33, l66: 0.66, bottom: 1, pulseUp: 0.84, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: ph.lower.start, pose: 'stand' }, { t: 1.4, pose: 'l33' }, { t: 2.0, pose: 'l66' }, { t: P0, pose: 'bottom' }, ...pulses,
    { t: 5.45, pose: 'rise50' }, { t: ph.rise.end, pose: 'stand' }, { t: ph.reset.end, pose: 'stand' }],
}, meta);
ex.props = [T.kbGoblet()];
T.finishRef(ex);
const sc = T.holdScan(ex, [{ type: 'goblet' }]);
const set = T.setKin(ex), Wt = L.fk(poses.stand, contacts), Wp = L.fk(poses.pulseUp, contacts);
set('Stance width', 'setup', `${2 * STANCE} cm (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}° at the bottom, ≈${Math.round(F.kneeOf(Wp, 'r'))}° at the top of each pulse`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Dumbbell', 'setup', 'Kettlebell by the horns against the sternum, elbows down'); set('Dumbbell', 'peak', `Bell ≥${sc.bells[0].body.d} cm clear of the chest and thighs`);
set('Pulses', 'setup', '–'); set('Pulses', 'peak', `3 pulses, pelvis rising ${r1(Wp.pelvis.p[1] - r.pelvisBottom[1])} cm each`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', `1.8 s down, 3 pulses in ${r1(P1 - P0)} s, 1.1 s up, 0.8 s reset`);
ex.checks.measure = { name: 'kneeFlexion', min: r.knee[1] - 10, max: r.knee[1] + 6 };
delete r.Wb; delete r.Wt;
console.log(`Kettlebell Goblet Pulse Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-goblet-pulse-squat', sc, { slide: r.feet });
