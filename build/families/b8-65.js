// Batch 8, package b8-65: small helpers shared by the b8-65 authors. Built on the existing families without changing them.
//  - meta(o): build/meta/<id>.json through b7-25 spec() (g3-meta build), with the movement reference product number taken from
//    either a /videos/ or an /animated-gifs/ URL, and the "page not readable" listing note.
//  - kfs(list): [[t, pose], ...] -> keyframes.
//  - mirror(p): left-right mirror of a pose (core-b mirror).
const S = require('./b7-25');
const CB = require('./core-b');

function meta(o) {
  const num = (o.url.match(/(?:videos|animated-gifs)\/(\d+)-/) || [])[1];
  const m = S.spec(Object.assign({ ref: [num, o.url, o.name, false] }, o));
  if (/animated-gifs/.test(o.url)) {

    require('fs').writeFileSync(require('path').join(__dirname, '../meta', `${o.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  }
  return m;
}
const kfs = (list) => list.map(([t, pose]) => ({ t: +(+t).toFixed(3), pose }));
const mirror = (p) => { const q = CB.mirror(p); delete q.__e; return q; };
module.exports = { meta, kfs, mirror };

/* ---------------- seated pull-up on a low bar ---------------- */
// Sitting on the floor under a low pull-up bar (EQ.pullupBar at barH), knees bent with the heels on the floor in front,
// overhand grip. The pull lifts the hips off the floor: the body rises and leans back a little as the chest comes to the
// bar, the heels stay on their floor points (the feet pivot toes-up on the heels). Hands planted on the bar (b6-15 hang;
// each key: root height from the elbow angle, moved back until the head clears the bar). Legs are fitted FK (no leg
// contacts): ankle at its floor point, foot pitched toes-up as far as the ankle needs, then lifted so the heel just rests on
// the floor. barH is chosen so the buttocks rest on the floor in the bottom key.
const L = require('../lib');
const { V, r1, clone } = L;
const H = require('./hips');
const B = require('./b6-15');
function seatedPull({ GZ = 26, TILT = 6, XA = 60, AZ = 13, keysOver = {} } = {}) {
  const rot = B.GRIPS.over(TILT), pole = { r: [0.15, -0.25, 1], l: [0.15, -0.25, -1] };
  const K = {
    bottom: { flex: 12, sc: { protract: 4, elevate: 24 }, pitch: 2, spine: [2, 2, 0], neck: [0, 0], legs: B.legs(80, 70, 0), x: -6 },
    scap: { flex: 14, sc: { protract: 0, elevate: 8 }, pitch: 3, spine: [0, 0, -2], neck: [-2, -2], legs: B.legs(78, 66, 0), x: -6 },
    m1: { flex: 55, sc: { protract: -6, elevate: 2 }, pitch: 8, spine: [-2, -3, -3], neck: [-3, -3], legs: B.legs(60, 40, 0), x: -4 },
    m2: { flex: 90, sc: { protract: -12, elevate: -2 }, pitch: 14, spine: [-2, -4, -5], neck: [-4, -4], legs: B.legs(40, 25, 0), x: -2 },
    top: { flex: 118, sc: { protract: -16, elevate: -8 }, pitch: 20, spine: [-2, -5, -6], neck: [-4, -4], legs: B.legs(25, 15, 0), x: 0 },
  };
  for (const [n, o] of Object.entries(keysOver)) Object.assign(K[n], o);
  for (const n of ['m1', 'm2', 'top']) K[n].clear = { dir: [-0.5, 0], min: 2.5, skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/ };
  const make = (barH) => B.hang({ barH, grip: { r: [0, GZ], l: [0, -GZ] }, rot, pole, plane: [20, 0], width: 120 });
  // b6-15 rootY without its 40 cm floor (the seated pelvis is lower): root height that gives the right elbow angle
  const rootY = (Hh, k, x) => { let a = -20, b = 220; for (let i = 0; i < 40; i++) { const y = (a + b) / 2, W = L.fk(Hh.bodyPose(k, x, y)), S = W.shoulder_r.p; if (S[1] < Hh.WT.r[1] && V.len(V.sub(S, Hh.WT.r)) > L.reach(k.flex)) a = y; else b = y; } return r1((a + b) / 2 * 10) / 10; };
  const TR = /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/;
  function solveKey(Hh, k) {
    let x = k.x;
    if (k.clear) for (let i = 0; i < 80; i++) { const W = L.fk(Hh.bodyPose(k, x, rootY(Hh, k, x))); if (Hh.barClear(W, TR).d >= k.clear.min) break; x += k.clear.dir[0]; }
    let p = Hh.bodyPose(k, x, rootY(Hh, k, x));
    const W0 = L.fk(p);
    p.ik = { arm_r: { target: Hh.WT.r, weight: 1 }, arm_l: { target: Hh.WT.l, weight: 1 } };
    for (const s of ['r', 'l']) {
      const c = Hh.contacts.find((cc) => cc.id === `arm_${s}`), fl = L.flexFor(V.len(V.sub(W0[`shoulder_${s}`].p, Hh.WT[s])));
      p = H.fitArm(p, s, c, Hh.WT[s], [0, 20].map((pl) => ({ [`shoulder_${s}`]: { plane: pl, elev: 180 - fl * 0.8, axial: 0 }, [`elbow_${s}`]: { flex: fl } }))); delete p.__cost;
    }
    return p;
  }
  const glute = (barH) => { const Hh = make(barH), k = K.bottom, W = L.fk(Hh.bodyPose(k, k.x, rootY(Hh, k, k.x))); return Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'buttock_l')); };
  let a = 80, b = 170; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (glute(m) > 0.4) b = m; else a = m; }
  const barH = r1((a + b) / 2);
  const Hh = make(barH);
  const AT = { r: [XA, L.ANKLE_H, AZ], l: [XA, L.ANKLE_H, -AZ] };
  const footMin = (W, s) => H.bottomOf(W, `foot_${s}`);
  function legs(p) {
    for (const s of ['r', 'l']) {
      const c = H.legC(s, { pole: [0.5, 1, s === 'r' ? 0.15 : -0.15] });
      let best = null;
      for (let pitch = 0; pitch >= -70; pitch -= 5) {
        const rotQ = L.footRot ? Q_.mul(L.footRot(0), Q_.axis([0, 0, 1], -pitch)) : null;
        const c2 = Object.assign({}, c, { handRot: rotQ.map((v) => +v.toFixed(6)) });
        let tgt = AT[s].slice(), q = null;
        for (let it = 0; it < 3; it++) { q = H.fitLeg(p, s, c2, tgt); delete q.__cost; const fm = footMin(L.fk(q), s); tgt = [tgt[0], tgt[1] - fm + 0.2, tgt[2]]; }
        const d = q.ch[`ankle_${s}`].dorsi;
        best = q;
        if (d <= 26) break;
      }
      p = best;
    }
    return p;
  }
  const poses = {};
  for (const [n, k] of Object.entries(K)) { poses[n] = legs(solveKey(Hh, k)); poses[n].ik = { arm_r: { target: Hh.WT.r, weight: 1 }, arm_l: { target: Hh.WT.l, weight: 1 } }; }
  for (const p of Object.values(poses)) for (const j of Object.keys(p.ch)) for (const c in p.ch[j]) p.ch[j][c] = r1(p.ch[j][c]);
  return { Hh, K, poses, barH, AT };
}
const Q_ = L.Q;
module.exports.seatedPull = seatedPull;

// Author body for the seated pull-up variants: meta spec o (see meta()), seatedPull options sp, label for the logs.
function seatedAuthor(o, sp) {
  const X = require('./b6-14');
  const m = meta(Object.assign({
    bodyPart: 'Back', secondary: ['Upper Arms', 'Shoulders'], equipment: ['Pull-up bar (low, about 116 cm)'], difficulty: 'Beginner', mechanics: 'Compound (vertical pull, feet supported)', plane: 'Frontal', camera: 'threeQuarter',
    muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*', 'brachialis*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'triceps*'] },
    notes: { lats: 'Main mover: pull the body up toward the bar.', rhomboids_midtrap: 'Pull the shoulder blades together and down.', biceps: 'Bend the elbows.', post_deltoid: 'Help draw the arms down and back.', forearm_flexors: 'Hold the bar.', brachialis: 'Bends the elbow with the biceps.', core: 'Keeps the trunk firm as the hips leave the floor.', glute_max: 'Helps lift and hold the hips.', hamstrings: 'Press the heels into the floor.' },
    kin: [['Elbow flexion', 'From nearly straight arms to about 120 degrees with the chin close to the bar (clinical opinion)'], ['Grip width', o.gripNorm || 'Overhand, a little wider than the shoulders (clinical opinion)'], ['Hips', 'Lift off the floor during the pull; heels stay down (clinical opinion)'], ['Tempo', 'About 1.4 s up, 2 s down (clinical opinion)']],
    sources: [], planted: ['arm_r', 'arm_l'], measure: 'rootTravel',
    breathing: ['Exhale as you pull up, inhale as you lower.', 'About 4.5 s per rep'],
    rx: ['3', '8-12', '1.4-0.4-2-0.3', '2 times a week', 'Straighter legs (heels farther out), then the inverted row and the band-assisted pull-up'],
    phases: [
      ['setup', 'Seated hang', 0, 0.6, 'natural', 0.3, 'Sit under a low bar, knees bent and heels on the floor, arms straight overhead holding the bar.'],
      ['set', 'Set the shoulders', 0.6, 0.9, 'natural', 0.5, 'Pull the shoulders down away from the ears.'],
      ['pull', 'Pull up', 0.9, 2.0, 'exhale', 0.95, 'Drive the elbows down and pull the chest toward the bar; the hips lift off the floor.'],
      ['hold', 'Top', 2.0, 2.4, 'hold', 1, 'Chin near the bar, shoulder blades squeezed, heels down.'],
      ['lower', 'Lower', 2.4, 4.2, 'inhale', 0.65, 'Lower slowly until you sit back down with straight arms.'],
      ['reset', 'Seated', 4.2, 4.5, 'natural', 0.3, 'Sit; go again.'],
    ],
    mistakes: [['Pushing up with the legs', 'Let the arms and back do the work; the feet only steady you.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Dropping back down', 'Lower under control until you sit.'], ['Half reps', 'Straighten the arms fully at the bottom.']],
    safety: { regressions: ['Use the legs a little more.', 'Higher bar (smaller range).'], progressions: ['Heels farther out with straighter legs.', 'Band-assisted or full pull-up.'] },
  }, o));
  const r = seatedPull(sp);
  const keyframes = kfs([[0, 'bottom'], [0.6, 'bottom'], [0.9, 'scap'], [1.3, 'm1'], [1.65, 'm2'], [2.0, 'top'], [2.4, 'top'], [2.9, 'm2'], [3.45, 'm1'], [3.95, 'scap'], [4.2, 'bottom'], [4.5, 'bottom']]);
  m.equipment = [`Pull-up bar (low, about ${Math.round(r.barH)} cm)`];
  const ex = H.module_(m, r.Hh.contacts, r.poses, keyframes);
  ex.exercise.equipment = [`Pull-up bar (low, about ${Math.round(r.barH)} cm)`, 'Exercise mat (optional)'];
  const PB = clone(r.Hh.PB.prop); ex.props = [PB];
  r.Hh.pin(ex);
  const pk = X.fitMeasure(ex, 'rootTravel');
  const rep = B.hangCheck(ex, r.Hh);
  const Wb = L.fk(r.poses.bottom, r.Hh.contacts), Wt = L.fk(r.poses.top, r.Hh.contacts);
  const shW = V.len(V.sub(Wb.shoulder_r.p, Wb.shoulder_l.p)), GZ = sp.GZ;
  const set = H.setKin(ex);
  set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wb))}° seated`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wt))}° at the top, chin ${Math.abs(r1(H.bottomOf(Wt, 'jaw') - r.barH))} cm below the bar`);
  set('Grip width', 'setup', `Overhand, grip points ${2 * GZ} cm apart (shoulder joints ${Math.round(shW)} cm): about ${Math.round(100 * 2 * GZ / shW)}% of shoulder width`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
  set('Hips', 'setup', `Buttocks on the floor, heels ${Math.round(r.AT.r[0] - Wb.pelvis.p[0])} cm in front of the pelvis, knees ≈${Math.round(r.poses.bottom.ch.knee_r.flex)}°`); set('Hips', 'peak', `Hips ${Math.round(Math.min(H.bottomOf(Wt, 'buttock_r'), H.bottomOf(Wt, 'buttock_l')))} cm off the floor, body leaning back ${r.poses.top.root.rot.pitch}°, knees ≈${Math.round(r.poses.top.ch.knee_r.flex)}°`);
  set('Tempo', 'setup', 'Seated 0.6 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 1.8 s down');
  console.log(`${m.exercise.name}: wrote ${L.write(ex)} barH ${r.barH}\n  rootTravel ${pk.toFixed(1)} ${JSON.stringify(rep)}`);
  B.hangGate(rep, { minBar: 0.5, minFloor: -0.5 });
  return ex;
}
module.exports.seatedAuthor = seatedAuthor;

/* ---------------- bodyweight squat variants (b8-65-squat.js: squat.js with staggered feet) ---------------- */
// o: meta spec (merged over squat defaults); cfg: squat author cfg; wall: { flex, drop } puts both palms on a wall in front
// (hips.js wallHand contacts, arms fitted per pose as in author-narrow-lunge-with-wall-supported.js).
function squatAuthor(o, cfg, wall) {
  const SQ = require('./b8-65-squat');
  const X = require('./b6-14');
  const phases = [
    ['setup', o.setupLabel || 'Stand tall', 0, 0.8, 'natural', 0.12, o.setupCue],
    ['lower', 'Sit down', 0.8, 2.8, 'inhale', 0.7, o.lowerCue || 'Sit the hips back and down, knees over the toes, chest up.'],
    ['bottom', 'Bottom', 2.8, 3.2, 'hold', 0.8, o.bottomCue || 'Pause with the whole foot down.'],
    ['rise', 'Stand up', 3.2, 4.4, 'exhale', 1, 'Drive through the feet to stand tall.'],
    ['reset', 'Reset', 4.4, 6.0, 'natural', 0.12, 'Stand tall; repeat.'],
  ];
  const m = meta(Object.assign({
    bodyPart: 'Thighs', secondary: ['Hips'], equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (squat)', plane: 'Sagittal', camera: 'threeQuarter',
    muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['spinal_extensors*', 'core', 'glute_med*'] },
    notes: { quads: 'Knee extensors lower and raise the body.', glute_max: 'Hip extensors drive the rise.', adductors: 'Adductor magnus helps extend the hip.', hamstrings: 'Steady the knee.', calves: 'Steady the shins over the feet.', spinal_extensors: 'Keep the back flat.', core: 'Keeps the trunk braced.', glute_med: 'Keeps the knees in line with the toes.' },
    kin: [['Stance', o.stanceNorm], ['Knee flexion', 'About 90-115 degrees at the bottom (clinical opinion)'], ['Hip flexion', 'Hips sit back and down (clinical opinion)'], ['Trunk inclination', 'Forward lean that keeps the trunk roughly parallel to the shins (clinical opinion)'], ['Tempo', 'About 2 s down, 1.2 s up (clinical opinion)']],
    sources: [], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
    breathing: ['Inhale as you lower, exhale as you stand.', 'About 2 s down, short pause, 1.2 s up'], phases,
  }, o));
  const res = SQ.author(Object.assign({
    depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 }, settle: 0.3, lead: 1.5,
    keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
      { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
  }, cfg), m);
  const ex = res.ex, r = res.report;
  ex.props = clone(m.props || []);
  let face = null;
  if (wall) {
    const arms = [H.wallHand('r'), H.wallHand('l')];
    ex.contacts = res.contacts.concat(arms);
    const Wm = L.fk(ex.poses.l50, res.contacts);
    const HAND = H.wallHandTargets(Wm.shoulder_r.p, { flex: wall.flex ?? 55, drop: wall.drop ?? 8 });
    for (const k of Object.keys(ex.poses)) {
      let q = ex.poses[k]; q.ch.sc_r = { protract: 6, elevate: 2 }; q.ch.sc_l = { protract: 6, elevate: 2 };
      for (const c of arms) { const sd = c.id.slice(-1); q = H.fitArm(q, sd, c, HAND[sd], H.WALL_ARM_GUESS(sd)); delete q.__cost; q.ik[c.id] = { target: HAND[sd].slice(), weight: 1 }; }
      ex.poses[k] = q;
    }
    face = Math.max(...Object.values(ex.poses).map((p) => H.wallFaceX(p, ex.contacts)));
    ex.props.push({ id: 'wall', kind: 'wall', center: [r1(face + 5), 0, 0], size: [10, 220, 180] });
    ex.checks.plantedContacts = ['leg_r', 'leg_l', 'arm_r', 'arm_l'];
    ex.exercise.equipment = ['Body weight', 'Wall'];
  }
  X.fitMeasure(ex, 'kneeFlexion');
  const rep = H.loopReport(ex, { planted: ex.checks.plantedContacts });
  const Wt = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
  const set = H.setKin(ex);
  set('Stance', 'setup', o.stanceText); set('Stance', 'peak', 'Unchanged (feet planted)');
  set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}° (right), ≈${Math.round(H.kneeOf(Wb, 'l'))}° (left)`);
  set('Hip flexion', 'setup', `≈${Math.round(ex.poses.stand.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(ex.poses.bottom.ch.hip_r.flex)}° (joint channel)`);
  set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
  set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
  console.log(`${m.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} measure ${JSON.stringify(ex.checks.measure)} face ${face}`);
  X.finishChecks(ex, o.id, { slide: rep.slide, floor: rep.floor });
  return ex;
}
module.exports.squatAuthor = squatAuthor;
