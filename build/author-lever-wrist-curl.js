// Machine Wrist Curl: the authored seated wrist curl
// (sitting on the end of a bench, forearms along the thighs, palms up, wrists just past the knees, curling only at the
// wrists) done on a plate-loaded wrist curl lever (prop kind 'lever_machine', calf_raise preset re-fitted): the handle bar
// sits on the end of a short lever whose pivot is fitted to the wrist axis, so the bar turns with the hands; the load is a
// small weight stack in front. The arms come from the base module unchanged (no root correction: seated). Bilateral.
// Family build/families/b7-02.js barLever (gear-g3lower.js leverFromBase).
const F = require('./families/b7-02');
const L = require('./lib');
const EQ = require('./families/equip');
// pivot exactly on the right wrist joint at the first key (the forearm is still, so the grip circles the wrist)
const B = require('../src/exercises/dumbbell-wrist-curl.json'), W0 = L.fk(L.R.buildTimeline(B).pose(0), B.contacts), g0 = L.V.scale(L.V.add(EQ.gripPoint(W0, 'r', 'bar').p, EQ.gripPoint(W0, 'l', 'bar').p), 0.5);
const rel = [+(W0.wrist_r.p[0] - g0[0]).toFixed(2), +(W0.wrist_r.p[1] - g0[1]).toFixed(2)];
F.barLever('lever-wrist-curl', 'dumbbell-wrist-curl', { grip: 'bar', handleZ: 23, handleLen: 12, what: 'Handle bar', pivotRel: rel, range: [-150, 150],
  extra: { correct: false, gate: { maxOffArc: 0.8 } },
  edit: (ex, { M }) => {
    M.prop.params.load = 'stack'; M.prop.params.stack = { x: Math.round(M.P.pivot[0] + 38), z: 0, h: 70 }; M.prop.params.columns = [[Math.round(M.P.pivot[0] + 24), 0]];
    let w = [1e9, -1e9]; for (const k of ex.keyframes) { const W = L.fk(ex.poses[k.pose], ex.contacts); for (let t = 0.2; t <= 0.81; t += 0.2) { const p = L.V.add(W.elbow_r.p, L.V.scale(L.V.sub(W.wrist_r.p, W.elbow_r.p), t)); const d = Math.min(EQ.pointShape(W, p, 'thigh_r'), EQ.pointShape(W, p, 'quad_r')); w = [Math.min(w[0], d), Math.max(w[1], d)]; } }
    F.kinRow(ex, 'Lever', `Pivot on the wrist axis (${M.P.pivot[0]}, ${M.P.pivot[1]} cm), handle bar in both hands`, 'The bar turns with the hands about the wrists');
  } });
