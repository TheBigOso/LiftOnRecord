// Kettlebell Standing Behind Back Romanian Deadlift:
// standing, feet hip width, one kettlebell held behind the
// body by the handle in both hands (palms facing back, elbows slightly bent and tucked, shoulders drawn back), the bell
// hanging behind the buttocks. Hinge at the hips with soft knees and a flat back; the bell stays close, hanging behind the
// hamstrings, and the load behind the body keeps the shoulder blades pinned back. Drive the hips forward to stand tall.
// Both feet planted. Bilateral. Hinge keys from the dumbbell Romanian deadlift author (captured); the hands are re-solved
// in every key onto one handle behind the pelvis (b7-10 twoHandsAt), and the bell is the free kettlebell of
// src/gear/b7-09-kbfree.js hanging from the midpoint of the two grips under gravity (hold 'pass' with equal elbows).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('dumbbell-romanian-deadlift', {
  id: 'kettlebell-standing-behind-back-romanian-deadlift', name: 'Kettlebell Standing Behind Back Romanian Deadlift', url: '',
  aliases: ['Kettlebell behind-the-back Romanian deadlift', 'Behind-the-back kettlebell RDL', 'Reverse-grip kettlebell RDL behind the body'],
  exercise: { equipment: ['Kettlebell'], secondaryBodyParts: ['Lower back', 'Upper back (shoulder blades held back)', 'Forearms (grip)'] },
  labels: ['Stand tall, bell behind the hips', 'Hinge back', 'Bottom: hamstrings stretched', 'Hips forward, stand', 'Tall, reset'],
  cues: [
    'Feet hip width. Hold one kettlebell behind you by the handle in both hands, palms facing back, shoulders drawn back, the bell hanging behind the buttocks.',
    'Breathe in, soften the knees and push the hips straight back with a flat back; the bell stays close behind the legs.',
    'Stop when the hamstrings are tight and the back is still flat.',
    'Breathe out and drive the hips forward to stand tall, glutes squeezed.',
    'Finish tall without leaning back; repeat.',
  ],
  mistakes: [
    ['Rounding the back to go lower', 'Stop when the hamstrings are tight; the range is shorter than a front-loaded RDL.'],
    ['Squatting down', 'Keep the knees soft and push the hips back.'],
    ['Shoulders rolling forward', 'Keep the shoulder blades pinned back; the bell stays close to the legs.'],
    ['Bell bouncing off the legs', 'Move slowly and keep the arms still.'],
    ['Leaning back at the top', 'Finish tall with the glutes.'],
  ],
  safety: { regressions: ['Front-loaded kettlebell Romanian deadlift.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Slower lowering (3-4 s).'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-romanian-deadlift'), meta);
const OFF = JSON.parse(process.env.OFF || '[-15, -11]');
const KBP = D.kbFree('kb', { hold: 'pass', hang: true, band: 10 });
const state = {}; let maxErr = 0; const offs = {};
// each key: the handle as close behind the pelvis as the hanging bell allows (bell >= 1 cm clear of the body)
for (const k of Object.keys(ex.poses).sort()) {
  const p0 = ex.poses[k]; p0.ch.sc_r = { protract: -10, elevate: -2 }; p0.ch.sc_l = { protract: -10, elevate: -2 };
  let q, st;
  for (let dx = 0; dx <= 24; dx += 1.5) {
    st = clone(state);
    const W = L.fk(p0, ex.contacts), Pq = W.pelvis.q;
    const c = V.add(W.pelvis.p, Q.rot(Pq, [OFF[0] - dx, OFF[1], 0])); c[2] = 0;
    q = T.twoHandsAt(p0, c, [0, 0, 1], { w: 14, fingers: Q.rot(Pq, [0, -1, 0]), state: st });
    const fc = D.freeBellClear(L.fk(q, ex.contacts), KBP.params, /^(hand|thumb|forearm)_/);
    offs[k] = [dx, +fc.best.d.toFixed(1), st.err];
    if (fc.best.d >= 1 && st.err < 1.5) break;
  }
  Object.assign(state, st); maxErr = Math.max(maxErr, st.err || 0);
  ex.poses[k] = q;
}
console.log('offsets', JSON.stringify(offs));
// depth: the bell behind the body limits the range; keys past the last one with a clear bell repeat it
{ const ks = Object.keys(ex.poses).filter((k) => /^h\d$/.test(k)).sort(); let last = ks[0]; for (const k of ks) { if (offs[k][1] >= 1 && offs[k][2] < 1.5) last = k; else break; }
  for (const k of [...ks, 'settle']) if (k > last || k === 'settle') ex.poses[k] = clone(ex.poses[last]); ex.__last = last; }
const lastKey = ex.__last; delete ex.__last; console.log('deepest key', lastKey);
maxErr = Math.max(...Object.entries(offs).filter(([k]) => k <= lastKey && k !== 'settle').map(([, o]) => o[2]));
D.measureRange(ex, meta, { pad: 8 });
ex.props = [KBP];
console.log('hand err', maxErr);
const set = B.H.setKin(ex);
set('Hip flexion', 'peak', `≈${Math.round(ex.poses[lastKey].ch.hip_r.flex)}° (the bell behind the legs shortens the range a little)`);
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], extra: maxErr > 1.5 ? [`hands off the handle ${maxErr}`] : [] });
const rep = D.check(ex, { kbs: [{ free: KBP.params, skip: /^(hand|thumb|forearm)_/ }] });
console.log('free bell', JSON.stringify(rep.bell));
if (rep.bell.body.d < -0.5 || rep.bell.floor < 0) { console.error('FAIL bell', JSON.stringify(rep.bell)); process.exitCode = 1; }
