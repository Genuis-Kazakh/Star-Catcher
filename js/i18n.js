/* ===== i18n.js — тілдер (kk, en, tr, ja) =====
   t("кілт") — таңдалған тілдегі мәтінді қайтарады.
   Жаңа тіл қосу үшін: STRINGS ішіне блокты көшіріп, LANGS-қа атын қос. */

const LANGS = { kk: "Қазақша", en: "English", tr: "Türkçe", ja: "日本語" };

const STRINGS = {
  kk: {
    tagline: "Жұлдыздарды ұста, комбо жина!", play: "ОЙНАУ",
    skins: "👕 Киімдер", settings: "⚙️ Баптау", board: "🏆 Рейтинг",
    daily: "🎁 Күнделікті сыйлық", dailyDone: "🎁 Сыйлық алынды ✔", dailyToast: "Бүгінгі сыйлық алынған. Ертең кел!",
    highScore: "Рекорд:",
    map1: "🗺 1-карта", map1sub: "Ғарыш алаңы",
    map2: "🌧 2-карта", map2sub: "4 тақта · жұлдыз жаңбыры",
    map3: "🚀 3-карта", map3sub: "Қалықтау · 5 өмір",
    pause: "Үзіліс", resume: "Жалғастыру", restart: "Қайта бастау", toMenu: "Мәзір",
    overTitle: "Раунд аяқталды!", victory: "Жеңдің! 🎉", defeat: "Жеңілдің! ☄️",
    defeatSub: "Метеорит 5 рет тиді. Келесіде уақыт біткенше төзіп көр!",
    newRecord: "🏆 Жаңа рекорд!", maxCombo: "🔥 Макс. комбо:", playAgain: "Қайта ойнау",
    settingsTitle: "Баптаулар", music: "🎵 Музыка", sfx: "🔔 Дыбыс эффектілері", language: "🌐 Тіл",
    hint: "Басқару: A/D немесе ← →, секіру: Бос орын / ↑ (3-картада төрт бағытта ұшасың)\nТелефон: саусақпен сүйре, жоғары сырғыт немесе бас — секіру",
    back: "Артқа", skinsTitle: "Киімдер", equipped: "Киіп тұр ✔", equip: "Кию", notEnough: "Жұлдыз жеткіліксіз 😢",
    boardTitle: "Үздік нәтижелер", boardEmpty: "Әлі нәтиже жоқ. Ойнап көр!",
    rotate: "📱↻\nТелефонды көлденең бұр",
    respawn: "Қайта оралдың!", stunned: "Есің кетті! 💫", magnet: "🧲 Магнит!", double: "✨ x2 ұпай!", time: "⏱ +10 сек!", sec: "с",
    skin_default_suit: "Классикалық", skin_cyan_net_pro: "Көк тор Pro", skin_rose_suit: "Қызғылт", skin_gold_suit: "Алтын",
    mapname_classic: "Ғарыш алаңы", mapname_fourpads: "4 тақта", mapname_hover: "Қалықтау",
  },
  en: {
    tagline: "Catch the stars, build combos!", play: "PLAY",
    skins: "👕 Skins", settings: "⚙️ Settings", board: "🏆 Ranking",
    daily: "🎁 Daily reward", dailyDone: "🎁 Reward claimed ✔", dailyToast: "You already claimed today's reward. Come back tomorrow!",
    highScore: "Best:",
    map1: "🗺 Map 1", map1sub: "Space Arena",
    map2: "🌧 Map 2", map2sub: "4 Pads · Star Rain",
    map3: "🚀 Map 3", map3sub: "Hover · 5 lives",
    pause: "Paused", resume: "Resume", restart: "Restart", toMenu: "Menu",
    overTitle: "Round over!", victory: "You win! 🎉", defeat: "You lost! ☄️",
    defeatSub: "Hit by 5 meteors. Next time, survive until the timer ends!",
    newRecord: "🏆 New record!", maxCombo: "🔥 Max combo:", playAgain: "Play again",
    settingsTitle: "Settings", music: "🎵 Music", sfx: "🔔 Sound effects", language: "🌐 Language",
    hint: "Controls: A/D or ← →, jump: Space / ↑ (Map 3: fly in all four directions)\nPhone: drag with your finger, swipe up or tap to jump",
    back: "Back", skinsTitle: "Skins", equipped: "Equipped ✔", equip: "Equip", notEnough: "Not enough stars 😢",
    boardTitle: "Top scores", boardEmpty: "No scores yet. Give it a try!",
    rotate: "📱↻\nRotate your phone to landscape",
    respawn: "Back in the game!", stunned: "Dizzy! 💫", magnet: "🧲 Magnet!", double: "✨ x2 score!", time: "⏱ +10 sec!", sec: "s",
    skin_default_suit: "Classic", skin_cyan_net_pro: "Blue Net Pro", skin_rose_suit: "Rose", skin_gold_suit: "Gold",
    mapname_classic: "Space Arena", mapname_fourpads: "4 Pads", mapname_hover: "Hover",
  },
  tr: {
    tagline: "Yıldızları yakala, kombo yap!", play: "OYNA",
    skins: "👕 Kıyafetler", settings: "⚙️ Ayarlar", board: "🏆 Sıralama",
    daily: "🎁 Günlük ödül", dailyDone: "🎁 Ödül alındı ✔", dailyToast: "Bugünkü ödülü zaten aldın. Yarın tekrar gel!",
    highScore: "Rekor:",
    map1: "🗺 Harita 1", map1sub: "Uzay Arenası",
    map2: "🌧 Harita 2", map2sub: "4 Platform · Yıldız Yağmuru",
    map3: "🚀 Harita 3", map3sub: "Süzülme · 5 can",
    pause: "Duraklatıldı", resume: "Devam et", restart: "Yeniden başla", toMenu: "Menü",
    overTitle: "Tur bitti!", victory: "Kazandın! 🎉", defeat: "Kaybettin! ☄️",
    defeatSub: "5 göktaşı çarptı. Bir dahaki sefere süre dolana kadar dayan!",
    newRecord: "🏆 Yeni rekor!", maxCombo: "🔥 En yüksek kombo:", playAgain: "Tekrar oyna",
    settingsTitle: "Ayarlar", music: "🎵 Müzik", sfx: "🔔 Ses efektleri", language: "🌐 Dil",
    hint: "Kontroller: A/D veya ← →, zıplama: Boşluk / ↑ (Harita 3'te dört yöne uçarsın)\nTelefon: parmağınla sürükle, yukarı kaydır veya dokun — zıpla",
    back: "Geri", skinsTitle: "Kıyafetler", equipped: "Giyildi ✔", equip: "Giy", notEnough: "Yeterli yıldız yok 😢",
    boardTitle: "En iyi skorlar", boardEmpty: "Henüz skor yok. Bir dene!",
    rotate: "📱↻\nTelefonu yatay çevir",
    respawn: "Geri döndün!", stunned: "Sersemledin! 💫", magnet: "🧲 Mıknatıs!", double: "✨ 2x puan!", time: "⏱ +10 sn!", sec: "sn",
    skin_default_suit: "Klasik", skin_cyan_net_pro: "Mavi Ağ Pro", skin_rose_suit: "Pembe", skin_gold_suit: "Altın",
    mapname_classic: "Uzay Arenası", mapname_fourpads: "4 Platform", mapname_hover: "Süzülme",
  },
  ja: {
    tagline: "星をつかまえて、コンボを決めよう！", play: "プレイ",
    skins: "👕 スキン", settings: "⚙️ 設定", board: "🏆 ランキング",
    daily: "🎁 デイリー報酬", dailyDone: "🎁 受け取り済み ✔", dailyToast: "今日の報酬は受け取り済みです。また明日！",
    highScore: "ハイスコア:",
    map1: "🗺 マップ1", map1sub: "宇宙アリーナ",
    map2: "🌧 マップ2", map2sub: "4つの足場・星の雨",
    map3: "🚀 マップ3", map3sub: "浮遊・ライフ5",
    pause: "一時停止", resume: "再開", restart: "リスタート", toMenu: "メニュー",
    overTitle: "ラウンド終了！", victory: "勝利！🎉", defeat: "敗北… ☄️",
    defeatSub: "隕石が5回当たりました。次は時間切れまで耐えよう！",
    newRecord: "🏆 新記録！", maxCombo: "🔥 最大コンボ:", playAgain: "もう一度",
    settingsTitle: "設定", music: "🎵 音楽", sfx: "🔔 効果音", language: "🌐 言語",
    hint: "操作：A/D または ← →、ジャンプ：スペース / ↑（マップ3では上下左右に飛べます）\nスマホ：指でドラッグ、上にスワイプまたはタップでジャンプ",
    back: "戻る", skinsTitle: "スキン", equipped: "装備中 ✔", equip: "装備", notEnough: "星が足りません 😢",
    boardTitle: "ベストスコア", boardEmpty: "まだ記録がありません。挑戦しよう！",
    rotate: "📱↻\nスマホを横向きにしてください",
    respawn: "復活！", stunned: "目が回った！💫", magnet: "🧲 マグネット！", double: "✨ スコア2倍！", time: "⏱ +10秒！", sec: "秒",
    skin_default_suit: "クラシック", skin_cyan_net_pro: "青いネットPro", skin_rose_suit: "ローズ", skin_gold_suit: "ゴールド",
    mapname_classic: "宇宙アリーナ", mapname_fourpads: "4つの足場", mapname_hover: "浮遊",
  },
};

const LANG_KEY = "starCatcherLang";

// Алдымен сақталған тілді, болмаса браузер тілін қолданамыз
let currentLang = (() => {
  try { const s = localStorage.getItem(LANG_KEY); if (s && STRINGS[s]) return s; } catch (e) {}
  const n = (navigator.language || "en").slice(0, 2).toLowerCase();
  if (n === "ru") return "kk";
  return STRINGS[n] ? n : "en";
})();

// Мәтінді алу: таңдалған тілде жоқ болса, қазақшасын көрсетеді
function t(key) {
  return (STRINGS[currentLang] && STRINGS[currentLang][key]) || STRINGS.kk[key] || key;
}

// HTML ішіндегі data-i18n="кілт" бар барлық элементті аударады
function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
}

function setLanguage(code) {
  if (!STRINGS[code]) return;
  currentLang = code;
  try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
  applyLanguage();
}
