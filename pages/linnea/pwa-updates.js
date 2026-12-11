'use strict';
window.SpkUpdater=(()=>{
 let registration=null,registering=null,lastChecked=0,checking=false,listening=false;
 function state(){
  const banner=document.getElementById('pwa-update-banner');
  if(banner)banner.hidden=!registration?.waiting;
  const note=document.querySelector('[data-pwa-version]');
  if(note)note.textContent=registration?.waiting?'Новая версия готова к установке':checking?'Проверяем обновления…':'Версия '+APP_VERSION;
 }
 function init(){
  if(!('serviceWorker' in navigator)||!isSecureContext)return Promise.resolve(false);
  if(!listening){
   listening=true;
   let controlled=!!navigator.serviceWorker.controller,reloaded=false;
   navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(controlled&&!reloaded){reloaded=true;location.reload();}
    controlled=true;
   });
  }
  if(!registering)registering=navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
   registration=reg;
   const watch=worker=>worker?.addEventListener('statechange',state);
   watch(reg.installing);
   reg.addEventListener('updatefound',()=>watch(reg.installing));
   state();return true;
  }).catch(()=>{registering=null;return false;});
  return registering;
 }
 async function check(manual){
  if(checking||(!manual&&Date.now()-lastChecked<300000))return;
  checking=true;state();
  try{
   if(!await init())throw Error('Не удалось запустить проверку обновлений');
   await registration.update();
   lastChecked=Date.now();
   if(manual)flash(registration.waiting?'Новая версия готова':registration.installing?'Скачиваем файлы новой версии…':'Установлена последняя версия');
  }catch{if(manual)flash('Не удалось проверить версию. Проверьте соединение.');}
  finally{checking=false;state();}
 }
 document.addEventListener('click',event=>{
  const action=event.target.closest('button[data-update]')?.dataset.update;
  if(action==='check')void check(true);
  if(action==='apply')registration?.waiting?.postMessage({type:'SKIP_WAITING'});
 });
 return Object.freeze({init,resume:()=>check(false),aboutCard:()=>`<section class="surface pad" aria-labelledby="web-update-heading">
  <h3 id="web-update-heading">Обновления приложения</h3>
  <p class="note" data-pwa-version>${registration?.waiting?'Новая версия готова к установке':'Версия '+APP_VERSION}</p>
  <button class="btn secondary" type="button" data-update="${registration?.waiting?'apply':'check'}">${registration?.waiting?'Обновить приложение':'Проверить обновления'}</button>
 </section>`});
})();
