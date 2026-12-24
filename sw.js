/* Keeps the game playable offline. Updates arrive whenever the page opens with a connection. */
const C='games-night-v2',CSS='https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C);await c.addAll(['./','manifest.webmanifest','icon-180.png','icon-512.png']);
  try{const r=await fetch(CSS,{mode:'cors'});await c.put(CSS,r.clone());
    const latin=(await r.text()).split('/*').filter(b=>/^ latin \*\//.test(b)).join('');
    await Promise.all([...new Set(latin.match(/https:[^)]+/g)||[])].map(async u=>c.put(u,await fetch(u,{mode:'cors'}))))}catch(x){}
  self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('games-night-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),home=new URL('./',location).pathname;
  if(e.request.mode==='navigate'&&u.pathname!==home&&u.pathname!==home+'index.html')return; /* other pages load normally */
  if(e.request.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C);
    const net=fetch(e.request).then(r=>{if(r.ok)c.put('./',r.clone());return r});net.catch(()=>{});
    try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))])}catch(x){return await c.match('./')||net}})());return}
  e.respondWith(caches.open(C).then(c=>c.match(e.request.url)).then(r=>r||fetch(e.request)));
});
