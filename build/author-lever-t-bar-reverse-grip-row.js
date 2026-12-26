// Machine T Bar Reverse Grip Row: the standing
// plate-loaded T-bar row: standing over the lever on the platform, feet hip width and planted, knees bent about 25 degrees,
// hip hinge with a flat back until the trunk is about 40 degrees above level. Hands underhand (palms forward) on the handles
// turned across the lever end (prop kind 'lever_machine', type seated_row re-fitted: pivot low on the floor ahead, plates on the
// lever). From the arms hanging straight the handles are rowed up along the lever arc to the lower ribs, elbows driving
// back close to the sides, and lowered under control; the hinge is held. Bilateral, right arm solved on the arc and
// mirrored. Family build/families/b8-03.js standTbar (gear-g3m arcPress); meta from the lying T-bar row (b7-01 metaFrom).
const B7 = require('./families/b7-01');
const B8 = require('./families/b8-03');
const meta = B7.metaFrom({
  id: 'lever-t-bar-reverse-grip-row', name: 'Machine T Bar Reverse Grip Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Underhand T-bar row', 'Reverse T-bar row', 'Supinated-grip plate-loaded T-bar row', 'Lever reverse T-bar row'],
  cues: ['Stand on the platform over the lever, feet hip width; bend the knees, hinge at the hips with a flat back until the trunk is about 40 degrees above level and take the handles underhand (palms forward), arms hanging straight.',
    'Breathe out and row the handles up toward the lower ribs, elbows driving back close to the sides.',
    'Squeeze the shoulder blades together at the top; hips and back stay where they are.',
    'Breathe in and lower the lever along its arc until the arms are straight.',
    'Let the shoulder blades spread at the bottom while the back stays flat.'],
  mistakes: [['Rounding the lower back', 'Keep a flat back from the hips; lighten the plates.'], ['Standing up as you row', 'Hold the hinge angle; only the arms and shoulder blades move.'], ['Curling the handles with the arms', 'Lead with the elbows; the underhand grip invites a curl.'], ['Short range', 'Lower to straight arms each rep.']],
  set: {
    'exercise.equipment': ['Plate-loaded T-bar row machine (standing platform, lever with handles)', 'Weight plates'],
    'exercise.muscles.stabilizer': ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'core'],
    'exercise.muscleNotes.spinal_extensors_r': 'Hold the flat back in the hinge; unsupported bent-over rows load the low back most (Fenwick 2009).', 'exercise.muscleNotes.spinal_extensors_l': 'Hold the flat back in the hinge; unsupported bent-over rows load the low back most (Fenwick 2009).',
    'exercise.muscleNotes.glute_max_r': 'Holds the hips in the hinge.', 'exercise.muscleNotes.glute_max_l': 'Holds the hips in the hinge.', 'exercise.muscleNotes.hamstrings_r': 'Hold the hips in the hinge.', 'exercise.muscleNotes.hamstrings_l': 'Hold the hips in the hinge.', 'exercise.muscleNotes.core': 'Braces the trunk in the hinge.', 'exercise.muscleNotes.biceps_r': 'Bends the elbow; the underhand grip puts the biceps in a strong position to help.', 'exercise.muscleNotes.biceps_l': 'Bends the elbow; the underhand grip puts the biceps in a strong position to help.',
    'checks.measure': { name: 'trunkFlexion', min: 40, max: 60 },
    'exercise.safety.cautions': ['Keep the back flat; stop the set if the lower back rounds or aches.', 'Plate load is user-chosen: start light.', 'Lower the lever onto its rest before standing up.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter plates.', 'Chest-supported T-bar row.'],
  },
  kin: [
    ['Elbow flexion', 'From straight arms to well bent at the lower chest (clinical opinion)'],
    ['Shoulder extension', 'Elbows travel from below the shoulders to beside the trunk (clinical opinion)'],
    ['Grip', 'Underhand (supinated), palms forward, about shoulder width (clinical opinion)'],
    ['Lever', 'The handles ride an arc about a pivot on the floor ahead (machine design)'],
    ['Trunk', 'Hinged to about 40 degrees above level, back flat and held; unsupported bent-over rows load the low back most (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const E = (k, d) => +(process.env[k] ?? d);
const RR = B8.standTbar(meta, { trunk: 40, NK: 24, grip: 'under', GZ: 6, G0: [E('GU', -17), E('GV', 8), 6], drop: E('DROP', 50), radius: E('RAD', 110), side: E('SIDE', -1) , stance: E('ST', 10), plateAt: 0.3 });
B7.rowKin(RR, { grip: `Underhand on handles ${Math.round(2 * RR.arc.G0[2])} cm apart`, trunk: 'Hinged, trunk about 40° above level, feet planted' });
{ const L = require('./lib'), EQ = require('./families/equip'); let m = { d: 1e9 }; // the lever beams (pivot to each handle) clear of the body
  for (const k of Object.keys(RR.ex.poses)) { const W = L.fk(RR.ex.poses[k], RR.ex.contacts); for (const s of ['r', 'l']) { const g = EQ.gripPoint(W, s, 'handle').p, pv = RR.M.toWorld(RR.M.P.pivot); pv[2] = g[2]; const c = EQ.segmentClear(W, pv, V8(g, pv), 2.5, { skip: /^(hand|thumb|forearm)_/ }); if (c.d < m.d) m = { d: +c.d.toFixed(2), id: c.id, k }; } }
  console.log('beam clearance', JSON.stringify(m)); if (m.d < 0) { console.error(`FAIL ${meta.exercise.id}: lever beam into the body`); process.exitCode = 1; } }
function V8(g, pv) { const d = [pv[0] - g[0], pv[1] - g[1], 0], n = Math.hypot(d[0], d[1]); return [g[0] + d[0] / n * 12, g[1] + d[1] / n * 12, g[2]]; }
console.log(require('./families/gear-g3m').summary('Machine T Bar Reverse Grip Row', RR));
