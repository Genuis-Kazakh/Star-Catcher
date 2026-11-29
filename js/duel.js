/* ===== duel.js — онлайн сайыс (екі ойыншы бір мезгілде) =====
   Екі ойыншыға бірдей "seed" беріледі, сондықтан түсетін жұлдыздар мен метеориттер бірдей болады.
   Қарсыластың ойыны көрінбейді, тек оның ұпайы мен жағдайы көрінеді. */

const Duel = {
  active: false, role: null, ref: null, code: "",
  opp: null, oppName: "", oppGone: false,
  scheduled: false, starting: false, started: false, finished: false, finalScore: 0,
  lastPush: 0, cleanupTimer: null, cdTimer: null,

  name() { return SaveSystem.data.profile.playerName; },

  // Бөлме жасау (хост)
  async create() {
    this.leave(); this.active = true; this.role = "host";
    UI.duelStatus(t("duelWaiting"));
    try {
      const { code, ref } = await Net.createRoom(selectedMap, this.name());
      this.code = code; this.ref = ref;
      UI.duelShowCode(code);
      this.listen();
    } catch (e) { this.active = false; UI.duelStatus(t("duelOffline")); }
  },

  // Кодпен қосылу (қонақ)
  async join(code) {
    code = (code || "").trim().toUpperCase();
    if (code.length !== 5) { UI.duelStatus(t("duelNotFound")); return; }
    this.leave(); this.active = true; this.role = "guest";
    try {
      const res = await Net.joinRoom(code, this.name());
      if (!res.ok) { this.active = false; UI.duelStatus(res.reason === "notfound" ? t("duelNotFound") : t("duelFull")); return; }
      this.code = code; this.ref = res.ref;
      UI.duelStatus(t("duelWaiting"));
      this.listen();
    } catch (e) { this.active = false; UI.duelStatus(t("duelOffline")); }
  },

  listen() { this.ref.on("value", (s) => this.onRoom(s.val())); },

  // Бөлмедегі кез келген өзгеріс осында келеді
  onRoom(r) {
    if (!this.active) return;
    if (!r) {                                    // бөлме өшіп қалды
      if (this.started) { this.oppGone = true; UI.updateDuelHud(); if (state === "GAME_OVER") UI.updateDuelResult(); }
      else UI.duelStatus(t("duelNotFound"));
      return;
    }
    const oppSlot = this.role === "host" ? r.guest : r.host;
    this.oppName = oppSlot ? oppSlot.name : "";
    this.opp = (r.players && oppSlot && r.players[oppSlot.uid]) || null;
    if (this.opp && this.opp.left) this.oppGone = true;

    // Қонақ қосылса, хост кері санауды бастайды
    if (this.role === "host" && r.state === "waiting" && r.guest && !this.starting) {
      this.starting = true;
      this.ref.update({ state: "countdown", startAt: Net.now() + 4000, seed: Math.floor(Math.random() * 2147483647) });
    }
    if (!this.scheduled && r.state === "countdown" && r.startAt) { this.scheduled = true; this.beginCountdown(r); }
    if (!this.started && r.state === "waiting") UI.duelStatus(oppSlot ? t("duelFound") + this.oppName : t("duelWaiting"));

    UI.updateDuelHud();
    if (state === "GAME_OVER") UI.updateDuelResult();

    // Екеуі де аяқтаса, хост бөлмені өшіреді (орын үнемдеу)
    if (this.role === "host" && this.finished && this.opp && this.opp.done && !this.cleanupTimer) {
      this.cleanupTimer = setTimeout(() => { if (this.ref) this.ref.remove().catch(() => {}); }, 8000);
    }
  },

  beginCountdown(r) {
    if (this.role === "guest") this.ref.child("guest").onDisconnect().cancel();
    UI.show(null, false);
    const tick = () => {
      const ms = r.startAt - Net.now();
      if (ms <= 0) {
        clearInterval(this.cdTimer);
        UI.setCountdown(t("duelGo")); setTimeout(() => UI.setCountdown(""), 700);
        this.startRound(r);
        return;
      }
      UI.setCountdown(Math.ceil(ms / 1000));
    };
    tick();
    this.cdTimer = setInterval(tick, 100);
  },

  startRound(r) {
    this.started = true;
    Net.db.ref(`rooms/${this.code}/players/${Net.uid}/left`).onDisconnect().set(true);   // шығып кетсе, белгі қалады
    selectedMap = r.map;                      // картаны хост таңдайды
    startRound({ duel: true, seed: r.seed });
  },

  // Әр 0.4 секунд сайын өз ұпайымызды жібереміз
  tick(run, dt) {
    this.lastPush -= dt;
    if (this.lastPush > 0) return;
    this.lastPush = 0.4;
    this.push(run, false);
  },

  push(run, done) {
    if (!Net.enabled || !this.ref) return;
    Net.db.ref(`rooms/${this.code}/players/${Net.uid}`)
      .update({ name: this.name(), score: run.score, combo: run.combo, hits: run.hits, done })
      .catch(() => {});
  },

  finish(run) { this.finished = true; this.finalScore = run.score; this.push(run, true); },

  leave() {
    clearInterval(this.cdTimer); clearTimeout(this.cleanupTimer);
    if (this.ref) {
      this.ref.off();
      if (this.role === "host") this.ref.remove().catch(() => {});
      else if (!this.started) this.ref.child("guest").remove().catch(() => {});
    }
    Object.assign(this, { active: false, role: null, ref: null, code: "", opp: null, oppName: "", oppGone: false,
                          scheduled: false, starting: false, started: false, finished: false, finalScore: 0,
                          lastPush: 0, cleanupTimer: null, cdTimer: null });
    if (typeof UI !== "undefined") UI.setCountdown("");
  },
};
