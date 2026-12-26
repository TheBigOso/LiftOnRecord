// Resistance Band Kneeling Ab Crunch: tall kneeling on a
// mat facing a power rack (both knees down, toes tucked: planted leg contacts), a resistance band looped high on the near
// upright, one strand in each hand, the hands held beside the temples. Keeping the hips over the knees, the athlete curls
// the trunk down, ribs toward the pelvis (spine flexion with a small pelvic tilt), elbows travelling toward the thighs,
// then uncurls slowly against the band. Crunch build from author-cable-kneeling-crunch.js (build/families/b5-cablearms
// headHands); band from build/families/b5-bandcore.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablearms');
const K = require('./families/b7-06');
const B5 = require('./families/b5-bandcore');
const ID = 'resistance-band-kneeling-ab-crunch';
const meta = K.writeMeta({
  id: ID, name: 'Resistance Band Kneeling Ab Crunch', url: '',
  aliases: ['Band kneeling crunch', 'Kneeling banded crunch', 'Resistance band kneeling cable-style crunch'],
  bodyPart: 'Waist (rectus abdominis)', secondary: ['Waist (obliques)'], equipment: ['Resistance band', 'Power rack upright (band anchor)', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (spine flexion)', plane: 'Sagittal', noCable: true,
  muscles: { target: ['core'], synergist: ['obliques*'], stabilizer: ['hip_flexors*', 'glute_max*', 'lats*'] },
  notes: { core: 'Prime mover: the rectus abdominis curls the ribs toward the pelvis against the band (spine flexion; Escamilla 2006 compared abdominal exercises).', obliques: 'Help flex the trunk.', hip_flexors: 'Keep the hips from sitting back.', glute_max: 'Keeps the hips over the knees.', lats: 'Hold the hands beside the head.' },
  breathing: ['Breathe out as you curl down, breathe in as you uncurl.', 'About 1.2 s down, short squeeze, 2 s up'],
  rx: ['2-3', '15-20', '1.2-0.4-2-0.5 (curl-squeeze-uncurl-pause, seconds)', '2-3 times a week', 'Thicker band, then reps'],
  phases: [
    ['setup', 'Tall kneeling, hands at the temples', 0.5, 'Kneel facing the rack, a band looped high on the upright, one strand in each hand beside the temples.'],
    ['crunch', 'Curl down', 1.2, 'Breathe out and curl the ribs toward the pelvis, elbows travelling toward the thighs; keep the hips over the knees.'],
    ['squeeze', 'Squeeze', 0.4, 'Squeeze the abs at the bottom.'],
    ['return', 'Uncurl', 2.0, 'Uncurl slowly against the band.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Sitting back on the heels', 'Keep the hips over the knees; the spine bends, not the hips.'], ['Pulling with the arms', 'The hands stay fixed beside the head.'], ['Yanking the neck', 'Let the head follow the trunk.'], ['Rushing up', 'Uncurl slowly.']],
  kin: [['Trunk', 'From upright to well forward (clinical opinion)'], ['Spine flexion', 'About 50-60 degrees summed over the lumbar and thoracic segments (clinical opinion; Escamilla 2006)', ['escamilla2006']], ['Hips', 'Over the knees (clinical opinion)'], ['Hands', 'Fixed beside the temples (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['escamilla2006'],
  safety: { cautions: ['Check the band for nicks and anchor it securely around the upright.', 'Kneel on a mat or pad.', 'Neck strain: keep the chin a fist from the chest.'], modify: ['Smaller curl.'], regressions: ['Floor crunch.', 'Lighter band.'], progressions: ['Thicker band.', 'Pause at the bottom.'] },
  planted: ['leg_r', 'leg_l'], still: ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l'], measure: ['trunkFlexion', 0, 0],
});

const AT = [10, 8, 14];                                    // grip point in the head frame: beside the temple
const SPLIT = { spine_l5: 0.3, spine_t12: 0.4, spine_t6: 0.3 };
const k = B.tallKneel({ thigh: 0, toePitch: 76 });
const contacts = k.contacts;
// f = 0 (top) .. 1 (bottom): pelvis pitch about the hips, spine flexion (sum of the three segments), neck + head flexion
const P0 = -25, P1 = -45, SP0 = 4, SP1 = 60, N0 = 4, N1 = 24;
let guess = null;
function key(f) {
  let p = B.pitchAboutHips(k.pose, contacts, r1(P0 + (P1 - P0) * f));
  const sp = SP0 + (SP1 - SP0) * f, nk = N0 + (N1 - N0) * f;
  for (const j in SPLIT) p.ch[j] = { rot: 0, flex: r1(sp * SPLIT[j]), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.5) };
  p.ch.sc_r = { protract: r1(4 + 4 * f), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  const r = B.headHands(p, contacts, { at: AT, guess });
  guess = C.guessOf(r.pose);
  r.pose.__e = r.err;
  return r.pose;
}
const FS = { top: 0, d1: 0.15, d2: 0.38, d3: 0.62, d4: 0.85, bottom: 1 };
const poses = {}, err = {};
for (const [n, f] of Object.entries(FS)) { poses[n] = key(f); err[n] = poses[n].__e; delete poses[n].__e; }
poses.squeeze = clone(poses.bottom);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const dn = ['d1', 'd2', 'd3', 'd4'], ft = [0.15, 0.38, 0.62, 0.85];
const tc = (f) => r1(100 * (ph.crunch.start + (ph.crunch.end - ph.crunch.start) * f)) / 100, tr = (f) => r1(100 * (ph.return.start + (ph.return.end - ph.return.start) * f)) / 100;
const keyframes = [{ t: 0, pose: 'top' }, { t: ph.crunch.start, pose: 'top' }, ...dn.map((n, i) => ({ t: tc(ft[i]), pose: n })), { t: ph.squeeze.start, pose: 'bottom' }, { t: ph.squeeze.end, pose: 'squeeze' },
  ...dn.slice().reverse().map((n, i) => ({ t: tr(ft[i]), pose: n })), { t: ph.reset.start, pose: 'top' }, { t: D, pose: 'top' }];

const ex = H.module_(meta, contacts, poses, keyframes);
const rk = B5.uprightX(95, 0, { toward: 1, hookY: 150 }), ANCHOR = rk.anchor(185);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [80, 0.6, 60] }, rk.prop, B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, ANCHOR)];
{ const pk = require('./families/b6-08').measurePeak(ex), m = ex.checks.measure; m.min = Math.floor(pk - 6); m.max = Math.ceil(pk + 6); const fs = require('fs'), f = require('path').join(__dirname, `meta/${ID}.json`), mj = JSON.parse(fs.readFileSync(f, 'utf8')); mj.checks.measure = { ...m }; fs.writeFileSync(f, JSON.stringify(require('./clean-meta')(mj), null, 1)); }

