/* Service worker Volt Lab.
   - Halaman utama: ambil dari jaringan dulu (supaya update dari GitHub langsung terpakai), cadangan dari cache saat offline.
   - Pustaka CDN (Three.js, Tailwind, Tone, font): disimpan setelah dipakai pertama kali, jadi bisa dibuka tanpa internet.
   Ganti angka VERSI di bawah setiap kali kamu mengubah file, agar cache lama dibersihkan. */
const VERSI = 'volt-lab-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const CDN = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(VERSI).then(c => c.put('./index.html', cp)); }
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  const sama = u.origin === self.location.origin;
  if (!sama && !CDN.includes(u.hostname)) return;
  e.respondWith(caches.open(VERSI).then(async c => {
    const ada = await c.match(r);
    const ambil = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {}); return res; });
    if (ada) { ambil.catch(() => {}); return ada; }
    return ambil;
  }));
});
