// Service worker de Adiós año viejo.
// Siempre pide lo más nuevo a internet; la copia guardada solo se usa sin conexión.
// Las otras apps de este sitio comparten el mismo almacén: aquí solo se tocan las copias que empiezan con PREFIJO.
const PREFIJO = "adios-ano-viejo-";
const CACHE = PREFIJO + "6"; // súbelo junto con los ?v= de index.html
const BASICOS = ["./", "./manifest.webmanifest", "./icono-192.png", "./icono-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASICOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function guardar(req, res) {
  const c = await caches.open(CACHE);
  const ya = await c.match(req), marca = res.headers.get("etag");
  if (ya && marca && ya.headers.get("etag") === marca) return; // es la misma, no se vuelve a escribir
  await c.put(req, res);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  if (new URL(req.url).origin !== self.location.origin) return; // lo de otros sitios va directo a internet
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.status === 200) e.waitUntil(guardar(req, res.clone()).catch(() => {}));
      return res;
    } catch (err) {
      const c = await caches.open(CACHE);
      const r = (await c.match(req)) || (req.mode === "navigate" && (await c.match("./")));
      if (r) return r;
      throw err;
    }
  })());
});