// loop checks: knees and feet planted, floor, channel jumps, band strands clear of the body, hands clear of the head,
// elbows clear of the thighs
const brep = B5.scan(ex, { still: meta.checks.stillJoints });
B5.gate(ID, brep, { minBand: 0 });
let hc = { d: 1e9 }, ec = { d: 1e9 };
const HEADS = ['head', 'hair', 'jaw', 'ear_r', 'ear_l', 'brow_r', 'brow_l'], THIGHS = ['thigh_r', 'thigh_l', 'quad_r', 'quad_l'];
H.loopReport(ex, { probe: (W, pz, t) => {
  const h = B.handleClear(W, { ids: HEADS, r: 3.5 }); if (h.d < hc.d) hc = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) };
  for (const s of ['r', 'l']) for (const id of THIGHS) { try { const d = EQ.pointShape(W, W[`elbow_${s}`].p, id) - 4; if (d < ec.d) ec = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; } catch (e) { /* no such shape */ } }
} });
C.limits(poses);
const bad = [];
if (hc.d < 0) bad.push(`hand into the head ${JSON.stringify(hc)}`);
if (ec.d < -1) bad.push(`elbow into the thigh ${JSON.stringify(ec)}`);
if (bad.length) { console.error(`FAIL ${ID}: ${bad.join('; ')}`); process.exitCode = 1; }
const rep = { gripWidth: [0, 0] };
{ const w = []; H.loopReport(ex, { probe: (W) => w.push(EQ.barAt(W).width) }); rep.gripWidth = [Math.min(...w), Math.max(...w)].map((v) => +v.toFixed(1)); }

const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const trunk = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]), spine = (p) => p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex;
set('Trunk', 'setup', `${d(trunk(Wt))} forward of vertical (pelvis to C7)`); set('Trunk', 'peak', `${d(trunk(Wb))} forward of vertical`);
set('Spine flexion', 'setup', `${d(spine(poses.top))} (sum of the lumbar and thoracic segments)`); set('Spine flexion', 'peak', `${d(spine(poses.bottom))} (lumbar ${d(poses.bottom.ch.spine_l5.flex)}, thoracic ${d(poses.bottom.ch.spine_t12.flex + poses.bottom.ch.spine_t6.flex)})`);
set('Hips', 'setup', `Over the knees, hip flexion ${d(poses.top.ch.hip_r.flex)}`); set('Hips', 'peak', `Still over the knees (hip flexion ${d(poses.bottom.ch.hip_r.flex)} as the pelvis tilts)`);
set('Hands', 'setup', `Beside the temples, ${Math.round(EQ.barAt(Wt).width)} cm apart`); set('Hands', 'peak', `Unchanged on the head (${rep.gripWidth.join('-')} cm); band strands up to the anchor`);
set('Tempo', 'setup', 'Pause 0.5 s at the top'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 1.9 s up');
console.log(`${ID}: wrote ${L.write(ex)}\n  kneel ${JSON.stringify(k.info)}\n  keys ${JSON.stringify(err)}\n  top arm ${JSON.stringify(poses.top.ch.shoulder_r)} ${JSON.stringify(poses.top.ch.elbow_r)} bottom ${JSON.stringify(poses.bottom.ch.shoulder_r)} ${JSON.stringify(poses.bottom.ch.elbow_r)}\n  ${JSON.stringify(brep)}\n  band ${JSON.stringify(brep.band)} hands ${JSON.stringify(hc)} elbows ${JSON.stringify(ec)}`);
