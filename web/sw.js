// Offline cache for رياضيات موضوعي — bump VERSION when files change.
const VERSION = 'mawdoei-v5';
const FILES = [
 "./",
 "fonts/alyamama-arabic-400.woff2",
 "fonts/alyamama-arabic-700.woff2",
 "fonts/alyamama-arabic-800.woff2",
 "fonts/alyamama-latin-400.woff2",
 "fonts/alyamama-latin-700.woff2",
 "fonts/alyamama-latin-800.woff2",
 "fonts/cairo-arabic-600.woff2",
 "fonts/cairo-arabic-700.woff2",
 "fonts/cairo-arabic-800.woff2",
 "fonts/cairo-arabic-900.woff2",
 "fonts/cairo-latin-600.woff2",
 "fonts/cairo-latin-700.woff2",
 "fonts/cairo-latin-800.woff2",
 "fonts/cairo-latin-900.woff2",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/maskable-512.png",
 "index.html",
 "katex/contrib/auto-render.min.js",
 "katex/fonts/KaTeX_AMS-Regular.woff2",
 "katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "katex/fonts/KaTeX_Main-Bold.woff2",
 "katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "katex/fonts/KaTeX_Main-Italic.woff2",
 "katex/fonts/KaTeX_Main-Regular.woff2",
 "katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "katex/fonts/KaTeX_Math-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "katex/fonts/KaTeX_Script-Regular.woff2",
 "katex/fonts/KaTeX_Size1-Regular.woff2",
 "katex/fonts/KaTeX_Size2-Regular.woff2",
 "katex/fonts/KaTeX_Size3-Regular.woff2",
 "katex/fonts/KaTeX_Size4-Regular.woff2",
 "katex/fonts/KaTeX_Typewriter-Regular.woff2",
 "katex/katex.min.css",
 "katex/katex.min.js",
 "manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first for the page (so updates arrive), cache first for everything else.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.url.endsWith('.mp4')) return;   // let the video stream from the network (range requests)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match('index.html'))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
