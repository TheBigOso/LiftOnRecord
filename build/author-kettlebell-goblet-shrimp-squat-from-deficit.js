// Kettlebell Goblet Shrimp Squat from Deficit:
// standing on the right foot on a low step (deficit), the left knee
// bent with the heel up behind, one kettlebell held by the horns against the chest (it also counterbalances the hips
// sitting back). Sit the hips back and down on the right leg until the left knee drops beside the step to about its height (lower than the floor-level version allows),
// then drive up through the right heel to stand tall. Right foot planted. Right leg working (the player mirrors). Built from
// the shrimp squat author (single-leg family, captured a little deeper) raised onto a step, with the kettlebell horns hold of
// b7-10 goblet in place of the forward-reaching arms (build/families/b8-39.js).
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('shrimp-squat', {
  id: 'kettlebell-goblet-shrimp-squat-from-deficit', name: 'Kettlebell Goblet Shrimp Squat from Deficit', url: '',
  aliases: ['Deficit goblet shrimp squat', 'Kettlebell goblet shrimp squat on a step', 'Elevated goblet shrimp squat'],
  exercise: { equipment: ['Kettlebell', 'Low step or plate'], difficulty: 'Advanced' },
  addMuscles: { stabilizer: ['biceps_r', 'biceps_l'] },
  labels: ['Balance on the step, kettlebell at the chest', 'Sit down', 'Bottom: back knee beside the step', 'Stand up', 'Reset'],
  cues: [
    'Stand on the right foot on a low step, left knee bent with the heel up behind you. Hold a kettlebell by the horns against your chest, elbows down.',
    'Sit the hips back and down on the right leg, chest forward over the bell, knee tracking over the toes.',
    'Let the back knee drop beside the step, down toward its height, without touching the floor.',
    'Drive through the right heel to stand tall on the step.',
    'Balance; repeat, then switch legs.',
  ],
  mistakes: [
    ['Knee caving in', 'Keep the knee over the 2nd-3rd toe.'],
    ['Heel lifting off the step', 'Sit back; keep the whole foot down.'],
    ['Back foot dropping to the floor', 'Keep the heel pulled up behind you.'],
    ['Kettlebell drifting off the chest', 'Keep it pinned to the sternum, elbows down.'],
    ['Bouncing out of the bottom', 'Lower under control and pause briefly.'],
  ],
  safety: { regressions: ['Goblet shrimp squat from the floor.', 'Hold a support with the free hand and the bell in the other.'], progressions: ['Higher step.', 'Heavier kettlebell.'] },
});
for (const s of ['r', 'l']) B.actFrom(meta, `biceps_${s}`, 'core', 0.5);
B.saveMeta(meta);
const ex = D.rebase(D.runAuthor('shrimp-squat', { KB: process.env.SKB || '106', TH: process.env.STH || '20' }), meta);
const H = +(process.env.BH ?? 12);
for (const p of Object.values(ex.poses)) { p.root.pos[1] = r1(p.root.pos[1] + H); for (const k of Object.keys(p.ik || {})) if (p.ik[k] && p.ik[k].target) p.ik[k].target[1] = r1(p.ik[k].target[1] + H); }
B.gobletAll(ex, 'stand');
const W0 = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const step = { id: 'step', kind: 'box', center: [r1(W0.ankle_r.p[0] + 5), 0, r1(W0.ankle_r.p[2] + 3)], size: [36, H, 26] };
const KBP = B.chestBell(ex, 'stand');
ex.props = [step, KBP];
// the free knee must stay clear of the step and above the floor
const kz = Wb.knee_l.p, kneeBox = B.D.boxClear(kz, 6, step);
const set = B.H.setKin(ex);
set('Stance knee', 'peak', `≈${Math.round(B.H.kneeOf(Wb, 'r'))}°, back knee ${r1(Wb.knee_l.p[1] - H)} cm relative to the step top (${r1(Wb.knee_l.p[1])} cm above the floor, joint centre)`);
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
console.log('knee vs step', r1(kneeBox), 'knee', kz.map(r1), 'step', JSON.stringify(step));
B.gateChest(ex, KBP, { planted: ['leg_r'], extra: [kneeBox < 0 && `free knee into the step ${r1(kneeBox)}`] });
