// Weighted Decline Twist Sit-up.
// Lying on a 25-degree decline bench, feet hooked under the roller (planted
// contacts), a plate hugged flat against the chest with the hands at 3 and 9 o'clock. Sit up, turn the chest and plate to
// the right at the top, turn back to the middle and roll down slowly. Authored turning right; the player mirrors it for the
// next rep. Trunk keys from g3-benches declineSitup (sit-up keys plus a twisted top), plate grip as the g3-benches 45-degree
// plate back extension, fixed in the chest frame (b7-40 declineArmsFixed).
const L = require('./lib');
const { r1 } = L;
const G = require('./families/g3-benches');
const F = require('./families/b7-40');
const meta = require('./meta/weighted-decline-twist-sit-up.json');

const K = G.SITUP_KEYS;
const top = Object.assign({}, K.find((k) => k.name === 'top'), { fromFloor: 54 });
const keys = [...K.filter((k) => k.name !== 'topHold').map((k) => (k.name === 'top' ? top : k)), Object.assign({}, top, { name: 'twist', rot: 24, fromFloor: 54 }), Object.assign({}, top, { name: 'twistH', rot: 25, fromFloor: 54.5 })];
const ph = F.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const kf = [['lie', 0], ['lie', ph.lie[1]], ['curl', at('up', 0.4)], ['rise', at('up', 0.7)], ['top', ph.up[1]], ['twist', at('twist', 0.75)], ['twistH', ph.twist[1]], ['top', ph.center[1]],
  ['lower', at('down', 0.4)], ['lowBack', at('down', 0.75)], ['touch', at('down', 0.9)], ['lie', ph.down[1]], ['lie', ph.rest[1]]];
const { ex, chk, armErr, itemMin } = F.declineArmsFixed(meta, { arms: 'plate', plateD: 24, plateY: 6, plateOut: 6, keys, kf, rotRow: true, topName: 'twistH' });
G.setMeasure(ex, 'hipFlexion');
const pk = ex.poses.twistH, lie = ex.poses.lie, set = F.setKin(ex), d = F.deg;
const rot = Math.abs(pk.ch.spine_l5.rot + pk.ch.spine_t12.rot + pk.ch.spine_t6.rot);
set('Trunk', 'Lying on the 25° decline, plate on the chest', 'About 54° up from the board (the plate stops short of the thighs)');
set('Lumbar flexion', d(lie.ch.spine_l5.flex) + ' (slight lordosis)', `${d(ex.poses.top.ch.spine_l5.flex)} (L5-T12 segment)`);
set('Thoracic flexion', d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex), `${d(ex.poses.top.ch.spine_t12.flex + ex.poses.top.ch.spine_t6.flex)} at the top`);
set('Hip flexion', d(lie.ch.hip_r.flex), d(pk.ch.hip_r.flex));
set('Trunk rotation', '0° (square to the board)', `${d(rot)} to the right at the top`);
const rep = require('./families/core-a').scan(ex);
console.log(`Weighted Decline Twist Sit-up: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, roll: chk.pr.roll.map(r1), floor: r1(chk.pr.floor), armErr: r1(armErr), plate: itemMin, limits: rep.limits, measure: ex.checks.measure })}`);
G.fail(meta.exercise.id, chk.fails.concat([[armErr < 2, 'plate grip off target'], [!rep.limits.length, 'joint limits ' + rep.limits.slice(0, 3)], [itemMin.d > -0.5, `plate into the body ${JSON.stringify(itemMin)}`]]));
