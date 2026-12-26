// Suspender Single Leg Plank:
// the right foot in a suspension foot cradle (one strap from a pull-up bar; src/gear/g3-bars.js 'cradle'), the left leg
// held straight beside it, hands planted under the shoulders: a high plank with the feet about 45 cm off the floor. Lift
// the left leg a little above the line of the body, hold with the pelvis square, lower it. Each key solves root x / y /
// pitch with straight arms onto the planted hands and the right cradle on its strap sphere (gear-g3-bars.js ringPlank,
// b8-49.js cradleKey). Authored on the right foot; the player mirrors it.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const B = require('./families/b8-49');
const ID = 'suspender-single-leg-plank';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const RP = X.ringPlank({ hc: ENV('HC', 45), d: ENV('D', 22), armFlex: 6 });
const LIFT = ENV('LIFT', -15);
const key = (f, guess) => {
  const p = clone(guess);
  p.ch.hip_l = { flex: r1(LIFT * f), abd: 0, rot: 0 }; p.ch.knee_l = { flex: 0 }; p.ch.ankle_l = { dorsi: r1(-28 + 8 * f) };
  p.ch.sc_r = { protract: r1(6 + 2 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  return B.cradleKey(RP, p, { sides: ['r'], offX: 1 * f });
};
const k0 = key(0, RP.plank), k1 = key(1, k0), km = key(0.8, k1);
const poses = { k0, k1, km }, costs = {};
for (const [k, p] of Object.entries(poses)) { costs[k] = +p.__cost.toFixed(3); delete p.__cost; }
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'k0'], ['setup', 1, 'k0'], ['lift', 1, 'k1'], ['hold', 0.4, 'km'], ['hold', 0.75, 'k1'], ['hold', 1, 'k1'], ['lower', 1, 'k0']]);
const ex = H.module_(meta, RP.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles().filter((p) => /_r$/.test(p.id) || (p.attach && p.attach.joint && p.attach.joint.endsWith('_r')))];
const C = B.cradleCheck(ex, RP, { sides: ['r'] });
const W0 = L.fk(k0, RP.contacts), W1 = L.fk(k1, RP.contacts);
const set = H.setKin(ex);
set('Body line', 'setup', `Straight plank, right cradle ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Body line', 'peak', `Hips ${r1(W1.pelvis.p[1])} cm up, level`);
set('Free leg', 'setup', 'Left leg straight beside the right'); set('Free leg', 'peak', `Left hip extended ${-LIFT}°, ankle ${r1(W1.ankle_l.p[1] - W1.ankle_r.p[1])} cm above the right`);
set('Straps', 'setup', `One strap, ${r1(RP.Ls)} cm from an anchor ${RP.anchors.r[1]} cm up`); set('Straps', 'peak', `Strap at least ${C.cl.clear.d} cm off the body`);
set('Tempo', 'setup', '0.8 s set-up, 1 s lift'); set('Tempo', 'peak', '3.8 s hold, 1 s lower');
ex.checks.measure = { name: 'hipFlexion', min: -5, max: 8 };
const fails = C.fails.slice();
for (const [k, c] of Object.entries(costs)) if (c > 0.5) fails.push(`key ${k} not solved ${c}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, props: ex.props.map((p) => p.id), cl: C.cl, rep: { floor: C.rep.floor, at: C.rep.floorAt, slide: C.rep.slide } })}`);
K.report(ID, fails);
