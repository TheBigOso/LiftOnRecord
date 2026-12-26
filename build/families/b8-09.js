// Batch 8 package b8-09 helpers. cloneMeta(src, id, o): copies build/meta/<src>.json to build/meta/<id>.json with
// overrides,
// so an author built on another author's motion keeps the same phase ids and timeline. Writes and returns it.
const fs = require('fs');
const path = require('path');
const G = require('./g3-meta');
const META = path.join(__dirname, '../meta');
const gv = (n, slug, title, kind = 'videos') => [String(n), '', title, false];
function refBlock(ref) {
  const [productRef, url, title] = ref, gif = /animated-gifs/.test(url);
  return { source: '', productRef, title, url, listing: `${gif ? 'Animated GIF' : 'Video'} (title and number from the catalog listing; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`, note: '' };
}
function cloneMeta(src, id, o = {}) {
  const m = JSON.parse(fs.readFileSync(path.join(META, `${src}.json`), 'utf8'));
  const e = m.exercise;
  e.id = id;
  if (o.name) e.name = o.name;
  if (o.aliases) e.aliases = o.aliases;
  if (o.ref) {
    e.reference = refBlock(o.ref);
    const gsrc = { id: 'movement-reference', title: `${o.ref[2]}, ${/animated-gifs/.test(o.ref[1]) ? 'animated GIF' : 'video'} (movement reference)`, url: o.ref[1] };
    const i = e.sources.findIndex((s) => s.id === 'movement-reference'); if (i >= 0) e.sources[i] = gsrc; else e.sources.unshift(gsrc);
  }
  for (const k of ['bodyPart', 'secondaryBodyParts', 'equipment', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide', 'type']) if (o[k] !== undefined) e[k] = o[k];
  if (o.cues) o.cues.forEach((t, i) => { if (t && e.cues[i]) e.cues[i].text = t; });
  if (o.mistakes) e.mistakes = o.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (o.renameKin) for (const [a, b] of o.renameKin) { const k = e.kinematics.find((x) => x.measure === a); if (k) k.measure = b; }
  if (o.kin) for (const [measure, norm] of o.kin) { const k = e.kinematics.find((x) => x.measure === measure); if (k) k.norm = norm; else e.kinematics.push({ measure, setup: '', peak: '', norm, sources: [] }); }
  if (o.dropKin) e.kinematics = e.kinematics.filter((k) => !o.dropKin.includes(k.measure));
  if (o.safety) Object.assign(e.safety, o.safety);
  if (o.breathing) e.breathing = { pattern: o.breathing[0], cadence: o.breathing[1] };
  if (o.rx) e.prescription = { sets: o.rx[0], reps: o.rx[1], tempo: o.rx[2], frequency: o.rx[3], progression: o.rx[4] };
  if (o.muscles) { e.muscles = {}; for (const c of Object.keys(o.muscles)) e.muscles[c] = G.mus(o.muscles[c]); m.activation = G.activation(e.muscles, m.timeline.phases.map((p, i) => ({ start: p.start, end: p.end, e: (o.effort || [])[i] ?? 0.6 }))); }
  if (o.notes) { e.muscleNotes = {}; for (const [k, v] of Object.entries(o.notes)) for (const mm of G.mus([k])) e.muscleNotes[mm] = v; }
  if (o.phaseLabels) o.phaseLabels.forEach((t, i) => { if (t && m.timeline.phases[i]) m.timeline.phases[i].label = t; });
  if (o.camera) m.camera.default = o.camera;
  if (o.cameraPresets) Object.assign(m.camera.presets, o.cameraPresets);
  if (o.guides) m.guides = o.guides;
  if (o.checks) Object.assign(m.checks, o.checks);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${id}: section symbol`);
  fs.writeFileSync(path.join(META, `${id}.json`), txt);
  return m;
}
module.exports = { gv, cloneMeta, refBlock };

// One-arm standing band fly (copy of b6-10 flyModule with the left arm on the hip, one band on the right upright and the
// trunk braced against the one-sided pull). opt as flyModule plus d1 (end direction, may cross the midline).
function singleFly(meta, opt) {
  const L = require('../lib');
  const { V, r1, clone } = L;
  const H = require('./hips');
  const F = require('./b3-shoulders');
  const EQ = require('./equip');
  const B5 = require('./b5-bandpush');
  const G = require('./b6-10');
  const S2 = require('./b4-shoulders2');
  const st = B5.staggered({ front: 24, back: 22, stance: 13, knee: 10 });
  const base = clone(st.pose);
  base.root.rot = { pitch: -(opt.lean || 0) };
  let based = F.plantLegs(base, st.contacts);
  based.ch.neck_c7 = { rot: 0, flex: 0 }; based.ch.head_c1 = { rot: 0, flex: 2 + (opt.lean || 0) * 0.5 };
  based = S2.leftOnHip(based);
  const FLEX = opt.flex ?? 20;
  const slerp = require('./b5-bandpull').slerp;
  const dirAt = (f) => slerp(opt.d0, opt.d1, G.ease(f));
  const spec = (f) => ({
    sc: { protract: r1(-6 + 16 * G.ease(f)), elevate: 0 },
    at: (S) => {
      const d = dirAt(f), wrist = V.add(S, V.scale(d, L.reach(FLEX)));
      const hint = V.norm(G.lerp(opt.hint0, opt.hint1, G.ease(f)));
      const tg = V.sub(dirAt(Math.min(1, f + 0.02)), dirAt(Math.max(0, f - 0.02))), tan = V.norm(V.sub(tg, V.scale(d, V.dot(tg, d))));
      return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: tan, wPalm: 2, guess: { plane: 0, elev: 85, axial: 0, flex: FLEX, pron: 90 } };
    },
  });
  const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const { poses: keys, err } = G.armPath(based, st.contacts, spec, FS, { mirror: false });
  const { poses, keyframes } = G.repKeys(meta, keys, FS);
  const ex = H.module_(meta, st.contacts, poses, keyframes);
  const S0 = L.fk(poses.k0, st.contacts).shoulder_r.p;
  const RX = opt.rackX ?? -50, RW = opt.rackW ?? 150, AY = r1(opt.anchorY ?? S0[1] + (opt.anchorDY || 0));
  const rk = EQ.rack({ x: RX, width: RW, hookY: AY > 160 ? 120 : 160, facing: 1 });
  ex.props = [rk.prop, ...B5.bandProps({ anchor: [RX + 4, AY, RW / 2], sides: ['r'], color: B5.COLOR.medium })];
  const rep = G.bandCheck(meta.exercise.id, ex, { minLine: 1 });
  const N = FS.length - 1, Wb = L.fk(poses.k0, st.contacts), Wt = L.fk(poses[`k${N}`], st.contacts), set = G.setter(ex);
  const info = { Wb, Wt, S0, AY, RX, RW, rep, err, poses };
  set('Elbow flexion', 'setup', `${G.d0(G.elbowAng(Wb))}, held`); set('Elbow flexion', 'peak', `${G.d0(G.elbowAng(Wt))} (unchanged)`);
  set('Band', 'setup', `Looped round the right rack upright ${-RX} cm behind, ${AY} cm up; strand ${rep.strand[0]} cm`);
  set('Band', 'peak', `Strand ${rep.strand[1]} cm with the hand at the midline; at least ${r1(rep.line.d)} cm from the body`);
  set('Stance', 'setup', `Staggered: right foot 24 cm forward, left 22 cm back, knees soft, left hand on the hip`); set('Stance', 'peak', 'Unchanged (trunk square, no twist)');
  set('Tempo', 'setup', 'Pause 0.6 s open'); set('Tempo', 'peak', '1.1 s in, 0.4 s squeeze, 1.8 s out, 0.4 s pause');
  if (opt.rows) opt.rows(set, info);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
  return { ex, rep, info };
}
module.exports.singleFly = singleFly;
