/* ===== game.js — ойынның жүрегі =====
   1) айнымалылар  2) басқару  3) ойын логикасы  4) сурет салу  5) негізгі цикл */

// ---------- 1. АЙНЫМАЛЫЛАР ----------
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = CONFIG.width, H = CONFIG.height;
canvas.width = W; canvas.height = H;

let state = "MENU";      // MENU | PLAYING | PAUSED | GAME_OVER
let run = null;          // ағымдағы раундтың деректері
let clock = 0;           // жалпы уақыт (анимация үшін)
let shake = 0;           // экран дірілі

let selectedMap = 0;
let currentMap = MAPS[0];
let PLATFORMS = currentMap.platforms;

const player = { x: 480, y: 440, w: 34, h: 84, vx: 0, vy: 0, onGround: false, standingOn: null,
                 facing: 1, stun: 0, invuln: 0, jumpBuffer: 0, netPulse: 0 };

const keys = { left: false, right: false, up: false, down: false };
const touch = { targetX: null, targetY: null, startX: 0, startY: 0, startT: 0, jumped: false };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const currentSkin = () => SKINS.find((s) => s.id === SaveSystem.data.inventory.equippedSkin) || SKINS[0];
const comboMultiplier = () => Math.min(1 + Math.floor(run.combo / 5), 10);
const netCenter = () => ({ x: player.x + player.facing * 42, y: player.y - 89 });

const IMG = {};
for (const [key, file] of Object.entries(ASSETS)) { const im = new Image(); im.src = "assets/" + file; IMG[key] = im; }
const ready = (im) => im && im.complete && im.naturalWidth > 0;

// ---------- 2. БАСҚАРУ ----------
addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT") return;   // есім жазып жатқанда ойын пернелері жұмыс істемейді
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") keys.left = true;
  else if (k === "arrowright" || k === "d") keys.right = true;
  else if (k === "arrowdown" || k === "s") keys.down = true;
  else if (k === " " || k === "arrowup" || k === "w") { if (k !== " ") keys.up = true; player.jumpBuffer = 0.12; }
  else if (k === "p" || k === "escape") {
    if (state === "PLAYING") pauseGame(); else if (state === "PAUSED") resumeGame();
  }
  if (k.startsWith("arrow") || k === " ") e.preventDefault();
});
addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") keys.left = false;
  if (k === "arrowright" || k === "d") keys.right = false;
  if (k === "arrowdown" || k === "s") keys.down = false;
  if (k === "arrowup" || k === "w") keys.up = false;
});

// Телефон / тінтуір: сүйреу (3-картада саусақ қайда болса, кейіпкер сонда ұшады)
const toCanvasX = (cx) => { const r = canvas.getBoundingClientRect(); return (cx - r.left) * (W / r.width); };
const toCanvasY = (cy) => { const r = canvas.getBoundingClientRect(); return (cy - r.top) * (H / r.height); };
canvas.addEventListener("pointerdown", (e) => {
  if (state !== "PLAYING") return;
  canvas.setPointerCapture(e.pointerId);
  Object.assign(touch, { startX: e.clientX, startY: e.clientY, startT: performance.now(), jumped: false,
                         targetX: toCanvasX(e.clientX), targetY: toCanvasY(e.clientY) });
});
canvas.addEventListener("pointermove", (e) => {
  if (touch.targetX === null) return;
  touch.targetX = toCanvasX(e.clientX); touch.targetY = toCanvasY(e.clientY);
  if (!touch.jumped && touch.startY - e.clientY > 40) { player.jumpBuffer = 0.15; touch.jumped = true; }
});
const endTouch = (e) => {
  if (touch.targetX === null) return;
  const quick = performance.now() - touch.startT < 220;
  const moved = Math.hypot(e.clientX - touch.startX, e.clientY - touch.startY) > 15;
  if (quick && !moved) player.jumpBuffer = 0.15;
  touch.targetX = null; touch.targetY = null;
};
canvas.addEventListener("pointerup", endTouch);
canvas.addEventListener("pointercancel", endTouch);
document.addEventListener("visibilitychange", () => { if (document.hidden && state === "PLAYING") pauseGame(); });

