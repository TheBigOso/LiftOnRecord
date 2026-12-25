// Barbell Decline Close Grip To Skull Press:
// lying on a 20-degree decline bench (gear pack decline_bench), head at the low end, knees bent with the feet
// hooked under the ankle roller (b8-14.js declineBase, the set-up of author-smith-decline-bench-press.js without the Smith
// machine). Overhand close grip on a straight barbell (34 cm between the handle centres, a little inside the shoulders), turning
// arms straight over the shoulders. A press toward the skull (forehead): as the elbows bend, the upper arms tilt a little
// down toward the feet (to about 12 degrees from perpendicular to the trunk), so the bar travels down and back over the
// forehead, stopping a few centimetres above it (bottom bend by bisection on the clearance from the head shapes); then
// the elbows extend and the upper arms return: between a skull crusher and a close-grip press. b8-14.js extPress
// (trunk-frame keys, constant grip width). Bench-press stands at the head end. Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const P5 = require('./families/b5-bbpress');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-decline-close-grip-to-skull-press.json');
const L0 = Z.declineBase({ angle: 20 });
Z.extPress(meta, { name: 'Barbell Decline Close Grip To Skull Press', L0, GW: 34, tiltTop: L0.angle + 6, tiltBot: L0.angle + +(process.env.TILT ?? 10), flexTop: 5, headClear: 3,
  props: (poses) => [P5.stands(L0.W0, EQ.barAt(L.fk(poses.top, L0.contacts), BB.GRIP).c).prop],
  rows: (set, r) => {
    const jaw = L.R.shapeWorld(r.Wb, L.rig.shapes.find((s) => s.id === 'nose'));
    set('Bench angle', 'setup', `${L0.angle}° decline, head at the low end`); set('Bench angle', 'peak', 'Upper back and head on the board (rig shapes)');
    set('Bar path', 'setup', `Over the shoulder joints, ${r1(r.bt.c[1] - L0.B.top)} cm above the board`); set('Bar path', 'peak', `Bottom: over the forehead, ${r1(Math.abs(r.bb.c[0] - jaw.c[0]))} cm ${r.bb.c[0] > jaw.c[0] ? 'toward the chin' : 'toward the forehead'} from the nose; ${r.head2.d} cm from the head at the closest`);
    set('Knee flexion', 'setup', `${r.d(H.kneeOf(r.W0, 'r'))}, feet under the roller`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  } });
