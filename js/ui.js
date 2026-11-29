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
    $("setName").textContent = d.profile.playerName;
    const today = new Date().toISOString().slice(0, 10);
    $("dailyBtn").textContent = d.lastDailyClaim === today ? t("dailyDone") : t("daily");
    $("fsBtn").title = t("fsTitle"); $("installBtn").title = t("installTitle");
  },

  // ---------- Қолданба режимі: толық экран, орнату, экран өшпеуі ----------
  initApp() {
    const standalone = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const root = document.documentElement;
    const canFS = !!(root.requestFullscreen || root.webkitRequestFullscreen);
    let deferred = null;

    // Толық экран батырмасы (қолданба ретінде орнатылса, керек емес)
    if (canFS && !standalone) $("fsBtn").classList.remove("hidden");
    $("fsBtn").onclick = () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      Promise.resolve(req.call(root, { navigationUI: "hide" })).then(() => {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});   // көлденең бұрады
      }).catch(() => {});
    };

    // Орнату батырмасы: Android — браузер рұқсат бергенде; iPhone — нұсқау көрсетеді
    if (!standalone && isIOS) $("installBtn").classList.remove("hidden");
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; $("installBtn").classList.remove("hidden"); });
    window.addEventListener("appinstalled", () => { deferred = null; $("installBtn").classList.add("hidden"); this.toast(t("installDone")); });
    $("installBtn").onclick = async () => {
      if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; $("installBtn").classList.add("hidden"); }
      else this.toast(t(isIOS ? "installIOS" : "installAndroid"));
    };

    // Ұзақ басқанда мәзір шықпасын
    $("stage").addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("visibilitychange", () => { if (!document.hidden && typeof state !== "undefined" && state === "PLAYING") this.keepAwake(); });
  },

  // Ойын кезінде телефон экраны өшіп қалмасын
  async keepAwake() {
    try { if ("wakeLock" in navigator) await navigator.wakeLock.request("screen"); } catch (e) {}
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
    const lives = $("lives");
    if (currentMap.maxHits) {
      lives.classList.remove("hidden");
      this.set("lives", "❤️".repeat(Math.max(0, currentMap.maxHits - run.hits)) + "🖤".repeat(Math.min(run.hits, currentMap.maxHits)));
    } else lives.classList.add("hidden");
    $("pauseBtn").classList.toggle("hidden", !!run.duel);   // онлайн сайыста үзіліс жоқ
    this.updateDuelHud();
  },

  // ---------- Рейтингке жіберу хабары ----------
  setNetMsg(res) {
    if (!res) return;
    if (res.ok && res.improved) $("netMsg").textContent = t("scoreSent");
    else if (res.reason === "taken") $("netMsg").textContent = t("scoreTaken");
  },

  showGameOver(r) {
    this.set("goTitle", t(r.title));
    this.set("goSub", t("defeatSub"));
    $("goSub").classList.toggle("hidden", r.title !== "defeat");
    this.set("goScore", r.score.toLocaleString("en-US"));
    this.set("goStars", r.stars); this.set("goCoins", r.coins); this.set("goCombo", r.maxCombo);
    $("newRecord").classList.toggle("hidden", !r.newRecord);
    $("netMsg").textContent = "";
    $("againBtn").classList.toggle("hidden", !!r.duel);
    $("duelBox").classList.toggle("hidden", !r.duel);
    this.refreshProfile();
    this.show("gameover", false);
    if (r.duel) this.updateDuelResult();
  },

  // ---------- Онлайн сайыс ----------
  openDuel() {
    if (!Net.enabled) { this.toast(t(Net.reason === "file" ? "duelFile" : "duelOffline")); return; }
    Duel.leave();
    $("duelCodeBox").classList.add("hidden");
    $("duelStatus").textContent = "";
    $("duelCodeInput").value = "";
    this.show("duel");
  },
  duelStatus(msg) { $("duelStatus").textContent = msg; },
  duelShowCode(code) { $("duelCodeBig").textContent = code; $("duelCodeBox").classList.remove("hidden"); },
  setCountdown(v) {
    const el = $("countdown");
    el.textContent = v; el.classList.toggle("hidden", v === "");
  },
  // Қарсыластың ұпайы ойын кезінде экранда көрінеді
  updateDuelHud() {
    const el = $("duelHud");
    if (!Duel.active || !run || !run.duel) { el.classList.add("hidden"); return; }
    const opp = Duel.opp ? Duel.opp.score : 0;
    const diff = run.score - opp;
    const cls = diff >= 0 ? "lead" : "behind";
    const word = diff >= 0 ? t("duelAhead") : t("duelBehind");
    el.classList.remove("hidden");
    el.innerHTML = `⚔️ ${Duel.oppName}: <b>${opp.toLocaleString("en-US")}</b> <span class="${cls}">(${word} ${Math.abs(diff)})</span>`
      + (Duel.oppGone ? " 🚪" : (Duel.opp && Duel.opp.done ? " ✔" : ""));
  },
  updateDuelResult() {
    if (!Duel.active) return;
    const oppScore = Duel.opp ? Duel.opp.score : 0;
    const oppDone = (Duel.opp && Duel.opp.done) || Duel.oppGone;
    let line = `${t("duelVs")} ${Duel.oppName} — ${oppScore.toLocaleString("en-US")}`;
    if (!oppDone) {
      line += `<br>${t("duelWaitOpp")}`;
    } else {
      const me = Duel.finalScore;
      const key = me > oppScore ? "duelWin" : me < oppScore ? "duelLose" : "duelDraw";
      this.set("goTitle", t(key));
      if (Duel.oppGone && !(Duel.opp && Duel.opp.done)) line += `<br>${t("duelOppLeft")}`;
    }
    $("duelBox").innerHTML = line;
  },

  // ---------- Есім ----------
  openUsername(canCancel) {
    $("nameInput").value = SaveSystem.data.profile.nameSet ? SaveSystem.data.profile.playerName : "";
    $("nameMsg").textContent = "";
    $("nameCancel").classList.toggle("hidden", !canCancel);
    this.show("username");
    setTimeout(() => $("nameInput").focus(), 50);
  },
  async saveName() {
    const name = $("nameInput").value.trim();
    const d = SaveSystem.data;
    if (!validName(name)) { $("nameMsg").textContent = t("nameBad"); return; }
    const old = d.profile.nameSet ? d.profile.playerName : null;
    if (Net.enabled) {
      try {
        if (!(await Net.nameFree(name))) { $("nameMsg").textContent = t("nameTaken"); return; }
        if (old && nameKey(old) !== nameKey(name)) await Net.removeEntry(old);   // ескі жазба өшеді
      } catch (e) {}
    }
    d.profile.playerName = name; d.profile.nameSet = true;
    SaveSystem.save(); this.refreshProfile();
    if (Net.enabled && d.stats.highScore > 0) Net.submitScore(name, d.stats.highScore);   // рекорд жаңа есіммен жалғасады
    this.show("menu");
  },

  // ---------- Қалған бөлімдер ----------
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

  // Рейтинг: онлайн қосылса — әлемдік, болмаса — жергілікті
  async renderBoard() {
    const list = $("boardList");
    list.innerHTML = ""; $("boardMine").textContent = "";
    if (!Net.enabled) {
      $("boardTitle").textContent = t("boardLocal");
      const top = SaveSystem.data.topScores;
      if (!top.length) { list.innerHTML = `<li>${t("boardEmpty")}</li>`; return; }
      top.forEach((s) => {
        const key = "mapname_" + s.map;
        const mapLabel = STRINGS[currentLang][key] ? t(key) : (s.map || "");
        const li = document.createElement("li");
        li.textContent = `${s.score.toLocaleString("en-US")} — ${mapLabel} — ${s.date}`;
        list.appendChild(li);
      });
      return;
    }
    $("boardTitle").textContent = t("boardGlobal");
    list.innerHTML = `<li>${t("boardLoading")}</li>`;
    try {
      const rows = await Net.fetchTop(8);
      list.innerHTML = "";
      if (!rows.length) { list.innerHTML = `<li>${t("boardEmpty")}</li>`; return; }
      rows.forEach((r) => {
        const li = document.createElement("li");
        li.textContent = `${r.name} — ${Number(r.score).toLocaleString("en-US")}`;
        if (r.uid === Net.uid) li.className = "me";
        list.appendChild(li);
      });
      const mine = await Net.fetchMine(SaveSystem.data.profile.playerName);
      if (mine && !rows.some((r) => r.uid === Net.uid)) $("boardMine").textContent = `${t("boardYou")} ${Number(mine.score).toLocaleString("en-US")}`;
    } catch (e) { list.innerHTML = `<li>${t("boardErr")}</li>`; }
  },

  updateLangButtons() {
    document.querySelectorAll(".langBtn[data-lang]").forEach((b) => b.classList.toggle("active", b.dataset.lang === currentLang));
  },

  init() {
    applyLanguage();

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

    // Онлайн сайыс
    $("duelBtn").onclick = () => { AudioManager.init(); AudioManager.resume(); this.openDuel(); };
    $("duelCreate").onclick = () => Duel.create();
    $("duelJoin").onclick = () => Duel.join($("duelCodeInput").value);
    $("duelBack").onclick = () => { Duel.leave(); this.show("menu"); };

    // Есім
    $("nameSave").onclick = () => this.saveName();
    $("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter") this.saveName(); });
    $("renameBtn").onclick = () => this.openUsername(true);
    $("nameCancel").onclick = () => this.show("settings");

    // Карта таңдау
    document.querySelectorAll(".mapBtn").forEach((b) => {
      b.onclick = () => {
        applyMap(+b.dataset.map);
        document.querySelectorAll(".mapBtn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });
    document.querySelectorAll(".back").forEach((b) => (b.onclick = () => this.show("menu")));

    // Тіл батырмалары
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

    this.initApp();
    this.refreshProfile();
    // Алғашқы ашылғанда есім сұрайды
    if (!SaveSystem.data.profile.nameSet) this.openUsername(false); else this.show("menu");
  },
};
