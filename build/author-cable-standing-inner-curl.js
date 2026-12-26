// Cable Standing Inner Curl: standing facing a low pulley,
// feet hip width (planted leg contacts), knees soft. A long straight bar (cable 'bar', 76 cm) held underhand with a wide
// grip (about 62 cm between the hands, outside the shoulders) while the elbows stay pinned at the sides, so the forearms
// angle out: the wide-grip curl used to bias the inner (short) head of the biceps. The elbows bend from nearly straight
// (the bar just clear of the thighs) to about 134 degrees and lower; the upper arms do not move. Bilateral (right arm
// solved, left mirrored). Family build/families/b8-08.js (barCurlKeys) on b5-cablearms.js and b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-standing-inner-curl';
const meta = P.meta({
  id: ID, aliases: ['Wide-grip cable curl', 'Cable inner-biceps curl', 'Standing wide-grip low-pulley curl'],
  bodyPart: 'Upper Arms', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'Long straight bar attachment'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'upper_traps*'] },
  notes: { biceps: 'Main mover: bends the elbows with the forearms turned up; a grip wider than the shoulders is commonly used to bias the short (inner) head (clinical opinion); shoulder position changes biceps activity in curls (Oliveira 2009).', forearm_flexors: 'Grip the bar and hold the wrists straight.', ant_deltoid: 'Holds the upper arms still at the sides.', core: 'Keeps the trunk still; no swinging.', upper_traps: 'Steady the shoulders.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, about 2.4 s down'],
  rx: ['2-4', '10-15', '1.2-0.3-2.4-0.5 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Arms down', 0.5, 'Face a low pulley, feet hip width, knees soft. Hold a long bar underhand with the hands wider than the shoulders, elbows at the sides, bar just in front of the thighs.'],
    ['curl', 'Curl up', 1.2, 'Breathe out and curl the bar toward the chest, keeping the elbows pinned at the sides.'],
    ['top', 'Squeeze', 0.3, 'Brief squeeze with the forearms near vertical; the elbows do not come forward.'],
    ['lower', 'Lower slowly', 2.4, 'Lower under control until the arms are nearly straight.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then curl again.'],
  ],
  mistakes: [['Elbows drifting out or forward', 'Keep the elbows pinned at the sides; only the forearms move.'], ['Swinging the trunk', 'Brace and lighten the stack.'], ['Wrists curling in at the top', 'Keep the wrists straight.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)'], ['Upper arm', 'Pinned at the sides (clinical opinion)'], ['Grip', 'Underhand, wider than the shoulders; grip and shoulder position change biceps activity (Oliveira 2009, Marcolin 2018)', ['oliveira2009', 'marcolin2018']], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'About 1.2 s up and 2.4 s down (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Wrist or elbow discomfort with the wide supinated grip: narrow the grip.'], modify: ['Use an EZ-type bar if the straight bar strains the wrists.'], regressions: ['Lighter stack.', 'Shoulder-width cable curl.'], progressions: ['Pause 1 s at the top.', 'Slower 3 s lowering.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 5 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const HALF = 38;
const { keys, bottom, err } = P.barCurlKeys(base, st.contacts, { uaFwd: 0, gz: 31, half: HALF, top: 132 });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts), bb = EQ.barAt(Wb);
const ANCHOR = [r1(bb.c[0] + 55), 14, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 2 * HALF)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(2 * HALF)] });
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Wb))} (bar just clear of the thighs)`, P.deg(K.elbowAng(Wt))], 'Upper arm': ['At the sides', 'Unchanged'],
  Grip: [`Underhand, ${Math.round(bb.width)} cm between the hands on a ${2 * HALF} cm bar`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Inner Curl', ex, rep), '\n  bottom', bottom, JSON.stringify(err).slice(0, 300));
