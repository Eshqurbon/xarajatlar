// Xarajatlar: internet bo'lmasa ham ochilishi uchun sahifaning oxirgi nusxasini saqlaydi.
// Internet bo'lsa — har doim yangi versiya olinadi; 3 soniyada javob kelmasa — saqlangan nusxa ochiladi.
// Xarajat yozuvlari bu yerda EMAS, ular brauzer xotirasida (localStorage) va Google Drive'da turadi.
const CACHE = "xarajatlar-sahifa", PAGE = "xarajatlar.html", WAIT = 3000;

async function fromNet(){
  const r = await fetch(PAGE, {cache:"no-cache"});
  if (r.ok) await (await caches.open(CACHE)).put(PAGE, r.clone());
  return r;
}
const saved = async () => (await caches.open(CACHE)).match(PAGE);

self.addEventListener("install", e=>{ self.skipWaiting(); e.waitUntil(fromNet().then(r=>{ if (!r.ok) throw new Error("Sahifa olinmadi: " + r.status); })); });
self.addEventListener("activate", e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e=>{
  const u = new URL(e.request.url);
  if (e.request.mode !== "navigate" || u.origin !== location.origin || !(u.pathname.endsWith("/") || u.pathname.endsWith("/" + PAGE))) return;
  const net = fromNet();
  e.waitUntil(net.catch(()=>{}));                       // kech kelsa ham, keyingi safar uchun saqlanadi
  e.respondWith((async ()=>{
    const fast = await Promise.race([net.catch(()=>null), new Promise(r=>setTimeout(()=>r(null), WAIT))]);
    if (fast && fast.ok) return fast;
    return (await saved()) || net;
  })());
});
