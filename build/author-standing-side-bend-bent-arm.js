// Standing Side Bend (bent arm):
// standing tall, feet hip width and planted, knees soft, both hands behind the head with the elbows bent and wide. Bend
// the trunk sideways to the right about 30 degrees (no twisting or leaning forward), come back up, then bend to the
// left; the pelvis shifts a little away from each bend. Bilateral (both sides in one loop). Standing base and cradle from
// family b7-35 stander (lunge family feet, core-b cradle solved per side), lateral flexion split as author-dumbbell-side-bend.js.
const L = require('./lib');
const { V } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/standing-side-bend-bent-arm.json');

const S = F.stander();
const LAT = 40;
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const poses = { mid: S.key({ arms: 'cradle' }) };
for (const [n, f, sh] of [['r1', 0.5, 1.2], ['r2', 1, 2.4], ['r3', 1.04, 2.5]]) poses[n] = S.key({ lat: LAT * f, shift: sh, arms: 'cradle' });
for (const [n, f, sh] of [['l1', 0.5, 1.2], ['l2', 1, 2.4], ['l3', 1.04, 2.5]]) poses[n] = S.key({ lat: -LAT * f, shift: -sh, arms: 'cradle' });
const keyframes = [[0, 'mid'], [0.6, 'mid'], [1.3, 'r1'], [2.0, 'r2'], [2.4, 'r3'], [3.1, 'r1'], [3.8, 'mid'], [4.5, 'l1'], [5.2, 'l2'], [5.6, 'l3'], [6.3, 'l1'], [7.0, 'mid'], [7.6, 'mid']];
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'trunkFlexion', 3, 3);
const rep = CA.scan(ex, { lat: (W) => lat(W) });
const Wb = L.fk(poses.r3, S.contacts), Ws = L.fk(poses.mid, S.contacts);
F.setKin(ex, 'Trunk lateral flexion', 'Upright', `${F.deg(lat(Wb))} to each side (pelvis to C7)`);
F.setKin(ex, 'Pelvis', 'Square, feet planted', `Shifts ${Math.abs(Wb.pelvis.p[2] - Ws.pelvis.p[2]).toFixed(1)} cm away from the bend; no twist or forward lean`);
F.setKin(ex, 'Arms', 'Hands behind the head, elbows bent and wide', 'Unchanged; the elbows follow the trunk');
F.setKin(ex, 'Tempo', 'Stand 0.6 s', 'About 1.4 s down, 0.4 s pause, 1.4 s up per side');
F.report('standing-side-bend-bent-arm', ex, rep);
