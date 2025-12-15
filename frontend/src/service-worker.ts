/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'smart-board-v1';
const RUNTIME_CACHE = 'smart-board-runtime';
const VIDEO_CACHE = 'smart-board-videos';

// Assets to cache immediately
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/vite.svg',
];

// Install event - cache core assets
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => 
              cacheName !== CACHE_NAME && 
              cacheName !== RUNTIME_CACHE && 
              cacheName !== VIDEO_CACHE
            )
            .map((cacheName) => caches.delete(cacheName))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event - handle different request types
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip chrome-extension and non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // API requests to backend - network first with cache fallback
  if (url.pathname.startsWith('/api') || 
      url.hostname === 'localhost' && url.port === '4000' ||
      url.hostname.includes('backend')) {
    event.respondWith(networkFirstStrategy(request));
    return;
  }

  // Video files - cache first for better mobile performance
  if (isVideoRequest(request)) {
    event.respondWith(cacheFirstStrategy(request, VIDEO_CACHE));
    return;
  }

  // Static assets (JS, CSS, images) - cache first
  if (isStaticAsset(request)) {
    event.respondWith(cacheFirstStrategy(request, RUNTIME_CACHE));
    return;
  }

  // HTML pages - network first with cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstStrategy(request));
    return;
  }

  // Default strategy - network first
  event.respondWith(networkFirstStrategy(request));
});

// Network first strategy - try network, fallback to cache
async function networkFirstStrategy(request: Request): Promise<Response> {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful GET requests
    if (request.method === 'GET' && networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If no cache, return offline page for navigation requests
    if (request.mode === 'navigate') {
      return new Response(
        `<!DOCTYPE html>
        <html lang="vi">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Offline - Smart Writing Board</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-align: center;
              }
              .icon { font-size: 5rem; margin-bottom: 1rem; }
              h1 { font-size: 2rem; margin: 0 0 1rem 0; }
              p { font-size: 1.2rem; opacity: 0.9; }
              button {
                margin-top: 2rem;
                padding: 12px 24px;
                font-size: 1rem;
                background: white;
                color: #667eea;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
              }
            </style>
          </head>
          <body>
            <div class="icon">📱</div>
            <h1>Bạn đang offline</h1>
            <p>Không có kết nối internet. Vui lòng kiểm tra kết nối và thử lại.</p>
            <button onclick="window.location.reload()">Thử lại</button>
          </body>
        </html>`,
        {
          headers: { 'Content-Type': 'text/html' }
        }
      );
    }
    
    // Return error for other requests
    return new Response('Network error', { status: 503 });
  }
}

// Cache first strategy - try cache, fallback to network
async function cacheFirstStrategy(request: Request, cacheName: string): Promise<Response> {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    return new Response('Resource not available', { status: 503 });
  }
}

// Check if request is for video
function isVideoRequest(request: Request): boolean {
  const url = new URL(request.url);
  const videoExtensions = ['.mp4', '.webm', '.avi', '.mov'];
  return videoExtensions.some(ext => url.pathname.endsWith(ext)) ||
         url.pathname.includes('/video') ||
         url.pathname.includes('/uploads');
}

// Check if request is for static asset
function isStaticAsset(request: Request): boolean {
  const url = new URL(request.url);
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf'];
  return staticExtensions.some(ext => url.pathname.endsWith(ext));
}

// Handle messages from clients
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (!event.data) return;

  // Skip waiting for service worker update
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  // Cache videos for offline access
  if (event.data.type === 'CACHE_VIDEOS') {
    event.waitUntil(
      cacheVideos(event.data.videos)
    );
  }

  // Clear all caches
  if (event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      clearAllCaches()
    );
  }

  // Get cache info
  if (event.data.type === 'GET_CACHE_INFO') {
    event.waitUntil(
      getCacheInfo().then((info) => {
        event.ports[0]?.postMessage(info);
      })
    );
  }

  // Prefetch resources
  if (event.data.type === 'PREFETCH') {
    event.waitUntil(
      prefetchResources(event.data.urls)
    );
  }
});

// Cache videos helper
async function cacheVideos(videos: string[]): Promise<void> {
  const cache = await caches.open(VIDEO_CACHE);
  
  for (const videoUrl of videos) {
    try {
      await cache.add(videoUrl);
    } catch (error) {
      console.error(`Failed to cache video: ${videoUrl}`, error);
    }
  }
}

// Clear all caches helper
async function clearAllCaches(): Promise<void> {
  const cacheNames = await caches.keys();
  await Promise.all(
    cacheNames.map((cacheName) => caches.delete(cacheName))
  );
}

// Get cache info helper
async function getCacheInfo(): Promise<any> {
  const cacheNames = await caches.keys();
  const cacheInfo: any = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    cacheInfo[cacheName] = keys.length;
  }
  
  return cacheInfo;
}

// Prefetch resources helper
async function prefetchResources(urls: string[]): Promise<void> {
  const cache = await caches.open(RUNTIME_CACHE);
  
  for (const url of urls) {
    try {
      await cache.add(url);
    } catch (error) {
      console.error(`Failed to prefetch: ${url}`, error);
    }
  }
}

// Background sync for offline data
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-offline-data') {
    event.waitUntil(
      notifyClientsToSync()
    );
  }
});

// Notify clients to sync offline data
async function notifyClientsToSync(): Promise<void> {
  const clients = await self.clients.matchAll({ type: 'window' });
  
  for (const client of clients) {
    client.postMessage({
      type: 'SYNC_OFFLINE_DATA',
      timestamp: Date.now(),
    });
  }
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event: any) => {
  if (event.tag === 'sync-boards') {
    event.waitUntil(
      notifyClientsToSync()
    );
  }
});

// Push notification handler (for future use)
self.addEventListener('push', (event: any) => {
  const options = {
    body: event.data?.text() || 'You have a new notification',
    icon: '/vite.svg',
    badge: '/vite.svg',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    }
  };

  event.waitUntil(
    self.registration.showNotification('Smart Writing Board', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();
  
  event.waitUntil(
    self.clients.openWindow('/')
  );
});

export {};
