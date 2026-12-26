// Weighted V-up Passes with Pad:
// lying long on a mat holding a small weighted pad overhead in both hands (just off the mat), legs
// straight and together. V-up: lift the arms, trunk and legs together, folding at the hips to balance on the buttocks,
// and bring the pad to the feet at the top (the pass), then lower both ends under control back to lying with the pad
// overhead. Note: a prop cannot change attachment inside one loop, so the pad stays in the hands and the pass is drawn
// as the pad meeting the feet at the top. V-up body keys from author-v-up.js (core-a lie, spine, setLegs, grounding);
// both hands solved onto the pad's ends every key (b7-16 armsBall). Pad drawn with the b7-33 soft-bag item
// (src/gear/b7-33-heavy.js, sandbag shape, sized as a pad). Bilateral.
const F8 = require('./families/b8-51');
const { L, R, V, r1, clone, H33, B7 } = F8;
const C = require('./families/core-a');
const ID = 'weighted-v-up-passes-with-pad';
const m = F8.meta({
  id: ID, name: 'Weighted V-up Passes with Pad', url: '',
  aliases: ['V-up pass with a weighted pad', 'Weighted V-up hand-to-feet pass', 'Pad pass V-up'],
  bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Hips (hip flexors)', 'Shoulders'], equipment: ['Weighted pad', 'Exercise mat'], difficulty: 'Advanced',
  mechanics: 'Compound (trunk and hip flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'Use a light pad you can control at arm length overhead; the load is user-chosen.',
  muscles: { target: ['rectus_abdominis', 'iliopsoas*'], synergist: ['obliques*', 'rectus_femoris*', 'ant_deltoid*'], stabilizer: ['core', 'quads*', 'lats*'] },
  notes: { rectus_abdominis: 'Curls the trunk up and holds the V (Escamilla 2006).', iliopsoas: 'Lifts the straight legs and the trunk at the hips (Andersson 1997).', ant_deltoid: 'Carries the pad from overhead to the feet.', quads: 'Keep the knees straight.' },
  breathing: ['Exhale as you fold up and pass, inhale as you lower.', 'About 1.2 s up, 0.5 s pass, 2 s down'],
  rx: ['2-4', '8-12 passes', 'Explosive up, slow down', '2-3 times a week', 'Heavier pad, or pass the pad between hands and feet each rep.'],
  phases: [['setup', 'Lie, pad overhead', 0, 0.8, 'natural', 0.1, 'Lie long on the mat, legs together, pad overhead in both hands.'],
    ['up', 'V-up', 0.8, 2.0, 'exhale', 1, 'Lift the arms, trunk and legs together and fold at the hips.'],
    ['pass', 'Pass to the feet', 2.0, 2.5, 'natural', 1, 'Balance on the buttocks and bring the pad to the feet.'],
    ['down', 'Lower', 2.5, 4.5, 'inhale', 0.4, 'Lower both ends under control, pad back overhead.'],
    ['reset', 'Reset', 4.5, 5.6, 'natural', 0.1, 'Lie long; repeat.']],
  mistakes: [['Bending the knees', 'Keep the legs straight, or bend them a little to regress.'], ['Throwing the arms', 'Lift with the abs; the arms carry the pad.'], ['Crashing down', 'Lower slowly, both ends together.'], ['Arching the low back as you lower', 'Brace and keep the low back down.']],
  kin: [['Trunk from the floor', 'About 50 degrees at the top (common coaching)', ['escamilla2006']], ['Legs from the floor', 'About 55-60 degrees at the top', ['andersson1997']], ['Pad', 'Overhead, then at the feet at the top', []], ['Tempo', 'Controlled lowering (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997', 'mcgill1998'],
  safety: { cautions: ['Low-back pain: bent-knee version or crunches instead.'], modify: ['Bend the knees (tuck-up).'], regressions: ['V-up without the pad.', 'Alternating single-leg V-up.'], progressions: ['Heavier pad.', 'Pass the pad to the feet and back each rep.'] },
  camera: 'side', planted: [], still: [], measure: 'hipFlexion',
});
const B = C.lie({ kneeFlex: 0 });
const lie = B.pose, P0 = B.P0, NECK0 = B.NECK;
const PAD = { len: 30, d: 14 }, GW = 30;
let gR = { plane: 85, elev: 165, axial: -90, elbow: 5, pron: 0, flex: 0, dev: 0 }, worst = 0;
const padArms = (p, Cc) => { const q = B7.armsBall(p, Cc, GW, { gR, cont: 0.08 }); worst = Math.max(worst, q.__err || 0); if (process.env.DBG) console.log('key err', (q.__err || 0).toFixed(2), Cc.map(r1)); delete q.__err; gR = B7.gOf(q, 'r'); return q; };
const midS = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const along = (p, a, reach = L.reach(8)) => { const W = L.fk(p), S = midS(W), d = [Math.cos(a * R.DEG), Math.sin(a * R.DEG), 0]; return V.add(S, V.scale(d, reach)); };
const Cof = (k, p) => { const W = L.fk(p); return k.feet ? V.add(V.lerp(W.hip_r.p, W.ankle_r.p, k.feet), [0, PAD.d / 2 + 14, -W.ankle_r.p[2]]) : along(p, k.ang); };
function body(k, k2 = null, f = 0) {
  let p = clone(lie);
  C.spine(p, lie, k.curl || {}); C.neck(p, k.neck ?? NECK0);
  const setP = (q, P) => { q.root.rot.pitch = r1(P); return q; };
  if (k.trunk != null) { let lo = 0, hi = P0 + 5; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; if (C.trunkFromFloor(L.fk(setP(clone(p), P))) > k.trunk) lo = P; else hi = P; } setP(p, (lo + hi) / 2); }
  p = C.setLegs(p, k.legs == null ? { heel: 0.2, knee: 2, dorsi: -20, abd: -3 } : { deg: k.legs, knee: 2, dorsi: -25, abd: -3 });
  const Cc = k2 && k.ang == null ? V.lerp(Cof(k.src, p), Cof(k2, p), f) : Cof(k, p);
  p = padArms(p, Cc);
  p.root.pos[1] = r1(p.root.pos[1] - L.shapeMinY(L.fk(p)).y + 0.15);
  return p;
}
const SP = {
  lie: { trunk: 0, legs: 0, curl: { l5: 0, t12: 0, t6: 0 }, neck: NECK0, ang: 162 },
  up1: { trunk: 12, legs: 16, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, ang: 140 },
  up2: { trunk: 32, legs: 38, curl: { l5: 6, t12: 13, t6: 10 }, neck: 24, ang: 90 },
  top: { trunk: 52, legs: 58, curl: { l5: 10, t12: 12, t6: 8 }, neck: 20, feet: 0.6 },
  topHold: { trunk: 53, legs: 59, curl: { l5: 10, t12: 12, t6: 8 }, neck: 20, feet: 0.62 },
  down1: { trunk: 32, legs: 36, curl: { l5: 7, t12: 13, t6: 10 }, neck: 23, ang: 85 },
  down2: { trunk: 12, legs: 14, curl: { l5: 3, t12: 10, t6: 9 }, neck: 24, ang: 135 },
};
const mixK = (a, b, f) => ({ trunk: a.trunk + (b.trunk - a.trunk) * f, legs: a.legs + (b.legs - a.legs) * f, curl: { l5: a.curl.l5 + (b.curl.l5 - a.curl.l5) * f, t12: a.curl.t12 + (b.curl.t12 - a.curl.t12) * f, t6: a.curl.t6 + (b.curl.t6 - a.curl.t6) * f }, neck: a.neck + (b.neck - a.neck) * f, src: a, ang: a.ang != null && b.ang != null ? a.ang + (b.ang - a.ang) * f : undefined });
const lieSpec = (k) => (k.trunk === 0 ? Object.assign({}, k, { trunk: null, legs: null }) : k);
const TL = [['lie', 0.8], ['up1', 1.3], ['up2', 1.7], ['top', 2.0], ['topHold', 2.5], ['down1', 3.3], ['down2', 4.0], ['lie', 4.6]];
const poses = { lie: body(lieSpec(SP.lie)) }, kf = [['lie', 0], ['lie', 0.8]];
for (let i = 1; i < TL.length; i++) {
  const [an, at] = TL[i - 1], [bn, bt] = TL[i], N = an === 'top' && bn === 'topHold' ? 1 : (bn === 'lie' || bn === 'top') ? 11 : 7;
  for (let j = 1; j < N; j++) { const f = F8.G.ease(j / N), nm = `${an}_${bn}_${j}`; poses[nm] = body(mixK(SP[an], SP[bn], f), SP[bn], f); kf.push([nm, +(at + (bt - at) * j / N).toFixed(3)]); }
  if (!poses[bn]) poses[bn] = body(SP[bn]);
  kf.push([bn, bt]);
}
kf.push(['lie', 5.6]);
const keyframes = kf.map(([pose, t]) => ({ t, pose }));
H33.clampLimits(poses);
const pad = H33.sandbagProp({ len: PAD.len, d: PAD.d, up: 0, back: 0 }); pad.id = 'pad'; pad.color = '#3a3f47';
const ex = H33.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }, pad] });
const pr = H33.itemProbe((W) => H33.sandbagGeom(W, { len: PAD.len, d: PAD.d, up: 0, back: 0 }), /^(hand|thumb|forearm)_/);
const Wl = L.fk(poses.lie), Wt = L.fk(poses.top);
H33.kin(ex, { 'Trunk from the floor': [H33.deg(C.trunkFromFloor(Wl)), `${H33.deg(C.trunkFromFloor(Wt))} at the top`], 'Legs from the floor': ['Resting', H33.deg(C.legFromFloor(Wt))],
  Pad: [`${PAD.len} cm pad between the hands, overhead`, 'At the feet at the top (the pass)'], Tempo: ['Lie 0.8 s', '1.2 s up, 0.5 s pass, 2 s down'] });
F8.done(ex, m, { pad: 4, probe: pr.fn, fails: () => { const f = pr.fails(-1.5); if (worst > 1.2) f.push(`hands off the pad ${worst.toFixed(2)}`); return f; } });
console.log('  pad', JSON.stringify(pr.summary()), 'worst', worst.toFixed(2));
