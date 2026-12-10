const V='mw-v2',TILES='mw-tiles-v1',MAXT=3000;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mw-v')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(c){const ks=await c.keys();if(ks.length>MAXT)for(const k of ks.slice(0,ks.length-MAXT))await c.delete(k)}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.pathname.endsWith('.pmtiles'))return;
 if(u.hostname.endsWith('.supabase.co')&&u.pathname.includes('/storage/v1/object/public/')){e.respondWith(caches.open(V).then(async c=>{const h=await c.match(r.url);const f=fetch(r.url,{mode:'cors'}).then(n=>{if(n.ok)c.put(r.url,n.clone());return n}).catch(()=>h||new Response('',{status:504}));return h||f}));return}
 if(u.hostname.endsWith('arcgisonline.com')){e.respondWith((async()=>{const c=await caches.open(TILES),h=await c.match(r.url);if(h)return h;try{let n;try{n=await fetch(r.url,{mode:'cors'})}catch(x){return await fetch(r)}if(n.ok){await c.put(r.url,n.clone());if(Math.random()<.02)trim(c)}return n}catch(x){return new Response('',{status:504})}})());return}
 if(u.origin===location.origin){e.respondWith(fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(V).then(c=>c.put(r,cp))}return n}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))));return}
 if(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.hostname)){e.respondWith(caches.open(V).then(async c=>{const h=await c.match(r);const f=fetch(r).then(n=>{if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}).catch(()=>h);return h||f}))}
});
