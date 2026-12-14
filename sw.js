/* Çevrimdışı çalışma: önce önbellek, arka planda güncelle. Sürümü her yayında artırın. */
const SURUM = 'arslan-grup-v4';
const DOSYALAR = [
  './',
  'index.html',
  "assets/Arslan-Grup-ISG-Egitim-ve-Hizmet-Katalogu-2027.pdf",
  "assets/css/site.css",
  "assets/emre-arslan.vcf",
  "assets/fonts/cormorant-garamond-latin-500-italic.woff2",
  "assets/fonts/cormorant-garamond-latin-500-normal.woff2",
  "assets/fonts/cormorant-garamond-latin-600-normal.woff2",
  "assets/fonts/cormorant-garamond-latin-ext-500-italic.woff2",
  "assets/fonts/cormorant-garamond-latin-ext-500-normal.woff2",
  "assets/fonts/cormorant-garamond-latin-ext-600-normal.woff2",
  "assets/fonts/manrope-latin-400-normal.woff2",
  "assets/fonts/manrope-latin-500-normal.woff2",
  "assets/fonts/manrope-latin-600-normal.woff2",
  "assets/fonts/manrope-latin-700-normal.woff2",
  "assets/fonts/manrope-latin-ext-400-normal.woff2",
  "assets/fonts/manrope-latin-ext-500-normal.woff2",
  "assets/fonts/manrope-latin-ext-600-normal.woff2",
  "assets/fonts/manrope-latin-ext-700-normal.woff2",
  "assets/img/amblem-ilk-yardim.webp",
  "assets/img/amblem-incir.webp",
  "assets/img/amblem-mesleki.webp",
  "assets/img/apple-touch-icon.png",
  "assets/img/arslan-akademi-ilk-yardim.webp",
  "assets/img/arslan-akademi-mesleki.webp",
  "assets/img/arslan-grup-beyaz.webp",
  "assets/img/arslan-grup.webp",
  "assets/img/favicon-64.png",
  "assets/img/icon-192.png",
  "assets/img/icon-512.png",
  "assets/img/icon-maskable-512.png",
  "assets/img/incir-osgb.webp",
  "assets/img/isaret-beyaz.png",
  "assets/img/paylasim.jpg",
  "assets/js/app.js",
  "manifest.webmanifest",
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(async c => {
    const eski = await c.match(e.request, { ignoreSearch: true });
    const yeni = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => eski);
    return eski || yeni;
  }));
});
