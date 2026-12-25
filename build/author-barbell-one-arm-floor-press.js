// Barbell One Arm Floor Press:
// lying on the mat, knees bent and feet flat (planted leg contacts); the right hand holds a barbell by its middle (its
// balance point, overhand, small 30 cm plates so they clear the floor and the free arm), the bar running across the body;
// the free left arm rests on the floor about 40 degrees out from the side, palm down (planted hand contact). From the arm
// straight over the shoulder, lower with the elbow about 45 degrees from the side until the upper arm rests on the floor,
// pause, press back up while keeping the long bar level. The arm path is the single-arm dumbbell floor press builder
// (author-dumbbell-floor-press.js, single: true); the held item is a barbell centred on the right hand's grip (the bar along
// the grip axis, across the body), checked here for floor and body clearance and for staying level. Authored right (the
// player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const EQ = require('./families/equip');
const meta = require('./meta/barbell-one-arm-floor-press.json');
const PD = 30;
const ex = require('./author-dumbbell-floor-press')(meta, { single: true, label: 'Barbell One Arm Floor Press' });
process.exitCode = 0;
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat([{ id: 'barbell', kind: 'barbell', size: [220, PD, PD], plates: 1, attach: { joint: 'wrist_r', grip: 'handle' } }]);
const tl = L.R.buildTimeline(ex), D = ex.timeline.duration, z = { body: { d: 1e9 }, floor: 1e9, tilt: 0 };
const SK = /^(hand_r|thumb_r|forearm_r)$/;
for (let i = 0; i <= 400; i++) {
  const t = (i / 400) * D, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), g = EQ.gripPoint(W, 'r', 'handle'), bar = { c: g.p, ax: g.ax };
  const geo = EQ.barGeometry(bar, { plates: 1, plateD: PD });
  for (const [a, b, rr] of geo.caps) { const c = EQ.segmentClear(W, a, b, rr, { skip: SK }); if (c.d < z.body.d) z.body = { d: r1(c.d), id: c.id, t: +t.toFixed(2) }; }
  for (const dsc of geo.discs) { z.floor = Math.min(z.floor, dsc.c[1] - dsc.r * Math.sqrt(Math.max(0, 1 - dsc.ax[1] ** 2)) - (dsc.w / 2) * Math.abs(dsc.ax[1])); for (const id of ['upperarm_l', 'forearm_l', 'hand_l', 'thigh_l', 'thigh_r', 'head']) { const dd = EQ.pointShape(W, dsc.c, id) - dsc.r * 0.2; if (dd < z.body.d) z.body = { d: r1(dd), id, plate: true, t: +t.toFixed(2) }; } }
  z.tilt = Math.max(z.tilt, Math.abs(Math.asin(Math.max(-1, Math.min(1, g.ax[1])))) * 180 / Math.PI);
}
const set = require('./families/hips').setKin(ex);
set('Range of motion', 'setup', 'Bar held by its middle, straight over the shoulder, running across the body'); set('Range of motion', 'peak', `Bar stays within ${r1(z.tilt)}° of level; plates ${r1(z.floor)} cm or more above the floor`);
console.log(`Barbell One Arm Floor Press (barbell): rewrote ${L.write(ex)}\n  ${JSON.stringify({ ...z, floor: r1(z.floor), tilt: r1(z.tilt) })}`);
const fails = [];
if (z.floor < 0.5) fails.push(`plate at the floor ${r1(z.floor)}`);
if (z.body.d < 0) fails.push(`bar into the body ${JSON.stringify(z.body)}`);
if (z.tilt > 12) fails.push(`bar tilts ${r1(z.tilt)} deg`);
if (fails.length) { console.error(`FAIL barbell-one-arm-floor-press: ${fails.join('; ')}`); process.exitCode = 1; }
