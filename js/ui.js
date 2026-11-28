/* ===== ui.js — мәзір, HUD, терезелер ===== */

const $ = (id) => document.getElementById(id);

const UI = {
  cache: {},

  set(id, text) {
    text = String(text);
    if (this.cache[id] !== text) { this.cache[id] = text; $(id).textContent = text; }
  },

  show(name, hud = false) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("hidden", s.id !== name));
    $("hud").classList.toggle("hidden", !hud);
  },

  toast(msg) {
    const el = $("toast");
    el.textContent = msg; el.classList.remove("hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
  },

  refreshProfile() {
    const d = SaveSystem.data;
    d.profile.rankTitle = SaveSystem.rankFor(d.stats.highScore);
    this.set("hudName", d.profile.playerName);      this.set("mName", d.profile.playerName);
    this.set("hudRank", d.profile.rankTitle);       this.set("mRank", d.profile.rankTitle);
    this.set("hudStars", d.inventory.starsBalance); this.set("mStars", d.inventory.starsBalance);
    this.set("hudCoins", d.inventory.cosmicCoins);  this.set("mCoins", d.inventory.cosmicCoins);
    this.set("mHigh", d.stats.highScore);
    const today = new Date().toISOString().slice(0, 10);
    $("dailyBtn").textContent = d.lastDailyClaim === today ? t("dailyDone") : t("daily");
  },

  // Ойын кезінде әр кадрда шақырылады
  updateHud(run) {
    this.set("score", run.score.toLocaleString("en-US"));
    const combo = $("combo");
    combo.classList.toggle("hidden", run.combo < 2);
    if (run.combo >= 2) this.set("combo", `🔥 ${run.combo}  x${comboMultiplier()}`);
    const tm = Math.ceil(run.time);
    this.set("time", String(Math.floor(tm / 60)).padStart(2, "0") + ":" + String(tm % 60).padStart(2, "0"));
    $("timer").classList.toggle("low", tm <= 10);
    const s = t("sec");
    let p = "";
    if (run.magnet > 0) p += `🧲 ${Math.ceil(run.magnet)}${s}   `;
    if (run.double > 0) p += `✨ x2 ${Math.ceil(run.double)}${s}`;
    this.set("powers", p);
    // Өмірлер (тек maxHits бар картада, яғни 3-картада)
    const lives = $("lives");
    if (currentMap.maxHits) {
      lives.classList.remove("hidden");
      this.set("lives", "❤️".repeat(currentMap.maxHits - run.hits) + "🖤".repeat(run.hits));
    } else lives.classList.add("hidden");
  },

  // r.title: "overTitle" | "victory" | "defeat"
  showGameOver(r) {
    this.set("goTitle", t(r.title));
    this.set("goSub", t("defeatSub"));
    $("goSub").classList.toggle("hidden", r.title !== "defeat");
    this.set("goScore", r.score.toLocaleString("en-US"));
    this.set("goStars", r.stars); this.set("goCoins", r.coins); this.set("goCombo", r.maxCombo);
    $("newRecord").classList.toggle("hidden", !r.newRecord);
    this.refreshProfile();
    this.show("gameover", false);
  },

  claimDaily() {
    const d = SaveSystem.data;
    const today = new Date().toISOString().slice(0, 10);
    if (d.lastDailyClaim === today) { this.toast(t("dailyToast")); return; }
    d.lastDailyClaim = today;
    d.inventory.starsBalance += 100; d.inventory.cosmicCoins += 5;
    SaveSystem.save(); this.refreshProfile();
    AudioManager.init(); AudioManager.powerUp();
    this.toast("🎁 +100 ⭐  +5 🪙");
  },

  renderSkins() {
    const inv = SaveSystem.data.inventory;
    const list = $("skinList");
    list.innerHTML = "";
    for (const skin of SKINS) {
      const owned = inv.unlockedSkins.includes(skin.id);
      const equipped = inv.equippedSkin === skin.id;
      const b = document.createElement("button");
      b.className = "skin" + (equipped ? " equipped" : "");
      b.innerHTML = `<span class="swatch" style="background:${skin.suit}${skin.img ? ` url(assets/${ASSETS[skin.img]}) center top / cover no-repeat` : ""};box-shadow:0 0 0 .2em ${skin.net}"></span>
                     <b>${t("skin_" + skin.id)}</b><small>${equipped ? t("equipped") : owned ? t("equip") : "⭐ " + skin.cost}</small>`;
      b.onclick = () => {
        if (!owned) {
          if (inv.starsBalance < skin.cost) { this.toast(t("notEnough")); return; }
          inv.starsBalance -= skin.cost; inv.unlockedSkins.push(skin.id);
        }
        inv.equippedSkin = skin.id;
        SaveSystem.save(); this.refreshProfile(); this.renderSkins();
      };
      list.appendChild(b);
    }
  },

  renderBoard() {
    const list = $("boardList");
    list.innerHTML = "";
    const top = SaveSystem.data.topScores;
    if (!top.length) { list.innerHTML = `<li>${t("boardEmpty")}</li>`; return; }
    top.forEach((s) => {
      const key = "mapname_" + s.map;
      const mapLabel = STRINGS[currentLang][key] ? t(key) : (s.map || "");
      const li = document.createElement("li");
      li.textContent = `${s.score.toLocaleString("en-US")} — ${mapLabel} — ${s.date}`;
      list.appendChild(li);
    });
  },

  updateLangButtons() {
    document.querySelectorAll(".langBtn").forEach((b) => b.classList.toggle("active", b.dataset.lang === currentLang));
  },

  init() {
    applyLanguage();   // барлық data-i18n мәтіндерін таңдалған тілге аударады

    $("playBtn").onclick = () => { AudioManager.init(); AudioManager.resume(); startRound(); };
    $("againBtn").onclick = () => { AudioManager.resume(); startRound(); };
    $("restartBtn").onclick = () => startRound();
    $("pauseBtn").onclick = () => pauseGame();
    $("resumeBtn").onclick = () => resumeGame();
    $("pauseMenuBtn").onclick = () => goMenu();
    $("goMenuBtn").onclick = () => goMenu();
    $("dailyBtn").onclick = () => this.claimDaily();
    $("skinsBtn").onclick = () => { this.renderSkins(); this.show("skins"); };
    $("settingsBtn").onclick = () => this.show("settings");
    $("boardBtn").onclick = () => { this.renderBoard(); this.show("board"); };

    // Карта таңдау
    document.querySelectorAll(".mapBtn").forEach((b) => {
      b.onclick = () => {
        applyMap(+b.dataset.map);
        document.querySelectorAll(".mapBtn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });
    document.querySelectorAll(".back").forEach((b) => (b.onclick = () => this.show("menu")));

    // Тіл батырмалары (Баптаулар ішінде)
    for (const [code, name] of Object.entries(LANGS)) {
      const b = document.createElement("button");
      b.className = "langBtn"; b.dataset.lang = code; b.textContent = name;
      b.onclick = () => { setLanguage(code); this.updateLangButtons(); this.refreshProfile(); };
      $("langRow").appendChild(b);
    }
    this.updateLangButtons();

    // Дыбыс жүгірткілері
    const s = SaveSystem.data.settings;
    $("musicVol").value = s.musicVolume; $("sfxVol").value = s.sfxVolume;
    $("musicVol").oninput = (e) => { s.musicVolume = +e.target.value; AudioManager.applyVolumes(); SaveSystem.save(); };
    $("sfxVol").oninput = (e) => { s.sfxVolume = +e.target.value; AudioManager.applyVolumes(); SaveSystem.save(); };

    document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) b.blur(); });

    this.refreshProfile();
    this.show("menu");
  },
};
