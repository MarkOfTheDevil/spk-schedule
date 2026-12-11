'use strict';
// Web Push is opt-in and needs an actual server. iOS does not run JS timers in the background.
const PwaPush=(()=>{
 let config=null,reason='';
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const supported=()=>window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 const ensure=(v,message)=>{if(!v)throw Error(message);};
 function getOwnerToken(){
 const key='spk.push.owner.v1';
 let token=localStorage.getItem(key);
 if(!token){const bytes=crypto.getRandomValues(new Uint8Array(32));
  token=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  localStorage.setItem(key,token);}
 return token;
}
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
 async function api(name,method='GET',payload){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const res=await fetch('https://sibbvczmioxnoffnfdlj.supabase.co/functions/v1/spk-push/'+name,{method,headers:payload?{'Content-Type':'application/json'}:undefined,body:payload?JSON.stringify({...payload,ownerToken:getOwnerToken()}):undefined,signal:controller.signal,cache:'no-store'});const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Push-сервер недоступен.');return data;}
  finally{clearTimeout(timer);}
 }
 async function init(){
  if(!supported()){reason='Устройство не поддерживает Web Push.';return false;}
  if(!standalone()){reason='Откройте приложение с иконки на экране «Домой».';return false;}
  try{config=await api('config');ensure(config.enabled&&config.publicKey,'Сервер отправки не настроен.');const registration=await navigator.serviceWorker.ready;return !!(await registration.pushManager.getSubscription())&&Notification.permission==='granted';}
  catch(e){reason=e.message;try{const r=await navigator.serviceWorker.ready;return Notification.permission==='granted'&&!!(await r.pushManager.getSubscription());}catch(_){return false;}}
 }
 function status(){
  if(!supported())return 'Web Push не поддерживается этой версией браузера.';
  if(!standalone())return 'Чтобы получать уведомления, установите Linnea на экран «Домой» и откройте с иконки.';
  if(Notification.permission==='denied')return 'Уведомления запрещены. Проверьте разрешения устройства.';
  if(config?.enabled)return 'Напоминания приходят даже при закрытом приложении.';
  return reason||'Проверяем подключение уведомлений.';
 }
 async function toggle(opts){
  ensure(supported(),'Web Push не поддерживается на этом устройстве.');ensure(standalone(),'Сначала добавьте приложение на экран «Домой».');
  if(!opts.enabled){const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){await api('unsubscribe','POST',{endpoint:sub.endpoint});await sub.unsubscribe();}return false;}
  // Must originate from a user gesture, before waiting for service worker or fetch.
  const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  ensure(permission==='granted','Вы не разрешили уведомления для приложения.');
  if(!config?.enabled)config=await api('config');
  ensure(config?.enabled&&config.publicKey,'Служба уведомлений недоступна. Можно добавить напоминание в Календарь.');
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  const created=!sub;
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(config.publicKey)});
  try{await api('subscribe','POST',{subscription:sub.toJSON(),group:opts.group,subgroup:opts.subgroup,hour:opts.hour,minute:opts.minute,anchorDate:opts.anchorDate,anchorEven:opts.anchorEven,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone});}
  catch(e){if(created)await sub.unsubscribe();throw e;}
  return true;
 }
 async function updateIfEnabled(r,anchorDate,anchorEven){
  if(!r.enabled||!config?.enabled)return;
  const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(!sub)throw Error('Подписка Push потеряна. В настройках нажмите «Переподключить Push».');
  await api('subscribe','POST',{subscription:sub.toJSON(),group:r.group,subgroup:r.subgroup,hour:r.hour,minute:r.minute,anchorDate,anchorEven,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone});
 }
 async function test(){ensure(config?.enabled,'Push-сервер не настроен.');const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();ensure(sub,'Включите уведомления.');return api('test','POST',{endpoint:sub.endpoint});}
 function ical(v){return String(v).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
 function fmt(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00';}
 function downloadCalendar(r,href){
  const now=new Date(),date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,r.hour,r.minute),end=new Date(+date+10*60000);
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Linnea//Schedule PWA//RU','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:spk-reminder-'+Date.now()+'@local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART:'+fmt(date),'DTEND:'+fmt(end),'RRULE:FREQ=DAILY','SUMMARY:'+ical('Linnea — пары на завтра'),'URL:'+href,'DESCRIPTION:'+ical('Откройте приложение и проверьте актуальное расписание на завтра. Список пар не вложен.'),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Проверьте расписание СПК','END:VALARM','END:VEVENT','END:VCALENDAR',''];
  const url=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Linnea-reminder.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 return {init,status,available:()=>supported()&&standalone(),toggle,test,updateIfEnabled,downloadCalendar};
})();
