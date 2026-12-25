// Dumbbell Prone Incline Twist Curl: the prone incline curl set-up
// (45-degree back pad, chest down, chin just over the top, balls of the feet planted behind, arms hanging straight down
// outside the pad) with a neutral grip at the bottom (palms facing each other, handles front to back). Both forearms curl
// about the elbow hinge while turning so the palms face up at the top (supinated, handles across), squeeze, then lower and
// turn back to neutral. Upper arms stay vertical. Bilateral. b8-46 padCurl (b4-curls2 chestOnPad / hingeCurl).
const T = require('./families/b8-46');
T.padCurl(require('./meta/dumbbell-prone-incline-twist-curl.json'), { label: 'Dumbbell Prone Incline Twist Curl', ang: 45, along: 22, foot: [-50, 26], hangOut: 5, hx: 3, axisB: [1, 0, 0], axisT: [0, 0, 1], tgt: [8, -4, 6] });
