// Barbell Split Stance RDL: the
// staggered-stance (B-stance) Romanian deadlift with a barbell. Right foot flat and working, left foot back with its toes
// about level with the right heel and the heel up (steadying only); overhand grip just outside the thighs, front knee
// soft. Hips push back with a flat back while the bar slides down the front of the legs to about mid-shin, then the right
// hip drives forward to stand tall. Body loop from the library's dumbbell staggered-stance Romanian deadlift; the hands are
// re-solved onto one straight bar path with the grip width held constant at every dense key (gear-g3lower.js smithify,
// mode 'arms', the same machinery as author-smith-staggered-stance-deadlift.js) and a free barbell replaces the machine.
// Authored on the right side (the player mirrors it).
const L = require('./lib');
const { r1 } = L;
const G = require('./families/gear-g3lower');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const P8 = require('./families/b8-16');
const meta = require('./meta/barbell-split-stance-rdl.json');

const base = G.fromBase('dumbbell-staggered-stance-romanian-deadlift');
const r = G.smithify(base, { mode: 'arms' });
const ex = G.attachMeta(r.ex, meta);
G.kinFromBase(ex, base);
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(null, ex, 'barbell-split-stance-rdl', { skip: /^(hand|thumb|forearm)_/, widthMax: 1.2, bodyMin: -0.3 });
const set = H.setKin(ex);
set('Bar path', 'setup', `Overhand, ${r.line.width} cm between the handle points; bar ${r1(r.top)} cm high standing`);
set('Bar path', 'peak', `Slides down close to the legs to ${r1(r.bot)} cm (mid-shin), on one straight line ${Math.abs(Math.atan(r.line.slope) * 180 / Math.PI).toFixed(1)}° from vertical; plates ${r1(sw.barFloor)} cm off the floor at the lowest`);
P8.fitMeasure(ex, 'hipFlexion', 4);
console.log(`Barbell Split Stance RDL: wrote ${L.write(ex)}\n  line ${JSON.stringify(r.line)} fit ${JSON.stringify(r.fit)} keys ${Object.keys(ex.poses).length}\n  sweep ${JSON.stringify(sw)} measure ${JSON.stringify(ex.checks.measure)}`);
