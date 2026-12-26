// Batch 8 package b8-32: shared helpers for the package's authors (lever squats, power sled, one-arm cable work).
// Builds on g3-meta.js (meta from a compact spec), hips.js, eq-cable.js, b5-cablepush.js, g3-benches.js and
// gear-g3lower.js without changing them.
//  - meta(spec, baseId?): writes build/meta/<id>.json from a compact g3-meta spec and returns it. With baseId the phase
//    times are copied from the base module's timeline (spec.phases rows then omit start / end:
//    [id, label, breath, effort, cue]), so a derived module keeps the base keyframe times.
//  - oneArm(id, baseId, meta, opt): a one-arm module derived from an authored two-handle module: the right arm keeps the
//    base motion, the left arm rests (hand on the hip, or opt.free channels), the left cable / handle props are dropped.
//  - check(id, ex, opt): floor, planted contacts, joint limits, cable-line clearance (cable props with an anchor and a
//    one-hand attach) and channel jumps over the loop; fails the process on a problem.
//  - setMeasure(ex, name): checks.measure range around the authored peak (g3-benches).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const G = require('./g3-meta');
const H = require('./hips');
const EQ = require('./equip');
const GB = require('./g3-benches');
const GL3 = require('./gear-g3lower');

const gv = (n, slug, title, kind = 'videos') => [String(n), '', title, false];
const ARMJ = ['sc', 'shoulder', 'elbow', 'wrist'];

