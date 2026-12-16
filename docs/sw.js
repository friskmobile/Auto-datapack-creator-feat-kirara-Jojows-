const CACHE = "wsc-studio-v3";
const ASSETS = ["./", "./index.html", "./auto_builder.js", "./studio_pro.js", "./ai_engine.js", "./remix_engine.js", "./card_studio.js", "./base/historico.js", "./base/players.csv", "./base/clubs.csv", "./base/coaches.csv", "./base/competitions.csv", "./base/stadiums.csv", "./base/unbundled_clubs.csv"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