// ---------- 3. ОЙЫН ЛОГИКАСЫ ----------
function applyMap(i) {
  selectedMap = i; currentMap = MAPS[i]; PLATFORMS = currentMap.platforms;
  for (const pl of PLATFORMS) { if (pl.baseX === undefined) pl.baseX = pl.x; pl.x = pl.baseX; pl.dx = 0; }
  resetPlayer();
}

// Бастапқы орын: ұшатын картада start, қалғанында — платформаның ортасы
function startPos() {
  if (currentMap.start) return currentMap.start;
  const pl = PLATFORMS[currentMap.startPlatform];
  return { x: pl.x + pl.w / 2, y: pl.y };
}

function resetPlayer() {
  const s = startPos();
  Object.assign(player, { x: s.x, y: s.y, vx: 0, vy: 0, onGround: true, standingOn: null, facing: 1, stun: 0, invuln: 0, jumpBuffer: 0, netPulse: 0 });
}

// Кездейсоқ сан генераторы (seed бірдей болса, тізбек бірдей). Онлайн сайыста екі ойыншыға бірдей нысандар түседі
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function startRound(opts = {}) {
  applyMap(selectedMap);
  run = { time: opts.duel ? CONFIG.duelTime : CONFIG.roundTime, duel: !!opts.duel,
          rng: mulberry32(opts.seed != null ? opts.seed : (Math.random() * 4294967296) >>> 0), score: 0, combo: 0, maxCombo: 0, stars: 0, elapsed: 0, spawnTimer: 0.6,
          magnet: 0, double: 0, hits: 0, entities: [], particles: [], popups: [] };
  state = "PLAYING";
  UI.keepAwake();
  UI.show(null, true);
  UI.updateHud(run);
  AudioManager.startMusic();
}
// Онлайн сайыста үзіліс жоқ (қарсылас күтіп қалмасын деп)
function pauseGame()  { if (state !== "PLAYING" || (run && run.duel)) return; state = "PAUSED"; AudioManager.stopMusic(); UI.show("pause", true); }
function resumeGame() { if (state !== "PAUSED") return; state = "PLAYING"; AudioManager.startMusic(); UI.show(null, true); }
function goMenu()     { Duel.leave(); state = "MENU"; run = null; AudioManager.stopMusic(); applyMap(selectedMap); UI.refreshProfile(); UI.show("menu"); }

// defeat = true болса, метеорит 5 рет тиіп, уақыт біткенше жеңілдің
function endRound(defeat = false) {
  state = "GAME_OVER";
  AudioManager.stopMusic(); AudioManager.gameOver();
  const d = SaveSystem.data;
  const duel = run.duel;
  const newRecord = !duel && run.score > d.stats.highScore;
  const coins = defeat ? 0 : Math.floor(run.score / 500);   // жеңілсең, монета берілмейді
  d.stats.totalGamesPlayed++;
  d.stats.maxCombo = Math.max(d.stats.maxCombo, run.maxCombo);
  d.inventory.starsBalance += run.stars;
  d.inventory.cosmicCoins += coins;
  if (!duel) {   // онлайн сайыс жеке рекордқа әсер етпейді
    d.stats.highScore = Math.max(d.stats.highScore, run.score);
    d.topScores.push({ score: run.score, date: new Date().toISOString().slice(0, 10), map: currentMap.id });
    d.topScores.sort((a, b) => b.score - a.score);
    d.topScores = d.topScores.slice(0, 5);
  }
  SaveSystem.save();
  const title = defeat ? "defeat" : currentMap.maxHits ? "victory" : "overTitle";
  if (duel) Duel.finish(run);
  UI.showGameOver({ score: run.score, stars: run.stars, coins, maxCombo: run.maxCombo, newRecord, title, duel });
  // Әлемдік рейтингке жіберу: тек рекорд жақсарса, ескі нәтиже ауысады
  if (!duel && Net.enabled && d.profile.nameSet && run.score > 0) {
    Net.submitScore(d.profile.playerName, run.score).then((res) => UI.setNetMsg(res));
  }
}

function update(dt) {
  clock += dt;
  if (shake > 0) shake = Math.max(0, shake - dt);
  if (state !== "PLAYING") return;

  run.time -= dt; run.elapsed += dt;
  run.magnet = Math.max(0, run.magnet - dt);
  run.double = Math.max(0, run.double - dt);
  if (run.time <= 0) { run.time = 0; endRound(); return; }

  updatePlatforms(dt);
  updatePlayer(dt);
  if (state !== "PLAYING") return;
  updateSpawner(dt);
  updateEntities(dt);
  updateEffects(dt);
  if (run.duel) Duel.tick(run, dt);
  if (state === "PLAYING") UI.updateHud(run);
}

