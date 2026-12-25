// March Sit (wall): wall sit with
// the back flat on the wall, feet hip width about a thigh length out, knees at about 90 degrees. Holding the sit, march:
// lift the right foot a few centimetres off the floor by raising the knee (thigh rising above level, shin kept vertical),
// hold briefly, set it down, then the left. The pelvis stays put on the wall; the standing foot stays planted. Both sides in
// one loop (bilateral clip). Built like author-alternate-leg-kick-sit-against-wall.js (b7-32 squatKey, single family).
const M = require('./families/b7-32');
const { L } = M;
const { r1, clone } = L;
const { makeSingle } = require('./families/single');
const P = require('./families/b8-64');
const ID = 'march-sit-wall';
const meta = P.derive('alternate-leg-kick-sit-against-wall', ID, {
  url: '', name: 'March Sit (wall)',
  aliases: ['Wall sit march', 'Marching wall sit', 'Wall sit with alternating knee lifts'],
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'hip_flexors*'], stabilizer: ['core', 'adductors*', 'calves*', 'glute_med*'] },
  cueText: { c1: 'Back flat on the wall, knees about 90 degrees, feet hip width.', c2: 'Raise the right knee to lift the foot a few centimetres off the floor, hold, set it down softly.', c3: 'Both feet down; keep the back on the wall.', c4: 'Same with the left knee.', c5: 'Both feet down; keep marching, alternating.' },
  labels: { kickR: 'Right knee lift', kickL: 'Left knee lift' },
  mistakes: [{ id: 'm1', mistake: 'Hips sliding up the wall when the foot lifts', fix: 'Keep the pelvis at the same height.' }, { id: 'm2', mistake: 'Leaning away from the wall or to one side', fix: 'Keep the shoulders and hips on the wall and level.' }, { id: 'm3', mistake: 'Stamping the foot down', fix: 'Set it down softly.' }, { id: 'm4', mistake: 'Standing knee caving in', fix: 'Keep it over the toes.' }],
  kinNorm: { Kick: 'Knee raised so the foot clears the floor by a few centimetres, shin about vertical (clinical opinion)', Tempo: 'About 0.7 s up, 0.5 s hold, 0.7 s down per leg (clinical opinion)' },
  safety: { modify: ['Knee pain: sit higher (knees about 60 degrees).'], regressions: ['Wall sit without the march.', 'Seated march.'], progressions: ['Longer holds with the foot up.', 'Lower sit.', 'Light ankle weights.'] },
});
const F = makeSingle({ toe: 8, half: 10 });
const THIGH = 40.6, FX = r1(THIGH + 1);
const armsSide = (p) => { const q = clone(p); for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`] = { plane: 0, elev: 14, axial: 0 }; q.ch[`elbow_${s}`] = { flex: 12 }; q.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } return q; };
const sit = M.squatKey(F, { knee: 90, heel: 0, pitch: 0, x: 0, feetX: FX, arms: armsSide, half: 10 });
const base = { root: sit.root.pos.slice(), pitch: 0, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FX, z: 10 }, l: { c: 'flat', x: FX, z: -10 } }, arms: armsSide };
const other = (s) => (s === 'r' ? 'l' : 'r');
// march: the thigh rises `up` degrees above level, the shin stays vertical, the foot stays flat (lifted off the floor)
function marchKey(s, up) {
  const sp = clone(base);
  const W = F.fk(F.build(sp)), hip = W[`hip_${s}`].p, D = Math.PI / 180;
  const kneeP = [hip[0] + THIGH * Math.cos(up * D), hip[1] + THIGH * Math.sin(up * D)];
  const ank = [kneeP[0], kneeP[1] - 42.9];
  sp.feet[s] = { c: 'flat', x: r1(ank[0]), z: s === 'r' ? 10 : -10, lift: r1(Math.max(0.6, ank[1] - F.ANK_FLAT)), w: 0, pitch: 3 };
  return F.pose(sp);
}
const UP = +(process.env.UP || 22);
const poses = { sit: F.pose(clone(base)) };
for (const s of ['r', 'l']) { poses[`${s}Off`] = marchKey(s, 1.5); poses[`${s}Mid`] = marchKey(s, UP * 0.55); poses[`${s}Up`] = marchKey(s, UP); poses[`${s}UpH`] = marchKey(s, UP + 1); }
const march = (s, t0) => [{ t: t0, pose: 'sit' }, { t: t0 + 0.2, pose: `${s}Off` }, { t: t0 + 0.5, pose: `${s}Mid` }, { t: t0 + 0.85, pose: `${s}Up` }, { t: t0 + 1.4, pose: `${s}UpH` }, { t: t0 + 1.8, pose: `${s}Mid` }, { t: t0 + 2.2, pose: `${s}Off` }, { t: t0 + 2.6, pose: 'sit' }];
const keyframes = [{ t: 0, pose: 'sit' }, ...march('r', 0.8), ...march('l', 4.0), { t: 7.2, pose: 'sit' }].map((k) => ({ t: +k.t.toFixed(2), pose: k.pose }));
const ex = M.module_(meta, F.contacts, poses, keyframes);
const back = Math.min(...Object.values(poses).map((p) => M.backX(F.fk(p))));
const wall = ex.props[0]; wall.center = [r1(back - 0.3 - wall.size[0] / 2), 0, 0];
P.setMeasure(ex, 'kneeFlexion', 4);
const rep = F.report(ex), Ws = F.fk(poses.sit), Wo = F.fk(poses.rUp);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° wall sit`); set('Knee flexion', 'peak', `Standing knee ≈${Math.round(F.kneeOf(Wo, 'l'))}° while the right foot is up`);
set('Kick', 'setup', 'Both feet down'); set('Kick', 'peak', `Right thigh ${UP}° above level, knee ≈${Math.round(F.kneeOf(Wo, 'r'))}°, foot ${r1(Wo.ankle_r.p[1] - L.ANKLE_H)} cm off the floor`);
set('Feet from the wall', 'setup', `Ankles ${r1(FX - back)} cm in front of the wall face`); set('Feet from the wall', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Sit 0.8 s'); set('Tempo', 'peak', 'Per leg: 0.85 s up, 0.55 s hold, 1.2 s down');
console.log(`March Sit (wall): wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
