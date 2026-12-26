// Plank Pike to Climber. High
// plank on a mat: hands under the shoulders (planted), body in one line on the balls of the feet (planted). Pike: lift the
// hips high with straight legs and arms, head between the arms, then lower back to the plank; mountain climber: drive the
// right knee toward the chest and set the foot back. Pike again, then the left knee. Built from
// author-plank-leg-lift-mountain-climber.js (b7-37 highPlank; climber leg keys and body lift as there). Pike keys: root
// x, y, pitch and hip flexion solved so the arms keep their length to the planted hands and both legs stay straight to the
// planted feet, with the pelvis raised step by step.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b6-20');
const K = require('./families/b7-37');
const M = require('./families/b8-26');
const meta = M.metaFrom('plank-leg-lift-mountain-climber', {
  id: 'plank-pike-to-climber', name: 'Plank Pike to Climber', url: '',
  breathing: { pattern: 'Breathe out as the hips pike up and on each knee drive, in as you return to the plank.', cadence: 'About 1.8 s per pike, 1.4 s per knee drive' },
  rx: { reps: '6-10 pike-and-climber rounds', tempo: 'Controlled: pike 0.9 s up and down, knee drive 1.4 s', progression: 'Faster tempo, then cross-body knee drives' },
  aliases: ['Pike to mountain climber', 'Plank pike and knee drive', 'Pike climber combo'],
  bodyPart: 'Waist (abdominals)', mechanics: 'Compound (dynamic plank)',
  muscles: { target: ['core', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['obliques_r', 'obliques_l', 'ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l', 'quads_r', 'quads_l'], stabilizer: ['triceps_r', 'triceps_l', 'pec_r', 'pec_l', 'glute_max_r', 'glute_max_l', 'lats_r', 'lats_l'], lengthened: ['hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'] },
  notes: { core: 'Flexes the trunk into the pike and holds the plank line.', hip_flexors_r: 'Pull the hips into the pike and drive the knee in.', hip_flexors_l: 'Pull the hips into the pike and drive the knee in.', ant_deltoid_r: 'Push the floor away as the hips rise.', ant_deltoid_l: 'Push the floor away as the hips rise.', hamstrings_r: 'Lengthen in the pike.', hamstrings_l: 'Lengthen in the pike.' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, w: 0.5, cue: 'Hands under the shoulders, on the balls of the feet, body in one straight line.' },
    { id: 'pike', label: 'Pike up and back', end: 2.4, breath: 'exhale', w: 0.9, cue: 'Breathe out and lift the hips high with straight legs, head between the arms; then lower back to the plank.' },
    { id: 'right', label: 'Right knee drive', end: 3.8, breath: 'exhale', w: 1, cue: 'Drive the right knee toward the chest, then set the foot back on its spot.' },
    { id: 'pike2', label: 'Pike up and back', end: 5.6, breath: 'exhale', w: 0.9, cue: 'Pike again, hips high, then back to one straight line.' },
    { id: 'left', label: 'Left knee drive', end: 7.0, breath: 'exhale', w: 1, cue: 'Drive the left knee toward the chest and set it back.' },
    { id: 'reset', label: 'Plank', end: 7.4, w: 0.5, cue: 'Hold the plank and repeat.' },
  ],
  mistakes: [['Bending the knees in the pike', 'Keep the legs long; pike only as high as the hamstrings allow.'], ['Shoulders drifting behind the hands in the plank', 'Return the shoulders over the hands before each knee drive.'], ['Hips sagging after the pike', 'Brace and squeeze the glutes as you come back to the plank.'], ['Bouncing the foot', 'Set the foot down softly on its spot.']],
  kin: { 'Hip extension': ['Pike', 'Hips high, legs and arms straight, hips flexed about 60-90 degrees (clinical opinion)'], 'Hip flexion': ['Knee drive', 'Knee toward the chest, hip flexed about 90 degrees (clinical opinion)'] },
  safety: { regressions: ['Plank pike alone, then mountain climbers alone.'], progressions: ['Faster tempo.', 'Pike to cross-body climber.'] },
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
});

