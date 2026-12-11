'use strict';
const CACHE='__LINNEA_CACHE__';
const FILES=__LINNEA_FILES__;
const base=new URL(self.registration.scope);
const home=new URL('./',base).href;
const assets=new Set(FILES.map(name=>new URL(name,base).href));
const oldCache=name=>name.startsWith('spk-iphone-v3-github-pages-')||name.startsWith('linnea-spk-pages-');

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await Promise.all([...assets].map(async url=>{
   const r=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error'});
   if(!r.ok)throw Error('Приложение не удалось загрузить');
   await cache.put(url,r);
  }));
  if(!self.registration.active)await self.skipWaiting();
 }catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name!==CACHE&&oldCache(name))await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==base.origin)return;
 const navigation=request.mode==='navigate'&&(u.pathname===base.pathname||u.pathname===new URL('index.html',base).pathname);
 if(!navigation&&!assets.has(u.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return await cache.match(navigation?home:request)||fetch(request);
 })());
});
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{};}catch{data={body:event.data?.text()||''};}
 const url=new URL(home);
 if(typeof data.group==='string'&&data.group.length<=128&&!/[\x00-\x1f]/.test(data.group))url.searchParams.set('group',data.group);
 if(/^\d{4}-\d{2}-\d{2}$/.test(data.date||''))url.searchParams.set('date',data.date);
 event.waitUntil(self.registration.showNotification(String(data.title||'Linnea').slice(0,100),{
  body:String(data.body||'Откройте расписание на завтра.').slice(0,1200),
  icon:new URL('icons/icon-192.png',base).href,
  badge:new URL('icons/icon-192.png',base).href,
  tag:'spk-reminder-'+Date.now(),data:{url:url.href}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const next=new URL(event.notification.data?.url||home);
 const url=next.origin===base.origin&&next.pathname===base.pathname?next.href:home;
 event.waitUntil((async()=>{
  const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of list){
   const current=new URL(client.url);
   if(current.origin===base.origin&&current.pathname.startsWith(base.pathname)){
    const window=await client.navigate(url);
    if(window){await window.focus();return;}
   }
  }
  await self.clients.openWindow(url);
 })());
});
