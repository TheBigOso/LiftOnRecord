// Batch 7 package b7-38: metadata generator. Each spec below becomes build/meta/<id>.json (exercise text, timeline,
// activation curves, guides, checks). Run `node build/families/b7-38-meta.js [ids]` to (re)write the meta files; the
// authors fill the measured kinematics rows and the check measure. The outside reference is a movement reference only: the pages could
// not be read here (the proxy refuses the site), so each movement follows the exercise name and standard coaching.
// Literature is cited only from sources already used in the repo (titles and links copied from existing meta files).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const SPECS = require('./b7-38-specs');

const LISTING = 'Video; the page could not be read here (the proxy refuses the site), so the movement follows the exercise name and standard coaching';
const SRC = {
  mcgill1998: { id: 'mcgill1998', title: 'McGill 1998, low back exercises: evidence for improving exercise regimens (Phys Ther 78(7):754-765; PMID 9672547)', url: 'https://pubmed.ncbi.nlm.nih.gov/9672547/' },
  escamilla2006: { id: 'escamilla2006', title: 'Escamilla et al. 2006, electromyographic analysis of traditional and nontraditional abdominal exercises: implications for rehabilitation and training (Phys Ther 86(5):656-671; PubMed 16649890)', url: 'https://pubmed.ncbi.nlm.nih.gov/16649890/' },
  escamilla2016: { id: 'escamilla2016', title: 'Escamilla, Lewis, Pecson, Imamura and Andrews 2016, muscle activation among supine, prone and side position exercises with and without a Swiss ball (Sports Health 8(4):372-379; PMC4922527)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4922527' },
  konrad2001: { id: 'konrad2001', title: 'Konrad, Schmitz and Denner 2001, neuromuscular evaluation of trunk-training exercises (J Athl Train 36(2):109-118; PMC155519)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC155519' },
  axler1997: { id: 'axler1997', title: 'Axler and McGill 1997, low-back loads over a variety of abdominal exercises: searching for the safest abdominal challenge (Med Sci Sports Exerc 29(6):804-811)', url: 'https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/7588015' },
  andersson1997: { id: 'andersson1997', title: 'Andersson, Nilsson, Ma and Thorstensson 1997, abdominal and hip flexor muscle activation during various training exercises (Eur J Appl Physiol 75:115-123; PMID 9118976)', url: 'https://pubmed.ncbi.nlm.nih.gov/9118976/' },
  oliva2020: { id: 'oliva2020', title: 'Oliva-Lozano and Muyor 2020, core muscle activity during physical fitness exercises: a systematic review (Int J Environ Res Public Health 17(12):4306)', url: 'https://www.mdpi.com/1660-4601/17/12/4306' },
  boren2011: { id: 'boren2011', title: 'Boren et al. 2011, EMG analysis of gluteus medius and gluteus maximus during rehabilitation exercises (Int J Sports Phys Ther 6(3):206-223; PMC3201064)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3201064/' },
  ekstrom2003: { id: 'ekstrom2003', title: 'Ekstrom, Donatelli & Soderberg 2003, surface electromyographic analysis of exercises for the trapezius and serratus anterior muscles (J Orthop Sports Phys Ther 33(5):247-258)', url: 'https://pubmed.ncbi.nlm.nih.gov/12774999/' },
  drysdale2004: { id: 'drysdale2004', title: 'Drysdale, Earl and Hertel 2004, surface EMG of the abdominal muscles during pelvic-tilt and abdominal-hollowing exercises (J Athl Train 39(1):32-36)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC385259/' },
  souza2001: { id: 'souza2001', title: 'Electromyographic activity of selected trunk muscles during dynamic spine stabilization exercises (dying bug and quadruped progressions, 12 healthy adults; Arch Phys Med Rehabil 2001; 82(11):1551-1557; PubMed 11689975)', url: 'https://pubmed.ncbi.nlm.nih.gov/11689975/' },
};
const CAMERA = { default: 'threeQuarter', presets: { threeQuarter: { yaw: 42, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' }, front: { yaw: 90, pitch: 14, label: 'Front' }, back: { yaw: -60, pitch: 30, label: 'Back' }, top: { yaw: 20, pitch: 72, label: 'Top' } } };
const MAT = { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] };
const CAUTIONS = ['Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];

function build(s) {
  const productRef = (s.url.match(/videos\/(\d+)-/) || [])[1];
  // phases: [id, label, duration, breath, cue text]; repeated cue texts share one cue id
  const cues = [], phases = []; let t = 0;
  for (const [id, label, dur, breath, text] of s.phases) {
    let c = cues.find((x) => x.text === text);
    if (!c) { c = { id: `c${cues.length + 1}`, phase: id, text }; cues.push(c); }
    phases.push({ id, label, start: +t.toFixed(3), end: +(t + dur).toFixed(3), breath, cue: c.id }); t += dur;
  }
  const D = +t.toFixed(3);
  // activation: tracks give the intensity (0..1) at t = 0 and at the end of each phase; muscle = [base, peak, track]
  const tracks = Object.assign({}, s.tracks);
  const activation = {};
  for (const [m, [a, b, tr]] of Object.entries(s.act)) {
    const lv = tracks[tr || 'w']; if (!lv || lv.length !== phases.length + 1) throw new Error(`${s.id}: track ${tr || 'w'} needs ${phases.length + 1} values`);
    activation[m] = [[0, +(a + (b - a) * lv[0]).toFixed(2)], ...phases.map((p, i) => [p.end, +(a + (b - a) * lv[i + 1]).toFixed(2)])];
  }
  const muscles = s.muscles, all = new Set(Object.values(muscles).flat());
  for (const m of Object.keys(activation)) if (!all.has(m)) throw new Error(`${s.id}: activation for ${m} not listed in muscles`);
  const sources = [{ id: 'movement-reference', title: `${s.name}, video (movement reference; page not readable here)`, url: s.url }, ...(s.sources || []).map((k) => { if (!SRC[k]) throw new Error(k); return SRC[k]; })];
  const exercise = {
    id: s.id, name: s.name, aliases: s.aliases || [],
    reference: { source: '', productRef, title: `${s.name} (male)`, url: s.url, listing: LISTING, note: '' },
    type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary || [], equipment: s.equipment || ['Body weight', 'Mat'],
    difficulty: s.difficulty || 'Beginner', mechanics: s.mechanics, plane: s.plane, laterality: s.laterality || 'Bilateral', authoredSide: s.side || 'bilateral',
    muscles, breathing: s.breathing, prescription: s.rx, cues,
    mistakes: s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix })),
    kinematics: s.kin.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] })),
    sources,
    safety: { cautions: CAUTIONS.concat(s.safety.cautions || []), modify: s.safety.modify || [], regressions: s.safety.regressions || [], progressions: s.safety.progressions || [] },
  };
  if (s.notes) exercise.muscleNotes = s.notes;
  const m = { exercise, camera: s.camera || CAMERA, props: s.props || [MAT], timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases }, activation, guides: s.guides || [], checks: Object.assign({ stillJoints: [], plantedContacts: [], floorTolerance: 0.5 }, s.checks || {}) };
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes('§')) throw new Error(`section symbol in ${s.id}`);
  fs.writeFileSync(path.join(META, `${s.id}.json`), txt + '\n');
  return m;
}

if (require.main === module) {
  const want = process.argv.slice(2);
  for (const s of SPECS) if (!want.length || want.includes(s.id)) { build(s); console.log(`meta ${s.id}`); }
}
module.exports = { build, SRC, MAT, CAMERA };
