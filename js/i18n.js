/* ===== i18n.js — тілдер (kk, en, tr, ja) =====
   t("кілт") — таңдалған тілдегі мәтінді қайтарады.
   Жаңа тіл қосу үшін: STRINGS ішіне блокты көшіріп, LANGS-қа атын қос. */

const LANGS = { kk: "Қазақша", en: "English", tr: "Türkçe", ja: "日本語" };

const STRINGS = {
  kk: {
    fsTitle: "Толық экран", installTitle: "Қолданба ретінде орнату", installIOS: "Safari-де «Бөлісу» ⬆ → «Басты экранға қосу» басыңыз", installAndroid: "Браузер мәзірі ⋮ → «Қолданбаны орнату» немесе «Басты экранға қосу»", installDone: "Орнатылды! Басты экраннан ашыңыз 🎉",
    duelBtn: "⚔️ Онлайн сайыс", duelTitle: "Онлайн сайыс", duelCreate: "Бөлме жасау", duelJoin: "Қосылу", duelCodePh: "КОД",
    duelWaiting: "Қарсылас күтілуде…", duelShare: "Осы кодты досыңа жібер:", duelFound: "Қарсылас табылды: ",
    duelNotFound: "Бөлме табылмады", duelFull: "Бөлме толы немесе басталып кетті",
    duelOffline: "Онлайн әлі қосылмаған (нұсқаулықты қара)", duelFile: "Онлайн үшін Live Server немесе GitHub Pages арқылы аш",
    duelGo: "БАСТАЛДЫ!", duelVs: "Қарсылас:", duelWin: "Жеңдің! 🏆", duelLose: "Жеңілдің 😢", duelDraw: "Тең! 🤝",
    duelWaitOpp: "Қарсыластың аяқтауын күтудемін…", duelOppLeft: "Қарсылас шығып кетті", duelYou: "Сен", duelAhead: "алдасың", duelBehind: "артта",
    boardGlobal: "🌍 Әлемдік рейтинг", boardLocal: "Жергілікті нәтижелер (онлайн өшірулі)", boardLoading: "Жүктелуде…",
    boardYou: "Сенің үздік нәтижең:", boardErr: "Рейтингті жүктеу мүмкін болмады",
    nameTitle: "Есіміңді енгіз", nameHint: "3–14 таңба: әріп, сан, _ немесе -", nameOk: "Сақтау", nameBad: "Есім жарамсыз",
    nameTaken: "Бұл есім бос емес", nameLabel: "👤 Есім", nameChange: "Өзгерту",
    scoreSent: "🌍 Рейтингке жіберілді!", scoreTaken: "Бұл есім басқа ойыншыға тиесілі. Есіміңді өзгерт.",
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
    skin_default_suit: "Классикалық", skin_white: "White", skin_kageyama: "Kageyama", skin_green: "Green",
    mapname_classic: "Ғарыш алаңы", mapname_fourpads: "4 тақта", mapname_hover: "Қалықтау",
  },
  en: {
    fsTitle: "Full screen", installTitle: "Install as an app", installIOS: "In Safari tap Share ⬆ → Add to Home Screen", installAndroid: "Browser menu ⋮ → Install app / Add to Home screen", installDone: "Installed! Open it from your home screen 🎉",
    duelBtn: "⚔️ Online duel", duelTitle: "Online duel", duelCreate: "Create room", duelJoin: "Join", duelCodePh: "CODE",
    duelWaiting: "Waiting for opponent…", duelShare: "Send this code to your friend:", duelFound: "Opponent found: ",
    duelNotFound: "Room not found", duelFull: "Room is full or already started",
    duelOffline: "Online is not set up yet (see the guide)", duelFile: "Open via Live Server or GitHub Pages to play online",
    duelGo: "GO!", duelVs: "Opponent:", duelWin: "You win! 🏆", duelLose: "You lost 😢", duelDraw: "Draw! 🤝",
    duelWaitOpp: "Waiting for the opponent to finish…", duelOppLeft: "Opponent left", duelYou: "You", duelAhead: "ahead", duelBehind: "behind",
    boardGlobal: "🌍 Global ranking", boardLocal: "Local scores (online is off)", boardLoading: "Loading…",
    boardYou: "Your best:", boardErr: "Could not load the ranking",
    nameTitle: "Choose your username", nameHint: "3–14 characters: letters, digits, _ or -", nameOk: "Save", nameBad: "Invalid name",
    nameTaken: "This name is taken", nameLabel: "👤 Name", nameChange: "Change",
    scoreSent: "🌍 Sent to the leaderboard!", scoreTaken: "This name belongs to another player. Change your name.",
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
    skin_default_suit: "Classic", skin_white: "White", skin_kageyama: "Kageyama", skin_green: "Green",
    mapname_classic: "Space Arena", mapname_fourpads: "4 Pads", mapname_hover: "Hover",
  },
  tr: {
    fsTitle: "Tam ekran", installTitle: "Uygulama olarak yükle", installIOS: "Safari’de Paylaş ⬆ → Ana Ekrana Ekle’ye dokun", installAndroid: "Tarayıcı menüsü ⋮ → Uygulamayı yükle / Ana ekrana ekle", installDone: "Yüklendi! Ana ekrandan aç 🎉",
    duelBtn: "⚔️ Online düello", duelTitle: "Online düello", duelCreate: "Oda kur", duelJoin: "Katıl", duelCodePh: "KOD",
    duelWaiting: "Rakip bekleniyor…", duelShare: "Bu kodu arkadaşına gönder:", duelFound: "Rakip bulundu: ",
    duelNotFound: "Oda bulunamadı", duelFull: "Oda dolu veya oyun başladı",
    duelOffline: "Online henüz kurulmadı (rehbere bak)", duelFile: "Online oynamak için Live Server veya GitHub Pages ile aç",
    duelGo: "BAŞLA!", duelVs: "Rakip:", duelWin: "Kazandın! 🏆", duelLose: "Kaybettin 😢", duelDraw: "Berabere! 🤝",
    duelWaitOpp: "Rakibin bitirmesi bekleniyor…", duelOppLeft: "Rakip ayrıldı", duelYou: "Sen", duelAhead: "öndesin", duelBehind: "geridesin",
    boardGlobal: "🌍 Dünya sıralaması", boardLocal: "Yerel skorlar (online kapalı)", boardLoading: "Yükleniyor…",
    boardYou: "En iyi skorun:", boardErr: "Sıralama yüklenemedi",
    nameTitle: "Kullanıcı adını seç", nameHint: "3–14 karakter: harf, rakam, _ veya -", nameOk: "Kaydet", nameBad: "Geçersiz ad",
    nameTaken: "Bu ad alınmış", nameLabel: "👤 Ad", nameChange: "Değiştir",
    scoreSent: "🌍 Sıralamaya gönderildi!", scoreTaken: "Bu ad başka bir oyuncuya ait. Adını değiştir.",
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
    skin_default_suit: "Klasik", skin_white: "White", skin_kageyama: "Kageyama", skin_green: "Green",
    mapname_classic: "Uzay Arenası", mapname_fourpads: "4 Platform", mapname_hover: "Süzülme",
  },
  ja: {
    fsTitle: "全画面", installTitle: "アプリとしてインストール", installIOS: "Safariで共有 ⬆ →「ホーム画面に追加」をタップ", installAndroid: "ブラウザメニュー ⋮ →「アプリをインストール」/「ホーム画面に追加」", installDone: "インストールしました！ホーム画面から開いてください 🎉",
    duelBtn: "⚔️ オンライン対戦", duelTitle: "オンライン対戦", duelCreate: "ルームを作る", duelJoin: "参加", duelCodePh: "コード",
    duelWaiting: "対戦相手を待っています…", duelShare: "このコードを友達に送ろう：", duelFound: "対戦相手が見つかりました：",
    duelNotFound: "ルームが見つかりません", duelFull: "ルームが満員か、すでに開始しています",
    duelOffline: "オンラインが未設定です（ガイドを見てください）", duelFile: "オンラインで遊ぶにはLive ServerかGitHub Pagesで開いてください",
    duelGo: "スタート！", duelVs: "対戦相手：", duelWin: "勝利！🏆", duelLose: "敗北 😢", duelDraw: "引き分け！🤝",
    duelWaitOpp: "相手の終了を待っています…", duelOppLeft: "相手が退出しました", duelYou: "あなた", duelAhead: "リード", duelBehind: "ビハインド",
    boardGlobal: "🌍 世界ランキング", boardLocal: "ローカル記録（オンライン無効）", boardLoading: "読み込み中…",
    boardYou: "あなたのベスト：", boardErr: "ランキングを読み込めません",
    nameTitle: "ユーザー名を決めよう", nameHint: "3〜14文字：文字・数字・_・-", nameOk: "保存", nameBad: "無効な名前",
    nameTaken: "この名前は使われています", nameLabel: "👤 名前", nameChange: "変更",
    scoreSent: "🌍 ランキングに送信しました！", scoreTaken: "この名前は別のプレイヤーのものです。名前を変更してください。",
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
    skin_default_suit: "クラシック", skin_white: "White", skin_kageyama: "Kageyama", skin_green: "Green",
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
