// Package b8-26 (batch 8): meta helper. metaFrom(model, patch) clones a model exercise's meta (timeline, camera, props,
// checks, activation and kinematics rows stay unless patched) and replaces the identity and coaching text:
//  patch: { id, name, url, aliases, bodyPart, secondary, equipment, difficulty, mechanics, plane, laterality, side,
//           muscles, notes, breathing, rx, cues: { phaseId: text }, labels: { phaseId: label }, mistakes: [[m, fix]],
//           kin: { prefix: norm } (norm text of an existing kinematics row), safety, sources (ids kept from the model),
//           camera, props, checks, guides, timeline, activation }
// Writes build/meta/<id>.json and returns it. Run from the author before it requires its meta.
const fs = require('fs');
const path = require('path');

const clone = (o) => JSON.parse(JSON.stringify(o));
const LISTING = 'Catalog entry only (the page not read; blocked by the proxy). Movement from the exercise name and standard coaching.';

function metaFrom(model, s) {
  const m = clone(require(`../meta/${model}.json`));
  const e = m.exercise;
  const num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  e.id = s.id; e.name = s.name; e.aliases = s.aliases || [];
  e.reference = { source: '', productRef: num, title: s.name, url: s.url, listing: LISTING, note: '' };
  for (const [k, v] of Object.entries({ bodyPart: s.bodyPart, secondaryBodyParts: s.secondary, equipment: s.equipment, difficulty: s.difficulty, mechanics: s.mechanics, plane: s.plane, laterality: s.laterality, authoredSide: s.side, muscles: s.muscles, breathing: s.breathing }))
    if (v !== undefined) e[k] = v;
  if (s.notes) e.muscleNotes = s.notes;
  if (s.rx) e.prescription = Object.assign(e.prescription || {}, s.rx);
  if (s.cues) for (const c of e.cues) if (s.cues[c.phase]) c.text = s.cues[c.phase];
  if (s.labels) for (const p of m.timeline.phases) if (s.labels[p.id]) p.label = s.labels[p.id];
  if (s.mistakes) e.mistakes = s.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (s.kin) for (const k of e.kinematics) { k.setup = ''; k.peak = ''; for (const [pre, norm] of Object.entries(s.kin)) if (k.measure.startsWith(pre)) { if (typeof norm === 'string') k.norm = norm; else { k.measure = norm[0]; k.norm = norm[1]; } } }
  if (s.safety) e.safety = Object.assign(e.safety, s.safety);
  // movement reference source row points at the new reference
  e.sources = e.sources.map((x) => (x.id === 'movement-reference' ? { id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url } : x));
  if (!e.sources.some((x) => x.id === 'movement-reference')) e.sources.unshift({ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url });
  if (s.phases) {
    // phases: [{ id, label, end, breath, cue, w }]; act: { muscle: [lo, hi] } (activation = lo + (hi - lo) * w)
    let t0 = 0;
    m.timeline.phases = s.phases.map((p, i) => { const ph = { id: p.id, label: p.label, start: t0, end: p.end, breath: p.breath || 'natural', cue: `c${i + 1}` }; t0 = p.end; return ph; });
    m.timeline.duration = s.phases[s.phases.length - 1].end;
    e.cues = s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: p.cue }));
    const act = s.act || Object.fromEntries(Object.keys(m.activation).map((k) => { const v = m.activation[k].map((x) => x[1]); return [k, [Math.min(...v), Math.max(...v)]]; }));
    const wEnd = s.phases[s.phases.length - 1].w ?? 0, work = [[0, wEnd], ...s.phases.map((p) => [p.end, p.w ?? 0])];
    m.activation = {};
    for (const [k, [lo, hi]] of Object.entries(act)) m.activation[k] = work.map(([t, w]) => [+t.toFixed(2), +(lo + (hi - lo) * w).toFixed(2)]);
  }
  for (const k of ['camera', 'props', 'checks', 'guides', 'timeline', 'activation']) if (s[k] !== undefined) m[k] = s[k];
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes('§')) throw new Error('section sign in meta');
  fs.writeFileSync(path.join(__dirname, `../meta/${s.id}.json`), txt);
  return m;
}


