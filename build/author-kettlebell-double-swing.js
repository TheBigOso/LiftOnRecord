// Kettlebell Double Swing:
// a Russian swing with a kettlebell in each hand. Feet wider than for a one-bell
// swing, toes slightly out; one bell per hand (overhand, palms toward the body), hands a little apart. Hike both bells
// back between the thighs with a hip hinge (flat back, soft knees), snap the hips forward to stand tall so the straight
// arms float the bells to about chest height, let them fall into the next hinge. Two swings per loop, then park. Both
// feet planted. Bilateral. Built from the kettlebell swing author with a wider stance and the hands apart (its HALF and
// ZW settings), two one-hand kettlebells in place of the shared one (build/families/b7-09.js).
const D = require('./families/b7-09');

const meta = D.mkMeta('kettlebell-swing', {
  id: 'kettlebell-double-swing', name: 'Kettlebell Double Swing', url: '',
  aliases: ['Double kettlebell swing', 'Two-kettlebell swing', 'Double KB Russian swing'],
  exercise: { equipment: ['Kettlebells (2)'], difficulty: 'Intermediate' },
  guideLabels: ['Hips snap, bells float', 'Hinge at the bottom'],
  cues: [
    'Feet wider than the hips, toes slightly out, a kettlebell in each hand, palms toward you.',
    'Hinge: push the hips back and hike both bells high between the thighs, forearms close to them.',
    'Snap the hips forward and stand tall; the bells float to chest height on straight arms.',
    'Let them fall; hinge late and hike them back between the legs.',
    'Snap again: glutes tight, ribs down, no leaning back; keep the bells side by side.',
    'Let the bells slow and stop hanging in front.',
    'Stand tall, breathe.',
  ],
  mistakes: [
    ['Squatting the bells instead of hinging', 'Push the hips back; shins stay fairly upright.'],
    ['Stance too narrow (bells hit the legs)', 'Widen the stance so both bells pass between the thighs.'],
    ['Lifting with the arms', 'The hip snap floats the bells; the arms stay long and relaxed.'],
    ['Leaning back at the top', 'Finish tall: glutes tight, ribs down.'],
    ['Rounding the back at the bottom', 'Keep a flat back and hike the bells high.'],
  ],
  safety: { cautions: ['Learn the single-bell swing first; double swings need a wider stance and more grip (clinical opinion).', 'Low back pain: stop and regress to the deadlift pattern (clinical opinion).', 'Clear space in front and behind; never let go of the bells.'], regressions: ['Two-hand single kettlebell swing.', 'Double kettlebell deadlift.'], progressions: ['Heavier bells.'] },
});
const ZW = process.env.ZW || '15', HALF = process.env.HALF || '39';
const ex = D.rebase(D.runAuthor('kettlebell-swing', { ZW, HALF, KB: process.env.KB || '38', AB: process.env.AB || '-8' }), meta);
ex.props = [D.kb('r'), D.kb('l')];
ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Grip') { k.setup = `One bell per hand, hands about ${2 * ZW} cm apart`; k.peak = 'Unchanged'; } });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }] });
// the two bells must not pass through each other
const L = require('./lib'), EQ = require('./families/equip');
let gap = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * tl.duration), ex.contacts), a = EQ.kettlebellAt(W, 'r'), b = EQ.kettlebellAt(W, 'l'); gap = Math.min(gap, L.V.len(L.V.sub(a.c, b.c)) - a.r - b.r); } }
rep.bellGap = +gap.toFixed(2); if (gap < -0.5) rep.bad.push(`bells overlap ${gap.toFixed(1)}`);
D.finish(ex, rep, 'Kettlebell Double Swing');
