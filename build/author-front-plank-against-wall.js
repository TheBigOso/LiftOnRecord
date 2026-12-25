// Front Plank against Wall.
// Elbows under the shoulders,
// forearms parallel, body in one line sloping down from the wall; hold with a steady brace (the head eases a few degrees
// for the breathing settle). Planted forearms and feet; plank solved by b7-40 forearmPlankWall (b6-18 forearm plank with the
// ankles at the wall height and the feet pointing onto the wall).
const L = require('./lib');
const { V } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/front-plank-against-wall.json');

const A = F.forearmPlankWall({ footY: 42 });
const poses = { hold: A.plank0 };
poses.settle = L.clone(A.plank0); poses.settle.ch.neck_c7.flex = L.r1(poses.settle.ch.neck_c7.flex + 3); poses.settle.ch.head_c1.flex = L.r1(poses.settle.ch.head_c1.flex + 2);
const keyframes = F.byPhases(meta, 'settle', [['set', 'hold'], ['hold', 'hold'], ['ease', 'settle']]);
const ex = H.module_(meta, A.contacts, poses, keyframes);
ex.props = [L.clone(F.MAT), A.wall];
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const Wh = L.fk(poses.hold, A.contacts);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tr(Wh) - 2), max: Math.ceil(tr(Wh) + 2) };
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: A.E.r }, { joint: 'elbow_l', p: A.E.l }]);
const rep = C.scan(ex);
const slope = Math.atan2(Wh.ankle_r.p[1] - Wh.shoulder_r.p[1], Wh.shoulder_r.p[0] - Wh.ankle_r.p[0]) / L.R.DEG;
const set = F.setKin(ex), d = F.deg;
set('Body line', `${d(B.bodyLine(Wh))} off straight; ${d(slope)} down from the feet to the shoulders`, 'Held');
set('Feet', `Balls of the feet on the wall, ankles ${Math.round(Wh.ankle_r.p[1])} cm up`, 'Planted');
set('Elbows', 'Under the shoulders, forearms parallel', 'Planted');
set('Tempo', 'Set 1.0 s', '2.6 s hold, 1.0 s settle (loop it for 20-40 s)');
F.finish('Front Plank against Wall', ex, rep, [sw.drift > 0.3 && `elbows drift ${sw.drift}`]);
console.log('  sweep', JSON.stringify(sw), 'wallX', A.wallX.toFixed(1));
