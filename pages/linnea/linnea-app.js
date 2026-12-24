'use strict';
function title(text,sub='',over='Linnea Flow'){return `<div class="heading-row"><div>${over?`<div class="eyebrow">${esc(over)}</div>`:''}<h1>${esc(text)}</h1>${sub?`<p class="subheading">${esc(sub)}</p>`:''}</div></div>`;}
function selectedDate(day=S.day){return SpkPlanner.add(SpkPlanner.monday(SpkPlanner.date(S.date)||new Date()),day);}
function dateText(day=S.day){return selectedDate(day).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});}
function parity(date=selectedDate()){return inspectionParity|| (S.parityMode==='auto'?(SpkPlanner.even(date,S.anchorDate,S.anchorEven)?'even':'odd'):S.parityMode);}
function weekPart(){return (parity()==='even'?'Чётная неделя':'Нечётная неделя')+(inspectionParity?' · из изменений':S.parityMode==='auto'?' · авто':' · вручную');}
function setDate(value,{keepInspection=false}={}){const d=typeof value==='string'?SpkPlanner.date(value):value;if(!d||isNaN(d))return;if(inspectionParity&&!keepInspection&&SpkPlanner.dateKey(SpkPlanner.monday(d))!==SpkPlanner.dateKey(SpkPlanner.monday(selectedDate())))inspectionParity='';S.date=SpkPlanner.dateKey(d);S.day=(d.getDay()+6)%7;S.weekParity=parity(d);S.month=S.date.slice(0,7);S.expanded='';expandedWeekDay=null;render();}
function weekstrip(){return `<div class="date-strip-layout"><div class="week-controls"><button class="iconbtn" aria-label="Предыдущая неделя" data-action="previous-week">${ic('left')}</button><button class="date-heading" data-action="today" aria-label="${DAYS[S.day]}, ${dateText()}. Вернуться к сегодняшнему дню"><strong>${DAYS[S.day]}</strong><span>${dateText()}${S.date===today()?' · Сегодня':''}</span></button><button class="iconbtn" aria-label="Следующая неделя" data-action="next-week">${ic('right')}</button></div><div class="weekstrip">${SHORTDAYS.map((d,i)=>`<button class="weekbtn ${S.day===i?'active':''}" data-day="${i}" aria-label="${DAYS[i]}, ${dateText(i)}" aria-pressed="${S.day===i}"><b>${d}</b><small>${selectedDate(i).getDate()}</small></button>`).join('')}</div></div>`;}
function sourceForTarget(t=currentTarget()){const e=INDEX.byName.get(t);return e?.campuses.length>1?'all':e?.campuses[0]||'spk';}
function getSource(t){return sourceForTarget(t);}
function targetAvailable(target=currentTarget()){return INDEX.byName.has(target)&&effectiveStatus(sourceForTarget(target))!=='empty';}
function effectiveStatus(src){if(src==='all'){const states=['spk','crk'].map(effectiveStatus);return states.every(v=>v==='fresh')?'fresh':states.every(v=>v==='empty')?'empty':'cached';}return LinneaCore.sourceStatus(DATA.sources[src],DATA.groups.some(g=>(g.source||'spk')===src));}
function statusLabel(src){return {fresh:'Расписание проверено',cached:'Сохранённая копия',empty:'Нет доступных данных'}[effectiveStatus(src)];}
const sourceIds=['spk','crk'];
const sourceName=src=>src==='all'?'СПК + ЦРК':src==='crk'?'ЦРК':'СПК';
const quantity=(count,one,few,many)=>count+' '+(count%100>=11&&count%100<=14?many:count%10===1?one:count%10>=2&&count%10<=4?few:many);
const sourceWarnings=src=>{const n=Number(DATA.sources[src]?.warningCount);return Number.isSafeInteger(n)&&n>0?n:0;};
const warningsLabel=count=>quantity(count,'предупреждение','предупреждения','предупреждений');
function sourceOverview(){
 return sourceIds.map(src=>{
  const status=effectiveStatus(src),warnings=sourceWarnings(src);
  const label=status==='fresh'?(warnings?warningsLabel(warnings):'проверено'):status==='cached'?'сохранённая копия':'нет данных';
  return {src,status,warnings,label};
 });
}
const overviewLabel=rows=>rows.map(r=>sourceName(r.src)+': '+r.label).join(' · ');
const overviewWarn=rows=>rows.some(r=>r.status!=='fresh'||r.warnings>0);
let refreshFrom='',refreshFeedback=null;
function currentRefreshFeedback(){return !S.loading&&refreshFeedback?.page===S.page?refreshFeedback:null;}
function statusBar(src,buttonLabel=''){
 const st=effectiveStatus(src),feedback=currentRefreshFeedback(),simple=feedback&&!feedback.warning;
 const word=S.loading?'Проверяем расписание…':statusLabel(src);
 return `<div class="statusline source-ribbon${buttonLabel?' has-refresh-label':''}"><div class="source-ribbon-copy" role="status"><span class="source-ribbon-title ${S.loading?'':st==='fresh'?'ok':'warn'}">${ic(S.loading?'refresh':st==='fresh'?'check':st==='cached'?'wifi-off':'alert','sm')}<span>${word}</span></span><span class="source-ribbon-label">${sourceName(src)}${simple&&Date.now()-feedback.at<60000?' · только что':''}</span>${feedback?.warning?`<span class="source-ribbon-label warn">${esc(feedback.text)}</span>`:''}</div><button class="iconbtn source-refresh${buttonLabel?' has-text':''}" data-action="refresh" ${S.loading?'disabled':''} aria-label="${buttonLabel?'Проверить расписание':'Обновить расписание'}">${ic('refresh','sm')}${buttonLabel?`<span>${esc(buttonLabel)}</span>`:''}</button></div>`;
}
function lessonsOf(group,day){return getLessons(day,group);}
function getLessons(day=S.day,target=currentTarget()){
 const scope=changeItems.length?changeScopes():null;
 const key=JSON.stringify([day,target,parity(selectedDate(day)),scope?.key||'']);if(lessonCache.has(key))return lessonCache.get(key);
 const entity=INDEX.byName.get(target),rows=LinneaCore.flatten(DATA,entity,parity(selectedDate(day)),day);
 if(scope?.bySlot.size)for(const row of rows){
  const relevant=new Map();
  for(const origin of row.origins){
   const n=scope.bySlot.get(JSON.stringify([row.week,day,origin.number,origin.groupId]));
   if(!n||relevant.has(n.key))continue;
   const diff=entity.kind==='group'?n.diff:SpkChanges.project(n.diff,v=>SpkPlanner.key(v[entity.kind])===entity.value);
   if(diff&&SpkChanges.affectedRecord(diff,row.start,row.end,origin.variant))relevant.set(n.key,{group:n.group,diff});
  }
  if(relevant.size){row.changes=[...relevant.values()];row.changed=true;}
 }
 lessonCache.set(key,rows);return rows;
}
function displayedLessons(day=S.day,target=currentTarget()){return getLessons(day,target);}
function isCurrentLesson(l){return S.date===today()&&SpkTimetable.isLive(l,new Date());}
function nearestLesson(rows){if(!rows.length)return null;if(S.date!==today())return rows[0];return rows.find(isCurrentLesson)||rows.find(l=>LinneaCore.minutes(l.start)>new Date().getHours()*60+new Date().getMinutes())||null;}
function lessonProgress(l){if(!isCurrentLesson(l))return 0;return SpkTimetable.daily([l]).progress||0;}
function save(){if(!native()&&!launchInitialized)return;try{const keep={...S,history:[],page:'home',rootTab:'home',entity:'',viewGroup:'',viewTeacher:'',expanded:'',loading:false,toast:''};const serialized=JSON.stringify(keep);if(serialized!==lastSavedPreferences){localStorage.setItem('linnea.preferences.v2',serialized);lastSavedPreferences=serialized;}}catch{flash('Не удалось сохранить настройки: память браузера недоступна');}}
function scrollHome(){const scroller=el('#app-shell > .shell');if(scroller)scroller.scrollTop=0;window.scrollTo(0,0);}
let entityScheduleMode='day';
function navigate(page,{entity=S.entity,parity:week=inspectionParity}={}){
 if(S.page!==page||S.entity!==entity){
  S.history.push({page:S.page,rootTab:S.rootTab,entity:S.entity,date:S.date,day:S.day,month:S.month,week:inspectionParity,entityMode:entityScheduleMode,expandedDay:expandedWeekDay});
  if(page==='entity'){entityScheduleMode='day';expandedWeekDay=null;}
  if(tabs().some(t=>t.id===page))S.rootTab=page;
  Object.assign(S,{page,entity,expanded:''});inspectionParity=week;
 }
 render();scrollHome();
}
function root(tab){inspectionParity='';expandedWeekDay=null;entityScheduleMode='day';if(tab==='home'){S.date=today();S.day=(new Date().getDay()+6)%7;S.month=S.date.slice(0,7);}Object.assign(S,{page:tab,rootTab:tab,history:[],entity:'',viewGroup:'',viewTeacher:'',expanded:''});render();scrollHome();}
function back(){const prev=S.history.pop();if(prev){const {week,entityMode,expandedDay,...state}=prev;Object.assign(S,state);inspectionParity=week||'';entityScheduleMode=entityMode||'day';expandedWeekDay=expandedDay??null;}else{S.page=S.rootTab;S.entity='';inspectionParity='';entityScheduleMode='day';expandedWeekDay=null;}render();scrollHome();}
function flash(s){const node=el('#toast');if(!node)return;node.textContent=s;node.hidden=false;clearTimeout(flash._id);flash._id=setTimeout(()=>node.hidden=true,4200);}
function modeSet(){const theme=S.mode==='system'?(systemDark?'dark':'light'):S.mode;document.documentElement.dataset.mode=theme;document.documentElement.dataset.theme=theme;document.documentElement.dataset.palette=S.theme;document.documentElement.dataset.textStyle=S.textStyle==='signature'?'signature':'system';document.body.classList.toggle('reduced-motion',S.reduceMotion);}
let nativeConfig='',nativeColors='',nativeThemeKey='';
function afterRender(){
 S.weekParity=parity();if(S.page==='share'&&S.shareFormat==='image')updateSharePreview();if(!native()){LinneaWeb.theme();return;}
 const dark=document.documentElement.dataset.theme==='dark';const themeKey=[S.mode,systemDark,S.theme].join('|');const rgb=themeKey!==nativeThemeKey?getComputedStyle(document.documentElement).getPropertyValue('--bg').trim():'';const color=/^#[\da-f]{6}$/i.test(rgb)?rgb:dark?'#0c1020':'#f6f7fb';
 if(nativeThemeKey!==themeKey){nativeColors=dark+color;nativeThemeKey=themeKey;College.themeColors(dark,color);}
 const group=INDEX.byName.get(S.group)?.targets[0]?.value||'';const config=JSON.stringify({group,subgroup:0,subgroupsEnabled:false,theme:S.mode==='system'?'auto':S.mode,palette:S.theme==='linnea-signature'?'neon-aurora':S.theme});
 if(nativeConfig!==config){nativeConfig=config;College.saveWidgetDefaults(config);College.setHapticsEnabled(S.motionHaptic);}
}
function acceptData(data){
 if(!LinneaCore.valid(data)){flash('Не удалось прочитать расписание. Сохранённая копия оставлена.');return;}
 const fingerprint=JSON.stringify(data.groups),changed=fingerprint!==dataFingerprint;
 if(changed){DATA=data;DATA.sources=DATA.sources||{};INDEX=LinneaCore.index(data);lessonCache.clear();dataFingerprint=fingerprint;}else{DATA.sources=data.sources||{};DATA.fetchedAt=data.fetchedAt;DATA.unassignedEntries=data.unassignedEntries;}
 const groupEntities=INDEX.entities.filter(e=>e.kind==='group');GROUPS.splice(0,GROUPS.length,...groupEntities.map(e=>e.name));TEACHERS.splice(0,TEACHERS.length,...INDEX.entities.filter(e=>e.kind==='teacher').map(e=>e.name));SUBJECTS.splice(0,SUBJECTS.length,...INDEX.entities.filter(e=>e.kind==='subject').map(e=>e.name));
 if(!migrationDone){const migrated=LinneaCore.migrate(legacy,{teacherFavorites:readJSON('spk.favorite-teachers.v1',[]).map(t=>t.name)},defaults,INDEX);S={...S,...migrated};
  if(!native())try{const old=localStorage.getItem('spk.pwa.background.v1');if(old)S.backgroundStyle=LinneaCore.backdropStyle(old==='plain'?'static':old);}catch{}
  migrationDone=true;}
 for(const key of ['group','curatorGroup','shareGroup'])if(INDEX.byName.has(S[key]))S[key]=INDEX.byName.get(S[key]).name;for(const key of ['favorites','recent','curatorGroups','matchGroups'])S[key]=[...new Set(S[key].map(n=>INDEX.byName.get(n)?.name||n))];
 if(!S.group)S.group=GROUPS[0]||'';if(!S.teacher)S.teacher=TEACHERS[0]||'';if(!S.curatorGroup)S.curatorGroup=S.group;
 S.theme=S.theme==='linnea-signature'||PALETTES.some(t=>t.id===S.theme)?S.theme:'linnea-signature';
 if(!reminder.group)reminder.group=INDEX.byName.get(S.group)?.targets[0]?.value||'';
 if(changed){historyData=SpkChanges.update(historyData,data);localStorage.setItem('spk.schedule-changes.v1',JSON.stringify(historyData));}
 if(!launchInitialized){launchInitialized=true;if(S.welcomeVersion!==APP_VERSION){S.setupResume=!!S.onboarded||!!S.setupResume;S.setupRole=S.role;S.setupCurator=S.curatorEnabled;S.onboarded=false;S.setup='start';}if(native()&&College.setLauncherIcon)College.setLauncherIcon(S.iconVariant);}
 rebuildChanges();S.weekParity=parity();render();consumeIntents();
}
function changeView(e,id){
 const group=INDEX.byGroupId.get(e.group)?.name||e.groupName||e.group.replace(/^crk:/,'');
 const label=e.kind==='added'?'Занятие добавлено':e.kind==='removed'?'Занятие отменено':'Расписание изменилось';
 return {id,key:e.key,group,groupId:e.group,day:e.day,week:e.week,number:e.number,diff:e,at:e.at,
  subject:e.after?.lessons[0]?.variants[0]?.subject||e.before?.lessons[0]?.variants[0]?.subject||'Занятие',
  detail:SpkChanges.details(e).map(x=>x.label+': '+x.before+' → '+x.after).join('; ')||label};
}
function rebuildChanges(){
 changeItems=(historyData?.entries||[]).map((e,i)=>changeView(e,String(i))).sort((a,b)=>b.at-a.at||a.day-b.day||a.number-b.number);
 changeScopesCache=null;
}
function changeScopes(){
 const curated=S.role==='teacher'&&S.curatorEnabled?S.curatorGroups:[];
 const key=JSON.stringify([S.role,S.group,S.teacher,curated]);
 if(changeScopesCache?.key===key)return changeScopesCache;
 const curatedNames=new Set(curated.map(SpkPlanner.key)),own=[],groups=[];
 for(const n of changeItems){
  if(S.role==='student'){
   if(S.group&&SpkPlanner.key(n.group)===SpkPlanner.key(S.group))own.push(n);
   continue;
  }
  if(curatedNames.has(SpkPlanner.key(n.group)))groups.push(n);
  if(S.teacher){const diff=SpkChanges.project(n.diff,v=>SpkPlanner.key(v.teacher)===SpkPlanner.key(S.teacher));if(diff)own.push(changeView(diff,n.id));}
 }
 const bySlot=new Map([...own,...groups].map(n=>[JSON.stringify([n.week,n.day,n.number,n.groupId]),n]));
 changeScopesCache={key,own,curated:groups,bySlot};return changeScopesCache;
}
function unreadChanges(){const {own,curated}=changeScopes();return [...new Map([...curated,...own].map(n=>[n.id,n])).values()];}
function changesFor(scope){return changeScopes()[scope==='curated'?'curated':'own'];}
function refresh(manual=false){
 if(S.loading)return;
 refreshFrom=manual?S.page:'';
 refreshFeedback=null;
 lastRefresh=Date.now();
 if(!native())return LinneaWeb.refreshSchedule(manual);
 S.loading=true;render();
 try{College.refreshSchedule();}catch{window.onScheduleStatus({error:'Не удалось запустить обновление.'});}
}
window.onScheduleData=acceptData;
window.onScheduleStatus=value=>{
 S.loading=!!value.loading;
 if(value.error)for(const id of sourceIds)if(!DATA.sources[id]?.error)DATA.sources[id]={...DATA.sources[id],error:value.error};
 if(!S.loading&&(value.error||value.ok)){
  const rows=sourceOverview(),warning=overviewWarn(rows);
  refreshFeedback=refreshFrom?{page:refreshFrom,at:Date.now(),warning,text:warning?overviewLabel(rows):'Оба источника проверены.'}:null;
  refreshFrom='';
 }
 render();
};
window.onSystemThemeChanged=dark=>{systemDark=!!dark;if(S.mode==='system')render();};
window.onReminderState=r=>{reminder={...reminder,...r};if(r.message)flash(r.message);if(S.page==='notifications')render();};
window.onReminderTest=flash;window.onScheduleShareResult=r=>flash(r.ok?'Выберите приложение для отправки':r.message||'Не удалось отправить расписание');
function syncHomeDate(){if(S.page==='home'&&S.date!==today()){S.date=today();S.day=(new Date().getDay()+6)%7;S.month=S.date.slice(0,7);S.expanded='';}}
window.onAppResume=()=>{syncHomeDate();try{if(native())reminder=JSON.parse(College.getReminderState());}catch{}if(Date.now()-lastRefresh>300000)refresh();window.SpkUpdater?.resume();consumeIntents();};
window.handleBack=()=>{if(!S.onboarded&&S.setup!=='start'){S.setup='start';render();return true;}if(S.history.length||isTool()){back();return true;}if(S.page!=='home'){root('home');return true;}return false;};
function allEntities(){if(allEntities.index===INDEX)return allEntities.rows;const meta={group:['Группа','graduation'],teacher:['Преподаватель','book'],subject:['Предмет','file'],room:['Кабинет','door']};allEntities.index=INDEX;return allEntities.rows=INDEX.entities.map(e=>({...e,kindLabel:meta[e.kind][0],icon:meta[e.kind][1]}));}
function searchRows(){const q=SpkPlanner.key(S.searchQuery),fav=new Set(S.favorites),recent=new Set(S.recent);return allEntities().filter(x=>(S.searchKind==='all'||x.kind===S.searchKind)&&(S.searchCampus==='all'||x.campuses.includes(S.searchCampus))&&(S.searchTab==='favorites'?fav.has(x.name):S.searchTab==='recent'?recent.has(x.name):true)&&(!q||x.searchKey.includes(q)));}
function searchResults(){
 const rows=searchRows(),visible=rows.slice(0,S.searchLimit||40),source=S.searchCampus==='all'?'СПК + ЦРК':S.searchCampus==='crk'?'ЦРК':'СПК',favorites=new Set(S.favorites);
 const meta=`<div class="search-results-meta"><p class="note result-count" role="status">Найдено: ${rows.length}</p><span class="note">${source}</span></div>`;
 if(!rows.length)return meta+`<div class="surface empty compact-empty">${ic('search','xl')}<div class="empty-copy"><h3>Ничего не найдено</h3><p>${S.searchQuery||S.searchKind!=='all'||S.searchCampus!=='all'?'Измените запрос или фильтры.':S.searchTab==='favorites'?'Добавьте нужное расписание звёздочкой.':S.searchTab==='recent'?'Открытые расписания появятся здесь.':'Доступных расписаний пока нет.'}</p></div></div>`;
 return meta+visible.map(e=>`<div class="search-result"><button class="result-name" data-open-entity="${esc(e.name)}"><span class="tool-icon">${ic(e.icon)}</span><span class="result-copy">${esc(e.name)}<small>${e.kindLabel} · ${e.campuses.map(c=>c==='crk'?'ЦРК':'СПК').join(' + ')}</small></span></button><button class="iconbtn ${favorites.has(e.name)?'favorite-on':''}" aria-label="${favorites.has(e.name)?'Убрать из избранного':'В избранное'}: ${esc(e.name)}" data-fav="${esc(e.name)}">${ic('star','sm')}</button></div>`).join('')+(rows.length>visible.length?'<button class="btn secondary full" data-action="search-more">Показать ещё</button>':'');
}
function entity(){
 const t=S.entity||currentTarget(),e=INDEX.byName.get(t),mode=entityScheduleMode;
 const rows=mode==='day'?displayedLessons(S.day,t):[];
 const teachers=e?.kind==='subject'?INDEX.teachersBySubject.get(SpkPlanner.key(e.label))||[]:[];
 const pick=teachers.length?`<div class="surface subject-teachers"><span class="subject-teacher-icon">${ic('book')}</span><label for="subject-teacher">Расписание преподавателя<select id="subject-teacher"><option value="" selected disabled>Выбрать преподавателя</option>${teachers.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select></label></div>`:'';
 const body=mode==='week'?`${weekView(t)}<div class="row wrap schedule-footer">${b('Поделиться неделей','share-week','','btn secondary')}</div>`:mode==='month'?monthView(t):
  `${weekstrip()}<div class="section-heading"><h3>Занятия${targetAvailable(t)?' · '+scheduleSummary(rows,t):''}</h3>${b('Поделиться','share','','small-link')}</div>${lessonTimeline(rows,{noData:!targetAvailable(t),target:t})}`;
 return `<div class="row between entity-heading">${title(t,e?.kind==='subject'?'Занятия по предмету':'Просмотр без изменения личного расписания',e?.kind==='teacher'?'Преподаватель':'Результат поиска')}${b(ic('star','sm'),null,`data-fav="${esc(t)}" aria-label="В избранное"`,'chip-btn')}</div>${pick}<div class="schedule-controls-row">${statusBar(sourceForTarget(t))}${scheduleTabs(mode,'entity-schedule-mode')}</div>${body}${e&&['group','teacher'].includes(e.kind)?b('Сделать основным расписанием','set-primary',`data-value="${esc(t)}"`,'btn secondary full'):''}`;
}
function choosePrimary(){const group=S.role==='student';return `${title('Основное расписание',group?'Выберите группу СПК или ЦРК':'Поиск по преподавателям обоих источников','Профиль')}<div class="surface pad"><input id="primary-search" placeholder="${group?'Название группы':'Имя преподавателя'}" aria-label="Поиск основного расписания"><div id="primary-results">${primaryResults('')}</div></div>`;}
function primaryResults(query){return (S.role==='student'?GROUPS:TEACHERS).filter(n=>SpkPlanner.key(n).includes(SpkPlanner.key(query))).map(n=>`<button class="tool-row" data-primary="${esc(n)}"><span class="tool-icon">${ic(S.role==='student'?'graduation':'book')}</span><span class="tool-desc"><strong>${esc(n)}</strong><small>${INDEX.byName.get(n).campuses.map(c=>c==='crk'?'ЦРК':'СПК').join(' + ')}${(S.role==='student'?S.group:S.teacher)===n?' · Основное расписание':''}</small></span>${ic((S.role==='student'?S.group:S.teacher)===n?'check':'right')}</button>`).join('')||'<p class="note">Ничего не найдено</p>';}
function monthView(target){const first=SpkPlanner.date(S.month+'-01')||selectedDate();return `<div class="surface pad"><div class="section-heading"><button class="iconbtn" data-action="month-prev" aria-label="Предыдущий месяц">${ic('left')}</button><h3>${esc(first.toLocaleDateString('ru-RU',{month:'long',year:'numeric'}))}</h3><button class="iconbtn" data-action="month-next" aria-label="Следующий месяц">${ic('right')}</button></div><div class="month">${SHORTDAYS.map(d=>`<div class="head">${d}</div>`).join('')}${SpkPlanner.month(first).map(d=>{const key=SpkPlanner.dateKey(d),wd=(d.getDay()+6)%7,rows=LinneaCore.flatten(DATA,INDEX.byName.get(target),parity(d),wd);return `<button class="${key===S.date?'active ':''}${rows.length?'has ':''}${d.getMonth()!==first.getMonth()?'outside ':''}${key===today()?'is-today':''}" data-date="${key}" aria-label="${key}, ${pairsLabel(rows)}">${d.getDate()}</button>`;}).join('')}</div></div><p class="note">Занятия рассчитаны по текущей таблице и чётности недели. Отдельные изменения и каникулы могут ещё не быть опубликованы.</p>`;}
function commonWindows(names){if(names.length<2||DATA.sources.crk?.warningCount||DATA.unassignedEntries?.length||names.some(n=>effectiveStatus(sourceForTarget(n))!=='fresh'))return [];return LinneaCore.intervals(names.flatMap(n=>getLessons(S.day,n)));}
const timeString=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function compareMatrix(isCurator=false){const set=isCurator?[S.teacher,...S.curatorGroups]:S.matchGroups;if(set.length<2)return '<p class="notice">Выберите не меньше двух расписаний.</p>';const rows=set.flatMap(n=>getLessons(S.day,n)),slots=[...new Set(rows.map(l=>l.start+'–'+l.end))].sort();const fresh=set.every(n=>effectiveStatus(sourceForTarget(n))==='fresh')&&!DATA.sources.crk?.warningCount&&!DATA.unassignedEntries?.length;return `<div class="surface pad"><div class="eyebrow">Сравнение · ${DAYS[S.day]}</div>${weekstrip()}<div class="matrix-scroll"><table class="compare-table"><thead><tr><th>Время</th>${set.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${slots.map(slot=>{const [a,b]=slot.split('–').map(LinneaCore.minutes);return `<tr><th>${slot}</th>${set.map(n=>{const busy=getLessons(S.day,n).some(l=>LinneaCore.overlap(l,a,b));return `<td class="${busy?'busy':'free'}">${busy?'Занято':fresh?'Свободно':'Нет в копии'}</td>`;}).join('')}</tr>`;}).join('')}</tbody></table></div><div class="section-heading"><h3>Общие окна</h3></div>${fresh?commonWindows(set).map(([a,b])=>`<span class="pill ok">${timeString(a)}–${timeString(b)}</span>`).join(' ')||'<p class="note">Нет общих окон длительностью от 20 минут.</p>':'<p class="notice warn">Данные не проверены. Общее свободное время нельзя подтвердить.</p>'}<p class="note">Интервал поиска: 08:00–18:30. Учитывается пересечение времени, а не только номер пары. Доступность определяется только учебной таблицей.</p></div>`;}
function match(){return `${title('Linnea Match','Общее свободное время','Linnea Hub')}<div class="surface pad"><h3>Сравниваемые группы</h3><div class="group-picks">${GROUPS.map(g=>`<label class="checkline pickline"><span class="control-text">${esc(g)}</span><span class="control-ui"><input type="checkbox" data-match-group="${esc(g)}" ${S.matchGroups.includes(g)?'checked':''}><span class="control-visual"></span></span></label>`).join('')}</div><p class="note">Выберите от двух до четырёх групп.</p></div>${compareMatrix()}`;}
function roomArea(room){return /\/2\b/.test(room)?'2':/\/м|мастер/i.test(room)?'m':'1';}
function rooms(){
 const selected=/^[1-7]$/.test(String(S.roomPair))?String(S.roomPair):'1',number=Number(selected);
 const entities=INDEX.entities.filter(e=>e.kind==='room'&&/^Кабинет \d{2,4}(?:\/[\dА-Яа-яA-Za-z]+)?$/.test(e.name)&&(S.roomArea==='all'||roomArea(e.label)===S.roomArea));
 const fresh=effectiveStatus('all')==='fresh'&&!DATA.sources.crk?.warningCount&&!DATA.unassignedEntries?.length;
 const statusNames={all:'Все',free:'Свободные',busy:'Занятые'},status=Object.hasOwn(statusNames,S.roomStatus)?S.roomStatus:'all';
 const rows=entities.map(e=>{
  const busy=getLessons(S.day,e.name).filter(lesson=>Number(lesson.idx)===number);
  return {e,busy,state:busy.length?'busy':'free'};
 }).filter(r=>status==='all'||r.state===status);
 const label={busy:'Занят',free:fresh?'Свободен':'Нет пары в копии'};
 return `${title('Свободные кабинеты',`${DAYS[S.day]} · ${weekPart()}`,'Linnea Rooms')}${statusBar('all','Проверить')}
 <div class="tabrow" role="group" aria-label="Корпус">${[['all','Все'],['1','1 корпус'],['2','2 корпус'],['m','Мастерская']].map(([id,t])=>tabButton(t,id,S.roomArea,'room-area')).join('')}</div>${weekstrip()}
 <div class="room-period-picker"><h3>Номер пары</h3><div class="tabrow room-periods" role="group" aria-label="Номер пары">${['1','2','3','4','5','6','7'].map(n=>`<button class="${selected===n?'active':''}" data-action="room-pair" data-value="${n}" aria-pressed="${selected===n}" aria-label="${n}-я пара">${n}</button>`).join('')}</div></div>
 <div class="tabrow rooms-status" role="group" aria-label="Статус кабинетов">${Object.entries(statusNames).map(([id,t])=>tabButton(t,id,status,'room-status')).join('')}</div>
 ${!fresh?'<p class="notice warn">Данные могут быть неполными. Свободные по сохранённой копии кабинеты отмечены как «Нет пары в копии».</p>':''}
 <p class="note rooms-count" role="status">Найдено: ${rows.length}</p>
 ${rows.length?`<div class="tools">${rows.map(({e,busy,state})=>`<button class="tool-row" data-open-entity="${esc(e.name)}"><span class="tool-icon">${ic('door')}</span><span class="tool-desc"><strong>${esc(e.name)}</strong><small>${busy.length?esc([...new Set(busy.map(l=>l.group))].join('; ')):e.campuses.map(sourceName).join(' + ')}</small></span><span class="pill ${state==='free'&&fresh?'ok':'warn'}">${label[state]}</span></button>`).join('')}</div>`:'<p class="notice">Нет кабинетов с таким статусом на выбранной паре.</p>'}
 <p class="note">Занятость определяется по указанным кабинетам и номерам пар в расписании.</p>`;
}
function insights(){const rows=DAYS.map((_,d)=>getLessons(d)),counts=rows.map(LinneaCore.countPairs),max=Math.max(...counts,1),uncertain=rows.some(day=>lessonCards(day,currentTarget()).some(l=>l.records));return `${title('Учебная нагрузка',currentTarget()+' · '+weekPart(),'Linnea Insights')}${statusBar(sourceForTarget())}<div class="surface pad"><h3>${uncertain?'Занятые интервалы по дням':'Число занятий по дням'}</h3><div class="bar-chart">${counts.map((n,i)=>`<div class="barcol"><div class="bar" style="height:${Math.round(n/max*115)}px"></div><strong>${n}</strong><small>${SHORTDAYS[i]}</small></div>`).join('')}</div><p class="note">${uncertain?'Записи на одно время занимают один интервал. Неподтверждённые записи отмечены в расписании.':'Одновременные варианты одной пары учитываются как одно занятие. Личные события не учитываются.'}</p></div><div class="kpi-strip"><div class="kpi"><strong>${counts.reduce((a,b)=>a+b,0)}</strong><small>${uncertain?'Всего интервалов':'Всего пар'}</small></div><div class="kpi"><strong>${Math.max(...counts)}</strong><small>Максимум за день</small></div><div class="kpi"><strong>${counts.filter(v=>v>0).length}</strong><small>Учебных дней</small></div></div>`;}
function switchRow(key,label,checked,disabled=false){return `<label class="checkline switchline"><span class="control-text">${label}</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="${key}" ${checked?'checked':''} ${disabled?'disabled':''}><span class="control-visual"></span></span></label>`;}
function changeComparison(diff){
 const value=(side,label,text)=>`<span class="change-value ${side}"><small>${label}</small><strong>${esc(text)}</strong></span>`;
 return `<span class="change-compare" role="group" aria-label="Было и стало">${SpkChanges.comparison(diff).map(f=>`<span class="change-compare-row"><span class="change-field-name">${esc(f.label)}</span>${value('before','Было',f.before)}${value('after','Стало',f.after)}</span>`).join('')}</span>`;
}
function changeCard(n,scope){
 const label={edited:'Изменена',added:'Добавлена',removed:scope==='own'&&S.role==='teacher'?'Убрана':'Отменена'}[n.diff.kind];
 const target=scope==='own'&&S.role==='teacher'?S.teacher:n.group;
 return `<article class="surface change-card"><header class="change-card-head"><div><div class="change-date">${DAYS[n.day]} · ${n.week==='even'?'чётная':'нечётная'} · ${esc(n.group)} · ${esc(n.number)}-я пара</div><h3>${esc(n.subject)}</h3></div><span class="change-kind ${n.diff.kind}">${label}</span></header>${changeComparison(n.diff)}${targetAvailable(target)?`<button class="small-link change-open" data-open-notice="${n.id}" data-scope="${scope}">Открыть расписание ${ic('right','sm')}</button>`:''}</article>`;
}
function notifications(compact=false){
 const curator=S.role==='teacher'&&S.curatorEnabled;
 const scope=compact?'curated':curator?changesScope:'own',items=changesFor(scope);
 const context=scope==='curated'?(S.curatorGroups.length?'Курируемые группы':'Выберите группы в пространстве куратора'):S.role==='teacher'?S.teacher:S.group;
 const tabs=curator&&!compact?`<div class="tabrow change-tabs" role="group" aria-label="Изменения расписания">${[['own','Мои пары'],['curated','Мои группы']].map(([id,t])=>tabButton(t,id,scope,'changes-scope')).join('')}</div>`:'';
 return `${compact?'':title('Уведомления','Изменения в вашем расписании')+reminderPanel()}${tabs}<div class="section-heading"><h3>Изменения</h3>${items.length?b('Отметить прочитанным','ack-changes',`data-value="${scope}"`,'small-link'):''}</div><p class="note change-context">${esc(context)}</p>${items.length?`<div class="change-list">${items.slice(0,changeLimit).map(n=>changeCard(n,scope)).join('')}</div>${items.length>changeLimit?b('Показать ещё','changes-more','','btn secondary full'):''}`:`<div class="surface empty compact-empty">${ic('check','xl')}<div class="empty-copy"><h3>Новых изменений нет</h3><p>Здесь появятся различия после обновления выбранного расписания.</p></div></div>`}`;
}
function reminderPanel(){
 const group=INDEX.byGroupId.get(reminder.group)||INDEX.byName.get(reminder.group),groupName=group?.kind==='group'?group.name:'';
 const advanced=reminderOptionsOpen?`<label class="field-label">Группа для напоминания <select id="reminder-group"><option value="" disabled ${groupName?'':'selected'}>Выберите группу</option>${INDEX.entities.filter(e=>e.kind==='group').map(e=>`<option value="${esc(e.targets[0].value)}" ${e.targets.some(t=>t.value===reminder.group)?'selected':''}>${esc(e.name)}</option>`).join('')}</select></label>
 <div class="row wrap">${b('Переподключить Push','reminder-repair',reminder.pending||!PwaPush.available()?'disabled':'','chip-btn')}${b('Тест Push','reminder-test',reminder.enabled?'':'disabled','chip-btn')}${b('Добавить в календарь','reminder-calendar','','chip-btn')}</div>
 <p class="note">Напоминание в календаре открывает расписание на завтра.</p>`:'';
 return `<section class="surface pad reminder-panel" aria-labelledby="reminder-heading">
 <div class="row between reminder-head"><h3 id="reminder-heading">Пары на завтра</h3><label class="checkline switchline reminder-toggle"><span class="sr-only">Напоминать о парах на завтра</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="reminders" ${reminder.enabled?'checked':''} ${PwaPush.available()&&!reminder.pending?'':'disabled'}><span class="control-visual" aria-hidden="true"></span></span></label></div>
 <label class="reminder-clock" for="reminder-time"><span>Время уведомления</span><input type="time" id="reminder-time" value="${timeString(reminder.hour*60+reminder.minute)}"></label>
 <p class="note reminder-web-status" role="status">${esc(PwaPush.status())}</p>
 <p class="note reminder-target" role="status">${groupName?`Напоминание для группы <strong>${esc(groupName)}</strong>.`:'Группа для напоминания не выбрана.'}${S.role==='teacher'?' Личное расписание преподавателя здесь пока недоступно.':''}</p>
 <button class="chip-btn reminder-more" data-action="reminder-options" aria-controls="reminder-options" aria-expanded="${reminderOptionsOpen}">Дополнительно ${ic(reminderOptionsOpen?'up':'down','sm')}</button>
 <div class="reminder-options" id="reminder-options" ${reminderOptionsOpen?'':'hidden'}>${advanced}</div>
 </section>`;
}
function sourceTimestamp(raw){
 const d=new Date(Number(raw));
 if(!raw||!Number.isFinite(d.getTime()))return '<span>Копия не сохранена</span>';
 const label=d.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'})+', '+d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
 const full=d.toLocaleString('ru-RU');
 return `<span>Сохранено <time datetime="${d.toISOString()}" title="${esc(full)}" aria-label="${esc(full)}">${esc(label)}</time></span>`;
}
function health(){
 const feedback=currentRefreshFeedback();
 return `${title('Проверка данных','Источники и сохранённые копии','Диагностика')}
 <div class="settings-stack"><section class="surface source-list" aria-label="Источники расписания">${sourceOverview().map(({src,status,warnings,label})=>{
  const meta=DATA.sources[src]||{},name=sourceName(src),ok=status==='fresh'&&!warnings;
  const groups=status==='empty'?'Нет групп':quantity(DATA.groups.filter(g=>(g.source||'spk')===src).length,'группа','группы','групп');
  return `<article class="source-item"><div class="source-item-head"><h3>${name}</h3><span class="source-state ${ok?'ok':'warn'}">${ic(ok?'check':status==='cached'?'wifi-off':'alert','sm')}<span>${label[0].toUpperCase()+label.slice(1)}</span></span></div>
  <div class="source-facts"><strong>${groups}</strong>${sourceTimestamp(meta.fetchedAt)}</div>
  ${status!=='fresh'&&warnings?`<p class="source-note warn">При чтении: ${warningsLabel(warnings)}</p>`:''}
  ${meta.error?`<p class="source-note warn">${esc(meta.error)}</p>`:''}
  <button class="small-link source-file" data-source-open="${src}" aria-label="Скачать ZIP-архив расписания ${name}">${ic('file','sm')} Скачать ZIP</button></article>`;
 }).join('')}</section>
 <button class="btn full" data-action="refresh" ${S.loading?'disabled':''}>${ic('refresh')}${S.loading?'Проверяем источники…':'Обновить оба источника'}</button>
 <button class="btn secondary full" data-action="schedule-import" ${S.loading?'disabled':''}>Выбрать скачанный ZIP</button>
 <p class="note">Сначала нажмите «Скачать ZIP», затем вернитесь сюда и выберите сохранённый архив с устройства.</p>
 <p class="source-note ${feedback?.warning?'warn':''}" role="status" ${feedback?'':'hidden'}>${esc(feedback?.text||'')}</p>
 <details id="source-help" class="surface settings-fold"><summary>Как обновляется расписание ${ic('down','sm')}</summary><p class="note">Если новый файл не читается, остаётся последняя рабочая копия. Расписание также проверяется при запуске и возвращении в приложение.</p></details></div>`;
}
function shareData(){const tar=S.shareGroup||currentTarget(),ids=S.shareScope==='week'?[0,1,2,3,4,5,6]:[S.day];return {tar,lines:ids.map(d=>({title:DAYS[d]+', '+dateText(d),date:SpkPlanner.dateKey(selectedDate(d)),week:parity(selectedDate(d)),rows:getLessons(d,tar)}))};}
function shareText(){const d=shareData();return ['Linnea · '+d.tar,...d.lines.flatMap(day=>['',day.title+' · '+(day.week==='even'?'чётная':'нечётная')+' неделя',...(day.rows.length?day.rows.map(l=>`${l.idx} пара · ${l.start}–${l.end}\n${l.subject}${S.shareTeachers&&l.teacher?' · '+l.teacher:''}${S.shareRooms?' · каб. '+l.room:''}${l.group!==d.tar?' · '+l.group:''}`):['Занятий нет'])]),'',S.shareDate?statusLabel(sourceForTarget(d.tar)):'','По текущей таблице · spospk.ru'].filter(x=>x!==undefined).join('\n');}
function shareSnapshot(){const d=shareData(),entity=INDEX.byName.get(d.tar),sources=entity?.campuses||['spk'];return {title:'Linnea · '+d.tar,target:{campus:sources.length>1?'all':sources[0]},subgroup:0,manual:S.parityMode!=='auto',fetchedAt:S.shareDate?Math.min(...sources.map(c=>DATA.sources[c]?.fetchedAt||0)):0,stale:S.shareDate&&sources.some(c=>effectiveStatus(c)!=='fresh'),days:d.lines.map(day=>({date:day.date,title:day.title,week:day.week,lessons:day.rows.map(l=>({number:l.idx,start:l.start,end:l.end,variants:[{subject:l.subject,teacher:S.shareTeachers?l.teacher:'',room:S.shareRooms?l.room:'',groups:l.groups}]}))}))};}
let shareImageCache=null;
function shareImageRequest(){
 const snapshot=shareSnapshot(),key=JSON.stringify([snapshot,S.theme,S.mode,systemDark,S.shareRooms,S.shareTeachers]);
 if(shareImageCache?.key===key)return shareImageCache;
 const css=getComputedStyle(document.documentElement);
 function hex(value,fallback){value=value.trim();if(/^#[0-9a-f]{6}$/i.test(value))return value;const m=/^rgba?\((\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/.exec(value);return m?'#'+m.slice(1).map(n=>(+n).toString(16).padStart(2,'0')).join(''):fallback;}
 const entry={key,pages:null,error:null};shareImageCache=entry;
 const style={...SpkShareImage.defaults,preset:'custom',accent:hex(css.getPropertyValue('--green'),'#9984ed'),background:hex(css.getPropertyValue('--bg'),'#111323'),pattern:'gradient',teachers:S.shareTeachers,rooms:S.shareRooms};
 entry.pending=SpkShareImage.renderPages(snapshot,style,()=>shareImageCache===entry).then(pages=>{entry.pages=pages;return pages;}).catch(error=>{entry.error=error;return [];});return entry;
}
function sharePreviewMarkup(entry){if(entry.error)return '<div class="notice bad">Не удалось подготовить PNG. Попробуйте выбрать один день.</div>';if(!entry.pages)return '<div class="notice" role="status">Готовим изображения…</div>';return entry.pages.map(p=>`<figure><img src="${p.image}" alt="${esc(p.title)}${p.total>1?' · страница '+p.part:''}"><figcaption>${esc(p.title)}${p.total>1?' · '+p.part+' / '+p.total:''}</figcaption></figure>`).join('');}
async function updateSharePreview(){if(!targetAvailable(S.shareGroup||currentTarget()))return;const entry=shareImageRequest();await entry.pending;const node=el('#share-preview');if(node&&S.page==='share'&&S.shareFormat==='image'&&shareImageCache===entry&&node.dataset.previewKey!==entry.key){node.innerHTML=sharePreviewMarkup(entry);node.dataset.previewKey=entry.key;}}
function share(){const d=shareData();return `${title('Поделиться','Расписание дня или недели','Linnea')}<div class="surface pad"><label class="eyebrow" for="share-target">Чьё расписание</label><select id="share-target" data-setting="shareGroup">${[...new Set([d.tar,...GROUPS,...TEACHERS])].map(n=>`<option value="${esc(n)}" ${n===d.tar?'selected':''}>${esc(n)}</option>`).join('')}</select><div class="tabrow">${tabButton('День','day',S.shareScope,'share-scope')}${tabButton('Неделя','week',S.shareScope,'share-scope')}</div><div class="tabrow">${[['text','Текст'],['image','PNG'],['link','Ссылка']].map(([id,n])=>tabButton(n,id,S.shareFormat,'share-format')).join('')}</div>${switchRow('shareRooms','Показывать кабинеты',S.shareRooms)}${switchRow('shareTeachers','Показывать преподавателей',S.shareTeachers)}${switchRow('shareDate','Добавить статус данных',S.shareDate)}</div><div class="section-heading"><h3>Предпросмотр</h3></div>${S.shareFormat==='image'?`<div id="share-preview" class="share-preview" aria-live="polite"><div class="notice" role="status">Готовим изображения…</div></div><p class="note">Отправятся показанные PNG. Каждый день — отдельная картинка.</p>`:`<div class="surface pad"><pre class="share-text">${esc(S.shareFormat==='link'?shareLink():shareText())}</pre></div>`}<div class="row wrap">${S.shareFormat==='image'?'':b(ic('copy','sm')+' Копировать','share-copy','','btn secondary')}${b(ic('share','sm')+' Поделиться','share-send','','btn')}</div>`;}
function shareLink(){const e=INDEX.byName.get(S.shareGroup||currentTarget());if(!e)return '';return 'https://markofthedevil.github.io/spk-schedule/?schedule='+encodeURIComponent(SpkPlanner.link(e.targets[0],selectedDate(),S.shareScope,0,S.parityMode));}
function shareAvailable(){if(targetAvailable(S.shareGroup||currentTarget()))return true;flash('Расписание недоступно. Выберите группу или обновите данные.');return false;}
async function sendShare(){if(!shareAvailable())return;const payload={format:S.shareFormat==='image'?'images':S.shareFormat,title:'Linnea · '+(S.shareGroup||currentTarget()),text:S.shareFormat==='image'?'':S.shareFormat==='link'?shareLink():shareText()};if(payload.format==='images'){const entry=shareImageRequest();const pages=await entry.pending;if(entry!==shareImageCache){flash('Параметры изменились. Проверьте предпросмотр и отправьте ещё раз.');return;}if(!pages.length){flash('Не удалось подготовить изображения');return;}payload.images=pages.map(p=>p.image);}if(native())College.shareTimetable(JSON.stringify(payload));else await LinneaWeb.share(payload);}
async function toastTextCopy(text){try{if(native()&&College.copyText){College.copyText(text);flash('Скопировано');return;}await navigator.clipboard.writeText(text);flash('Скопировано');}catch{flash('Не удалось скопировать. Используйте «Поделиться».');}}
function getEventLesson(id){for(let d=0;d<7;d++){const row=getLessons(d,currentTarget()).find(l=>l.id===id);if(row)return row;}return null;}
function about(){
 return `${title('О приложении','Версия '+APP_VERSION+' · веб-приложение','')}
 <div class="settings-stack">${window.SpkUpdater?.aboutCard()||''}
 ${!LinneaWeb.installed()?`<section class="surface pad"><h3>Linnea на экране «Домой»</h3><p class="note">Запускайте приложение с иконки и смотрите сохранённое расписание без интернета.</p>${b('Как установить','install-web','','btn secondary')}</section>`:''}
 <section class="surface settings-copy" aria-labelledby="backup-heading"><h3 id="backup-heading">Резервная копия настроек</h3><p class="note">Выбор расписания, избранное и оформление</p><div class="settings-rows">
 ${settingsRow('backup-export','save','Сохранить','','aria-label="Сохранить настройки"')}${settingsRow('backup-import','upload','Восстановить','','aria-label="Восстановить настройки"')}
 </div></section>
 <details id="about-features" class="surface settings-fold"><summary>Возможности Linnea ${ic('down','sm')}</summary><ul class="note">
 <li>Расписание СПК и ЦРК на день, неделю и месяц.</li><li>Поиск групп, преподавателей, предметов и кабинетов.</li><li>Избранное, сравнение расписаний и напоминания.</li><li>Отправка текста, PNG и ссылок. Сохранённое расписание доступно без интернета.</li><li>${PALETTES.length} тем и фирменная тема Linnea.</li></ul>
 <p class="note">Роль преподавателя и список курируемых групп — личные настройки. Системные разрешения и напоминания на новом устройстве включаются отдельно.</p></details></div>`;
}
function syncReminder(){if(native())College.saveReminderConfig(JSON.stringify({group:reminder.group,subgroup:0,hour:reminder.hour,minute:reminder.minute,anchorDate:S.anchorDate,anchorEven:S.anchorEven}));else LinneaWeb.updateReminder(reminder,S.anchorDate,S.anchorEven);}
function setPrimary(n){const e=INDEX.byName.get(n);if(!e||!['group','teacher'].includes(e.kind))return;if(e.kind==='group'){S.group=n;S.role='student';}else{S.teacher=n;S.role='teacher';}root('schedule');flash('Основное расписание изменено');}
function openEntity(n){if(!INDEX.byName.has(n)){flash('Такого расписания нет в текущей таблице');return;}S.recent=[n,...S.recent.filter(x=>x!==n)].slice(0,20);navigate('entity',{entity:n,parity:''});}
function applyAction(action,btn){const v=btn?.dataset.value||'';const pages=['home','schedule','hub','search','profile'];if(pages.includes(action)){root(action);return;}
 if(['notifications','theme','motion','health','curator','match','rooms','insights','about'].includes(action)){if(action==='notifications'){changesScope='own';changeLimit=20;reminderOptionsOpen=false;}navigate(action);return;}
 const props={'schedule-mode':'scheduleMode','search-tab':'searchTab','curator-tab':'curatorTab','room-area':'roomArea','room-status':'roomStatus','room-pair':'roomPair','share-scope':'shareScope','share-format':'shareFormat','mode':'mode','theme-filter':'themeFilter','motion-preset':'motionPreset'};if(props[action]){S[props[action]]=v;if(action==='search-tab')S.searchLimit=40;if(action==='schedule-mode')expandedWeekDay=null;if(action==='curator-tab')changeLimit=20;render();return;}
 switch(action){case 'entity-schedule-mode':if(S.page==='entity'&&['day','week','month'].includes(v)){entityScheduleMode=v;expandedWeekDay=null;}break;case 'schedule-day':S.scheduleMode='day';root('schedule');return;case 'week-toggle':{if(!/^[0-6]$/.test(v))return;const day=Number(v);expandedWeekDay=(expandedWeekDay??S.day)===day?-1:day;break;}case 'search-filters':S.searchFilters=!S.searchFilters;break;case 'search-reset':S.searchKind='all';S.searchCampus='all';S.searchLimit=40;break;case 'search-more':S.searchLimit+=40;break;case 'back':back();return;case 'refresh':refresh(true);return;case 'schedule-import':LinneaWeb.importScheduleArchive();return;case 'today':setDate(new Date());return;case 'previous-week':setDate(SpkPlanner.add(selectedDate(),-7));return;case 'next-week':setDate(SpkPlanner.add(selectedDate(),7));return;
 case 'month-prev':case 'month-next':{const d=SpkPlanner.date(S.month+'-01')||selectedDate();d.setMonth(d.getMonth()+(action==='month-next'?1:-1));S.month=SpkPlanner.dateKey(d).slice(0,7);break;}
 case 'role':S.role=v;S.entity='';break;case 'set-primary':setPrimary(v);return;case 'choose-primary':navigate('choose');return;case 'library':S.searchTab='favorites';root('search');return;
 case 'toggle-parity':inspectionParity='';S.parityMode={auto:'even',even:'odd',odd:'auto'}[S.parityMode]||'auto';lessonCache.clear();S.weekParity=parity();flash(S.parityMode==='auto'?'Автоматическая чётность':weekPart());break;
 case 'anchor-even':case 'anchor-odd':S.anchorDate=SpkPlanner.dateKey(SpkPlanner.monday(new Date()));S.anchorEven=action==='anchor-even';S.parityMode='auto';lessonCache.clear();syncReminder();break;
 case 'curator-groups':S.curatorTab='groups';break;case 'share-week':S.shareScope='week';
 // Fall through: both share actions use the current target.
 case 'share':S.shareGroup=currentTarget();navigate('share');return;case 'share-copy':if(!shareAvailable())return;toastTextCopy(S.shareFormat==='link'?shareLink():shareText());return;case 'share-send':sendShare().catch(()=>flash('Не удалось подготовить отправку'));return;
 case 'changes-scope':if(v==='own'||v==='curated'){changesScope=v;changeLimit=20;}break;case 'changes-more':changeLimit+=20;break;
 case 'background-style':if(BACKDROPS.some(x=>x[0]===v)){S.backgroundStyle=v;if(v==='static')backdropPreview=false;}break;
 case 'background-preview':toggleBackdropPreview();break;
 case 'text-style':if(['system','signature'].includes(v))S.textStyle=v;break;
 case 'motion-demo':playMotionDemo();return;case 'motion-reset':backdropPreview=false;Object.assign(S,{reduceMotion:false,motionPreset:'smooth',motionGradients:true,motionParallax:true,motionHaptic:true,backgroundStyle:'flow'});break;
 case 'ack-changes':historyData=SpkChanges.acknowledge(historyData,changesFor(v||'own').map(n=>n.key));localStorage.setItem('spk.schedule-changes.v1',JSON.stringify(historyData));rebuildChanges();lessonCache.clear();break;
 case 'reminder-options':reminderOptionsOpen=!reminderOptionsOpen;break;
 case 'reminder-test':void LinneaWeb.testReminder();return;
 case 'reminder-repair':void LinneaWeb.toggleReminder(true,reminder,S.anchorDate,S.anchorEven);return;
 case 'reminder-calendar':PwaPush.downloadCalendar(reminder,new URL('./',location.href).href);return;
 case 'install-web':void LinneaWeb.install().catch(()=>flash('Не удалось открыть установку'));return;
 case 'reminder-exact':if(native())College.requestExactReminderTime();return;case 'notification-settings':if(native())College.openNotificationSettings();return;
 case 'backup-export':if(native()&&College.exportSettings)College.exportSettings(JSON.stringify({app:'Linnea',schema:1,preferences:S}));else LinneaWeb.exportSettings(S);return;
 case 'backup-import':if(native()&&College.importSettings)College.importSettings();else LinneaWeb.importSettings();return;
 case 'reset-demo':if(confirm('Сбросить оформление и выбор расписаний Linnea? Системные напоминания будут выключены.')){S={...defaults};S.group=GROUPS[0]||'';S.teacher=TEACHERS[0]||'';if(native())College.setRemindersEnabled(false);else if(reminder.enabled)void LinneaWeb.toggleReminder(false,reminder,S.anchorDate,S.anchorEven);}break;
 case 'reopen-launch':S.setupResume=true;S.setupRole=S.role;S.setupCurator=S.curatorEnabled;S.onboarded=false;S.setup='start';break;
 case 'finish-resume':if(S.setupRole!==S.role){S.setup='pick';render();return;}S.welcomeVersion=APP_VERSION;S.onboarded=true;S.setup='start';root('home');consumeIntents();return;
 case 'finish-setup':{const name=setupPick[S.setupRole].name;if(!name||el('#setup-primary')?.value!==name){flash('Сначала выберите группу или преподавателя');return;}S.role=S.setupRole;if(S.role==='student')S.group=name;else S.teacher=name;S.curatorEnabled=S.setupCurator;S.welcomeVersion=APP_VERSION;S.onboarded=true;root('home');consumeIntents();return;}
 case 'finish-guest':S.welcomeVersion=APP_VERSION;S.onboarded=true;root('search');consumeIntents();return;default:return;}
 render();
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button,[data-action],[data-fav],[data-copy-lesson]');if(!btn||btn.disabled)return;
 if(S.motionHaptic&&native())College.haptic('tap');
 if(btn.dataset.update)return;
 if(btn.dataset.action){applyAction(btn.dataset.action,btn);return;}
 if(btn.dataset.tab){root(btn.dataset.tab);return;}
 if(btn.dataset.day!==undefined){setDate(selectedDate(Number(btn.dataset.day)));return;}
 if(btn.dataset.dayopen!==undefined){if(S.page==='entity')entityScheduleMode='day';else S.scheduleMode='day';setDate(selectedDate(Number(btn.dataset.dayopen)));scrollHome();return;}
 if(btn.dataset.date){if(S.page==='entity')entityScheduleMode='day';else S.scheduleMode='day';setDate(btn.dataset.date);return;}
 if(btn.dataset.lesson){S.expanded=S.expanded===btn.dataset.lesson?'':btn.dataset.lesson;render();return;}
 if(btn.dataset.copyLesson){const l=getEventLesson(btn.dataset.copyLesson);if(l)toastTextCopy(`${l.group}, ${dateText()}\n${timeLabel(l)} · ${l.subject}\n${[l.teacher,recordRoom(l.room)].filter(Boolean).join(' · ')}`);return;}
 if(btn.dataset.fav){const n=btn.dataset.fav;S.favorites=S.favorites.includes(n)?S.favorites.filter(x=>x!==n):[...S.favorites,n];render();return;}
 if(btn.dataset.openEntity){openEntity(btn.dataset.openEntity);return;}
 if(btn.dataset.primary){setPrimary(btn.dataset.primary);return;}
 if(btn.dataset.setup){S.setup=btn.dataset.setup;render();return;}
 if(btn.dataset.setupRole){S.setupRole=btn.dataset.setupRole;render();return;}
 if(btn.dataset.curSelect){S.curatorGroup=btn.dataset.curSelect;render();return;}
 if(btn.dataset.palette){S.theme=btn.dataset.palette;render();return;}
 if(btn.dataset.iconVariant){S.iconVariant=btn.dataset.iconVariant;if(native()&&College.setLauncherIcon)College.setLauncherIcon(S.iconVariant);render();return;}
 if(btn.dataset.sourceOpen){if(native())College.openScheduleSource(btn.dataset.sourceOpen);else LinneaWeb.sourceFile(btn.dataset.sourceOpen);return;}
 if(btn.dataset.openNotice){
  const scope=btn.dataset.scope==='curated'?'curated':'own',n=changesFor(scope).find(x=>x.id===btn.dataset.openNotice);
  if(n){const target=scope==='own'&&S.role==='teacher'?S.teacher:n.group;let d=selectedDate(n.day);
   if((SpkPlanner.even(d,S.anchorDate,S.anchorEven)?'even':'odd')!==n.week)d=SpkPlanner.add(d,7);
   navigate('entity',{entity:target,parity:n.week});setDate(d,{keepInspection:true});
  }return;
 }
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='setup-primary'){setupPick[S.setupRole].name=t.value;render();return;}if(t.id==='subject-teacher'){if(t.value)openEntity(t.value);return;}if(t.id==='launch-motion'){S.reduceMotion=t.value==='off';if(!S.reduceMotion)S.motionPreset=t.value;render();return;}
 if(t.dataset.checkbox){if(t.dataset.checkbox==='reminders'){syncReminder();if(native())College.setRemindersEnabled(t.checked);else void LinneaWeb.toggleReminder(t.checked,reminder,S.anchorDate,S.anchorEven);t.checked=reminder.enabled;return;}S[t.dataset.checkbox]=t.checked;if(t.dataset.checkbox==='motionGradients'&&!t.checked)backdropPreview=false;if(t.dataset.checkbox==='motionHaptic'&&native())College.setHapticsEnabled(S.motionHaptic);render();return;}
 if(t.dataset.curGroup){S.curatorGroups=t.checked?[...new Set([...S.curatorGroups,t.dataset.curGroup])]:S.curatorGroups.filter(g=>g!==t.dataset.curGroup);if(!S.curatorGroups.includes(S.curatorGroup))S.curatorGroup=S.curatorGroups[0]||'';render();return;}
 if(t.dataset.matchGroup){if(t.checked&&S.matchGroups.length>=4){t.checked=false;flash('Можно сравнить до четырёх групп');return;}S.matchGroups=t.checked?[...new Set([...S.matchGroups,t.dataset.matchGroup])]:S.matchGroups.filter(g=>g!==t.dataset.matchGroup);render();return;}
 if(t.dataset.setting){S[t.dataset.setting]=t.value;if(t.dataset.setting.startsWith('search'))S.searchLimit=40;render();return;}
 if(t.id==='reminder-time'){const m=LinneaCore.minutes(t.value);if(m!==null){reminder.hour=Math.floor(m/60);reminder.minute=m%60;syncReminder();}return;}
 if(t.id==='reminder-group'){reminder.group=t.value;syncReminder();render();return;}
});
let searchTimer;
document.addEventListener('input',e=>{if(e.target.id==='setup-search'){const pick=setupPick[S.setupRole];pick.query=e.target.value;if(!SpkPlanner.key(pick.name).includes(SpkPlanner.key(pick.query)))pick.name='';render();return;}if(e.target.id==='search-main'){S.searchQuery=e.target.value;S.searchLimit=40;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(el('#search-results'))el('#search-results').innerHTML=searchResults();save();},100);}if(e.target.id==='primary-search')el('#primary-results').innerHTML=primaryResults(e.target.value);if(e.target.id==='theme-search'){const caret=e.target.selectionStart;S.themeSearch=e.target.value;render();const i=el('#theme-search');i?.focus();i?.setSelectionRange(caret,caret);}});
let touchStart=null,swipeClickUntil=0;
document.addEventListener('click',e=>{if(Date.now()<swipeClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('touchstart',e=>{touchStart=null;if(e.touches.length!==1||!['schedule','entity'].includes(S.page)||e.target.closest('input,select,.month,.week-controls,.tabrow')||e.touches[0].clientX<24||e.touches[0].clientX>innerWidth-24)return;touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY,page:S.page};},{passive:true});
document.addEventListener('touchend',e=>{const p=touchStart;touchStart=null;if(!p||p.page!==S.page||(S.page==='entity'?entityScheduleMode:S.scheduleMode)!=='day')return;const dx=e.changedTouches[0].clientX-p.x,dy=e.changedTouches[0].clientY-p.y;if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5){swipeClickUntil=Date.now()+400;setDate(SpkPlanner.add(selectedDate(),dx<0?1:-1));}},{passive:true});
document.addEventListener('touchcancel',()=>touchStart=null,{passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape')window.handleBack();});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',e=>{if(!native())window.onSystemThemeChanged(e.matches);});
window.onSettingsImported=raw=>{try{S=LinneaCore.backup(raw,defaults,['linnea-signature',...PALETTES.map(p=>p.id)]);S.onboarded=true;S.welcomeVersion=APP_VERSION;S.date=today();S.day=(new Date().getDay()+6)%7;lessonCache.clear();render();flash('Настройки восстановлены');}catch(e){flash(e.message||'Неверная резервная копия');}};
window.onSettingsResult=flash;
function consumeIntents(){if(!native()){LinneaWeb.consumeLink();return;}try{const open=College.consumeReminderOpen();if(open){const n=JSON.parse(open),e=INDEX.entities.find(e=>e.kind==='group'&&e.targets.some(t=>t.value===n.group));if(e){S.entity=e.name;S.scheduleMode='day';S.parityMode='auto';S.page='schedule';S.rootTab='schedule';setDate(n.date);}}const raw=College.consumeScheduleLink();if(raw){const p=SpkPlanner.parseLink(raw);if(p){const e=INDEX.entities.find(e=>e.targets.some(t=>t.kind===p.target.kind&&t.campus===p.target.campus&&t.value===p.target.value));if(e){S.entity=e.name;S.scheduleMode=p.range;S.parityMode=p.mode;S.page='schedule';S.rootTab='schedule';setDate(p.date);}}}}catch{}}
window.onNotificationOpen=consumeIntents;window.onScheduleLink=consumeIntents;
(async()=>{
 try{
  if(native()){
   reminder=JSON.parse(College.getReminderState());acceptData(JSON.parse(College.getSnapshot()));
   setTimeout(refresh,400);window.SpkUpdater?.init();
  }else{
   reminder=LinneaWeb.readReminder(legacy.reminder);render();await LinneaWeb.start();
  }
 }catch{render();flash('Не удалось прочитать сохранённое расписание');}
 setInterval(()=>{if(!document.hidden){syncHomeDate();if(['home','schedule'].includes(S.page))render();if(Date.now()-lastRefresh>300000)refresh();}},60000);
})();

window.onSystemMotionChanged=value=>{systemMotion=!!value;motionAttrs();render();};
window.onMotionVisibility=visible=>{appForeground=visible!==false;motionAttrs();};

window.onLauncherIconChanged=result=>{if(result?.ok){if(result.variant!==S.iconVariant){S.iconVariant=result.variant;render();}if(result.changed)flash('Значок изменён. Лаунчер может обновить его с задержкой.');}else if(result?.message){if(iconIds.includes(result.variant))S.iconVariant=result.variant;render();flash(result.message);}};
window.onSystemInsets=value=>{for(const side of ['top','bottom','left','right']){const n=Math.max(0,Math.min(300,Number(value?.[side])||0));document.documentElement.style.setProperty('--system-'+side,n+'px');}};
if(native()&&College.getSystemInsets){try{window.onSystemInsets(JSON.parse(College.getSystemInsets()));}catch{}}
