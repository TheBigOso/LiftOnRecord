// Inverse Leg Curl (on pull-up cable machine): a
// Nordic hamstring curl using the lat pulldown station as the anchor: kneeling on the padded seat (about 50 cm high) facing
// away from the machine, ankles hooked under the thigh-pad roller, arms crossed on the chest. The body leans forward from the
// knees as one straight piece, slowly, to the lowest point held under control, then the hamstrings pull it back upright.
// Built by g3-benches.nordic (bench-height kneeling pad with the ankle roller; shins planted, the body line turns about the
// knees); the pulldown station's tower is added behind the feet. Bilateral. Meta from the bench Nordic curl (b7-01 metaFrom).
const L = require('./lib');
const { r1 } = L;
const EQ = require('./families/equip');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'inverse-leg-curl-on-pull-up-cable-machine', name: 'Inverse Leg Curl (on pull-up cable machine)', base: 'inverse-leg-curl-with-bench-pads',
  url: '',
  aliases: ['Lat pulldown Nordic curl', 'Nordic hamstring curl on the pulldown seat', 'Machine-anchored inverse leg curl'],
  cues: ['Kneel on the lat pulldown seat facing away from the machine, ankles hooked under the thigh-pad roller, arms crossed on the chest.', null, null, null, null],
  set: { 'exercise.equipment': ['Lat pulldown station (seat and thigh-pad roller as the ankle anchor)'] },
});
const { ex } = { ex: require('./families/g3-benches').nordic(meta, { bench: 'bench', assistRow: ['Bench', 'Knees on the pulldown seat, ankles under the thigh-pad roller', 'Shins stay on the seat'] }) };
// the pulldown station behind the feet: its tower and high pulley (no cable attachment is used)
const pad = ex.props[0], c = pad.center || [0, 0, 0];
const toeX = Math.min(...Object.values(ex.poses).map((p) => L.fk(p, ex.contacts).toe_r.p[0]));
ex.props.push(EQ.cableTower([r1(toeX - 30), 225, 0], { offset: [-12, 0], height: 235, id: 'pulldown_tower' }));
console.log(`  + tower: wrote ${L.write(ex)}`);
