(function(root,factory){const api=factory(typeof module==='object'?require('./planner.js'):root.SpkPlanner);if(typeof module==='object')module.exports=api;else root.LinneaCore=api;})(typeof window==='undefined'?globalThis:window,function(P){
 'use strict';
 function valid(data){return data&&Array.isArray(data.groups)&&data.groups.every(g=>typeof g.id==='string'&&typeof g.name==='string'&&g.weeks&&['even','odd'].every(w=>g.weeks[w]&&typeof g.weeks[w]==='object'&&Object.values(g.weeks[w]).every(d=>Array.isArray(d)&&d.every(l=>typeof l.start==='string'&&typeof l.end==='string'&&Array.isArray(l.variants)))));}
 const prepared=new WeakMap(), daily=new WeakMap(), originalVariants=new WeakMap();
 function copyVariant(v){const copy={...v};originalVariants.set(copy,v);return copy;}
 const groupKey=g=>P.key(g.name||String(g.id||'').replace(/^crk:/,''));
 const placeholder=s=>!s||/^занятие(?: в црк)?$/i.test(s.trim());
 const genericRoom=s=>!s||/^(црк|не указан)$/i.test(s.trim());
 // Build a read-only projection once per snapshot. CRK supplies a precise room;
 // the main table can supply its missing subject. Conflicting named subjects stay separate.
 function prepare(data){
  if(prepared.has(data))return prepared.get(data);
  const groups=data.groups.map(g=>({...g,weeks:Object.fromEntries(['even','odd'].map(w=>[w,Object.fromEntries(Object.entries(g.weeks[w]).map(([d,ls])=>[d,ls.map(l=>({...l,variants:l.variants.map(copyVariant)}))]))]))}));
  const main=new Map();
  for(const g of groups.filter(g=>(g.source||'spk')==='spk'))for(const w of ['even','odd'])for(const [d,ls] of Object.entries(g.weeks[w]))for(const l of ls){const k=JSON.stringify([groupKey(g),w,+d,l.number,l.start,l.end]);const vs=main.get(k)||[];vs.push(...l.variants);main.set(k,vs);}
  for(const g of groups.filter(g=>g.source==='crk'))for(const w of ['even','odd'])for(const [d,ls] of Object.entries(g.weeks[w]))for(const l of ls)for(const v of l.variants){
   const peers=main.get(JSON.stringify([groupKey(g),w,+d,l.number,l.start,l.end]))||[];
   const matches=peers.filter(a=>P.key(a.teacher)&&P.key(a.teacher)===P.key(v.teacher)&&(+a.subgroup||0)===(+v.subgroup||0)&&(placeholder(a.subject)||placeholder(v.subject)||P.key(a.subject)===P.key(v.subject)));
   if(matches.length!==1)continue;const a=matches[0];
   if(placeholder(v.subject)&&!placeholder(a.subject))v.subject=a.subject;
   if(placeholder(a.subject)&&!placeholder(v.subject))a.subject=v.subject;
   if(genericRoom(a.room)&&!genericRoom(v.room))a.room=v.room;
   if(genericRoom(v.room)&&!genericRoom(a.room))v.room=a.room;
  }
  const result={...data,groups};prepared.set(data,result);return result;
 }
 function index(data){
  if(!valid(data))throw Error('Неверный формат расписания');
  prepared.delete(data);daily.delete(data);
  const source=prepare(data),raw=P.build(source),groupNames=new Map(),byName=new Map(),byId=new Map(),byGroupId=new Map(),entities=[];
  for(const e of raw){
   const label=e.kind==='room'?'Кабинет '+e.label:e.label;
   if(e.kind==='group'&&!groupNames.has(P.key(label)))groupNames.set(P.key(label),label);
   const name=e.kind==='group'?groupNames.get(P.key(label)):label;
   let item=byName.get(name);
   if(item&&item.kind!==e.kind)continue;
   if(!item){item={name,label,kind:e.kind,targets:[],campuses:[],value:e.value,searchKey:P.key(name)};byName.set(name,item);entities.push(item);}
   item.targets.push(e);if(!item.campuses.includes(e.campus))item.campuses.push(e.campus);byId.set(e.id,item);
   if(e.kind==='group'){byName.set(e.label+' · '+(e.campus==='crk'?'ЦРК':'СПК'),item);byGroupId.set(e.value,item);}
  }
  const locale=(a,b)=>a.localeCompare(b,'ru',{numeric:true}),teacherNames=new Map(entities.filter(e=>e.kind==='teacher').map(e=>[P.key(e.label),e.name])),teaching=new Map();
  for(const g of source.groups)for(const week of Object.values(g.weeks))for(const day of Object.values(week))for(const l of day)for(const v of l.variants){
   const subject=P.key(v.subject),teacher=teacherNames.get(P.key(v.teacher));if(!subject||!teacher)continue;
   let set=teaching.get(subject);if(!set)teaching.set(subject,set=new Set());set.add(teacher);
  }
  const teachersBySubject=new Map([...teaching].map(([key,set])=>[key,[...set].sort(locale)]));
  return {entities:entities.sort((a,b)=>locale(a.name,b.name)),byName,byId,byGroupId,teachersBySubject};
 }
 function minutes(t){const m=/^(\d{1,2}):(\d{2})$/.exec(t||'');return m&&+m[1]<24&&+m[2]<60?+m[1]*60 + +m[2]:null;}
 function dayIndex(data,week,day){
  let cache=daily.get(data);if(!cache){cache=new Map();daily.set(data,cache);}const k=week+'|'+day;
  if(cache.has(k))return cache.get(k);const map=new Map();
  for(const g of prepare(data).groups)for(const l of g.weeks[week]?.[day]||[])for(const v of l.variants){
   const source=g.source||'spk';
   for(const kind of ['group','teacher','subject','room']){const value=kind==='group'?g.id:P.key(v[kind]);if(!value)continue;const id=JSON.stringify([kind,source,value]);let a=map.get(id);if(!a){a=[];map.set(id,a);}a.push({g,l,v,source});}
  }
  cache.set(k,map);return map;
 }
 const hasRoom=s=>!genericRoom(s)&&!/^(?:онлайн|online|дистанционно|неизвестно|[—–-])$/i.test(s.trim());
 const roomKey=s=>s.toLocaleUpperCase('ru-RU').replace(/^АУД\.?\s*/,'').replace(/\s+/g,'');
 const sharedBlock=(value,source)=>typeof value==='string'&&value.startsWith(source+':')&&/^(?:spk|crk:(?:even|odd)):[1-9]\d{0,3}:[1-9]\d{0,3}$/.test(value);
 const mergeGroups=groups=>[...new Map(groups.map(g=>[g.id,g])).values()];
 const groupLabels=groups=>[...new Map(groups.map(g=>[P.key(g.name),g.name])).values()].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
 function teacherSlot(row){
  const start=minutes(row.start),end=minutes(row.end),teacher=P.key(row.teacher);
  return teacher&&start!==null&&end!==null&&end>start?JSON.stringify([row.week,row.day,teacher,start,end]):'';
 }
 function bucket(rows,keyFor){
  const groups=new Map();
  for(const row of rows){
   const key=keyFor(row);
   if(!key){groups.set(row,[row]);continue;}
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
  }
  return groups;
 }
 function compatibleMeeting(rows){
  const subjects=new Set(rows.filter(r=>!placeholder(r.subject)).map(r=>P.key(r.subject)));
  const rooms=new Set(rows.filter(r=>hasRoom(r.room)).map(r=>roomKey(r.room)));
  return subjects.size<=1&&rooms.size<=1;
 }
 function teacherSessions(rows,entity,week,day){
  function join(input,keyFor,proof){
   const out=[];
   for(const [key,items] of bucket(input,keyFor)){
    const groups=mergeGroups(items.flatMap(l=>l.groups)),labels=groupLabels(groups);
    const memberships=items.flatMap(l=>groupLabels(l.groups).map(P.key));
    if(typeof key!=='string'||labels.length<2||new Set(memberships).size!==memberships.length||!compatibleMeeting(items)){
     out.push(...items);continue;
    }
    const first=items[0];
    out.push({...first,id:JSON.stringify([entity.name,week,day,'joint',proof,key]),groups,group:labels.join(', '),combined:true,
     subject:items.find(l=>!placeholder(l.subject))?.subject||first.subject,room:items.find(l=>hasRoom(l.room))?.room||first.room,
     origins:items.flatMap(l=>l.origins),sources:[...new Set(items.flatMap(l=>l.sources))]});
   }
   return out;
  }
  const sourced=join(rows,row=>row.sharedBlocks.length===1&&teacherSlot(row)?JSON.stringify([teacherSlot(row),row.sharedBlocks[0]]):'','excel');
  return join(sourced,row=>teacherSlot(row)&&hasRoom(row.room)&&!placeholder(row.subject)
   ?JSON.stringify([teacherSlot(row),P.key(row.subject),roomKey(row.room)]):'','match');
 }
 // Presentation only. Keep the original variants and their change history.
 function groupCards(rows){
  const keyOf=row=>{
   const start=minutes(row.start),end=minutes(row.end);
   return start!==null&&end!==null&&end>start?JSON.stringify([row.week,row.day,P.key(row.group),start,end]):'';
  };
  return [...bucket(rows,keyOf)].map(([key,variants])=>variants.length===1?variants[0]:{
   ...variants[0],id:JSON.stringify(['group-slot',key]),groupVariants:variants,
   origins:variants.flatMap(row=>row.origins),sources:[...new Set(variants.flatMap(row=>row.sources))]
  });
 }
 function teacherCards(rows){
  const cards=[];
  for(const [key,records] of bucket(rows,teacherSlot)){
   const groups=mergeGroups(records.flatMap(row=>row.groups));
   if(typeof key!=='string'||records.length<2||groupLabels(groups).length<2){cards.push(...records);continue;}
   cards.push({...records[0],id:JSON.stringify(['teacher-slot',key]),records,groups,combined:false});
  }
  return cards;
 }
 function flatten(data,entity,week,day){
  if(!entity)return [];const records=dayIndex(data,week,day),seen=new Map();
  for(const t of entity.targets)for(const {g,l,v,source} of records.get(t.id||JSON.stringify([t.kind,t.campus,t.value]))||[]){
   // Keep the original groups separate until the common slot is verified.
   const teacher=entity.kind==='teacher';
   const key=JSON.stringify([l.number,l.start,l.end,P.key(v.subject),P.key(v.teacher),teacher?roomKey(v.room||''):P.key(v.room),teacher?groupKey(g):'']);
   let row=seen.get(key);
   if(!row){row={id:JSON.stringify([entity.name,week,day,key]),idx:l.number,start:l.start,end:l.end,subject:v.subject||'Занятие',teacher:v.teacher||'',room:v.room||'не указан',source,sources:[],group:'',groups:[],origins:[],sharedBlocks:[],raw:l,day,week};seen.set(key,row);}
   if(!row.sources.includes(source))row.sources.push(source);
   if(sharedBlock(v.sharedBlock,source)&&!row.sharedBlocks.includes(v.sharedBlock))row.sharedBlocks.push(v.sharedBlock);
   const original=originalVariants.get(v)||v;
   if(!row.origins.some(o=>o.groupId===g.id&&o.number===l.number&&o.variant===original))row.origins.push({groupId:g.id,number:l.number,variant:original});
   const groups=v.groups||[{id:g.id,name:g.name,subgroups:[v.subgroup||0]}];
   for(const group of groups)if(!row.groups.some(x=>x.id===group.id))row.groups.push(group);
   row.group=groupLabels(row.groups).join(', ');
  }
  const rows=[...seen.values()];
  return (entity.kind==='teacher'?teacherSessions(rows,entity,week,day):rows).sort((a,b)=>a.start.localeCompare(b.start)||a.idx-b.idx||a.subject.localeCompare(b.subject,'ru'));
 }
 function countPairs(rows){return new Set(rows.map(l=>JSON.stringify([minutes(l.start)??l.start,minutes(l.end)??l.end]))).size;}
 function sourceStatus(meta,hasData,now=Date.now()){if(!hasData)return 'empty';return meta&&!meta.error&&Number(meta.fetchedAt)>0&&now-Number(meta.fetchedAt)<3600000?'fresh':'cached';}
 function intervals(rows,from=480,to=1110){
  const sorted=rows.map(l=>[minutes(l.start),minutes(l.end)]).filter(([a,b])=>a!==null&&b!==null&&b>a).sort((a,b)=>a[0]-b[0]);
  let at=from;const free=[];for(const [a,b] of sorted){if(a>at&&Math.min(a,to)-at>=20)free.push([at,Math.min(a,to)]);at=Math.max(at,b);if(at>=to)break;}if(to-at>=20)free.push([at,to]);return free;
 }
 function overlap(row,start,end){const a=minutes(row.start),b=minutes(row.end);return a!==null&&b!==null&&a<end&&b>start;}
 function migrate(old,extra,defaults,idx){
  const s={...defaults};const group=idx.entities.find(e=>e.kind==='group'&&e.targets.some(t=>t.value===old.group));
  const teacher=idx.entities.find(e=>e.kind==='teacher'&&P.key(e.label)===P.key(old.teacher));
  if(group){s.group=group.name;s.onboarded=true;}if(teacher)s.teacher=teacher.name;
  s.favorites=idx.entities.filter(e=>e.kind==='group'&&(old.favorites||[]).some(v=>e.targets.some(t=>t.value===v))||e.kind==='teacher'&&(extra?.teacherFavorites||[]).some(v=>P.key(v)===P.key(e.label))).map(e=>e.name);
  if(['light','dark','auto'].includes(old.theme))s.mode=old.theme==='auto'?'system':old.theme;
  if(typeof old.palette==='string')s.theme=old.palette;
  s.reduceMotion=old.animations===false;s.motionHaptic=old.haptics!==false;
  if(P.date(old.anchorDate)){s.anchorDate=old.anchorDate;s.anchorEven=old.anchorEven!==false;}
  return s;
 }
 function backdropStyle(value){
  if(value==='orbit')return 'tide';
  return ['flow','aurora','tide','static'].includes(value)?value:'flow';
 }
 function backup(raw,defaults,palettes){
  if(typeof raw!=='string'||raw.length>1048576)throw Error('Файл слишком большой');
  const doc=JSON.parse(raw);if(doc.app!=='Linnea'||doc.schema!==1||!doc.preferences||typeof doc.preferences!=='object')throw Error('Это не резервная копия Linnea');
  const p=doc.preferences,out={...defaults};
  for(const key of ['group','teacher','curatorGroup'])if(typeof p[key]==='string'&&p[key].length<500)out[key]=p[key];
  for(const key of ['favorites','recent','curatorGroups','matchGroups'])if(Array.isArray(p[key]))out[key]=[...new Set(p[key].filter(x=>typeof x==='string'&&x.length<500))].slice(0,200);
  for(const key of ['curatorEnabled','reduceMotion','motionGradients','motionParallax','motionHaptic','onboarded','shareRooms','shareTeachers','shareDate','anchorEven'])if(typeof p[key]==='boolean')out[key]=p[key];
  const enums={role:['student','teacher'],mode:['light','dark','system'],motionPreset:['fast','smooth','expressive'],textStyle:['system','signature'],iconVariant:['light','midnight','aurora','ocean','amoled'],theme:palettes};for(const [k,v] of Object.entries(enums))if(v.includes(p[k]))out[k]=p[k];
  if(typeof p.backgroundStyle==='string')out.backgroundStyle=backdropStyle(p.backgroundStyle);
  if(P.date(p.anchorDate))out.anchorDate=p.anchorDate;return out;
 }
 return {valid,index,prepare,minutes,flatten,teacherCards,groupCards,countPairs,groupLabels,sourceStatus,intervals,overlap,migrate,backup,backdropStyle};
});
