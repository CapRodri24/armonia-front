// Permite abrir el panel de administración sin internet.
// Con conexión siempre se usa la red primero: nunca sirve una versión vieja de la página.
const CACHE = "armonia-panel-v1";

async function guardarInicio(cache, respuesta) {
  const html = await respuesta.clone().text();
  const archivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
  await Promise.all(archivos.map(async (a) => { if (!(await cache.match(a))) await cache.add(a); }));
  await cache.put("/index.html", respuesta);
  // Solo se conservan los archivos de la versión actual.
  for (const pedido of await cache.keys()) {
    const ruta = new URL(pedido.url).pathname;
    if (ruta.startsWith("/assets/") && !archivos.includes(ruta)) await cache.delete(pedido);
  }
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const respuesta = await fetch("/", { cache: "no-cache" });
    if (!respuesta.ok) throw new Error("No se pudo preparar el modo sin conexión");
    await guardarInicio(cache, respuesta);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const n of await caches.keys()) if (n.startsWith("armonia-panel-") && n !== CACHE) await caches.delete(n);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  // Solo el panel y el inicio de sesión se abren sin conexión; el sitio público no cambia.
  if (e.request.mode === "navigate") {
    if (!/^\/(admin|login)(\/|$)/.test(url.pathname)) return;
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const respuesta = await fetch(e.request);
        if (respuesta.ok) e.waitUntil(guardarInicio(cache, respuesta.clone()).catch(() => undefined));
        return respuesta;
      } catch {
        return (await cache.match("/index.html")) || Response.error();
      }
    })());
    return;
  }

  // Archivos del sitio: red primero y copia solo si no hay conexión.
  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/images/logo")) {
    e.respondWith((async () => {
      try {
        const respuesta = await fetch(e.request);
        if (respuesta.ok && url.pathname.startsWith("/images/logo")) {
          const copia = respuesta.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia)).catch(() => undefined));
        }
        return respuesta;
      } catch {
        return (await caches.match(e.request, { cacheName: CACHE, ignoreVary: true })) || Response.error();
      }
    })());
  }
});
