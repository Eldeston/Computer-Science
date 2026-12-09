const CACHE_NAME = "task-planner-v2";

// Express routing can be used here
const FILES = [
    "/",
    "/sign-up",
    "/planner",
    "/profile",
    "/js/index.js",
    "/js/sign-up.js",
    "/js/planner.js",
    "/js/profile.js",
    "/js/profile-utils.js",
    "/js/indexed-db.js",
    "/manifest.json",
    "/css/style.css"
];

self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                return cache.addAll(FILES);
            })
    );
});

self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.filter(function(key) {
                    return key !== CACHE_NAME;
                }).map(function(key) {
                    return caches.delete(key);
                })
            );
        })
    );
});

self.addEventListener("fetch", function(event) {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);
    if (url.pathname.startsWith("/api/")) return;

    event.respondWith(
        fetch(event.request)
            .catch(function() {
                return caches.match(event.request);
            })
    );
});