const HPk = K.highPlank();
const { plank0, contacts, HT } = HPk;
const W0 = L.fk(plank0, contacts);
const lineHip = plank0.ch.hip_r.flex;
const ARM = ['r', 'l'].map((s) => V.len(V.sub(W0[`shoulder_${s}`].p, HT[s])));
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const arms = (W) => ['r', 'l'].map((s, i) => (V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - ARM[i]) * 6);
// body with the hips raised dh cm (small pike while a knee drives in): shoulders keep their arm length, the supporting
// foot stays within reach
const bodyCache = {};
function bodyUp(s, dh) {
  const key = `${s}${dh}`; if (bodyCache[key]) return bodyCache[key];
  if (!dh) return plank0;
  const o = s === 'r' ? 'l' : 'r', seed = clone(plank0); seed.ik[`leg_${s}`].weight = 0;
  const P0y = W0.pelvis.p[1];
  const b = K.bodySolve(seed, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => [(W.pelvis.p[1] - P0y - dh) * 2], (W) => [Math.max(0, V.len(V.sub(W[`hip_${o}`].p, HPk.AT[o])) - LEGLEN + 1.5) * 6], (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.2]], contacts).pose;
  let f = K.fitArmLim(K.fitArmLim(b, 'r', contacts), 'l', contacts); delete f.__fitCost;
  return (bodyCache[key] = f);
}
function leg(s, hip, knee, dorsi, w = 0, dh = 0) {
  const base = bodyUp(s, dh);
  const q = clone(base), h0 = plank0.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(hip), abd: r1(h0.abd || 0), rot: r1(h0.rot || 0) }; q.ch[`knee_${s}`] = { flex: r1(knee) }; q.ch[`ankle_${s}`] = { dorsi: r1(dorsi) };
  q.ik = clone(base.ik); q.ik[`leg_${s}`].weight = w; return q;
}
const k0 = plank0.ch.knee_r.flex, a0 = plank0.ch.ankle_r.dorsi;
const KD = +(process.env.KD || 92), KK = +(process.env.KK || 120), DH = +(process.env.DH || 9);
const side = (s) => ({
  peel: leg(s, lineHip - 3, k0 + 6, a0 - 4), lift: leg(s, lineHip - 12, 4, -25), hold: leg(s, lineHip - 13, 4, -26),
  swing: leg(s, lineHip + 25, 75, -20, 0, DH * 0.4), drive: leg(s, KD, KK, -18, 0, DH), driveH: leg(s, KD + 2, KK + 2, -18, 0, DH), back: leg(s, lineHip + 25, 80, -10, 0, DH * 0.4), touch: leg(s, lineHip + 2, k0 + 8, a0 - 2),
});
// pike: pelvis raised dh (cm); arms keep their length to the hands, both legs straight to the feet
const D0 = { r: V.len(V.sub(W0.hip_r.p, HPk.AT.r)), l: V.len(V.sub(W0.hip_l.p, HPk.AT.l)) };
const PIKE = +(process.env.PIKE || 27);
const pikeCache = {};
function pikeAt(f) {
  if (!f) return plank0;
  const k = f.toFixed(3); if (pikeCache[k]) return pikeCache[k];
  const P0y = W0.pelvis.p[1], prev = pikeCache[Object.keys(pikeCache).pop()] || plank0;
  const b = K.bodySolve(clone(prev), ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex'], [arms, (W) => [(W.pelvis.p[1] - P0y - PIKE * f) * 2],
    (W) => ['r', 'l'].map((s) => (V.len(V.sub(W[`hip_${s}`].p, HPk.AT[s])) - D0[s]) * 5), (W, q) => [(q.ch.hip_r.flex - q.ch.hip_l.flex) * 0.5],
    (W) => [(W.shoulder_r.p[0] - HT.r[0] + 10 * f) * 0.3]], contacts).pose;
  b.ch.neck_c7 = { rot: 0, flex: r1(plank0.ch.neck_c7.flex + 14 * f) }; b.ch.head_c1 = { rot: 0, flex: r1((plank0.ch.head_c1 ? plank0.ch.head_c1.flex : 0) + 10 * f) };
  let out = K.fitArmLim(K.fitArmLim(b, 'r', contacts), 'l', contacts); delete out.__fitCost;
  return (pikeCache[k] = out);
}
const PF = [0.15, 0.4, 0.7, 1, 1.03].map((f) => pikeAt(f));
const R = side('r'), Lf = side('l'), poses = { plank: plank0, p1: PF[0], p2: PF[1], p3: PF[2], pTop: PF[3], pHold: PF[4] };
for (const [n, p] of Object.entries(R)) poses[`r_${n}`] = p;
for (const [n, p] of Object.entries(Lf)) poses[`l_${n}`] = p;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seq = (s, ph) => { const a = ph.start, d = ph.end - ph.start; return [['peel', 0.05], ['lift', 0.2], ['hold', 0.3], ['swing', 0.5], ['drive', 0.66], ['driveH', 0.74], ['back', 0.86], ['touch', 0.95]].map(([n, f]) => [`${s}_${n}`, a + d * f]).concat([['plank', ph.end]]); };
const pk = (ph) => { const a = ph.start, d = ph.end - ph.start; return [['p1', 0.1], ['p2', 0.2], ['p3', 0.3], ['pTop', 0.42], ['pHold', 0.5], ['pTop', 0.58], ['p3', 0.7], ['p2', 0.8], ['p1', 0.9], ['plank', 1]].map(([n, f]) => [n, a + d * f]); };
const keyframes = K.keysFrom([['plank', 0], ['plank', T.pike.start], ...pk(T.pike), ...seq('r', T.right), ...pk(T.pike2), ...seq('l', T.left), ['plank', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
let footMin = 1e9, bodyGap = 1e9;
const LEG = (s) => [`thigh_${s}`, `shank_${s}`, `calf_${s}`, `foot_${s}`, `quad_${s}`], BODY = ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l'];
const Wp = L.fk(PF[3], contacts), setK = require('./families/hips').setKin(ex);
setK('Pike', 'setup', `Plank (hip ${Math.round(lineHip)}°)`); setK('Pike', 'peak', `Hips ${r1(Wp.pelvis.p[1] - W0.pelvis.p[1])} cm higher, hip flexion ${Math.round(PF[3].ch.hip_r.flex)}°`);
setK('Knee drive', 'setup', 'Feet on the mat'); setK('Knee drive', 'peak', `Hip flexion ${KD}°, knee ${KK}°`);
setK('Pelvis', 'setup', 'Level, in line'); setK('Pelvis', 'peak', `Rises ${DH} cm while the knee drives in`);
setK('Tempo', 'setup', '0.6 s plank'); setK('Tempo', 'peak', '1.8 s pike up and down, 1.4 s knee drive per side');
K.finish('plank-pike-to-climber', ex, { fns: { probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999) { footMin = Math.min(footMin, C.minOf(W, [`foot_${s}`, `shank_${s}`])); bodyGap = Math.min(bodyGap, F.shapeGap(W, LEG(s), BODY.filter((x) => L.rig.shapes.some((y) => y.id === x))).d); } return 0; } },
  extra: () => [footMin < -0.3 && `moving foot below the mat ${footMin.toFixed(1)}`, bodyGap < -0.5 && `knee into the body ${bodyGap.toFixed(1)}`] });
console.log('  footMin', footMin.toFixed(1), 'bodyGap', bodyGap.toFixed(1), 'lineHip', lineHip);
if (process.env.DBG) for (const n of Object.keys(R)) { const W = L.fk(poses[`r_${n}`], contacts); console.log(n, r1(C.minOf(W, ['foot_r', 'shank_r', 'calf_r'])), r1(F.shapeGap(W, LEG('r'), ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l']).d)); }
