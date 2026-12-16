// Field Engineer v0.26.0 — cache only public app shell files.
'use strict';
const CACHE='field-engineer-static-v0260';
const ROOT=new URL(self.registration.scope);
const FILES=['index.html','midnight-v0260.css','chat-v0260.js','chat-v0200.css','ui-v0185.css','stock-v0260.js','stock-v0184.css','app-v0260.js','daily-v0260.js','attendance-v0200.js','plan-v0260.js','plan-v0175.css','daily-v0173.css','style-v0152.css','header-art.webp','manifest.webmanifest','icon-192-v0210.png','icon-512-v0210.png','icon-maskable-v0210.png'].map(p=>new URL(p,ROOT).href);
const INDEX=FILES[0];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('field-engineer-static-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==ROOT.origin)return;
 const shellNav=req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL(INDEX).pathname);
 if(!shellNav&&!FILES.includes(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const response=await fetch(req,{cache:'no-cache'});if(!response.ok&&response.status>=500)throw Error('temporary');if(response.ok&&!response.redirected&&response.type==='basic'){await cache.put(shellNav?INDEX:url.href,response.clone());}return response;}
  catch(err){const saved=await cache.match(shellNav?INDEX:url.href);if(saved)return saved;throw err;}
 })());
});
