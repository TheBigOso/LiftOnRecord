// Squat Alternating Lunge:
// stand, squat and stand, step forward into a lunge with the right leg and push back, squat again, then lunge with the
// left leg. Body weight, arms by the sides. Squat and forward-lunge solve copied from author-dumbbell-narrow-squat-lunge.js
// (dumbbells removed; same narrow stance and timing); the left lunge is its mirror.
const B = require('./families/b8-53');
const { r1, dg, L } = B;
const meta = B.meta('squat-alternating-lunge');
const S = B.src('dumbbell-narrow-squat-lunge'), C = S.contacts;
const sph = S.timeline.phases, at = (t) => { const p = sph.find((q) => t >= q.start - 1e-6 && t <= q.end + 1e-6); return [p.id, (t - p.start) / (p.end - p.start)]; };
const poses = {};
for (const [k, p] of Object.entries(S.poses)) { poses[k] = p; poses[`m_${k}`] = B.mirror(p); }
const map1 = { setup: 'setup', squat: 'squat', rise: 'rise', step: 'stepR', lower: 'lowerR', return: 'returnR', reset: 'squat2' };
const map2 = { squat: 'squat2', rise: 'rise2', step: 'stepL', lower: 'lowerL', return: 'returnL', reset: 'reset' };
const list = [];
for (const k of S.keyframes) { const [ph, f] = at(k.t); if (ph === 'reset') continue; list.push([k.pose, map1[ph], f]); }
list.push(['stand', 'returnR', 1]);
for (const k of S.keyframes) { const [ph, f] = at(k.t); if (ph === 'setup' || ph === 'reset') continue; list.push([ph === 'squat' && f === 0 ? 'stand' : `m_${k.pose}`, map2[ph], f]); }
list.push(['stand', 'end']);
// de-duplicate equal times (keep the last)
const seen = new Map(); for (const e of list) { const key = e[1] === "end" ? "end" : `${e[1]}:${e[2].toFixed(4)}`; seen.set(key, e); }
const ex = B.build(meta, { contacts: C, poses, list: [...seen.values()], props: [] });
// drop unused poses
const used = new Set(ex.keyframes.map((k) => k.pose)); for (const k of Object.keys(ex.poses)) if (!used.has(k)) delete ex.poses[k];
const Wb = L.fk(S.poses.bottom, C), Ws = L.fk(S.poses.sBottom, C);
B.finish(ex, { kinRows: {
  'Knee flexion': ['Standing, knees soft', `≈${Math.round(B.H.kneeOf(Ws, 'r'))}° at the squat bottom, ≈${Math.round(B.H.kneeOf(Wb, 'r'))}° front knee in the lunge`],
  'Squat depth': [`Hip joint ${r1(L.fk(S.poses.stand, C).hip_r.p[1])} cm above the floor`, `${r1(Ws.hip_r.p[1])} cm at the bottom`],
  Lunge: ['Feet together under the hips', `Back knee ${r1(B.H.bottomOf(Wb, 'shank_l'))} cm above the floor; step ${r1(Wb.ankle_r.p[0] - Wb.ankle_l.p[0])} cm heel to heel`],
  Tempo: ['Standing 0.8 s', '1.8 s squat, 1.2 s up; 0.8 s step, 1.3 s down, 1.6 s back per lunge'],
} });
