/* ===== config.js — ойынның барлық баптауы бір жерде ===== */

const CONFIG = {
  width: 960, height: 540,
  roundTime: 120,        // раунд ұзақтығы (секунд)
  gravity: 1700, jumpSpeed: 720, moveSpeed: 320,
  netRadius: 40,         // торды қармау радиусы
  stunTime: 1.0,         // метеорит ұрса, естен тану уақыты
  powerTime: 5,          // бонустың әсер ету уақыты
  spawnWeights: { star: 65, gold: 15, meteor: 15, power: 5 },   // нысандардың ықтималдығы
};

/* ===== КАРТАЛАР =====
   nameKey/subKey — аударма кілттері (i18n.js ішінде)
   platforms: x, y, w;  amp/speed/phase — тербеліс
   spawnScale: кіші болса нысандар жиірек түседі;  fallBoost: қосымша жылдамдық
   drift: нысандардың бүйірге ауытқуы;  weights: осы картаның өз ықтималдықтары
   hover: true болса — ойыншы ұшады, тақта керек емес
   maxHits: осынша метеорит тисе жеңіледі
   start: ұшатын картадағы бастапқы орын */
const MAPS = [
  {
    id: "classic", nameKey: "map1", subKey: "map1sub",
    spawnScale: 1, fallBoost: 0, startPlatform: 1, tint: null,
    platforms: [
      { x: 30,  y: 440, w: 270 }, { x: 360, y: 440, w: 240 }, { x: 660, y: 440, w: 270 },
      { x: 130, y: 322, w: 260 }, { x: 570, y: 322, w: 260 },
      { x: 380, y: 205, w: 200 },
    ],
  },
  {
    id: "fourpads", nameKey: "map2", subKey: "map2sub",
    spawnScale: 0.6, fallBoost: 45, startPlatform: 0, tint: "rgba(255, 90, 170, 0.14)",
    platforms: [
      { x: 40,  y: 440, w: 230 },
      { x: 290, y: 330, w: 200, amp: 70, speed: 0.9, phase: 0 },
      { x: 520, y: 440, w: 200, amp: 70, speed: 0.7, phase: 2 },
      { x: 730, y: 330, w: 200 },
    ],
  },
  {
    id: "hover", nameKey: "map3", subKey: "map3sub",
    hover: true, maxHits: 5, start: { x: 480, y: 380 }, startPlatform: 0,
    spawnScale: 0.7, fallBoost: 30, drift: 70,
    weights: { star: 50, gold: 15, meteor: 30, power: 5 },
    tint: "rgba(40, 200, 255, 0.10)",
    platforms: [],
  },
];

// Киімдер: атаулары i18n.js ішінде (skin_ + id)
const SKINS = [
  { id: "default_suit", cost: 0,   suit: "#ffffff", net: "#3ff2ff" },
  { id: "cyan_net_pro", cost: 200, suit: "#9fd0ff", net: "#6bb7ff" },
  { id: "rose_suit",    cost: 300, suit: "#ffc2e2", net: "#ff7ad9" },
  { id: "gold_suit",    cost: 500, suit: "#ffe08a", net: "#ffd34d" },
];

const ASSETS = {
  bg: "background.jpg", astro: "astronaut.png", platform: "platform.png",
  star: "star.png", gold: "star_glow.png", meteor: "asteroid.png", power: "orb.png",
};
