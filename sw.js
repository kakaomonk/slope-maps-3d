// Offline support. Raise VERSION whenever a file listed in SHELL or anything in data/ changes (see CLAUDE.md).
const VERSION = 2;
const PREFIX = "slope-maps-3d-", CACHE = PREFIX + "v" + VERSION, LIVE = PREFIX + "status";   // LIVE outlives versions
const SLOW = 4000;             // ms to wait on a weak signal before using the saved copy
const FONTS = "https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap";
const SHELL = ["./", "app.js", "match.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"];
const STATUS = ["status.json", "moonstone.json"];
const HOSTS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
const ROOT = new URL("./", self.location).href, DEV = ["localhost", "127.0.0.1"].includes(self.location.hostname);
const abs = u => new URL(u, ROOT).href, own = u => u.startsWith(ROOT), opts = u => ({ ignoreVary: true, ignoreSearch: own(u) });

// Own files are checked with the server, so a new version never picks up an old copy from the browser's HTTP cache.
async function add(cache, url){ const u = abs(url), r = await fetch(u, own(u) ? { cache: "no-cache" } : {}); if (!r.ok) throw Error(r.status + " " + u); await cache.put(u, r) }
async function addMissing(cache, urls){
  const todo = []; for (const u of urls) if (!await cache.match(abs(u), opts(abs(u)))) todo.push(u);
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await add(cache, todo.shift()) }));
}

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => addMissing(c, SHELL))) });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* ---------- saving every map ---------- */
let saving = null;
self.addEventListener("message", e => {
  if (e.data !== "save") return; saving = saving || save().finally(() => saving = null);
  e.waitUntil(saving.then(() => e.source.postMessage({ saved: true }), err => console.warn("Maps not all saved yet, will retry:", err)));
});
async function save(){
  const c = await caches.open(CACHE); await addMissing(await caches.open(LIVE), STATUS);
  await addMissing(c, SHELL); await addMissing(c, ["data/index.json"]);
  const files = [...new Set((await (await c.match(abs("data/index.json"))).json()).map(r => "data/" + r.f))]; await addMissing(c, files);
  await saveFonts(c, ["./", "app.js", "data/index.json", ...files]).catch(err => console.warn("Fonts not saved, system font will be used offline:", err));
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE && k !== LIVE) await caches.delete(k);   // old maps stay until the new ones are complete
}
async function saveFonts(c, files){        // the Korean font comes in hundreds of pieces; keep the ones that hold characters used here
  await addMissing(c, [FONTS]); const used = new Set();
  for (const f of files) for (const ch of new Set(await (await c.match(abs(f))).text())) used.add(ch.codePointAt(0));
  const codes = [...used], css = await (await c.match(FONTS, { ignoreVary: true })).text(), urls = [];
  for (const [, face] of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const url = face.match(/url\(["']?([^"')]+)/)?.[1], range = face.match(/unicode-range:([^;]+)/)?.[1]; if (!url) continue;
    const spans = range?.split(",").map(s => s.trim().slice(2).split("-").map(h => parseInt(h, 16)));
    if (!spans || spans.some(([a, b = a]) => codes.some(n => n >= a && n <= b))) urls.push(url);
  }
  await addMissing(c, [...new Set(urls)]);
}

/* ---------- answering requests ---------- */
self.addEventListener("fetch", e => {
  const { request: q } = e, url = new URL(q.url), page = q.mode === "navigate"; if (q.method !== "GET") return;
  if (own(q.url)) {
    const path = url.pathname.slice(new URL(ROOT).pathname.length);
    if (page) { if (path === "" || path === "index.html") e.respondWith((DEV ? networkFirst : cacheFirst)(e, ROOT, CACHE)); return }
    if (path === "sw.js") return;
    const live = STATUS.includes(path); e.respondWith((live || DEV ? networkFirst : cacheFirst)(e, q.url, live ? LIVE : CACHE));
  } else if (HOSTS.includes(url.hostname)) e.respondWith(cacheFirst(e, q.url, CACHE));
});
async function cacheFirst(e, key, name){ return await (await caches.open(name)).match(key, opts(key)) || networkFirst(e, key, name) }
// x-saved on the answer tells the page that it got the saved copy, and why.
async function networkFirst(e, key, name){
  const find = async () => await (await caches.open(name)).match(key, opts(key)) || caches.match(key, opts(key));
  const saved = async why => { const r = await find(); return r && new Response(await r.blob(), { headers: { "content-type": r.headers.get("content-type") || "", "x-saved": why } }) };
  const net = (async () => {
    const r = await fetch(e.request); if (!r.ok || r.type === "opaque") return r;
    const copy = () => new Response(body, { headers: { "content-type": r.headers.get("content-type") || "" } }), body = await r.blob();   // wait for all of it: a weak signal can stall halfway
    await (await caches.open(name)).put(own(key) ? key.split("?")[0] : key, copy()).catch(() => {}); return copy();
  })();
  e.waitUntil(net.catch(() => {})); let timer;
  const slow = new Promise(r => timer = setTimeout(r, SLOW)).then(() => saved("slow")).then(r => r || net);
  try { const r = await Promise.race([net, slow]); return r.ok || r.type === "opaque" ? r : await saved("error") || r }
  catch (err) { const r = await saved("offline"); if (r) return r; throw err }
  finally { clearTimeout(timer) }
}