function updatePlatforms(dt) {
  for (const pl of PLATFORMS) {
    pl.dx = 0;
    if (!pl.amp) continue;
    const nx = pl.baseX + Math.sin(run.elapsed * pl.speed + (pl.phase || 0)) * pl.amp;
    pl.dx = nx - pl.x; pl.x = nx;
  }
}

// 3-карта: ауада еркін ұшу (гравитация жоқ, құламайды)
function updateHover(dt) {
  const p = player;
  let ax = 0, ay = 0;
  if (p.stun <= 0) {
    if (keys.left) ax -= 1;
    if (keys.right) ax += 1;
    if (keys.up) ay -= 1;
    if (keys.down) ay += 1;
    if (touch.targetX !== null) {                       // саусақ: дене орталығы саусаққа қарай ұшады
      const dx = touch.targetX - p.x, dy = touch.targetY + 45 - p.y, d = Math.hypot(dx, dy);
      if (d > 12) { ax = dx / d; ay = dy / d; }
    }
  }
  const l = Math.hypot(ax, ay), sp = CONFIG.moveSpeed * 0.95;
  const tx = l ? (ax / l) * sp : 0, ty = l ? (ay / l) * sp : 0;
  p.vx += (tx - p.vx) * Math.min(1, 8 * dt);
  p.vy += (ty - p.vy) * Math.min(1, 8 * dt);
  if (Math.abs(ax) > 0.1) p.facing = ax > 0 ? 1 : -1;
  p.x = clamp(p.x + p.vx * dt, 30, W - 30);
  p.y = clamp(p.y + p.vy * dt, 120, H - 60);
  p.onGround = false; p.standingOn = null;
}

