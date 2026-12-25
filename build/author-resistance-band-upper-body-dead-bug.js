// Resistance Band Upper Body Dead Bug.
// Supine on a mat, low back flat, hips and knees at 90 degrees
// (tabletop, held still). A band is looped round each upright of a rack beyond the feet, about 75 cm up; a band end in
// each hand, arms straight up over the shoulders against the band's pull toward the feet. Only the arms move: the right
// arm reaches overhead toward the floor behind the head against the band (to about 35 cm above the mat) while the left
// stays up, returns, then the left arm reaches. The trunk and legs stay still: the abdominals resist the ribs flaring as
// each arm goes overhead. Lying base and arm helpers from author-dead-bug.js / author-kettlebell-pullover-dead-bug.js
// (core-b lie). Alternating, bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const C = require('./families/core-b');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const B8 = require('./families/b8-36');
const ID = 'resistance-band-upper-body-dead-bug';
const meta = B8.meta({
  id: ID, name: 'Resistance Band Upper Body Dead Bug', url: '',
  aliases: ['Banded dead bug arm reach', 'Band dead bug (arms only)', 'Resisted dead bug overhead reach'],
  bodyPart: 'Waist', secondary: ['Back (lats)', 'Shoulders'], equipment: ['Resistance band (two)', 'Rack (band anchor)', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation for the trunk (anti-extension) with alternating shoulder flexion', plane: 'Sagittal', laterality: 'Bilateral (alternating)',
  muscles: { target: ['core', 'obliques*'], synergist: ['ant_deltoid*', 'serratus*', 'triceps*'], stabilizer: ['hip_flexors*', 'forearm_flexors*', 'lats*'] },
  notes: { core: 'Rectus abdominis and the deep wall keep the low back flat as each arm goes overhead against the band.', obliques: 'Hold the ribs down and the trunk still.', ant_deltoid: 'Takes the arm overhead against the band.', serratus: 'Rotates the shoulder blade as the arm rises.', triceps: 'Keep the elbows straight.', hip_flexors: 'Hold the legs in tabletop.', forearm_flexors: 'Hold the band ends.', lats: 'Control the arm back up from overhead.' },
  breathing: ['Breathe out as each arm reaches overhead, in as it returns.', 'About 1.2 s reach, short pause, about 1.2 s back'],
  rx: ['3', '8-12 each arm', '1 s reach, 1 s pause, 1 s back', '2-4 times a week', 'Heavier band, then add alternating leg reaches'],
  phases: [['setup', 'Tabletop, arms up', 0, 0.8, 'inhale', 0.3, 'Lie on the mat, low back flat, hips and knees at 90 degrees; a band end in each hand, arms straight up over the shoulders.'],
    ['reachR', 'Right arm overhead', 0.8, 2.0, 'exhale', 1, 'Reach the right arm overhead toward the floor behind the head against the band; ribs down.'],
    ['returnR', 'Right arm back', 2.0, 3.6, 'inhale', 0.5, 'Bring the right arm back up over the shoulder.'],
    ['reachL', 'Left arm overhead', 3.6, 4.8, 'exhale', 1, 'Reach the left arm overhead the same way while the right stays up.'],
    ['returnL', 'Left arm back', 4.8, 6.4, 'inhale', 0.5, 'Bring the left arm back up; legs still in tabletop.']],
  mistakes: [['Low back arching off the mat', 'Shorten the reach and keep the ribs down.'], ['Legs dropping', 'Hold the hips and knees at 90 degrees.'], ['Bending the elbow', 'Keep the arm straight.'], ['Rushing', 'Reach over about 1 s and pause.']],
  kin: [['Reaching arm', 'From straight up to overhead, about 140-150 degrees of shoulder flexion (common coaching)'], ['Tabletop', 'Hips and knees at 90 degrees, held (common coaching)'], ['Low back', 'Flat on the mat; dead-bug style exercises keep low-back loads low (McGill 1998)', ['mcgill1998']], ['Band', 'Anchored beyond the feet so it resists the overhead reach (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s reach, 1 s back (clinical opinion)']],
  sources: ['mcgill1998', 'andersen2010'],
  safety: { cautions: ['Shoulder pain overhead: stop the reach earlier (clinical opinion).'], modify: ['Feet on the floor (knees bent).', 'Lighter band.'], regressions: ['Dead bug without the band.'], progressions: ['Heavier band.', 'Add the opposite leg reach.'] },
  camera: 'side', planted: [], still: ['pelvis'], measure: 'hipFlexion',
});
let base = C.lie({ kneeFlex: 90, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
base = C.headDown(base, 0.2);
function armUp(pose, s) {
  const p = clone(pose); p.ch[`elbow_${s}`] = { flex: 4 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`shoulder_${s}`] = { plane: 90, elev: 90, axial: 0 };
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(W[`wrist_${s}`].p[0] - W[`shoulder_${s}`].p[0]) * 2]]).pose;
}
function armOver(pose, s, hover) {
  const p = clone(pose); p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`shoulder_${s}`] = { plane: 90, elev: 150, axial: 0 };
  const ids = (s === 'r' ? C.ARM_R : C.ARM_L);
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
function legTable(pose, s) {
  const p = clone(pose); p.ch[`hip_${s}`] = { flex: 90, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 90 }; p.ch[`ankle_${s}`] = { dorsi: -12 };
  return L.solvePose(p, [`ch.hip_${s}.flex`, `ch.knee_${s}.flex`], [(W) => [(W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) * 2, (W[`ankle_${s}`].p[1] - W[`knee_${s}`].p[1]) * 2]]).pose;
}
const top = armUp(armUp(legTable(legTable(base, 'r'), 'l'), 'r'), 'l');
const over = armOver(top, 'r', +(process.env.HOVER ?? 34));
const mix = (s, f) => { const q = clone(top); for (const j of [`shoulder_${s}`, `elbow_${s}`]) q.ch[j] = Object.fromEntries(Object.keys(top.ch[j]).map((k) => [k, r1(top.ch[j][k] + ((s === 'r' ? over : C.mirror(over)).ch[j][k] - top.ch[j][k]) * f)])); return q; };
const FR = [0.2, 0.4, 0.6, 0.8, 1], poses = { top };
FR.forEach((f, i) => { poses[`a${i}`] = mix('r', f); poses[`b${i}`] = mix('l', f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), ease = G.ease, inv = G.inv;
const seg = (p, s, back) => FR.map((f, i) => ({ t: +(back ? p.end - (p.end - p.start) * inv(f) : p.start + (p.end - p.start) * inv(f)).toFixed(3), pose: `${s}${i}` }));
const keyframes = [{ t: 0, pose: 'top' }, { t: ph.reachR.start, pose: 'top' }, ...seg(ph.reachR, 'a'), ...seg(ph.returnR, 'a', true).slice(1).reverse(), { t: ph.returnR.end, pose: 'top' },
  ...seg(ph.reachL, 'b'), ...seg(ph.returnL, 'b', true).slice(1).reverse(), { t: ph.returnL.end, pose: 'top' }].sort((a, b) => a.t - b.t);
const ex = C.moduleOf(meta, poses, keyframes, []);
const W0 = L.fk(top), footX = Math.max(W0.toe_r.p[0], W0.knee_r.p[0], W0.toe_l.p[0]);
const AX = r1(footX + 55), AY = +(process.env.AY ?? 78), AZ = 30;
const rk = EQ.rack({ x: AX, width: 2 * AZ, hookY: 120, id: 'rack' });
ex.props = [{ id: 'mat', kind: 'mat', center: [r1((W0.head_c1.p[0] + W0.pelvis.p[0]) / 2), 0, 0], size: [180, 1, 65] }, rk.prop, ...B5.bandProps({ anchor: [AX, AY, AZ], color: B5.COLOR.light })];
const hips = [top.ch.hip_r.flex, top.ch.hip_l.flex];
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.max(...hips)) - 3, max: Math.ceil(Math.max(...hips)) + 3 };
const rep = C.scan(ex, { still: ['pelvis'] });
const band = B5.scanBands(ex, { planted: [] });
const Wo = L.fk(over);
C.setKin(ex, 'Reaching arm', `Straight up, shoulder ${C.deg(top.ch.shoulder_r.elev)}`, `Overhead, shoulder ${C.deg(over.ch.shoulder_r.elev)}, hand ${Math.round(Math.min(...C.ARM_R.map((id) => C.bottomOf(Wo, id))))} cm above the mat`);
C.setKin(ex, 'Tabletop', `Hip ${C.deg(top.ch.hip_r.flex)}, knee ${C.deg(C.kneeOf(W0, 'r'))}`, 'Unchanged');
C.setKin(ex, 'Low back', `Lumbar segment ${C.deg(base.ch.spine_l5.flex)} (flat)`, 'Unchanged: pelvis and trunk do not move');
C.setKin(ex, 'Band', `Round the rack uprights beyond the feet, ${AY} cm up; strands ${band.bandLen[0]} cm`, `Strands up to ${band.bandLen[1]} cm with the arm overhead; at least ${r1(band.band.d)} cm from the body`);
C.setKin(ex, 'Tempo', 'Tabletop 0.8 s', '1.2 s reach, 1.6 s back, per arm');
console.log(`  band ${JSON.stringify(band.band)} len ${band.bandLen}`);
C.finish(ex, rep, meta.exercise.name);
if (band.band.d < 0.5) { console.error(`FAIL ${ID}: band through the body ${JSON.stringify(band.band)}`); process.exitCode = 1; }
