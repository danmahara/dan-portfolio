const cacheName = "portfolio-cache-v1";
const assets = [
    "/",
    "/index.html",
    "/about.html",
    "/skills.html",
    "/projects.html",
    "/contact.html",
    "/icon-192.png",
    "/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(cacheName).then(cache => cache.addAll(assets))
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => response || fetch(event.request))
    );
});