function meta(spec, baseId = null) {
  if (baseId) {
    const b = require(`../../src/exercises/${baseId}.json`).timeline.phases;
    if (b.length !== spec.phases.length) throw new Error(`${spec.id}: ${spec.phases.length} phases, base ${baseId} has ${b.length}`);
    spec = Object.assign({}, spec, { phases: spec.phases.map(([id, label, breath, e, cue, endE], i) => [id, label, b[i].start, b[i].end, breath, e, cue, endE]) });
  }
  const m = G.build(spec);
  if (spec.props) m.props = spec.props;
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// left arm channels of a resting pose: hand on the hip (computed on the given pose)
function hipArm(p) { const q = H.handsOnHips(clone(p)); const out = {}; for (const j of ARMJ) out[`${j}_l`] = clone(q.ch[`${j}_l`]); return out; }

function attach(ex, meta) {
  ex.exercise = clone(meta.exercise);
  ex.camera = meta.camera; ex.timeline = meta.timeline; ex.activation = meta.activation; ex.guides = meta.guides; ex.checks = clone(meta.checks);
  return ex;
}
function kinFrom(ex, base) {
  for (const k of ex.exercise.kinematics) { const b = base.exercise.kinematics.find((x) => x.measure === k.measure); if (b) { if (!k.setup) k.setup = b.setup; if (!k.peak) k.peak = b.peak; } }
}

// opt: { free: 'hip' | channels {sc_l, shoulder_l, elbow_l, wrist_l}, props: (baseProps) => props, pose: (p, name) => p,
//        rows: (set, ex) => void }
function oneArm(id, baseId, meta, opt = {}) {
  const base = clone(require(`../../src/exercises/${baseId}.json`));
  const ex = attach(clone(base), meta);
  const first = base.poses[base.keyframes[0].pose];
  const free = opt.free && opt.free !== 'hip' ? opt.free : hipArm(first);
  for (const [nm, p] of Object.entries(ex.poses)) {
    for (const j in free) p.ch[j] = clone(free[j]);
    if (opt.pose) ex.poses[nm] = opt.pose(p, nm) || p;
  }
  let props = (base.props || []).filter((pr) => !(pr.attach && /_l$/.test(pr.attach.joint)) && !/_l$/.test(pr.id) && !(pr.attach && pr.attach.with));
  props = props.map((pr) => Object.assign(pr, { id: pr.id.replace(/_r$/, '') }));
  ex.props = opt.props ? opt.props(props, base) : props;
  kinFrom(ex, base);
  return { ex, base };
}

// least clearance of a line a->b from the body shapes (skip RegExp on shape ids)
function lineClear(W, a, b, skip) { const c = EQ.lineClear(W, a, b, 0.5, { skip }); return { d: c.d, at: c.id }; }

// floor, planted slide, joint limits, cable lines (anchor -> grip of one-hand cable props), jumps
function check(id, ex, { planted = ex.checks.plantedContacts || [], minLine = 0.5, lineSkip = /^(hand|thumb|forearm)_/, n = 300, probe = null, extraLines = [] } = {}) {
  const tl = R.buildTimeline(ex), fails = []; let floor = 1e9, slide = 0, line = { d: 1e9 }, jump = 0, prevW = null;
  const lines = (ex.props || []).filter((pr) => pr.kind === 'cable' && pr.anchor && pr.attach && !pr.attach.with).map((pr) => ({ a: pr.anchor, side: pr.attach.joint.slice(-1), id: pr.id }));
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tl.duration, pose = tl.pose(t), W = R.evalPose(L.rig, pose, ex.contacts);
    floor = Math.min(floor, L.shapeMinY(W).y);
    for (const cid of planted) { const k = pose.ik && pose.ik[cid]; if (!k || (k.weight ?? 1) < 0.999) continue; const c = ex.contacts.find((x) => x.id === cid); slide = Math.max(slide, V.len(V.sub(W[c.chain[2]].p, k.target))); }
    for (const ln of lines.concat(extraLines.map((f) => f(W)).filter(Boolean))) {
      const g = ln.b || EQ.gripPoint(W, ln.side, 'handle').p, sk = ln.skip || new RegExp(`^(hand|thumb|forearm)_${ln.side}$`);
      const c = lineClear(W, ln.a, g, sk); if (c.d < line.d) line = { d: +c.d.toFixed(2), at: c.at, t: +t.toFixed(2), id: ln.id };
    }
    if (prevW) for (const j of ['wrist_r', 'wrist_l', 'ankle_r', 'ankle_l', 'head_c1']) jump = Math.max(jump, V.len(V.sub(W[j].p, prevW[j].p)));
    if (probe) probe(W, t, pose);
    prevW = W;
  }
  const viol = [];
  for (const [nm, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = L.rig.byId[j] && L.rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${nm}.${j}.${c}=${p.ch[j][c]}`); }
  if (floor < -0.5) fails.push(`floor ${floor.toFixed(2)}`);
  if (slide > 0.05) fails.push(`slide ${slide.toFixed(3)}`);
  if (viol.length) fails.push(`limits ${viol.slice(0, 4).join(', ')}`);
  if (lines.length + extraLines.length && line.d < minLine) fails.push(`cable line into the body ${JSON.stringify(line)}`);
  if (jump > 6) fails.push(`jump ${jump.toFixed(1)} cm between samples`);
  const rep = { floor: +floor.toFixed(2), slide: +slide.toFixed(3), line, jump: +jump.toFixed(2) };
  if (fails.length) { console.error(`FAIL ${id}: ${fails.join('; ')}`); process.exitCode = 1; }
  return rep;
}

// Arm blaster (src/gear/b8-32-blaster.js) fitted to a pose: plate at the given height in the spine_t12 frame, each
// polyline point pushed forward until it clears the trunk (forearms and hands skipped), ending just under the elbows;
// the neck strap points pushed forward until they clear the chest.
function blasterProp(W, { y = -9, zs = [0, 8, 13], clear = 0.8 } = {}) {
  const J = W.spine_t12, inv = Q.conj(J.q), loc = (p) => Q.rot(inv, V.sub(p, J.p)), at = (q) => V.add(J.p, Q.rot(J.q, q));
  const body = (p) => EQ.segmentClear(W, p, p, 0, { skip: /^(hand|thumb|forearm)_/, n: 1 }).d;
  const fitX = (yy, z, x0 = 2) => { let x = x0; while (x < 40 && Math.min(body(at([x, yy, z])), body(at([x, yy - 3, z])), body(at([x, yy + 3, z]))) < clear) x += 0.25; return r1(x); };
  const E = loc(W.elbow_r.p), pts = zs.map((z) => [fitX(y, z, 8), z]);
  pts.push([r1(Math.max(E[0], fitX(y, E[2] + 2, E[0]))), r1(E[2] + 2)]);
  const fitY = (x, z) => { let yy = 20; while (yy < 60 && body(at([x, yy, z])) < clear) yy += 0.25; return r1(yy); };
  const strap = [[fitX(y + 3, 8, 8), y + 3, 8], [fitX(12, 9, 8), 12, 9], [fitX(24, 9, 8), 24, 9], [2, fitY(2, 9), 9], [-8, fitY(-8, 7), 7]];
  return { id: 'arm_blaster', kind: 'plate', size: [8, 4, 4], attach: { joint: 'spine_t12', offset: [0, 0, 0] }, params: { shape: 'b8-32-armblaster', pts, y, h: 6, strap } };
}

const elbowAng = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const d = (v) => `≈${Math.round(v)}°`;

module.exports = { blasterProp, gv, meta, hipArm, attach, kinFrom, oneArm, check, lineClear, elbowAng, d, setMeasure: GB.setMeasure, peakMeasure: GB.peakMeasure, ARMJ };

/* ---------------- machine squats on the hack-squat sled (gear-g3lower.js hackAuthor) ---------------- */
// o: { id, name, aliases, ref, equipment, bodyPart, secondary, lean, setupText, notes overrides, single (true: right leg
//   works, left leg held off the platform), opt (hackAuthor options), feet (foot text), kneeNorm, extraMistake }
const HACK_MUS = { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'obliques*', 'glute_med*', 'forearm_flexors*'] };
const HACK_MUS1 = { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_r', 'hip_flexors_l', 'forearm_flexors_r', 'forearm_flexors_l'] };
const HACK_NOTES = { quads: 'Prime movers: straighten the knees to drive the carriage up the rails.', glute_max: 'Extend the hips out of the bottom.', adductors: 'Help extend the hips and keep the knees tracking.', hamstrings: 'Steady the knee and help extend the hip.', calves: 'Steady the ankles on the platform.', core: 'Keeps the back flat on the pad.', obliques: 'Keep the trunk square on the pad.', glute_med: 'Keeps the knees tracking over the toes.', forearm_flexors: 'Hold the handles.', hip_flexors: 'Hold the free leg up off the platform.' };
function hackMeta(o) {
  const single = !!o.single, mus = single ? HACK_MUS1 : HACK_MUS, notes = {};
  for (const m of [...mus.target, ...mus.synergist, ...mus.stabilizer]) { const k = m.replace(/[*]$|_[rl]$/, ''); const v = (o.notes && o.notes[k]) || HACK_NOTES[k]; if (v) notes[m] = v; }
  return meta({
    id: o.id, name: o.name, aliases: o.aliases, ref: o.ref, bodyPart: o.bodyPart || 'Thighs (quadriceps)', secondary: o.secondary || ['Hips (glutes)', 'Thighs (adductors)'], equipment: o.equipment,
    difficulty: o.difficulty || (single ? 'Intermediate' : 'Beginner'), mechanics: single ? 'Compound (single-leg squat on a machine)' : 'Compound (machine squat)', plane: 'Sagittal',
    laterality: single ? 'Unilateral' : 'Bilateral, symmetric', side: single ? 'right' : 'bilateral', muscles: mus, notes,
    breathing: ['Breathe in and brace at the top, hold it on the way down, breathe out as you drive up.', 'About 2 s down, short pause, 1.2 s up'],
    rx: ['3-4', single ? '6-12 each leg' : '8-12', '2-0.3-1.2-0.7 (down-pause-up-top, seconds)', '1-2 times a week', 'Add reps, then load; deeper range as control allows'],
    phases: [
      ['setup', o.topLabel || 'Top, knees soft', 'inhale', 0.3, o.setupText],
      ['lower', o.downLabel || 'Slide down', 'hold', 0.6, o.downText || 'Brace and bend the knees, letting the carriage slide down the rails with the back flat on the pad.'],
      ['bottom', 'Bottom', 'hold', 0.85, o.bottomText || 'Pause at the bottom with the knees tracking over the toes.'],
      ['rise', 'Drive up', 'exhale', 1, o.upText || 'Breathe out and drive through the whole foot to straighten the legs, without locking the knees hard.'],
      ['reset', 'Reset', 'natural', 0.3, 'Re-brace at the top, then repeat.'],
    ],
    mistakes: [['Heels lifting', 'Push through the whole foot; place the feet a little higher on the platform.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Hips leaving the pad at the bottom', 'Stop the descent where the back stays flat on the pad.'], ['Locking the knees hard at the top', 'Stop just short of lockout.'], ...(o.extraMistakes || [])],
    kin: [['Knee flexion', o.kneeNorm || 'To about thighs parallel with the platform, roughly 90-110 degrees of knee flexion (common coaching)', ['straub2024']], ['Hip flexion', o.hipNorm || 'The back on the pad keeps the trunk angle fixed, so the knees do most of the work (clinical opinion)'], ['Back angle', o.backNorm || 'Back flat on the pad; the carriage runs on rails at a fixed angle (machine design)'], ['Foot position', o.footNorm || 'Feet about hip width, toes out a little; higher feet bring in more hip, lower feet more knee (common coaching; Escamilla 1998 compared squat and leg press knee loads)', ['escamilla1998']], ['Carriage travel', 'Fixed by the rails'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
    sources: ['straub2024', 'escamilla1998'],
    safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Set the safety stops before loading; knee pain: shorten the range.', ...(single ? ['Single-leg work: start light; the free leg must stay clear of the platform.'] : [])], modify: ['Shorter range.'], regressions: single ? ['Both legs on the machine.', 'Lighter load.'] : ['Lighter load.', 'Box squat.'], progressions: single ? ['Heavier load.', 'Pause 2 s at the bottom.'] : ['Heavier load.', 'Single-leg version.'] },
    camera: o.camera || 'threeQuarter', cameraOver: o.cameraOver || {}, planted: single ? ['leg_r'] : ['leg_r', 'leg_l'], still: single ? ['ankle_r', 'toe_r'] : ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
    guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Hips slide down the rails' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: o.band || [95, 110], label: 'Thighs parallel' }],
  }, 'lever-linear-hack-squat');
}
// free left leg: held up and forward off the platform (hip flexed more than the working leg, knee bent), constant
// offsets from the working leg so it rides along with the carriage
function freeLeftLeg(ex, { dHip = 25, knee = 70, abd = 4, maxHip = 132 } = {}) {
  for (const p of Object.values(ex.poses)) {
    if (p.ik) delete p.ik.leg_l;
    p.ch.hip_l = { flex: r1(Math.min(maxHip, p.ch.hip_r.flex + dHip)), abd, rot: 0 };
    p.ch.knee_l = { flex: knee }; p.ch.ankle_l = { dorsi: 5 };
  }
  ex.checks.plantedContacts = ['leg_r']; ex.checks.stillJoints = ['ankle_r', 'toe_r'];
}
function hackFamily(o) {
  const m = hackMeta(o); void m;
  const out = GL3.hackAuthor(o.id, o.opt);
  const ex = out.ex, ph = ex.timeline.phases, N = 6;
  for (const k of ex.keyframes) { // key times on the phase grid (the shared helper's in-between times can fall out of order)
    const m = /^([du])(\d+)$/.exec(k.pose); if (!m) continue; const i = +m[2];
    k.t = m[1] === 'd' ? +(ph[0].end + (ph[1].end - ph[0].end) * i / N).toFixed(3) : +(ph[2].end + (ph[3].end - ph[2].end) * i / N).toFixed(3);
  }
  ex.keyframes.sort((a, b) => a.t - b.t);
  if (o.single) freeLeftLeg(ex, o.free || {});
  if (o.edit) o.edit(ex, out);
  const set = H.setKin(ex);
  if (o.single) { set('Foot position', 'setup', `Right foot on the platform, toes out ${o.opt.toe ?? 12}°; left leg held up off the platform`); set('Foot position', 'peak', 'Right foot planted; left foot stays clear'); }
  setMeasure(ex, 'kneeFlexion');
  const rep = check(o.id, ex, { probe: o.probe });
  console.log(`  rewrote ${L.write(ex)} ${JSON.stringify(rep)}`);
  return Object.assign(out, { rep2: rep });
}
const setMeasure = GB.setMeasure;
module.exports.hackFamily = hackFamily; module.exports.hackMeta = hackMeta; module.exports.freeLeftLeg = freeLeftLeg;

/* ---------------- power sled with strap handles (static sled, kind 'sled' type power_sled) ---------------- */
// The sled stands still (travel range [0, 0]); its low push handles sit at o = [x, y] (style 'push': the body runs from
// 10 cm ahead of o). Two strap handles ('rings' props, style 'handle') run from the sled's front ring to the hands, so the
// straps are the gear lines from the anchor to each grip.
function powerSled(x, { y = 40, ringY = 30, ringZ = 10 } = {}) {
  const sled = { id: 'sled', kind: 'sled', center: [0, 0, 0], size: [200, 90, 90], params: { type: 'power_sled', dirDeg: 0, o: [r1(x), y], range: [0, 0], sled: { style: 'push' }, follow: { grip: 'handle', side: 'both' } } };
  const anchor = (s) => [r1(x + 4), ringY, s * ringZ];
  const strap = (s) => ({ id: `strap_${s}`, kind: 'rings', size: [20, 20, 20], anchor: anchor(s === 'r' ? 1 : -1), attach: { joint: `wrist_${s}`, grip: 'handle' }, params: { style: 'handle', tilt: 0 } });
  return { props: [sled, strap('r'), strap('l')], anchor, lines: ['r', 'l'].map((s) => (W) => ({ a: anchor(s === 'r' ? 1 : -1), b: EQ.gripPoint(W, s, 'handle').p, side: s, id: `strap_${s}` })) };
}
module.exports.powerSled = powerSled;
