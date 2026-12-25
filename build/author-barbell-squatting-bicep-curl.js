// Barbell Squatting Bicep Curl:
// the lifter sits into a squat hold (feet 32 cm apart at the ankles, toes out 15 degrees, knees about 88 degrees, trunk
// leaning forward with a flat back, heels down; the body balanced over mid-foot by b3-back.js hinge) and holds it still
// while curling a barbell: underhand grip about shoulder width (44 cm between the handle points), upper arms hanging
// straight down from the shoulders in front of the knees. Each rep starts with the forearms at the smallest angle that
// keeps the bar clear of the thighs and knees, curls up to the shoulders, squeezes and lowers. b6-02.js buildCurlW on the
// squat-hold base. Bilateral.
const L = require('./lib');
const { r1 } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const W6 = require('./families/b6-02');
const M6 = require('./families/b6-14');
const meta = require('./meta/barbell-squatting-bicep-curl.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const GW = ENV('GW', 44), KNEE = ENV('KNEE', 88), PITCH = ENV('P', -42), A1 = ENV('A1', 145);
const F = makeFamily({ toe: 15, half: 16 });
for (const c of F.contacts) { const t = 15 * Math.PI / 180, s = c.id.endsWith('_r') ? 1 : -1; c.pole = [+Math.cos(t).toFixed(4), 0, +(s * Math.sin(t)).toFixed(4)]; }
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const r = B.hinge(F, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -4, t12: 0, t6: 0 }, sc: { protract: 0, elevate: 0 }, kg: 20, midfoot: 5, arms: (p) => p });
const base = r.pose, contacts = F.contacts;
const S = L.fk(base, contacts).shoulder_r.p, UA = L.V.len(L.rig.byId.elbow_r.offset), EZ = ENV('EZ', S[2] + 1);
const E = [S[0], S[1] - Math.sqrt(UA * UA - (EZ - S[2]) ** 2), EZ];
const out = W6.buildCurlW(meta, {
  base, contacts, E, a1: A1, gw: GW, under: true, clear: 1.5, fixed: ['pelvis', 'ankle_r', 'ankle_l'], name: 'Barbell Squatting Bicep Curl',
  tempo: ['Squat hold, arms long 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  rows: (set, { sw, Wb }) => {
    set('Bar clearance', 'setup', `Underhand, ${GW} cm between the handle points; the curl starts with the bar ${r1(sw.barBody)} cm or more off the thighs and knees`);
    set('Bar clearance', 'peak', `Grip width steady within ${sw.widthRange} cm; nearest the bar comes: ${sw.barBodyAt[0]}`);
    set('Squat hold', 'setup', `Knees ≈${Math.round(B.kneeOf(Wb, 'r'))}°, hips ${r1(Wb.hip_r.p[1])} cm high (knees ${r1(Wb.knee_r.p[1])} cm), trunk ≈${Math.round(B.trunkLean(Wb))}° from vertical, heels down`);
    set('Squat hold', 'peak', 'Unchanged (hips, knees and feet still the whole set)');
  },
});
// static squat: the check measure is the knee angle held in the squat
const pk = M6.fitMeasure(out.ex, 'kneeFlexion');
console.log(`  knee measure ${r1(pk)} -> ${JSON.stringify(out.ex.checks.measure)}; rewrote ${L.write(out.ex)}`);
