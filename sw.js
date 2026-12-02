// Rede primeiro; se estiver sem sinal, usa a cópia guardada. Assim o app abre na academia sem internet.
const V = 'carga-v15';
const ARQ = ['./', 'index.html', 'style.css', 'config.js', 'engine.js', 'dados-exercicios.js', 'body.js', 'store.js', 'cloud.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(ARQ);
    // figuras do "como fazer": guarda uma a uma; se alguma falhar, o app continua funcionando (ela entra no cache quando for vista)
    try {
      const t = await (await fetch('dados-exercicios.js')).text();
      const figs = [...new Set(t.match(/exercicios\/[a-z0-9-]+\.jpg/g) || [])];
      await Promise.all(figs.map(u => c.add(u).catch(() => { /* segue */ })));
    } catch (err) { /* sem a lista, segue sem pré-guardar */ }
  })());
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // chamadas à nuvem não passam pelo cache
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); } // só guarda resposta boa: um erro do servidor não pode apagar a cópia que funciona
    return r;
  }).catch(() => caches.match(e.request)));
});
