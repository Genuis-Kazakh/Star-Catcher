/* ===== save.js — прогресті сақтау (GDD 5.2 схемасы) =====
   localStorage — браузердің ішіндегі шағын жад. Бет жабылса да сақталады. */

const SAVE_KEY = "starCatcherSave_v1";

const SaveSystem = {
  data: null,

  // Бастапқы (бос) профиль
  defaults() {
    return {
      version: "1.0.0",
      profile: { playerName: "AstroDave", rankTitle: "Stardust Cadet", avatarId: "astro_dave_default", nameSet: false },
      stats: { highScore: 0, totalGamesPlayed: 0, maxCombo: 0 },
      inventory: { starsBalance: 0, cosmicCoins: 0, unlockedSkins: ["default_suit"], equippedSkin: "default_suit" },
      settings: { musicVolume: 0.7, sfxVolume: 1.0, controlScheme: "TOUCH_DRAG" },
      topScores: [],
      lastDailyClaim: "",
    };
  },

  load() {
    const def = this.defaults();
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (saved) {
        for (const key of Object.keys(def)) {
          const isObj = def[key] && typeof def[key] === "object" && !Array.isArray(def[key]);
          if (saved[key] === undefined) continue;
          def[key] = isObj ? Object.assign({}, def[key], saved[key]) : saved[key];
        }
      }
    } catch (e) { /* бұзылған сақтау болса, жаңадан бастаймыз */ }
    this.data = def;
    return def;
  },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) {}
  },

  // Рекордқа қарай атақ беру
  rankFor(highScore) {
    if (highScore >= 15000) return "Galaxy Legend";
    if (highScore >= 5000)  return "Nova Pilot";
    if (highScore >= 1500)  return "Comet Rider";
    return "Stardust Cadet";
  },
};
