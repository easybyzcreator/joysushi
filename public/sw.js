
const CACHE_NAME = 'joy-sushi-pwa-v6';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/manifest-admin.json',
  'https://i.ibb.co/MyRs5nTt/patitour-2026-01-20-T185937-779.png',
  'https://i.ibb.co/m5VR0BtY/patitour-2026-01-23-T152442-894.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Intercepta apenas requisições de navegação do mesmo domínio
  if (event.request.mode === 'navigate' && url.origin === self.origin) {
    const isOrderRoute = url.pathname.includes('/order/');
    const isAdminRoute = url.pathname.startsWith('/admin');
    const isRoot = url.pathname === '/';

    if (isOrderRoute || isAdminRoute || isRoot) {
      event.respondWith(
        caches.match('/index.html').then((response) => {
          return response || fetch(event.request);
        })
      );
      return;
    }
  }

  // Estratégia Cache First para outros recursos conhecidos
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});
