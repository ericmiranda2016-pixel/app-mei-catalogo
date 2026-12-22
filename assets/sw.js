/* Service worker do protótipo do catálogo (PWA).
   Estratégia simples e segura: cache-first para os arquivos do próprio app,
   rede para todo o resto. Nenhum dado da lojista ou da cliente passa por aqui —
   o protótipo guarda tudo em memória, na sessão aberta. */
var CACHE = "catalogo-mei-v10";
var CORE = ["../", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () { /* item indisponível não bloqueia a instalação */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var isPage = e.request.mode === "navigate";
  e.respondWith(
    (isPage ? fetch(e.request).catch(function(){return caches.match(e.request)})
            : caches.match(e.request)).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
        return res;
      });
    })
  );
});
