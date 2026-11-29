/* ===== sw.js — Service Worker: ойынды интернетсіз де ашады және жылдам жүктейді =====
   Стратегия: файл кэште болса — бірден береді, сонымен бірге желіден жаңасын жүктеп кэшті жаңартады.
   ЕСКЕРТУ: жаңа файл қосып немесе файл атын өзгертсең, төмендегі CACHE атындағы нөмірді арттыр (v4-2 → v4-3). */

const CACHE = "star-catcher-v4-2";
const PRECACHE = [
  "./",
  "index.html",
  "style.css",
  "manifest.webmanifest",
  "js/audio.js",
  "js/config.js",
  "js/duel.js",
  "js/firebase-config.js",
  "js/game.js",
  "js/i18n.js",
  "js/net.js",
  "js/save.js",
  "js/ui.js",
  "assets/Green.png",
  "assets/Kageyama.png",
  "assets/White.png",
  "assets/asteroid.png",
  "assets/astronaut.png",
  "assets/background.jpg",
  "assets/orb.png",
  "assets/platform.png",
  "assets/star.png",
  "assets/star_glow.png",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  // Тек өз сайтымыздың GET сұраулары. Firebase сияқты сыртқы сұрауларға тиіспейміз
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached || cache.match("index.html"));
      e.waitUntil(network.catch(() => {}));
      return cached || network;
    })
  );
});
