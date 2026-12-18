/* Spending — offline shell. Bump CACHE when you change index.html. */
var CACHE = "moneywise-v37";

var ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./favicon-96.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  // Google Apps Script / Sheets traffic must always hit the network.
  if (url.origin !== self.location.origin) return;

  // Page loads go to the network first, so a new deploy is picked up, and fall
  // back to the cached shell when offline. "no-cache" revalidates against the
  // server (a cheap 304 when nothing changed) instead of trusting the host's
  // 5-minute max-age — otherwise a fresh deploy is invisible until it expires.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req, { cache: "no-cache" }).catch(function () { return caches.match("./index.html"); })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
