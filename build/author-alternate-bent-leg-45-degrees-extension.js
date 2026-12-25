// Alternate Bent Leg 45 degrees extension.
// Supine, arms by the sides palms down (planted hands), hips and knees
// bent 90 degrees (tabletop). Straighten the right leg out until it points about 45 degrees above the floor, hold, bend it
// back to tabletop; then the left leg. Pelvis and upper back stay down. Base from b6-19 supineHands (as the 90 degrees heel
// touch), legs set by thigh angle / leg angle from the floor.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const S = require('./families/b6-19');
const F = require('./families/b7-39');
const meta = require('./meta/alternate-bent-leg-45-degrees-extension.json');

const { base, HC } = S.supineHands({ abd: 14 });
const TABLE = { thigh: 90, knee: 90, dorsi: -5, abd: 1 };
const legs = (r, l) => F.setLegSpec(F.setLegSpec(base, 'r', r), 'l', l);
const EXT = (deg, knee) => ({ deg, knee, dorsi: -15, abd: 0 });
const poses = {
  table: legs(TABLE, TABLE),
  midR: legs({ thigh: 70, knee: 45, dorsi: -10, abd: 1 }, TABLE),
  extR: legs(EXT(45, 3), TABLE),
  holdR: legs(EXT(44, 3), TABLE),
};
poses.midL = F.mirrorPose(poses.midR); poses.extL = F.mirrorPose(poses.extR); poses.holdL = F.mirrorPose(poses.holdR);
const keyframes = F.byPhases(meta, 'table', [['table', 'table'], ['extR', 'extR', 'midR'], ['holdR', 'holdR'], ['backR', 'table', 'midR'], ['extL', 'extL', 'midL'], ['holdL', 'holdL'], ['backL', 'table', 'midL'], ['rest', 'table']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const pk = F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { legR: (W) => C.legFromFloor(W, 'r'), heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']) });
const Wt = L.fk(poses.table, HC), We = L.fk(poses.extR, HC), set = F.setKin(ex), d = F.deg;
set('Extended leg', `Tabletop (hip ${d(poses.table.ch.hip_r.flex)})`, `${d(C.legFromFloor(We, 'r'))} from the floor, knee ${d(C.kneeOf(We, 'r'))}`);
set('Tabletop leg', `Hip ${d(pk)}, knee ${d(C.kneeOf(Wt, 'r'))}`, 'Held');
set('Pelvis and low back', 'On the mat', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'Tabletop 0.6 s', '0.9 s out, 0.3 s hold, 0.8 s back per leg');
F.finish('Alternate Bent Leg 45 degrees extension', ex, rep, []);
