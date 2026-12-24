'use strict';
const LinneaWeb=(()=>{
 const key='linnea.pwa.reminder.v1';
 const sources=[['spk','schedule.json'],['crk','schedule-crk.json']];
 let sync=null,installPrompt=null,syncRequest=Promise.resolve(),themeKey='';
 const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
 addEventListener('appinstalled',()=>{installPrompt=null;render();});
 addEventListener('online',()=>window.onAppResume?.());
 addEventListener('pageshow',event=>{if(event.persisted)window.onAppResume?.();});
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){window.onAppResume?.();render();}
 });

 async function start(){
  const worker=window.SpkUpdater.init();
  const saved=await SpkStore.load();
  const parts={};
  await Promise.all(sources.map(async([id,name])=>{
   const cached=SpkSync.source(saved,id);
   if(cached){parts[id]=cached;return;}
   try{
    const r=await fetch(name,{credentials:'same-origin'});
    if(!r.ok)return;
    const data=await r.json();
    if(SpkParser.validate(data))parts[id]=data;
   }catch{}
  }));
  const initial=SpkSync.combine(parts);
  if(SpkParser.validate(initial))window.onScheduleData(initial);
  else render();
  sync=SpkSync.create({
   getData:()=>DATA,
   parse:(id,bytes,at)=>id==='crk'?SpkCrkParser.parse(bytes,at):SpkParser.parse(bytes,at),
   validate:SpkParser.validate,
   save:SpkStore.save,
   apply:window.onScheduleData,
   status:status=>{
    window.onScheduleStatus(status);
    if(status.storageError&&status.manual)flash(status.storageError);
   }
  });
  refresh();
  void worker.then(async ready=>{
   if(!ready||!PwaPush.available())return;
   const enabled=await PwaPush.init();
   window.onReminderState({enabled,allowed:Notification.permission==='granted'});
   if(enabled)syncReminder();
   else if(S.page==='notifications')render();
  }).catch(()=>{});
 }
 function refreshSchedule(manual){return sync?.check({force:manual});}
 function readReminder(legacy){
  let r;
  try{r=JSON.parse(localStorage.getItem(key));}catch{}
  r=r||legacy||{};
  const bounded=(n,max,fallback)=>Number.isInteger(n)&&n>=0&&n<=max?n:fallback;
  return {enabled:false,hour:bounded(r.hour,23,20),minute:bounded(r.minute,59,0),group:typeof r.group==='string'?r.group:'',pending:false,allowed:false};
 }
 function storeReminder(r){
  try{localStorage.setItem(key,JSON.stringify({hour:r.hour,minute:r.minute,group:r.group}));}catch{}
 }
 function updateReminder(r,anchorDate,anchorEven){
  storeReminder(r);
  if(!r.enabled||!r.group)return;
  const request={...r,subgroup:0};
  syncRequest=syncRequest.then(()=>PwaPush.updateIfEnabled(request,anchorDate,anchorEven)).catch(()=>{
   window.onReminderState({message:'Push не удалось синхронизировать. Попробуйте переподключить уведомления.'});
  });
 }
 async function toggleReminder(enabled,r,anchorDate,anchorEven){
  if(r.pending)return;
  if(enabled&&!r.group){flash('Сначала выберите группу для уведомлений');return;}
  r.pending=true;render();
  try{
   const state=await PwaPush.toggle({enabled,group:r.group,subgroup:0,hour:r.hour,minute:r.minute,anchorDate,anchorEven});
   window.onReminderState({enabled:state,allowed:Notification.permission==='granted',pending:false,message:state?'Уведомления подключены':'Уведомления выключены'});
  }catch(error){window.onReminderState({pending:false,message:error.message||'Не удалось изменить уведомления'});}
 }
 async function testReminder(){
  try{flash((await PwaPush.test()).note||'Тест принят службой Push. Проверьте уведомления устройства.');}
  catch(error){flash(error.message||'Не удалось отправить тест');}
 }
 function download(name,blob){
  const href=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=href;link.download=name;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
 }
 function exportSettings(preferences){
  const data=JSON.stringify({app:'Linnea',schema:1,preferences},null,2);
  download('Linnea-settings.json',new Blob([data],{type:'application/json'}));
 }
 function importSettings(){
  const input=document.createElement('input');
  input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   if(file.size>1048576){flash('Файл слишком большой');return;}
   try{window.onSettingsImported(await file.text());}catch{flash('Не удалось прочитать файл настроек');}
  };
  input.click();
 }
 async function share(payload){
  const {title,text,format}=payload;
  let files;
  if(format==='images'){
   const named=payload.images.map((image,index)=>{
    const bytes=Uint8Array.from(atob(image.split(',')[1]),c=>c.charCodeAt(0));
    return ['Linnea-'+String(index+1).padStart(2,'0')+'.png',bytes];
   });
   files=named.map(([name,bytes])=>new File([bytes],name,{type:'image/png'}));
   if(!navigator.canShare?.({files})){
    if(files.length===1)download(files[0].name,files[0]);
    else download('Linnea-расписание.zip',new Blob([fflate.zipSync(Object.fromEntries(named),{level:0})],{type:'application/zip'}));
    return;
   }
  }
  try{
   if(navigator.share){await navigator.share(files?{files}:format==='link'?{title,url:text}:{title,text});return;}
   await navigator.clipboard.writeText(text);flash('Скопировано');
  }catch(error){if(error.name!=='AbortError')throw error;}
 }
 async function install(){
  if(installed()){flash('Linnea уже открыта с экрана «Домой»');return;}
  if(installPrompt){const request=installPrompt;installPrompt=null;await request.prompt();return;}
  flash('На iPhone: Safari → Поделиться → На экран «Домой». В Chrome: меню → Установить приложение.');
 }
 function sourceFile(id){
  if(!['spk','crk'].includes(id))return;
  window.open(SpkSync.ARCHIVE_URL,'_blank','noopener,noreferrer');
 }
 function importScheduleArchive(){
  const input=document.createElement('input');input.type='file';input.accept='.zip,application/zip';
  Object.assign(input.style,{position:'fixed',left:'0',top:'0',width:'1px',height:'1px',opacity:'0'});
  document.body.append(input);
  const cleanup=()=>input.remove();
  input.addEventListener('cancel',cleanup,{once:true});
  input.onchange=async()=>{
   const file=input.files?.[0];cleanup();if(!file)return;
   const result=await sync?.importArchive(file);
   if(result?.ok)flash('Расписание обновлено из ZIP-архива');
   else if(result?.error)flash(result.error);
  };input.click();
  setTimeout(cleanup,60000);
 }
 function theme(){
  const root=document.documentElement;
  const next=root.dataset.theme+' '+root.dataset.palette;
  if(themeKey===next)return;
  themeKey=next;
  const color=getComputedStyle(root).getPropertyValue('--bg').trim();
  if(color)document.querySelector('meta[name="theme-color"]').content=color;
 }
 let pendingSearch=location.search;
 function consumeLink(){
  if(!S.onboarded||!pendingSearch||!DATA.groups.length)return;
  const params=new URLSearchParams(pendingSearch);
  const raw=params.get('schedule')||(params.has('kind')?'spk-schedule://timetable?'+params:'');
  const share=raw?SpkPlanner.parseLink(raw):null;
  const group=params.get('group');
  if(!share&&!group){pendingSearch='';return;}
  const target=INDEX.entities.find(e=>e.targets.some(t=>share?t.kind===share.target.kind&&t.campus===share.target.campus&&t.value===share.target.value:t.kind==='group'&&t.value===group));
  pendingSearch='';
  history.replaceState(null,'',location.pathname);
  if(!target){flash('Расписание из ссылки не найдено');return;}
  const selected=share?.date||SpkPlanner.date(params.get('date'))||new Date();
  S.scheduleMode=share?.range||'day';S.parityMode=share?.mode||'auto';
  navigate('schedule',{entity:target.name,parity:''});setDate(selected);
 }
 return Object.freeze({start,refreshSchedule,importScheduleArchive,readReminder,updateReminder,toggleReminder,testReminder,
  exportSettings,importSettings,share,install,installed,sourceFile,theme,consumeLink});
})();
