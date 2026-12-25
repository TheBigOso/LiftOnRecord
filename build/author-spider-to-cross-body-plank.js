// Spider to Cross Body Plank: high
// plank on the hands, body in one line. The right knee is drawn forward and out to the right elbow (spider), back to the
// plank, then drawn forward and across under the body toward the left elbow (cross-body), and back. Hands and the left foot
// planted, pelvis still. Built with build/families/b8-25.js plankFlow (as b7-27 spiderPlank). Authored on the right leg.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/b8-25');
const X = require('./families/b6-14');
const ID = 'spider-to-cross-body-plank';
const meta = C.spec({
  id: ID, name: 'Spider to Cross Body Plank', url: '', bodyPart: 'Waist',
  aliases: ['Spider plank to cross-body knee', 'Plank knee to same and opposite elbow', 'Spiderman to cross-body plank'], secondary: ['Hips', 'Shoulders'], difficulty: 'Intermediate',
  mechanics: 'Compound (anti-extension and anti-rotation plank with hip flexion)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors_r', 'serratus*'], stabilizer: ['ant_deltoid*', 'pec*', 'triceps*', 'glute_med_l', 'quads_l'] },
  notes: { core: 'Holds the plank as one leg leaves the floor (Schoenfeld et al. 2014 for plank loading).', obliques: 'Resist the twist on three points of support and help pull the knee across.', hip_flexors: 'Draw the knee forward.', serratus: 'Keeps the shoulder blades wrapped around the ribs.', glute_med: 'Keeps the pelvis level on the standing leg.' },
  breathing: ['Breathe out as the knee comes in, breathe in as it goes back.', 'About 0.9 s in, short hold, 0.9 s back, each direction'],
  rx: ['2-3', '6-10 each side', 'Controlled', '2-3 times a week', 'Slower holds, then feet on a sliding surface'],
  phases: [
    ['setup', 'Plank', 0, 0.8, 'natural', 0.4, 'High plank, hands under the shoulders, body in one line.'],
    ['spider', 'Knee to the same elbow', 0.8, 1.7, 'exhale', 0.8, 'Lift the right foot and bring the knee out and forward toward the right elbow.'],
    ['shold', 'Hold', 1.7, 2.1, 'hold', 0.8, 'Hold with the hips level.'],
    ['sret', 'Back to the plank', 2.1, 3.0, 'inhale', 0.5, 'Return the foot to the floor.'],
    ['cross', 'Knee across', 3.0, 3.9, 'exhale', 0.9, 'Now bring the knee forward and across under the body toward the left elbow.'],
    ['chold', 'Hold', 3.9, 4.3, 'hold', 0.9, 'Hold; keep the shoulders over the hands.'],
    ['cret', 'Back to the plank', 4.3, 5.2, 'inhale', 0.5, 'Return the foot to the floor.'],
    ['reset', 'Plank', 5.2, 5.6, 'natural', 0.4, 'Reset the plank line.'],
  ],
  mistakes: [['Hips piking up', 'Keep the body in one line.'], ['Hips rotating open', 'Square the pelvis to the floor.'], ['Shoulders drifting back', 'Keep the shoulders over the hands.'], ['Rushing', 'Control each knee drive.']],
  kin: [['Hip flexion', 'Knee drawn well forward, about 110-120 degrees (clinical opinion)'], ['Hip abduction', 'Out to the side for the spider, across the midline for the cross-body (clinical opinion)'], ['Body line', 'Straight plank (Schoenfeld et al. 2014)', ['schoenfeld2014']], ['Support', 'Hands and the left foot planted (clinical opinion)'], ['Tempo', 'Controlled in and out (clinical opinion)']],
  sources: ['schoenfeld2014'],
  safety: { cautions: ['Wrist pain: plank on the fists or on handles.'], modify: ['Smaller knee drives.'], regressions: ['Spider plank only.', 'Plank with knee tucks.'], progressions: ['Add a push-up between the drives.'] },
  planted: ['arm_r', 'arm_l', 'leg_l'], measure: 'hipFlexion', camera: 'threeQuarter',
});
const SP = { flex: 118, abd: 38, rot: 18, knee: 132, dorsi: -25 };
const CR = { flex: +(process.env.CF ?? 95), abd: +(process.env.CA ?? -25), rot: +(process.env.CRT ?? 0), knee: 128, dorsi: -25 };
const r = C.plankFlow(meta, [{ name: 'sp', top: SP, draw: 'spider', hold: 'shold', ret: 'sret' }, { name: 'cr', top: CR, draw: 'cross', hold: 'chold', ret: 'cret' }], { checkTrunk: true });
const { ex, rep, poses, F, plank } = r;
const W0 = L.fk(plank, F.contacts), Ws = L.fk(poses.sp_top, F.contacts), Wc = L.fk(poses.cr_top, F.contacts);
const set = H.setKin(ex), dg = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${dg(plank.ch.hip_r.flex)} (plank)`); set('Hip flexion', 'peak', `${dg(SP.flex)} spider, ${dg(CR.flex)} cross-body`);
set('Hip abduction', 'setup', dg(plank.ch.hip_r.abd)); set('Hip abduction', 'peak', `${dg(SP.abd)} out (knee ${r1(V.len(V.sub(Ws.knee_r.p, Ws.elbow_r.p)))} cm from the right elbow); ${dg(CR.abd)} across (knee ${r1(V.len(V.sub(Wc.knee_r.p, Wc.elbow_l.p)))} cm from the left elbow)`);
set('Body line', 'setup', `${dg(require('./families/b6-18').bodyLine(W0))} off straight`); set('Body line', 'peak', 'Unchanged (pelvis fixed)');
set('Support', 'setup', 'Both hands and feet planted'); set('Support', 'peak', 'Hands and the left foot planted');
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '0.9 s in, 0.4 s hold, 0.9 s back, each direction');
const m = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} legMin ${r1(r.legMin)} legArm ${r1(r.legBody)} legTrunk ${r1(r.legTrunk)} m ${r1(m)}`);
X.finishChecks(ex, ID, rep);
const fails = [];
if (r.legMin < 0.5) fails.push(`moving leg near the floor ${r1(r.legMin)}`);
if (r.legBody < 7) fails.push(`leg into the arm ${r1(r.legBody)}`);
if (r.legTrunk < -1.5) fails.push(`leg into the body ${r1(r.legTrunk)}`);
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
module.exports = { ex };
