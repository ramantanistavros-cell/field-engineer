// Field Engineer v0.35.0 — cache only public app shell files.
'use strict';
const CACHE='field-engineer-static-v0350';
const ROOT=new URL(self.registration.scope);
const FILES=['index.html','luna.html','luna.webmanifest','midnight-v0340.css','chat-v0340.js','chat-v0200.css','ui-v0185.css','stock-v0350.js','stock-v0184.css','app-v0350.js','daily-v0340.js','attendance-v0350.js','plan-v0340.js','plan-v0175.css','daily-v0173.css','style-v0152.css','header-art.webp','manifest.webmanifest','icon-192-v0271.png','icon-512-v0271.png','icon-maskable-v0271.png' ,'atlas-v0350.js','atlas-v0350.css','inter400-v0350.woff','inter700-v0350.woff'].map(p=>new URL(p,ROOT).href);
const INDEX=FILES[0];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('field-engineer-static-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==ROOT.origin)return;
 const shellNav=req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL(INDEX).pathname);
 const luna=url.pathname===new URL('luna.html',ROOT).pathname;
 if(!shellNav&&!luna&&!FILES.includes(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const target=shellNav?INDEX:luna?new URL('luna.html',ROOT).href:url.href;
  if(!shellNav&&!luna&&/-v[0-9]+\.(js|css|png|woff)$/.test(url.pathname)){const hit=await cache.match(target);if(hit)return hit}
  try{const response=await fetch(req,{cache:'no-cache'});if(!response.ok&&response.status>=500)throw Error('temporary');if(response.ok&&!response.redirected&&response.type==='basic'){await cache.put(target,response.clone());}return response;}
  catch(err){const saved=await cache.match(target);if(saved)return saved;throw err;}
 })());
});
