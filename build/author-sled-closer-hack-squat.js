// Sled Closer Hack Squat: the sled hack squat with
// a close stance. Back on the carriage pad reclined 30 degrees, shoulders under the shoulder pads, hands on the carriage
// handles; the feet stand close together on the fixed platform (ankle centres 16 cm apart), toes nearly straight (5
// degrees out), so the knees travel forward over the toes and the quadriceps do more of the work. The body slides down the
// rails without tipping while the knees bend to about 100 degrees, then drives back up. Bilateral. Meta cloned from
// sled-hack-squat and edited (build/families/b8-31.js metaVariant); body and sled from gear-g3lower.js hackAuthor.
const K = require('./families/b8-31');
const URL = '';
K.metaVariant('sled-hack-squat', 'sled-closer-hack-squat', (m) => {
  const e = m.exercise;
  e.name = 'Sled Closer Hack Squat';
  e.aliases = ['Close-stance hack squat', 'Narrow-stance hack squat', 'Hack squat with feet together', 'Close-foot sled hack squat'];
  e.reference = K.refBlock(URL, 'Sled Closer Hack Squat');
  e.sources = [K.gvSource(URL, 'Sled Closer Hack Squat'), ...e.sources.filter((s) => s.id !== 'movement-reference')];
  e.cues[0].text = 'Back and hips flat on the pad, shoulders under the shoulder pads, hands on the handles. Feet close together (a fist or two apart) low-to-middle on the platform, toes almost straight ahead; release the safety catches.';
  e.cues[2].text = 'Heels flat, knees travelling forward over the toes and staying in line with them, lower back still on the pad; no bounce.';
  e.mistakes[0] = { id: 'm1', mistake: 'Heels lifting as the knees travel forward', fix: 'Move the feet a little higher on the platform or shorten the depth; push through the whole foot.' };
  e.mistakes[2] = { id: 'm3', mistake: 'Knees knocking together on the way up', fix: 'Keep the knees over the second toe; a close stance is not knees touching.' };
  const fp = e.kinematics.find((k) => k.measure === 'Foot position'); fp.norm = 'Close stance, toes almost straight: more forward knee travel and quadriceps emphasis than a wide stance; wider stances raised adductor activity (Paoli 2009; Escamilla 1998 compared squat and leg press knee loads)';
  const srcIds = e.sources.map((s) => s.id);
  if (!srcIds.includes('paoli2009')) e.sources.push(require('./families/g3-meta').source('paoli2009'));
  fp.sources = ['paoli2009', ...(fp.sources || []).filter((s) => s !== 'paoli2009' && srcIds.concat('paoli2009').includes(s))];
  e.muscleNotes.quads_r = e.muscleNotes.quads_l = 'Knee extensors control the descent and drive the rise; the close stance with more forward knee travel puts the emphasis here (common coaching; Straub 2024 found knee-extensor work highest near the bottom).';
  e.muscleNotes.adductors_r = e.muscleNotes.adductors_l = 'Adductor magnus helps extend the hip from deep flexion; less involved than in a wide stance (Paoli 2009).';
  e.safety.modify = ['Knee pain: squat to a pain-free depth or move the feet a little higher.', 'Limited ankle mobility: feet a little higher on the platform.'];
  e.safety.regressions = ['Standard-stance hack squat.', 'Leg press with a close stance.'];
});
const G = require('./families/gear-g3lower');
G.hackAuthor('sled-closer-hack-squat', { lean: 30, beta: 42, kBot: 100, pf: 10, stance: 8, toe: 5 });
