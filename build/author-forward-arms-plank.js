// Forward Arms Plank.
// On the
// balls of the feet, body in one line; hold with a steady brace (two key shapes a few millimetres apart give the breathing
// settle). Planted forearms and feet. Plank body and contacts as b6-18 forearmPlank with the shoulder height solved for the
// forward elbow point (b7-40 forearmPlankFwd).
const L = require('./lib');
const { V } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/forward-arms-plank.json');

const DX = 13;
const A = F.forearmPlankFwd({ dx: DX });
const poses = { hold: A.plank0 };
// settle: the head eases a few degrees (body and planted limbs unchanged)
poses.settle = L.clone(A.plank0); poses.settle.ch.neck_c7.flex = L.r1(poses.settle.ch.neck_c7.flex + 3); poses.settle.ch.head_c1.flex = L.r1(poses.settle.ch.head_c1.flex + 2);
const keyframes = F.byPhases(meta, 'settle', [['set', 'hold'], ['hold', 'hold'], ['ease', 'settle']]);
const ex = H.module_(meta, A.contacts, poses, keyframes);
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const Wh = L.fk(poses.hold, A.contacts), Ws = L.fk(poses.settle, A.contacts);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tr(Wh), tr(Ws)) - 2), max: Math.ceil(Math.max(tr(Wh), tr(Ws)) + 2) };
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: A.E.r }, { joint: 'elbow_l', p: A.E.l }]);
const rep = C.scan(ex);
const set = F.setKin(ex), d = F.deg;
set('Arm position', `Elbows ${Math.round(Wh.elbow_r.p[0] - Wh.shoulder_r.p[0])} cm ahead of the shoulders (upper arm ${d(V.angle(V.sub(Wh.elbow_r.p, Wh.shoulder_r.p), [0, -1, 0]))} from vertical)`, 'Held');
set('Body line', `${d(B.bodyLine(Wh))} off straight`, 'Held');
set('Forearms', `Parallel, ${Math.round(2 * A.WT.r[2])} cm apart`, 'Planted');
set('Tempo', 'Set 1.0 s', '2.6 s hold, 1.0 s settle (loop it for 20-40 s)');
F.finish('Forward Arms Plank', ex, rep, [sw.drift > 0.3 && `elbows drift ${sw.drift}`]);
console.log('  sweep', JSON.stringify(sw));
