'use strict';
(function(root){
 const MIN_INTERVAL=60000,PERIOD=5*60000,IDS=['spk','crk'];
 const ARCHIVE_URL='https://cloud.itspk.ru/public.php/dav/files/ggZEB8ocEozt52Y/?accept=zip';
 const MAX_ARCHIVE_BYTES=64*1024*1024,MAX_WORKBOOK_BYTES=8*1024*1024;
 function source(data,id){if(!data)return null;const groups=data.groups.filter(g=>(g.source||'spk')===id);if(!groups.length)return null;const meta=data.sources?.[id]||data;return {...meta,schema:1,groups,mondayNotes:id==='spk'?data.mondayNotes||[]:[],unassignedEntries:id==='crk'?data.unassignedEntries||[]:[]};}
 function combine(parts){const main=parts.spk,crk=parts.crk,sources={};for(const id of IDS){const part=parts[id];sources[id]=part?Object.fromEntries(Object.entries(part).filter(([k])=>!['groups','mondayNotes','unassignedEntries','sources'].includes(k))):{error:'Нет сохранённой версии.'};}return {schema:1,source:main?.source||'',title:'Расписание СПК и ЦРК',fetchedAt:Math.max(...IDS.map(id=>parts[id]?.fetchedAt||0)),groups:IDS.flatMap(id=>(parts[id]?.groups||[]).map(g=>({...g,source:id}))),mondayNotes:main?.mondayNotes||[],unassignedEntries:crk?.unassignedEntries||[],sources};}
 async function readBounded(response,max=MAX_ARCHIVE_BYTES){if(Number(response.headers.get('content-length'))>max)throw Error('Архив расписания слишком большой.');const reader=response.body?.getReader();if(!reader){const b=await response.arrayBuffer();if(b.byteLength>max)throw Error('Архив расписания слишком большой.');return new Uint8Array(b);}let size=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('Архив расписания слишком большой.');}chunks.push(value);}}finally{reader.releaseLock();}const b=new Uint8Array(size);let at=0;for(const c of chunks){b.set(c,at);at+=c.length;}return b;}
 function destination(filename){const name=filename.split('/').pop().toLocaleLowerCase('ru-RU'),stem=name.replace(/\.xlsx$/i,'');if(stem.includes('crk')||stem.includes('црк'))return 'crk';if(['rasp.xlsx','schedule.xlsx','rasp_spk.xlsx','schedule-spk.xlsx','основное расписание.xlsx'].includes(name)||stem.includes('spk')||stem.includes('спк')||stem.includes('основное расписание'))return 'spk';return '';}
 function extractWorkbooks(bytes){
  if(bytes.length<22||bytes[0]!==80||bytes[1]!==75)throw Error('По ссылке получен не ZIP-архив расписания.');
  const zip=root.fflate;if(!zip?.unzipSync)throw Error('Не удалось открыть ZIP-архив расписания.');
  let count=0,total=0;
  const files=zip.unzipSync(bytes,{filter(file){total+=file.originalSize;if(++count>5000||!Number.isFinite(file.originalSize)||file.originalSize>64*1024*1024||total>64*1024*1024)throw Error('Архив расписания слишком большой или содержит слишком много файлов.');return /\.xlsx$/i.test(file.name);}});
  const selected={},remaining=[];
  for(const [name,content] of Object.entries(files)){if(!/\.xlsx$/i.test(name))continue;if(content.length>MAX_WORKBOOK_BYTES)throw Error('Таблица расписания больше 8 МБ.');const id=destination(name);if(!id){remaining.push(content);continue;}if(selected[id])throw Error('В архиве найдено несколько таблиц '+(id==='spk'?'СПК':'ЦРК')+'.');selected[id]=content;}
  if(remaining.length===1){const missing=IDS.filter(id=>!selected[id]);if(missing.length===1)selected[missing[0]]=remaining[0];else if(!Object.keys(selected).length)selected.spk=remaining[0];else throw Error('Не удалось определить тип таблицы в архиве.');}
  else if(remaining.length)throw Error('Не удалось определить таблицы СПК и ЦРК в архиве.');
  if(!Object.keys(selected).length)throw Error('В архиве не найдены таблицы XLSX.');
  return selected;
 }
 async function fetchArchive(fetcher,signal){const res=await fetcher(ARCHIVE_URL,{headers:{Accept:'application/zip, application/octet-stream;q=0.9, */*;q=0.8'},cache:'no-store',credentials:'omit',mode:'cors',signal});if(!res.ok)throw Error('Архив расписания недоступен ('+res.status+').');return extractWorkbooks(await readBounded(res));}
 function create(options){
  let pending=null,lastAttempt=-Infinity;const clock=options.now||Date.now,fetcher=options.fetch||root.fetch.bind(root);
  async function downloadArchive(){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),40000);try{return await fetchArchive(fetcher,controller.signal);}finally{clearTimeout(timer);}}
  async function download(id,current,workbooks){const bytes=workbooks[id];if(!bytes)throw Error('В архиве нет таблицы '+(id==='spk'?'СПК':'ЦРК')+'.');const checkedAt=clock(),data=options.parse(id,bytes,checkedAt);if(!options.validate(data))throw Error('Формат таблицы изменился.');return {...data,checkedAt,error:'',automatic:true};}
  async function processWorkbooks(workbooks,force,archiveError=null){const old=options.getData(),parts={};let successes=0;await Promise.all(IDS.map(async id=>{const current=source(old,id);try{if(archiveError)throw archiveError;parts[id]=await download(id,current,workbooks);successes++;}catch(e){parts[id]={...(current||{schema:1,groups:[],mondayNotes:[],fetchedAt:0}),error:e.name==='AbortError'?'Сайт расписания долго не отвечает.':e instanceof TypeError?'Не удалось загрузить архив автоматически. Скачайте ZIP и выберите его ниже.':e.message};}}));
   const data=combine(parts);let storageError='';if(options.validate(data)){try{await options.save(data);}catch(e){storageError=e.message;}options.apply(data);}
   const result={loading:false,ok:successes>0,manual:force,storageError};if(!successes)result.error='Не удалось загрузить расписание. Показана сохранённая версия; обновление повторится автоматически.';options.status(result);return result;
  }
  async function run(force){lastAttempt=clock();options.status({loading:true,manual:force});let workbooks={},archiveError=null;try{workbooks=await downloadArchive();}catch(e){archiveError=e;}return processWorkbooks(workbooks,force,archiveError);}
  function check({force=false}={}){if(pending)return pending;if(!force&&clock()-lastAttempt<MIN_INTERVAL)return Promise.resolve({skipped:true});pending=run(force).catch(e=>{options.status({loading:false,error:e.message,manual:force});return {ok:false,error:e.message};}).finally(()=>{pending=null;});return pending;}
  function importArchive(file){if(pending)return pending;pending=(async()=>{options.status({loading:true,manual:true});try{if(!file||!Number.isFinite(file.size)||file.size>MAX_ARCHIVE_BYTES)throw Error('Архив расписания больше 64 МБ.');const workbooks=extractWorkbooks(new Uint8Array(await file.arrayBuffer()));lastAttempt=clock();return await processWorkbooks(workbooks,true);}catch(e){const result={loading:false,manual:true,ok:false,error:e.message||'Не удалось прочитать ZIP-архив.'};options.status(result);return result;}})().finally(()=>{pending=null;});return pending;}
  return {check,importArchive};
 }
 const api={create,source,combine,extractWorkbooks,MIN_INTERVAL,PERIOD,ARCHIVE_URL};root.SpkSync=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