function updatePlayer(dt) {
  const p = player;
  p.stun = Math.max(0, p.stun - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.netPulse = Math.max(0, p.netPulse - dt);
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  if (currentMap.hover) { updateHover(dt); return; }

  if (p.onGround && p.standingOn) p.x += p.standingOn.dx;   // қозғалатын платформа ойыншыны алып жүреді

  let dir = 0;
  if (p.stun <= 0) {
    if (keys.left) dir -= 1;
    if (keys.right) dir += 1;
    if (touch.targetX !== null) { const d = touch.targetX - p.x; if (Math.abs(d) > 10) dir = Math.sign(d); }
  }
  p.vx += (dir * CONFIG.moveSpeed - p.vx) * Math.min(1, 14 * dt);
  if (dir !== 0) p.facing = dir;
  p.x = clamp(p.x + p.vx * dt, 20, W - 20);

  if (p.jumpBuffer > 0 && p.onGround && p.stun <= 0) {
    p.vy = -CONFIG.jumpSpeed; p.onGround = false; p.standingOn = null; p.jumpBuffer = 0; AudioManager.jump();
  }

  const prevY = p.y;
  p.vy += CONFIG.gravity * dt;
  p.y += p.vy * dt;
  p.onGround = false; p.standingOn = null;
  if (p.vy >= 0) {
    for (const pl of PLATFORMS) {
      if (p.x > pl.x - 6 && p.x < pl.x + pl.w + 6 && prevY <= pl.y + 1 && p.y >= pl.y) {
        p.y = pl.y; p.vy = 0; p.onGround = true; p.standingOn = pl; break;
      }
    }
  }

  if (p.y > H + 120) {   // ғарышқа құлап кетсе — бастапқы платформаға қайта оралады
    const s = startPos();
    Object.assign(p, { x: s.x, y: s.y, vx: 0, vy: 0, stun: 0.6, invuln: 1.2 });
    run.combo = 0; shake = 0.3; AudioManager.miss();
    popup(s.x, s.y - 100, t("respawn"), "#ff9aa2");
  }
}

function pickType() {
  const w = currentMap.weights || CONFIG.spawnWeights;   // картаның өз ықтималдығы болса, соны аламыз
  let r = run.rng() * (w.star + w.gold + w.meteor + w.power);
  for (const type of ["star", "gold", "meteor", "power"]) { if ((r -= w[type]) < 0) return type; }
  return "star";
}

function updateSpawner(dt) {
  run.spawnTimer -= dt;
  if (run.spawnTimer > 0) return;
  const R = run.rng;
  const type = pickType();
  const e = {
    type, x: 40 + R() * (W - 80), y: -30, age: 0,
    vx: currentMap.drift ? (R() - 0.5) * 2 * currentMap.drift : 0,        // бүйірге ауытқу
    vy: 130 + currentMap.fallBoost + R() * 90 + Math.min(run.elapsed * 0.8, 90),
    r: { star: 14, gold: 17, meteor: 20, power: 17 }[type],
    rot: R() * 6.28, spin: (R() - 0.5) * 3,
    sway: type === "gold" ? 60 : 0, phase: R() * 6.28, power: null,
  };
  if (type === "power") e.power = ["magnet", "double", "time"][Math.floor(R() * 3)];
  run.entities.push(e);
  run.spawnTimer = Math.max(0.28, (0.95 - run.elapsed * 0.004) * currentMap.spawnScale) * (0.7 + R() * 0.6);
}

function hitsBody(e) {
  const p = player;
  const cx = clamp(e.x, p.x - p.w / 2, p.x + p.w / 2);
  const cy = clamp(e.y, p.y - p.h, p.y);
  return Math.hypot(e.x - cx, e.y - cy) < e.r;
}

function updateEntities(dt) {
  const n = netCenter();
  const alive = [];
  for (const e of run.entities) {
    if (state !== "PLAYING") break;                      // раунд аяқталса, тоқтаймыз
    e.age += dt;
    if (e.sway) e.x += Math.cos(e.age * 2.2 + e.phase) * e.sway * 2.2 * dt;
    if (e.vx) { e.x += e.vx * dt; if (e.x < 10 || e.x > W - 10) e.vx = -e.vx; }   // шетке тисе, кері қайтады
    if (run.magnet > 0 && e.type !== "meteor") {
      const dx = n.x - e.x, dy = n.y - e.y, d = Math.hypot(dx, dy);
      if (d < 260 && d > 1) { e.x += (dx / d) * 420 * dt; e.y += (dy / d) * 420 * dt; }
    }
    e.x = clamp(e.x, 10, W - 10);
    e.y += e.vy * dt; e.rot += e.spin * dt;

    const dist = Math.hypot(e.x - n.x, e.y - n.y);
    if (e.type !== "meteor") {
      if (dist < e.r + CONFIG.netRadius) { catchEntity(e); continue; }
    } else if (player.invuln <= 0 && (dist < e.r + CONFIG.netRadius - 10 || hitsBody(e))) {
      hitMeteor(e); continue;
    }
    if (e.y > H + 40) {
      if (e.type === "star" || e.type === "gold") { if (run.combo > 0) AudioManager.miss(); run.combo = 0; }
      continue;
    }
    alive.push(e);
  }
  run.entities = alive;
}

function catchEntity(e) {
  player.netPulse = 0.2;
  if (e.type === "power") {
    const names = { magnet: t("magnet"), double: t("double"), time: t("time") };
    if (e.power === "magnet") run.magnet = CONFIG.powerTime;
    if (e.power === "double") run.double = CONFIG.powerTime;
    if (e.power === "time")   run.time += 10;
    burst(e.x, e.y, "#ff7ad9", 22); popup(e.x, e.y, names[e.power], "#ffd9f4");
    AudioManager.powerUp();
    return;
  }
  run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
  const pts = (e.type === "gold" ? 50 : 10) * comboMultiplier() * (run.double > 0 ? 2 : 1);
  run.score += pts;
  run.stars += e.type === "gold" ? 5 : 1;
  burst(e.x, e.y, e.type === "gold" ? "#ffd34d" : "#3ff2ff", e.type === "gold" ? 28 : 14);
  popup(e.x, e.y, "+" + pts, e.type === "gold" ? "#ffd34d" : "#ffffff");
  AudioManager.catchStar(run.combo, e.type === "gold");
}

function hitMeteor(e) {
  const st = currentMap.hover ? 0.5 : CONFIG.stunTime;   // ұшатын картада естен тану қысқарақ
  player.stun = st; player.invuln = st + 0.8;
  if (!currentMap.hover) { player.vx = 0; player.vy = -220; player.onGround = false; player.standingOn = null; }
  run.combo = 0; shake = 0.45;
  burst(e.x, e.y, "#9aa0b4", 26); popup(e.x, e.y - 20, t("stunned"), "#ff9aa2");
  AudioManager.meteor();
  if (currentMap.maxHits) {                              // 3-карта: өмірлерді санау
    run.hits++;
    if (run.hits >= currentMap.maxHits) endRound(true);  // 5 рет тисе — жеңілу
  }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = 80 + Math.random() * 200;
    run.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, max: 0.9, size: 2 + Math.random() * 3, color });
  }
}
function popup(x, y, text, color) { run.popups.push({ x, y, text, color, life: 0.9 }); }
function updateEffects(dt) {
  for (const q of run.particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; }
  run.particles = run.particles.filter((q) => q.life > 0);
  for (const tx of run.popups) { tx.y -= 55 * dt; tx.life -= dt; }
  run.popups = run.popups.filter((tx) => tx.life > 0);
}

