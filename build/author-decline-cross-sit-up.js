// Decline Cross Sit-up.
// Lying on a 25-degree decline bench (gear pack
// decline_bench), head toward the low end, knees bent, feet hooked under the ankle roller (planted contacts), arms crossed
// on the chest. Curl up and sit up until the chest comes toward the thighs, pause, roll back down slowly. Trunk keys and
// board fit from g3-benches declineSitup (as author-decline-sit-up.js); the crossed arms are fixed in the chest frame
// (b7-40 declineArmsFixed).
const L = require('./lib');
const { r1 } = L;
const G = require('./families/g3-benches');
const F = require('./families/b7-40');
const meta = require('./meta/decline-cross-sit-up.json');

const { ex, chk, armErr } = F.declineArmsFixed(meta, { arms: 'cross' });
G.setMeasure(ex, 'hipFlexion');
const pk = ex.poses.topHold, lie = ex.poses.lie, set = F.setKin(ex), d = F.deg;
const pad = chk && null;
set('Trunk', 'Lying on the 25° decline, arms crossed on the chest', 'Sits up toward the thighs');
set('Lumbar flexion', d(lie.ch.spine_l5.flex) + ' (slight lordosis)', `${d(pk.ch.spine_l5.flex)} (L5-T12 segment)`);
set('Thoracic flexion', d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex), `${d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)} at the top`);
set('Hip flexion', d(lie.ch.hip_r.flex), d(pk.ch.hip_r.flex));
const rep = require('./families/core-a').scan(ex);
console.log(`Decline Cross Sit-up: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, roll: chk.pr.roll.map(r1), floor: r1(chk.pr.floor), armErr: r1(armErr), limits: rep.limits, measure: ex.checks.measure })}`);
G.fail(meta.exercise.id, chk.fails.concat([[armErr < 2, 'crossed arms off target'], [!rep.limits.length, 'joint limits ' + rep.limits.slice(0, 3)]]));
