/* ===== net.js — онлайн бөлім: әлемдік рейтинг және бөлмелер (Firebase) =====
   Firebase қосылмаса, Net.enabled = false болады және ойын офлайн жұмыс істей береді. */

// Есім: 3–14 таңба (әріп, сан, _ , - және бос орын)
const NAME_RE = /^[\p{L}\p{N}_ -]{3,14}$/u;
const validName = (n) => NAME_RE.test((n || "").trim());
const nameKey = (n) => n.trim().toLowerCase().replace(/\s+/g, "_");   // базадағы кілт

const Net = {
  enabled: false, reason: "offline", db: null, uid: null, offset: 0,

  async init() {
    if (location.protocol === "file:") { this.reason = "file"; return false; }   // онлайн үшін http/https керек
    if (typeof firebase === "undefined" || !FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey.startsWith("PASTE")) {
      this.reason = "offline"; return false;
    }
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      this.db = firebase.database();
      const cred = await firebase.auth().signInAnonymously();   // құпия сөзсіз, құрылғыға бекітілген ID
      this.uid = cred.user.uid;
      this.db.ref(".info/serverTimeOffset").on("value", (s) => { this.offset = s.val() || 0; });
      this.enabled = true; this.reason = "";
    } catch (e) {
      console.warn("Онлайн қосылмады:", e);
      this.enabled = false; this.reason = "offline";
    }
    return this.enabled;
  },

  now() { return Date.now() + this.offset; },   // сервер уақыты (екі ойыншыда бірдей)

  // ---------- Әлемдік рейтинг ----------
  // Әр ойыншыға БІР жазба (кілті = есімі). Тек рекорд жақсарғанда ғана жаңарады,
  // сондықтан ескі нәтиже өз-өзінен жойылады.
  async submitScore(name, score) {
    if (!this.enabled) return { ok: false, reason: "offline" };
    let taken = false;
    try {
      const res = await this.db.ref("leaderboard/" + nameKey(name)).transaction((cur) => {
        if (cur && cur.uid !== this.uid) { taken = true; return; }   // есім басқа адамдікі
        if (cur && cur.score >= score) return;                        // рекорд жақсарған жоқ
        return { name: name.trim(), score, uid: this.uid, ts: firebase.database.ServerValue.TIMESTAMP };
      });
      if (taken) return { ok: false, reason: "taken" };
      return { ok: true, improved: !!res.committed };
    } catch (e) {
      return { ok: false, reason: "taken" };   // ережелер рұқсат етпеді = есім бос емес
    }
  },

  async fetchTop(n = 8) {
    const snap = await this.db.ref("leaderboard").orderByChild("score").limitToLast(n).once("value");
    const rows = [];
    snap.forEach((c) => { rows.push(c.val()); });
    return rows.reverse();
  },

  async fetchMine(name) {
    const v = (await this.db.ref("leaderboard/" + nameKey(name)).once("value")).val();
    return v && v.uid === this.uid ? v : null;
  },

  async nameFree(name) {
    const v = (await this.db.ref("leaderboard/" + nameKey(name)).once("value")).val();
    return !v || v.uid === this.uid;
  },

  // Есім ауысқанда ескі жазбаны өшіреміз (орын үнемдеу)
  async removeEntry(name) {
    try {
      const ref = this.db.ref("leaderboard/" + nameKey(name));
      const v = (await ref.once("value")).val();
      if (v && v.uid === this.uid) await ref.remove();
    } catch (e) {}
  },

  // ---------- Онлайн сайыс бөлмелері ----------
  randomCode() {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  },

  async createRoom(mapIdx, name) {
    for (let i = 0; i < 5; i++) {
      const code = this.randomCode();
      const ref = this.db.ref("rooms/" + code);
      if ((await ref.once("value")).exists()) continue;
      await ref.set({ host: { uid: this.uid, name }, map: mapIdx, state: "waiting", created: firebase.database.ServerValue.TIMESTAMP });
      ref.onDisconnect().remove();       // хост шығып кетсе, бөлме өздігінен өшеді
      return { code, ref };
    }
    throw new Error("code");
  },

  async joinRoom(code, name) {
    const ref = this.db.ref("rooms/" + code);
    const r = (await ref.once("value")).val();
    if (!r) return { ok: false, reason: "notfound" };
    if (r.state !== "waiting" || (r.guest && r.guest.uid !== this.uid) || r.host.uid === this.uid) return { ok: false, reason: "full" };
    await ref.child("guest").set({ uid: this.uid, name });
    ref.child("guest").onDisconnect().remove();
    return { ok: true, ref };
  },
};