/* ---------------- razor curl (author-razor-curl.js) ----------------
   Copy of g3-benches.js nordic() (unassisted floor path) with a razor-curl knee/hip path: from kneeling with the hips
   hinged forward (k0, h0), the knees and hips extend together down to a low, nearly straight line (kmin, h1), then curl
   back up the same way. opt as nordic plus k0, h0, h1. */
const G3 = require('./g3-benches');
const GB = require('./gear-benches');
const H = require('./hips');
const EQ = require('./equip');
const M4 = require('./b4-core2');
const L = require('../lib');
const { R, V, r1 } = L;
const { crossArms, setMeasure, fail, dg, inFrame, copyArm, armsAt } = G3;
function razor(meta, opt = {}) {
  const id = meta.exercise.id, onBench = opt.bench === 'bench', assist = opt.assist || null;
  const TOP = onBench ? 50 : 6, KMIN = opt.kmin ?? (30), HIPB = opt.hipBottom ?? 12;
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  let base = { root: { pos: [0, 80, 0], rot: { pitch: 0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: { rot: 0, flex: 2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 4 },
    sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 }, hip_r: { flex: 0, abd: 2, rot: 0 }, hip_l: { flex: 0, abd: 2, rot: 0 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, ankle_r: { dorsi: opt.ankle ?? -62 }, ankle_l: { dorsi: opt.ankle ?? -62 },
    shoulder_r: { plane: 0, elev: 10, axial: 0 }, shoulder_l: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 }, elbow_l: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
  const shinLow = (W) => Math.min(...['shank_r', 'shank_l', 'calf_r', 'calf_l'].map((sid) => M4.bottomOf(W, sid)));
  base = L.solvePose(base, ['root.pos.1'], [(W) => [(shinLow(W) - TOP - 0.2) * 3]]).pose;
  base = crossArms(base); const armErr0 = base.__err; delete base.__err; delete base.__cost;
  const Wb = L.fk(base), KNEE = Wb.knee_r.p.slice(), ANK = { r: Wb.ankle_r.p.map(r1), l: Wb.ankle_l.p.map(r1) };
  const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { label: `${sd === 'r' ? 'Right' : 'Left'} foot (under the roller)`, pole: [0.2, -1, 0], handRot: Wb[`ankle_${sd}`].q.map((v) => +v.toFixed(6)) }));
  base.ik = { leg_r: { target: ANK.r, weight: 1 }, leg_l: { target: ANK.l, weight: 1 } };
  // pad: the board along -X from in front of the knees to past the feet; roller over the lower shins near the ankles
  const toeX = Math.min(Wb.toe_r.p[0], Wb.ankle_r.p[0]) - 8, frontX = KNEE[0] + 14, padLen = r1(frontX - toeX);
  // decline_bench turned 180 degrees: origin at the feet end, the board runs +X under the shins and knees, the roller sits
  // rollerAt cm in from the feet end, over the lower shins
  const benchK = (rUp) => GB.declineBench({ x: r1(toeX), rotY: 180, params: { angle: 0, topH: TOP, padLen, padW: onBench ? 36 : 44, rollerAt: r1(Wb.ankle_r.p[0] - toeX + 3), rollerUp: rUp } });
  const footGap = (db) => GB.bodyClear(Wb, db, { skip: /^(?!foot_|shank_|calf_)/, parts: /^pad[5-7]$/ }).d;
  let lo = 4, hi = 30; for (let i = 0; i < 20; i++) { const mm = (lo + hi) / 2; if (footGap(benchK(mm)) >= 0.3) hi = mm; else lo = mm; }
  const db = benchK(r1(hi + 0.05));
  function key(k, hip) {
    const q = clone(base);
    for (const sd of ['r', 'l']) { q.ch[`knee_${sd}`].flex = r1(k); q.ch[`hip_${sd}`].flex = r1(hip); }
    let s2 = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [L.obj.at('knee_r', KNEE, 3), L.obj.at('ankle_r', Wb.ankle_r.p, 2)]).pose;
    for (const sd of ['r', 'l']) s2 = H.fitLeg(s2, sd, contacts.find((c) => c.id === `leg_${sd}`), ANK[sd], { abd: base.ch[`hip_${sd}`].abd, rot: 0, handRot: contacts[0].handRot });
    return s2;
  }
  const FS = [0, 0.25, 0.5, 0.75, 1], names = FS.map((f, i) => `k${i}`), poses = {};
  // razor path: knee and hip extend together from the hinged start (K0, H0) to the low line (KMIN, H1)
  const K0 = opt.k0 ?? 90, H0 = opt.h0 ?? 80, H1 = opt.h1 ?? 12;
  FS.forEach((f, i) => { poses[names[i]] = key(K0 - (K0 - KMIN) * f, H0 + (H1 - H0) * f); });
  const handInfo = null;
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const at = (pid, f) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * f).toFixed(3);
  const kf = G3.kfDownUp(meta, names, FS, { down: 'lower', bottom: 'bottom', up: 'curl' });
  // arms on the hands pose: release the planted hands smoothly (weight 0 before and after)
  const keyframes = kf.map(([pose, t]) => ({ t, pose }));
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [db.prop];
  const bandInfo = null;
  const pr = { body: { d: 1e9 }, legs: [1e9, -1e9], low: 1e9, kneeDrift: 0, line: { d: 1e9 } };
  const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
    const b = GB.bodyClear(W, db, { skip: /^(foot_|toe|calf_|shank_|hand_|thumb_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
    const sl = GB.shapePlane(W, 'shank_r', { o: db.surfaces.pad.o, n: [0, 1, 0] }); pr.legs = [Math.min(pr.legs[0], sl), Math.max(pr.legs[1], sl)];
    pr.low = Math.min(pr.low, L.shapeMinY(W).y); pr.kneeDrift = Math.max(pr.kneeDrift, V.len(V.sub(W.knee_r.p, KNEE)));
    if (bandInfo) for (const sd of ['r', 'l']) { const pp = ex.props.find((x) => x.id === `band_${sd}`), end = inFrame(W, 'spine_t6', pp.attach.offset), lc = EQ.lineClear(W, pp.anchor, V.lerp(pp.anchor, end, 0.9), 0.6, { skip: /^(hand|thumb)_/ }); if (lc.d < pr.line.d) pr.line = Object.assign(lc, { t: +t.toFixed(2) }); }
  } });
  const W0 = L.fk(poses.k0, contacts), W4 = L.fk(poses.k4, contacts);
  const lineAng = (W) => Math.atan2(W.neck_c7.p[1] - W.knee_r.p[1], W.neck_c7.p[0] - W.knee_r.p[0]) / R.DEG;
  const set = H.setKin(ex);
  set('Knee flexion', 'setup', `${dg(poses.k0.ch.knee_r.flex)} (kneeling, hips flexed)`); set('Knee flexion', 'peak', `${dg(poses.k4.ch.knee_r.flex)} at the bottom`);
  set('Body line', 'setup', `${dg(lineAng(W0))} from the floor`); set('Body line', 'peak', `${dg(lineAng(W4))} from the floor at the bottom`);
  set('Hip', 'setup', `${dg(H0)} of hip flexion (hinged forward)`); set('Hip', 'peak', `${dg(H1)} at the bottom (body nearly in one line)`);
  if (opt.assistRow) { set(opt.assistRow[0], 'setup', opt.assistRow[1]); set(opt.assistRow[0], 'peak', opt.assistRow[2]); }
  setMeasure(ex, 'kneeFlexion');
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ params: db.prop.params, armErr0, slide: rep.slide, body: pr.body, shinPad: pr.legs.map(r1), low: r1(pr.low), kneeDrift: r1(pr.kneeDrift), knee: rep.kneeR, measure: ex.checks.measure, line: pr.line.d < 1e8 ? { d: r1(pr.line.d), id: pr.line.id } : null, handInfo })}`);
  fail(id, [[rep.slide <= 0.05, 'planted contacts slide'], [pr.body.d >= -1, `body into the pad ${JSON.stringify(pr.body)}`], [pr.legs[0] >= -1 && pr.legs[1] <= 1.5, `shins off the pad ${pr.legs.map(r1)}`], [pr.low >= 1, 'body on the floor'], [pr.kneeDrift < 1.6, 'knees move'], [!bandInfo || pr.line.d > -0.8, `band into the body ${JSON.stringify(pr.line)}`]]);
  return ex;
}


/* ---------------- seated lean-back tuck (author-weighted-leg-extension-crunch.js, generalised) ----------------
   body(lean, curl, hip, knee, legL): sitting on the buttocks (lowest buttock point pinned at the origin), trunk leaned
   back `lean` degrees with `curl` of spine flexion; right leg (hip, knee), left leg legL = { hip, knee, abd, dorsi } or
   the same. seatedHands(outPose): hand targets planted behind the hips for that pose, contacts and armsOn(p). */
const SEAT = (() => {
const H2 = require('./hips');
const H = H2;
const r1 = L.r1;
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const ABD = -2, DORSI = 12;
// seat pivot: lowest point of the buttocks stays at (SX, 0)
const seatPt = (W) => H.lowPoint(W, 'buttock_r');
function body(lean, curl, hip, knee, legL = null) {
  const p = { root: { pos: [0, 15, 0], rot: { pitch: r1(lean) } }, ch: { spine_l5: { ...z0(), flex: r1(curl * 0.4) }, spine_t12: { ...z0(), flex: r1(curl * 0.35) }, spine_t6: { ...z0(), flex: r1(curl * 0.25) },
    neck_c7: { rot: 0, flex: r1(8 + curl * 0.2) }, head_c1: { rot: 0, flex: r1(6 + curl * 0.15) } } };
  const lg = { r: { hip, knee, abd: ABD }, l: legL || { hip, knee, abd: ABD } };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(lg[s].hip), abd: r1(lg[s].abd ?? ABD), rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(lg[s].knee) }; p.ch[`ankle_${s}`] = { dorsi: lg[s].dorsi ?? DORSI }; p.ch[`sc_${s}`] = { protract: -6, elevate: 4 }; }
  return L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => { const s = seatPt(W); return [s[0] * 3, s[1] * 3]; }]).pose;
}
// f: 0 = legs out (lean back 52, hip 48, knee 8), 1 = knees in (lean back 30, spine curled 24, hip 118, knee 122)
// hands planted behind the hips: below and a little behind the shoulders in the leaned-back pose
function seatedHands(outPose) {
const Wout = L.fk(outPose);
const HAND = { r: [r1(Wout.shoulder_r.p[0] + 5), 2.7, r1(Wout.shoulder_r.p[2] + 6)], l: [r1(Wout.shoulder_l.p[0] + 5), 2.7, r1(Wout.shoulder_l.p[2] - 6)] };
const contacts = ['r', 'l'].map((s) => Object.assign(H.handC(s, [-0.2, 0.3, s === 'r' ? 1 : -1]), {}));
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: -40, elev: 40, axial: 0 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${s}`]: { plane: -60, elev: 50, axial: 40 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 80, flex: -70, dev: 0 } }];
function armsOn(p0) {
  let p = clone(p0);
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); delete p.__cost; }
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  return p;
}
return { HAND, contacts, armsOn };
}

return { body, seatedHands, seatPt, ABD, DORSI };
})();

module.exports = { metaFrom, clone, LISTING, razor, SEAT };