// ---------- 4. СУРЕТ САЛУ ----------
const ASTRO = { drawH: 112, bodyCx: 0.5985, feetY: 0.949 };
const PLAT  = { surface: 0.93, walk: 0.2, squash: 0.8 };

function starPath(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

function drawImg(im, cx, cy, size, rot = 0) {
  const h = size * im.naturalHeight / im.naturalWidth;
  ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot);
  ctx.drawImage(im, -size / 2, -h / 2, size, h);
  ctx.restore();
}

function drawBackground() {
  const im = IMG.bg;
  if (ready(im)) {
    const w = im.naturalWidth * (H / im.naturalHeight), range = w - W;
    const off = range * (0.82 + Math.sin(clock * 0.12) * 0.18);
    ctx.drawImage(im, -off, 0, w, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a0428"); g.addColorStop(1, "#4a1a8c");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = "rgba(4, 2, 24, 0.25)"; ctx.fillRect(0, 0, W, H);
  if (currentMap.tint) { ctx.fillStyle = currentMap.tint; ctx.fillRect(0, 0, W, H); }
}

function drawPlatform(pl) {
  const im = IMG.platform;
  if (!ready(im)) {
    ctx.fillStyle = "#3ff2ff"; ctx.fillRect(pl.x, pl.y - 4, pl.w, 10);
    ctx.fillStyle = "#2a1457"; ctx.fillRect(pl.x + 10, pl.y + 6, pl.w - 20, 30);
    return;
  }
  const w = pl.w / PLAT.surface, h = w * im.naturalHeight / im.naturalWidth * PLAT.squash;
  ctx.drawImage(im, pl.x + pl.w / 2 - w / 2, pl.y - PLAT.walk * h, w, h);
}

function drawEntity(e) {
  const im = IMG[e.type];
  if (!ready(im)) {
    ctx.fillStyle = e.type === "meteor" ? "#6b6f85" : "#ffd34d";
    if (e.type === "meteor") { ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill(); }
    else { starPath(e.x, e.y, e.r, e.rot); ctx.fill(); }
    return;
  }
  if (e.type === "star")   drawImg(im, e.x, e.y, e.r * 2.7, Math.sin(e.age * 3 + e.phase) * 0.25);
  if (e.type === "gold")   drawImg(im, e.x, e.y, e.r * 3.0, Math.sin(e.age * 2 + e.phase) * 0.2);
  if (e.type === "meteor") drawImg(im, e.x, e.y, e.r * 2.5, e.rot);
  if (e.type === "power") {
    drawImg(im, e.x, e.y, e.r * 2.7, 0);
    ctx.fillStyle = "rgba(13,18,64,.9)"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(e.x + 15, e.y + 15, 10, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText({ magnet: "🧲", double: "x2", time: "⏱" }[e.power], e.x + 15, e.y + 16);
  }
}

function drawPlayer() {
  const p = player, skin = currentSkin(), n = netCenter();
  const skinOk = skin.img && ready(IMG[skin.img]);                 // скин суреті жүктелмесе, негізгі астронавт көрсетіледі
  const im = skinOk ? IMG[skin.img] : IMG.astro;
  const A = skinOk ? (skin.draw || ASTRO) : ASTRO;
  const hov = currentMap.hover;
  const R = CONFIG.netRadius * (1 + p.netPulse * 1.2);

  // Скиндерде тор суреті жоқ болғандықтан, қармау аймағын кейіпкермен энергия сызығы жалғайды
  if (skin.img) {
    ctx.save(); ctx.strokeStyle = skin.net; ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.shadowColor = skin.net; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(p.x + p.facing * 8, p.y - 62); ctx.lineTo(n.x, n.y); ctx.stroke(); ctx.restore();
  }

  // Қармау аймағы
  ctx.save();
  ctx.shadowColor = skin.net; ctx.shadowBlur = 16;
  ctx.globalAlpha = 0.12; ctx.fillStyle = skin.net; ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, 7); ctx.fill();
  ctx.globalAlpha = 0.7;  ctx.strokeStyle = skin.net; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -clock * 20;
  ctx.stroke();
  ctx.restore();

  // Ұшатын картада қозғалтқыш жарқылы және тербеліс
  const bob = hov ? Math.sin(clock * 3) * 5 : state === "MENU" ? Math.sin(clock * 2.5) * 2 : 0;
  if (hov) {
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = skin.net;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + bob + 6, 16, 5 + Math.random() * 3, 0, 0, 7); ctx.fill(); ctx.restore();
  }

  const walk = state === "PLAYING" && p.onGround ? Math.min(1, Math.abs(p.vx) / 200) : 0;
  const stretch = state === "PLAYING" && !hov ? clamp(-p.vy / 6000, -0.1, 0.12) : 0;
  ctx.save();
  ctx.translate(p.x, p.y + bob - Math.abs(Math.sin(clock * 14)) * 3 * walk);
  ctx.rotate(Math.sin(clock * 14) * 0.05 * walk + (p.stun > 0 ? Math.sin(clock * 30) * 0.08 : 0) + (hov ? p.vx / 3500 : 0));
  ctx.scale(1 - stretch * 0.5, 1 + stretch + Math.sin(clock * 3) * 0.012);
  if (p.invuln > 0 && state === "PLAYING" && Math.floor(clock * 20) % 2 === 0) ctx.globalAlpha = 0.5;
  if (ready(im)) {
    ctx.scale((skinOk && skin.faceRight ? 1 : -1) * p.facing, 1);
    ctx.shadowColor = skin.suit; ctx.shadowBlur = 10;
    const h = A.drawH, w = h * im.naturalWidth / im.naturalHeight;
    ctx.drawImage(im, -A.bodyCx * w, -A.feetY * h, w, h);
  } else {
    ctx.fillStyle = skin.suit; ctx.fillRect(-p.w / 2, -p.h, p.w, p.h);
  }
  ctx.restore();

  if (p.stun > 0) {
    ctx.fillStyle = "#ffe066";
    for (let i = 0; i < 3; i++) { const a = clock * 6 + i * 2.1; starPath(p.x + Math.cos(a) * 22, p.y - 102 + Math.sin(a) * 6, 6, a); ctx.fill(); }
  }
  if (run && run.magnet > 0 && state === "PLAYING") {
    ctx.save(); ctx.strokeStyle = `rgba(255,122,217,${0.25 + 0.15 * Math.sin(clock * 8)})`; ctx.setLineDash([8, 10]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(n.x, n.y, 260, 0, 7); ctx.stroke(); ctx.restore();
  }
}

function draw() {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 30, (Math.random() - 0.5) * shake * 30);
  drawBackground();
  PLATFORMS.forEach(drawPlatform);
  if (run) run.entities.forEach(drawEntity);
  drawPlayer();
  if (run) {
    for (const q of run.particles) { ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold 24px 'Trebuchet MS','Hiragino Sans','Yu Gothic','Meiryo',sans-serif";
    for (const tx of run.popups) { ctx.globalAlpha = Math.min(1, tx.life * 2); ctx.fillStyle = tx.color; ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 4; ctx.strokeText(tx.text, tx.x, tx.y); ctx.fillText(tx.text, tx.x, tx.y); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- 5. НЕГІЗГІ ЦИКЛ ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

SaveSystem.load();
UI.init();
applyMap(0);
requestAnimationFrame(frame);
Net.init().then(() => UI.refreshProfile());   // онлайн бөлімді қосуға әрекет жасайды (қосылмаса — офлайн)
