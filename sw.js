'use strict';
// Only the public shell is cached. Gifts, draft media, APIs and byte ranges always bypass.
const scope=new URL(self.registration.scope);
const BASE=scope.pathname;
const PREFIX='love-pages:'+scope.href+':';
const CACHE=PREFIX+'love-shell-v29';
const pages=new Set(["/","/index.html","/classic.html","/terminal.html","/collection.html","/objects.html","/music.html","/postcards.html","/letters.html","/gallery.html","/poetry.html","/projects.html"]);
const shell=["/","/index.html","/classic.html","/terminal.html","/collection.html","/objects.html","/music.html","/postcards.html","/letters.html","/gallery.html","/poetry.html","/projects.html","/app.webmanifest","/assets/app-icon-192.png","/assets/app-icon-512.png"];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>Promise.allSettled(shell.map(path=>cache.add(new URL(path.slice(1),scope))))));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||r.headers.has('Range')||u.searchParams.has('gift')||!u.pathname.startsWith(BASE)||u.pathname.slice(BASE.length).startsWith('api/'))return;
  const appPath='/'+u.pathname.slice(BASE.length);
  const page=pages.has(appPath)&&r.mode==='navigate';
  const asset=/^\/assets\/[a-zA-Z0-9-]+\.(?:js|css|svg|png|gif|webp|woff2?)$/.test(appPath)||appPath==='/app.webmanifest';
  if(!page&&!asset)return;
  const key=page?u.pathname:u.href;
  event.respondWith((async()=>{
    let cache;
    try{cache=await caches.open(CACHE);}catch{return fetch(r);}
    try{
      const response=await fetch(r);
      if(response.ok&&response.type!=='opaque'&&!response.redirected)try{await cache.put(key,response.clone());}catch{}
      return response;
    }catch(error){
      const cached=await cache.match(key);
      if(cached)return cached;
      if(page)return new Response('<meta charset=utf-8><meta name=viewport content="width=device-width"><title>Нет сети</title><p>Подключись к интернету и открой студию ещё раз.</p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
      throw error;
    }
  })());
});
