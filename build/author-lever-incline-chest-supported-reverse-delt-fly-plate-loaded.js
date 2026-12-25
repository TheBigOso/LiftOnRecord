// Machine Incline Chest Supported Reverse Delt Fly (plate loaded):
// face down on the incline chest pad of a plate-loaded rear delt machine (pad at 40 degrees, drawn as an incline
// bench; feet on the floor behind; body set-up of b7-01.js proneRow), each hand on a fore-aft handle of a lever that turns
// about a fore-aft axle lined up with its shoulder joint (prop kind 'lever_machine' with params.axis 'x',
// src/gear/g3-machines-frontal.js). From the arms hanging straight under the shoulders, palms facing, elbows soft, the
// arms sweep out to the sides to about shoulder level (palms turning down), the shoulder blades squeeze, and they lower
// under control. Bilateral, right arm solved onto the handle arc and mirrored. Family build/families/b8-04.js frontalSweep
// (incline).
const F = require('./families/b8-04');
const G3 = require('./families/gear-g3m');
const L = require('./lib');
const { V } = L;
const meta = require('./meta/lever-incline-chest-supported-reverse-delt-fly-plate-loaded.json');
const R = F.frontalSweep(meta, { body: 'incline', ANG: 40, th0: 4, th1: 82, elbow: 14, hubX: 16, frameX: 45 });
const { set, Wd, Wu, d, M, rep } = R, out = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Horizontal abduction', 'setup', `Arms hanging, ${d(out(Wd))} out from straight down`); set('Horizontal abduction', 'peak', `${d(out(Wu))} out, about level with the shoulders`);
set('Elbow', 'setup', `${d(180 - V.angle(V.sub(Wd.shoulder_r.p, Wd.elbow_r.p), V.sub(Wd.wrist_r.p, Wd.elbow_r.p)))} (soft bend)`); set('Elbow', 'peak', 'Unchanged');
set('Trunk', 'setup', `Chest on the ${R.st.ANG}° incline pad, feet on the floor`); set('Trunk', 'peak', 'Unchanged');
set('Lever', 'setup', `Axles through the shoulder joints (y ${M.P.pivot[1]}, z ±${M.P.pivot[2]} cm)`); set('Lever', 'peak', `Levers turn ${Math.abs(R.A1)}°; handles within ${Math.max(rep.arms.arm_r.offArc, rep.arms.arm_l.offArc)} cm of the hands`);
set('Tempo', 'setup', 'Pause 0.5 s with the arms hanging'); set('Tempo', 'peak', '1.3 s up, 0.5 s squeeze, 2 s down');
G3.fillDash(R.ex); L.write(R.ex);
