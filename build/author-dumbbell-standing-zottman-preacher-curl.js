// Dumbbell Standing Zottman Preacher Curl: one dumbbell, standing behind the pad, Zottman turn. The back of the
// right upper arm lies on the 45-degree preacher pad, the left hand rests on the pad; the forearm swings about the elbow
// pinned on the pad. Zottman: curl palm up, turn the palm down at the top, lower slowly palm down, turn back palm
// up at the bottom. Authored on the right (the player mirrors).
// Built by build/families/b8-20.js preacherCurl (standing base: b8-20-preacher.js, a copy of g3-benches.preacher).
const B = require('./families/b8-20');
B.preacherCurl(B.preacherSpec({ id: 'dumbbell-standing-zottman-preacher-curl', name: 'Dumbbell Standing Zottman Preacher Curl', url: '', aliases: ['Standing Zottman preacher curl', 'Standing one-arm Zottman Scott curl'], stand: true, zottman: true }), { stand: true, zottman: true });
