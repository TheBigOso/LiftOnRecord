// Resistance Band Assisted Wide grip Pull up:
// wide overhand grip on a pull-up bar (hands planted, arm contacts), knees bent and kneeling in a band looped over the bar;
// from a hang the body pulls up until the chin clears the bar and lowers slowly. Body and arm motion are the authored
// assisted wide pull-up (src/exercises/lever-gravitron-assisted-wide-pull-up.json, kneeling on the assist pad, built by
// its author); here the lever machine is removed and the help comes from a band looped round the bar: two strands from the
// bar (either side of the head) to just under each knee and the loop across under the knees (body-mounted band, as in
// band-assisted-dip). The hips are flexed a further 45 degrees so the knees sit in front and the band clears the chest.
// Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const BP = require('./families/b5-bandpull');
const C = require('./families/eq-cable');
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-assisted-wide-grip-pull-up.json');
const src = require('../src/exercises/lever-gravitron-assisted-wide-pull-up.json');

const bar = src.props.find((p) => p.kind === 'pullup_bar'), BY = bar.size[1], BZ = 10, OFF = [5, -4, 0];
const COLOR = '#3f7fd9';
const props = [clone(bar),
  { id: 'band_r', kind: 'band', color: COLOR, anchor: [r1(bar.center[0] + 1.6), r1(BY - 1), BZ], attach: { joint: 'knee_r', offset: OFF } },
  { id: 'band_l', kind: 'band', color: COLOR, anchor: [r1(bar.center[0] + 1.6), r1(BY - 1), -BZ], attach: { joint: 'knee_l', offset: OFF } },
  { id: 'band_x', kind: 'band', color: COLOR, attach: { joint: 'knee_r', with: 'knee_l' } }];
const poses = clone(src.poses), contacts = clone(src.contacts), HIP = 45;
// knees brought forward (hips flexed a further 45 degrees) so the band runs in front of the chest and face
for (const p of Object.values(poses)) for (const s of ['r', 'l']) p.ch[`hip_${s}`].flex = r1(p.ch[`hip_${s}`].flex + HIP);
const ex = require('./families/hips').module_(meta, contacts, poses, clone(src.keyframes));
ex.props = props;
const under = (W, s) => V.add(W[`knee_${s}`].p, L.Q.rot(W[`knee_${s}`].q, OFF));
const rep = BP.scan(ex, { planted: ['arm_r', 'arm_l'], strands: (W) => [[props[1].anchor, under(W, 'r')], [props[2].anchor, under(W, 'l')]], skip: /^(shin|shank|calf|knee|thigh|quad)_/ });
BP.gate(meta.exercise.id, rep, { minLine: 0.5 });
C.limits(ex.poses);
require('./families/b7-07').measureRange(ex);
const W0 = L.fk(poses.hang, contacts), WN = L.fk(poses.top, contacts);
Z.autoRows(ex, { W0, WN, rep }, { text: { Band: [`Looped over the bar ${2 * BZ} cm apart and under the knees; strands ${rep.strand[1]} cm at the hang (most stretch, most help)`, `Strands ${rep.strand[0]} cm at the top (least help); at least ${r1(rep.line.d)} cm from the body`] } });
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
