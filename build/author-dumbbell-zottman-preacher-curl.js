// Dumbbell Zottman Preacher Curl: one dumbbell, seated on the preacher bench, Zottman turn. The back of the
// right upper arm lies on the 45-degree preacher pad, the left hand rests on the pad; the forearm swings about the elbow
// pinned on the pad. Zottman: curl palm up, turn the palm down at the top, lower slowly palm down, turn back palm
// up at the bottom. Authored on the right (the player mirrors).
// Built by build/families/b8-20.js preacherCurl (g3-benches.preacher, the hammer preacher curl setup with a palm-up grip).
const B = require('./families/b8-20');
B.preacherCurl(B.preacherSpec({ id: 'dumbbell-zottman-preacher-curl', name: 'Dumbbell Zottman Preacher Curl', url: '', aliases: ['Seated Zottman preacher curl', 'One-arm Zottman curl on the preacher bench'], stand: false, zottman: true }), { stand: false, zottman: true });
