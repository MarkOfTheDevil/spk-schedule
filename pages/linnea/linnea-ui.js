const PALETTES=[{"id": "dot-lime", "name": "Лайм · контраст", "description": "Чёрный, белый и яркий лайм", "category": "studio"}, {"id": "dot-ice", "name": "Лёд", "description": "Чистый ледяной акцент", "category": "studio"}, {"id": "dot-orchid", "name": "Орхидея", "description": "Мягкая сиреневая подсветка", "category": "studio"}, {"id": "dot-coral", "name": "Коралл", "description": "Тёплый коралловый акцент", "category": "studio"}, {"id": "dot-amber", "name": "Янтарь · контраст", "description": "Золотистый свет", "category": "studio"}, {"id": "dot-mono", "name": "Моно", "description": "Тихая монохромная палитра", "category": "studio"}, {"id": "mint", "name": "Мята", "description": "Привычная свежесть"}, {"id": "ocean", "name": "Океан", "description": "Глубокий синий"}, {"id": "sky", "name": "Небо", "description": "Лёгкий голубой"}, {"id": "turquoise", "name": "Бирюза", "description": "Морская прохлада"}, {"id": "iris", "name": "Ирис", "description": "Спокойный индиго"}, {"id": "lavender", "name": "Лаванда", "description": "Мягкий фиолетовый"}, {"id": "plum", "name": "Слива", "description": "Насыщенный пурпур"}, {"id": "rose", "name": "Роза", "description": "Нежный розовый"}, {"id": "cherry", "name": "Вишня", "description": "Глубокий красный"}, {"id": "peach", "name": "Персик", "description": "Тёплый оранжевый"}, {"id": "amber", "name": "Янтарь", "description": "Солнечный золотой"}, {"id": "lime", "name": "Лайм", "description": "Бодрый зелёный"}, {"id": "forest", "name": "Лес", "description": "Хвойная зелень"}, {"id": "olive", "name": "Олива", "description": "Приглушённый хаки"}, {"id": "coffee", "name": "Кофе", "description": "Уютный коричневый"}, {"id": "graphite", "name": "Графит", "description": "Сдержанный серый"}, {"id": "neon-city", "name": "Неоновые улицы", "description": "Циан и розовые огни", "category": "neon"}, {"id": "neon-cyberpunk", "name": "Киберпанк", "description": "Электрический жёлтый", "category": "neon"}, {"id": "neon-ultraviolet", "name": "Ультрафиолет", "description": "Фиолетовое свечение", "category": "neon"}, {"id": "neon-tokyo", "name": "Токио", "description": "Розовый и ледяной синий", "category": "neon"}, {"id": "neon-laser", "name": "Лазер", "description": "Синий с бирюзой", "category": "neon"}, {"id": "neon-matrix", "name": "Матрица", "description": "Зелёный импульс", "category": "neon"}, {"id": "neon-lime", "name": "Кислотный лайм", "description": "Яркий салатовый", "category": "neon"}, {"id": "neon-plasma", "name": "Плазма", "description": "Оранжевый и фуксия", "category": "neon"}, {"id": "collection-aurora", "name": "Северное сияние", "description": "Изумруд, бирюза и холодный фиолетовый", "category": "collection"}, {"id": "collection-midnight", "name": "Синяя полночь", "description": "Кобальт и серебристый индиго", "category": "collection"}, {"id": "collection-cyberpunk", "name": "Голограмма", "description": "Малиновый неон и электрическая бирюза", "category": "collection"}, {"id": "collection-amoled", "name": "Абсолютный чёрный", "description": "Чистый чёрный фон и белые акценты", "category": "collection"}, {"id": "collection-forest", "name": "Изумрудный лес", "description": "Хвойный зелёный и оттенок золота", "category": "collection"}, {"id": "collection-crimson", "name": "Багровый бархат", "description": "Винный красный и глубокий бордовый", "category": "collection"}, {"id": "collection-ocean", "name": "Морская бездна", "description": "Насыщенный синий и свет морской волны", "category": "collection"}, {"id": "collection-amber", "name": "Медный янтарь", "description": "Тёмная медь, бронза и огненный оранжевый", "category": "collection"}, {"id": "collection-graphite", "name": "Титан", "description": "Холодный металл и точечные янтарные акценты", "category": "collection"}, {"id": "collection-sakura", "name": "Цветущая сакура", "description": "Розовый фарфор и цвет вишнёвых лепестков", "category": "collection"}, {"id": "collection-lavender", "name": "Лавандовый туман", "description": "Мягкий сиреневый и тёплый жемчужный свет", "category": "collection"}, {"id": "collection-mint", "name": "Мятное стекло", "description": "Мята, аквамарин и белый", "category": "collection"}, {"id": "collection-cream", "name": "Ванильный крем", "description": "Тёплый бежевый и карамельный кофе", "category": "collection"}, {"id": "collection-glacier", "name": "Ледник", "description": "Снег, ледяной голубой и стальной синий", "category": "collection"}, {"id": "collection-peach", "name": "Персиковый рассвет", "description": "Абрикосовый свет и коралловый акцент", "category": "collection"}, {"id": "collection-paper", "name": "Бумага и чернила", "description": "Молочная бумага и чёрнильный синий", "category": "collection"}, {"id": "collection-matcha", "name": "Зелёный чай", "description": "Оливковый зелёный и листья чая", "category": "collection"}, {"id": "collection-summer", "name": "Солнечный день", "description": "Сочный жёлтый и золотой", "category": "collection"}];
const el=(s)=>document.querySelector(s);
const esc=(x)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(id,cl='')=>`<svg class="ico ${cl}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;
const b=(name,action,attrs='',cls='chip-btn')=>`<button class="${cls}" ${action?`data-action="${action}"`:''} ${attrs}>${name}</button>`;
const tabButton=(label,value,active,action)=>`<button class="${active===value?'active':''}" data-action="${action}" data-value="${esc(value)}" aria-pressed="${active===value}">${esc(label)}</button>`;
const tabs=()=>[{id:'home',label:'Главная',icon:'home'},{id:'schedule',label:'Расписание',icon:'calendar'},{id:'hub',label:'Linnea Hub',icon:'layers'},{id:'search',label:'Поиск',icon:'search'},{id:'profile',label:'Профиль',icon:'user'}];
const isTool=()=>!tabs().some(t=>t.id===S.page);
const currentTarget=()=>S.entity||S.viewGroup||S.viewTeacher||(S.role==='student'?S.group:S.teacher);
function brand(){return `<div class="branding"><span class="brand-icon brand-mark" role="img" aria-label="Linnea"></span><div><div class="brand-name">${wordmark()}</div><div class="brand-sub">Расписание с характером</div></div></div>`}
function topbar(){return `<header class="topbar">${brand()}<div class="top-actions"><button class="header-action" data-action="notifications" aria-label="Уведомления">${ic('bell')}${unreadChanges().length?'<i class="dot"></i>':''}</button><button class="header-action" data-action="theme" aria-label="Оформление">${ic('palette')}</button></div></header>`}
function nav(){return `<nav class="bottom-nav" aria-label="Основные разделы">${tabs().map(t=>`<button class="nav-btn ${S.rootTab===t.id?'active':''}" data-tab="${t.id}" aria-label="${t.label}" ${S.rootTab===t.id?'aria-current="page"':''}>${ic(t.icon)}<span>${t.id==='hub'?'Hub':t.id==='schedule'?'Расписа&shy;ние':t.label}</span></button>`).join('')}</nav>`}
function side(){return `<aside class="sidebar" aria-label="Навигация"><div class="sidebrand"><span class="brand-mark" role="img" aria-label="Linnea"></span></div>${tabs().map(t=>`<button class="nav-btn ${S.rootTab===t.id?'active':''}" data-tab="${t.id}">${ic(t.icon)}<span>${t.label}</span></button>`).join('')}</aside>`}
function timeLabel(l){return `${l.start}–${l.end}`}
function lessonCards(rows,target){
 return INDEX.byName.get(target)?.kind==='teacher'?LinneaCore.teacherCards(rows):LinneaCore.groupCards(rows);
}
function combinedGroups(l,expanded=false){
 if(!l.combined)return '';
 const names=LinneaCore.groupLabels(l.groups),visible=expanded?names:names.slice(0,2),extra=names.length-visible.length;
 return `<span class="joint-groups"><span class="joint-label">${ic('users','sm')} Совместная · ${quantity(names.length,'группа','группы','групп')}</span><span class="joint-members">${visible.map(g=>`<span class="joint-group">${esc(g)}</span>`).join('')}${extra?`<span class="joint-group joint-more" aria-label="Ещё ${quantity(extra,'группа','группы','групп')}">+${extra}</span>`:''}</span></span>`;
}
const slotTitle=l=>quantity(l.records.length,'запись','записи','записей');
const slotWarning=()=>'<span class="joint-label slot-warning">Совместная пара не подтверждена</span>';
const crkRoomLabel='Расписание ЦРК  кабинет не указан';
function recordRoom(room){
 const r=String(room||'').trim();
 if(/^црк$/i.test(r))return crkRoomLabel;
 if(!r||/^(не указан|неизвестно|[—–-])$/i.test(r))return 'Кабинет не указан';
 if(/^(онлайн|online|дистанционно)$/i.test(r))return r;
 return 'Кабинет '+r;
}
function roomMarkup(room){
 const label=recordRoom(room);
 return label===crkRoomLabel?`<span class="crk-room-label">${esc(label)}</span>`:esc(label);
}
function lessonMeta(l,target){
 return [!l.combined&&l.group!==target?esc(l.group):'',roomMarkup(l.room),esc(l.teacher)].filter(Boolean).join(' · ');
}
function slotRecords(l,expanded=false){
 return `<span class="slot-records">${l.records.map(r=>{
  const sources=r.sources.map(sourceName).join(' + '),subject=/^занятие(?: в црк)?$/i.test(r.subject)?'Предмет не указан':r.subject;
  return `<span class="slot-record"><span class="slot-record-info"><strong>${esc(r.group)} · ${esc(sources)}</strong><small>${esc(subject)}</small></span><span class="slot-record-room">${roomMarkup(r.room)}</span></span>${expanded?lessonChanges(r):''}`;
 }).join('')}</span>`;
}
function groupVariantRows(l,target,open=false){
 const showSource=l.sources.length>1;
 return `<span class="group-variants">${l.groupVariants.map(r=>{
  const subgroups=[...new Set(r.origins.map(o=>Number(o.variant.subgroup)||0))];
  const subgroup=subgroups.length===1&&subgroups[0]?`${subgroups[0]}-я подгруппа`:'';
  const source=showSource?r.sources.map(sourceName).join(' + '):'';
  const context=[subgroup,source].filter(Boolean).join(' · ');
  return `<span class="group-variant"><span class="subject">${esc(r.subject)}</span><span class="meta">${lessonMeta(r,target)}</span>${context?`<span class="meta variant-context">${esc(context)}</span>`:''}${r.changed?'<span class="updated">Расписание изменилось</span>':''}${open?lessonChanges(r)+`<span class="expand-actions"><span class="chip-btn" data-copy-lesson="${esc(r.id)}">${ic('copy','sm')} Копировать</span></span>`:''}</span>`;
 }).join('')}</span>`;
 }
function lessonChanges(l){
 if(!l.changes?.length)return '';
 const distinct=new Map(l.changes.map(n=>[JSON.stringify([n.group,SpkChanges.comparison(n.diff)]),n]));
 return `<span class="lesson-changes">${[...distinct.values()].map(n=>`<span class="lesson-change-block">${l.combined||distinct.size>1?`<span class="lesson-change-group">${esc(n.group)}</span>`:''}${changeComparison(n.diff)}</span>`).join('')}</span>`;
}
function lessonCard(l,opts={}){
 const open=S.expanded===l.id,meta=lessonMeta(l,opts.target);
 const content=l.groupVariants?groupVariantRows(l,opts.target,open):l.records
   ?`<span class="slot-heading"><span class="subject">${slotTitle(l)}</span>${ic(open?'up':'down','sm')}</span>${slotWarning()}${l.records.some(r=>r.changed)?'<span class="updated">Расписание изменилось</span>':''}${slotRecords(l,open)}${open?`<span class="expand"><span class="mini muted">${esc(l.teacher)} · ${esc(timeLabel(l))}</span></span>`:''}`
   :`<span class="subject">${esc(l.subject)}</span>${meta?`<span class="meta">${meta}</span>`:''}${combinedGroups(l,open)}${l.changed?'<span class="updated">Расписание изменилось</span>':''}${open?`<span class="expand"><span class="mini muted">Время ${esc(timeLabel(l))} · ${l.week==='even'?'чётная':'нечётная'} неделя</span>${lessonChanges(l)}<span class="expand-actions"><span class="chip-btn" data-copy-lesson="${esc(l.id)}">${ic('copy','sm')} Копировать</span>${l.teacher?`<span class="chip-btn" data-fav="${esc(l.teacher)}">${ic('star','sm')} ${S.favorites.includes(l.teacher)?'Убрать преподавателя из избранного':'Сохранить преподавателя'}</span>`:''}<span class="chip-btn" data-action="share">${ic('share','sm')} Поделиться</span></span></span>`:''}`;
 return `<div class="lesson ${opts.active?'active':''}${l.records?' lesson-slot':l.groupVariants?' group-slot':''}" data-longpress="${esc(l.id)}"><div class="times">${esc(l.start)}<small>${esc(l.end)}</small></div><div class="dotrail"><i class="node"></i></div><button class="entry" data-lesson="${esc(l.id)}" aria-expanded="${open}">${content}</button></div>`;
}
function lessonTimeline(rows,opts={}){
 if(!rows.length)return `<div class="surface empty compact-empty">${ic('calendar','xl')}<div class="empty-copy"><h3>${opts.noData?'Нет доступных данных':'Занятий нет'}</h3><p>${opts.noData?'Выберите другое расписание или обновите данные.':'На выбранный день в таблице нет пар.'}</p>${opts.noData?b('Проверить источники','health','','btn secondary'):''}</div></div>`;
 const target=opts.target||currentTarget();
 return `<div class="timeline">${lessonCards(rows,target).map(l=>lessonCard(l,{active:!opts.omitActive&&isCurrentLesson(l),target})).join('')}</div>`;
}
function scheduleTracker(rows,target){
 const l=nearestLesson(lessonCards(rows,target));if(!l)return '';
 const live=isCurrentLesson(l),progress=live?lessonProgress(l):0,numbers=[...new Set(l.origins.map(n=>Number(n.number)).filter(n=>Number.isSafeInteger(n)&&n>0))];
 const meta=lessonMeta(l,target);
 return `<section class="hero home-tracker" aria-label="${live?'Текущая пара':'Ближайшая пара'}"><div class="row between tracker-heading"><span class="hero-over">${live?'Сейчас идёт':'Ближайшая пара'}</span>${!l.records&&numbers.length===1?`<span class="tracker-number">${numbers[0]}-я пара по таблице</span>`:''}</div><div class="time">${esc(timeLabel(l))}</div>${l.groupVariants?groupVariantRows(l,target):l.records?`<h2>${slotTitle(l)}</h2>${slotWarning()}${slotRecords(l)}`:`<h2>${esc(l.subject)}</h2><p class="sub">${meta}</p>${combinedGroups(l,true)}`}${live?`<div class="meter" role="progressbar" aria-label="Ход пары" aria-valuenow="${progress}"><i style="width:${progress}%"></i></div>`:''}</section>`;
}
function home(){
 const tar=currentTarget(),rows=displayedLessons(),available=targetAvailable(tar);
 return `<div class="content-wide home-content"><main class="wide-main">${title('Мой день',`${DAYS[S.day]}, ${dateText()} · ${tar}`,S.role==='student'?'Студент':'Преподаватель')}
 <div class="toolbar home-toolbar"><button class="chip-btn" data-action="choose-primary">${ic(S.role==='student'?'graduation':'book')} <span>${esc(tar)}</span> ${ic('down','sm')}</button><button class="chip-btn" data-action="toggle-parity" aria-label="${esc(weekPart())}">${ic('calendar')} <span>${parity()==='even'?'Чётная':'Нечётная'}<small>Неделя · ${inspectionParity?'из изменений':S.parityMode==='auto'?'авто':'вручную'}</small></span> ${ic('down','sm')}</button></div>${statusBar(sourceForTarget(tar))}${scheduleTracker(rows,tar)}
 <div class="section-heading home-schedule-heading"><div class="row home-schedule-title"><h3>По расписанию</h3>${available&&rows.length?`<span class="schedule-count">${scheduleSummary(rows,tar,true)}</span>`:''}</div>${b('Открыть день','schedule-day','','small-link')}</div>
 ${S.loading&&!rows.length?'<div class="surface pad"><div class="placeholder"></div><div class="placeholder"></div></div>':lessonTimeline(rows,{noData:!available,target:tar})}
 <div class="row wrap home-shortcuts">${b(ic('star','sm')+' Избранное','library','','chip-btn')}${b(ic('bell','sm')+' Изменения','notifications','','chip-btn')}${S.role==='teacher'&&S.curatorEnabled?b(ic('users','sm')+' Куратор','curator','','chip-btn'):''}</div>
 </main>${asideBlock()}</div>`;
}
function asideBlock(){return `<aside class="aside"><div class="aside-inner"><div class="surface pad"><div class="eyebrow">Быстрый доступ</div><h3>Linnea Hub</h3><p class="note" style="margin:8px 0 12px">Свободные кабинеты, сравнение групп и история обновлений.</p>${b('Открыть инструменты','hub','','btn full')}</div><div class="surface pad"><h3 style="margin-bottom:11px">Избранные расписания</h3>${S.favorites.slice(0,4).map(n=>`<button class="chip-btn" data-open-entity="${esc(n)}" style="display:flex;width:100%;margin-bottom:7px;justify-content:space-between">${esc(n)} ${ic('right','sm')}</button>`).join('')}</div></div></aside>`}
function scheduleTabs(mode,action='schedule-mode'){
 return `<div class="tabrow schedule-tabs" role="group" aria-label="Вид расписания">${[['day','День'],['week','Неделя'],['month','Месяц']].map(([value,label])=>`<button class="${mode===value?'active':''}" data-action="${action}" data-value="${value}" aria-pressed="${mode===value}">${label}</button>`).join('')}</div>`;
}
function schedule(){
 const target=currentTarget(),src=sourceForTarget(target),rows=displayedLessons();
 return `<section class="schedule-page"><div class="heading-row"><h1>Расписание</h1></div>
 <div class="toolbar"><button class="chip-btn" data-action="choose-primary">${ic('users','sm')} <span>${esc(target)}</span> ${ic('down','sm')}</button><button class="chip-btn" data-action="toggle-parity"><span>${weekPart()}</span> ${ic('down','sm')}</button></div><div class="schedule-controls-row">${statusBar(src)}
 ${scheduleTabs(S.scheduleMode)}</div>
 ${S.scheduleMode==='day'?`${weekstrip()}<div class="section-heading"><h3>Занятия${targetAvailable(target)?' · '+scheduleSummary(rows,target):''}</h3>${b(ic('share','sm')+' Поделиться','share','','small-link')}</div>${S.loading&&!rows.length?'<div class="placeholder"></div><div class="placeholder"></div><div class="placeholder"></div>':lessonTimeline(rows,{noData:!targetAvailable()})}`:S.scheduleMode==='week'?weekView(target):monthView(target)}
 ${S.scheduleMode==='day'?'':`<div class="row wrap schedule-footer">${b('Поделиться расписанием',S.scheduleMode==='week'?'share-week':'share','','btn secondary')}</div>`}</section>`;
}
const pairPlural=new Intl.PluralRules('ru');
const pluralPairs=n=>n+' '+{one:'пара',few:'пары',many:'пар',other:'пар'}[pairPlural.select(n)];
const pairsLabel=rows=>pluralPairs(LinneaCore.countPairs(rows));
function scheduleSummary(rows,target,withTotal=false){
 const cards=lessonCards(rows,target);
 if(!cards.some(card=>card.records))return pairsLabel(rows)+(withTotal?' всего':'');
 if(cards.length===1)return slotTitle(cards[0])+' на одно время';
 return quantity(LinneaCore.countPairs(rows),'интервал','интервала','интервалов');
}
function weekLesson(l,target){
 if(l.groupVariants)return `<li class="week-lesson group-slot"><div class="week-lesson-time"><time>${esc(l.start)}</time><time>${esc(l.end)}</time></div><div class="week-lesson-details">${groupVariantRows(l,target)}</div></li>`;
 if(l.records)return `<li class="week-lesson week-lesson-slot"><div class="week-lesson-time"><time>${esc(l.start)}</time><time>${esc(l.end)}</time></div><div class="week-lesson-details"><strong>${slotTitle(l)}</strong>${slotWarning()}${slotRecords(l)}</div></li>`;
 return `<li class="week-lesson"><div class="week-lesson-time"><time>${esc(l.start)}</time><time>${esc(l.end)}</time></div><div class="week-lesson-details"><strong>${esc(l.subject)}</strong><span class="week-lesson-room">${ic('door','sm')}<span>${roomMarkup(l.room)}</span></span>${l.teacher||l.group&&l.group!==target?`<span class="week-lesson-teacher">${[l.teacher,!l.combined&&l.group!==target?l.group:''].filter(Boolean).map(esc).join(' · ')}</span>`:''}${combinedGroups(l,true)}${l.changed?'<span class="week-lesson-change">Расписание изменилось</span>':''}</div></li>`;
}
function weekView(target){
 if(!targetAvailable(target))return lessonTimeline([],{noData:true});
 const open=expandedWeekDay??S.day,now=today();
 const cards=DAYS.map((day,i)=>{
  const date=selectedDate(i),dateKey=SpkPlanner.dateKey(date),rows=displayedLessons(i,target),isOpen=i===open;
  const hours=rows.length?rows[0].start+'–'+rows.reduce((end,l)=>l.end>end?l.end:end,''):'';
  const summary=rows.length?`<span>${scheduleSummary(rows,target)}</span><span class="week-hours">${esc(hours)}</span>`:'Занятий нет';
  return `<section class="week-card${isOpen?' is-open':''}">
   <h2 class="week-day-heading"><button class="week-day-toggle" id="week-toggle-${i}" data-action="week-toggle" data-value="${i}" aria-expanded="${isOpen}" aria-controls="week-body-${i}">
    <time class="week-date-badge" datetime="${dateKey}"><b>${date.getDate()}</b><small>${date.toLocaleDateString('ru-RU',{month:'short'}).replace('.','')}</small></time>
    <span class="week-day-info"><strong>${day}${dateKey===now?'<span class="week-today">Сегодня</span>':''}</strong><small>${summary}</small></span><span class="week-chevron">${ic('down','sm')}</span>
   </button></h2>
   <div class="week-card-body" id="week-body-${i}" aria-hidden="${!isOpen}" ${isOpen?'':'inert'}><div class="week-card-content">
    ${rows.length?`<ul class="week-lessons">${lessonCards(rows,target).map(l=>weekLesson(l,target)).join('')}</ul>`:''}
    ${rows.length?`<button class="small-link week-open-day" data-dayopen="${i}">Открыть день ${ic('right','sm')}</button>`:'<p class="week-empty-note">На этот день в таблице нет пар.</p>'}
   </div></div>
  </section>`;
 }).join('');
 return `<div class="week-range"><button class="iconbtn" aria-label="Предыдущая неделя" data-action="previous-week">${ic('left')}</button><button class="week-range-label" data-action="today" aria-label="${dateText(0)} – ${dateText(6)}. Вернуться к текущей неделе">${dateText(0)} – ${dateText(6)}</button><button class="iconbtn" aria-label="Следующая неделя" data-action="next-week">${ic('right')}</button></div><div class="week-cards">${cards}</div>`;
}
function hub(){const items=[['match','users','Linnea Match','Найти общее свободное время'],['rooms','door','Свободные кабинеты','Корпуса, время и занятость'],['insights','chart','Нагрузка и аналитика','Статистика по учебной неделе'],['notifications','bell','Изменения и уведомления','История подтверждённых изменений'],['health','activity','Проверка данных','Источники СПК и ЦРК и сохранённые копии'],['share','share','Share Studio','Отправить день или неделю']];if(S.role==='teacher'&&S.curatorEnabled)items.unshift(['curator','users','Пространство куратора','Группы, сравнение и изменения']);return `${title('Linnea Hub','Все инструменты в одном месте','Рабочее пространство')}${S.role==='teacher'?`<div class="notice">Преподаватель${S.curatorEnabled?' · функции куратора включены':''}. Переключение роли доступно в профиле.</div>`:''}<div class="tools" style="margin-top:17px">${items.map(([a,i,t,d])=>toolRow(a,i,t,d)).join('')}</div>`}
const toolRow=(a,i,t,d)=>`<button class="tool-row" data-action="${a}"><span class="tool-icon">${ic(i)}</span><span class="tool-desc"><strong>${esc(t)}</strong><small>${esc(d)}</small></span><span class="chev">${ic('right')}</span></button>`;
function search(){
 const active=Number(S.searchKind!=='all')+Number(S.searchCampus!=='all');
 return `<section class="search-page" aria-labelledby="search-title">
 <div class="heading-row search-heading"><h1 id="search-title">Умный поиск</h1></div>
 <div class="search-query-row">
  <label class="search-input-wrap" for="search-main">${ic('search','sm')}<span class="sr-only">Группа, преподаватель, предмет или кабинет</span><input id="search-main" type="search" placeholder="Название или номер" value="${esc(S.searchQuery)}" autocomplete="off" enterkeyhint="search"></label>
  <button class="chip-btn search-filter-toggle ${active?'active':''}" data-action="search-filters" aria-expanded="${S.searchFilters}" aria-controls="search-filters" aria-label="Фильтры${active?', применено: '+active:''}">${ic('filter','sm')}<span>Фильтры</span>${active?`<span class="filter-count" aria-hidden="true">${active}</span>`:''}</button>
 </div>
 <div id="search-filters" class="surface search-filter-fields" ${S.searchFilters?'':'hidden'}>
  <label>Категория<select data-setting="searchKind">${[['all','Всё'],['group','Группы'],['teacher','Преподаватели'],['subject','Предметы'],['room','Кабинеты']].map(([v,n])=>`<option value="${v}" ${v===S.searchKind?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Источник<select data-setting="searchCampus">${[['all','СПК + ЦРК'],['spk','СПК'],['crk','ЦРК']].map(([v,n])=>`<option value="${v}" ${v===S.searchCampus?'selected':''}>${n}</option>`).join('')}</select></label>
  <button class="small-link" data-action="search-reset" ${active?'':'disabled'}>${ic('refresh','sm')} Сбросить</button>
 </div>
 <div class="tabrow search-tabs" role="group" aria-label="Список расписаний">${['all','favorites','recent'].map((t,i)=>`<button class="${S.searchTab===t?'active':''}" data-action="search-tab" data-value="${t}" aria-pressed="${S.searchTab===t}">${['Все','Избранное','Недавние'][i]}</button>`).join('')}</div>
 <div id="search-results">${searchResults()}</div></section>`;
}
function settingsRow(action,icon,label,description='',attrs='',extra=''){
 return `<button class="settings-row ${extra}" data-action="${action}" ${attrs}>${ic(icon,'sm')}<span class="settings-label"><strong>${esc(label)}</strong>${description?`<small>${esc(description)}</small>`:''}</span>${ic('right','sm')}</button>`;
}
function profile(){const sources=sourceOverview();return `${title('Профиль','Ваше личное рабочее пространство','Настройки')}
<div class="surface pad" style="margin-bottom:12px"><div class="eyebrow">Активная роль</div><div class="tabrow">${tabButton('Студент','student',S.role,'role')}${tabButton('Преподаватель','teacher',S.role,'role')}</div><div class="info-list"><div class="info-row"><span>Основное расписание</span><strong>${esc(S.role==='student'?S.group:S.teacher)}</strong></div><div class="info-row"><span>Режим недели</span><strong>${weekPart()}</strong></div></div><div class="row wrap" style="margin-top:14px">${b('Выбрать основное','choose-primary','','chip-btn')}${b('Сменить чётность','toggle-parity','','chip-btn')}</div>${S.role==='teacher'?`<div class="divider"></div><label class="checkline switchline"><span class="control-text">Включить функции куратора</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="curatorEnabled" ${S.curatorEnabled?'checked':''}><span class="control-visual" aria-hidden="true"></span></span></label><p class="note">Курируемые группы — личный список преподавателя, не подтверждение административных полномочий.</p>${S.curatorEnabled?b('Открыть куратора','curator','','btn secondary full'):''}`:''}</div>
<div class="settings-stack">
 <div class="tools">${toolRow('theme','palette','Theme Studio','48 исходных тем + фирменная тема Linnea')}${toolRow('motion','activity','Linnea Motion','Плавность, градиенты и тактильная отдача')}</div>
 <section class="surface settings-rows" aria-label="Сведения и уведомления">
 ${settingsRow('health','activity','Проверка данных',overviewLabel(sources),'',overviewWarn(sources)?'source-summary warn':'source-summary')}
 ${settingsRow('notifications','bell','Уведомления','Изменения, завтрашние занятия')}
 ${settingsRow('about','info','О приложении','Версия и обновления')}
 </section>
 <section class="surface settings-week"><h3>Чётность текущей недели</h3><p class="note">Если колледж изменил отсчёт, укажите текущую неделю. Дальше чётность меняется автоматически.</p><div class="settings-week-actions">${b('Сейчас чётная','anchor-even','','chip-btn')}${b('Сейчас нечётная','anchor-odd','','chip-btn')}</div></section>
 <section aria-labelledby="profile-preferences-heading"><h3 class="settings-section-title" id="profile-preferences-heading">Параметры приложения</h3><div class="surface settings-rows">
 <label class="checkline switchline settings-row setting-switch">${ic('activity','sm')}<span class="control-text">Уменьшить движение интерфейса</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="reduceMotion" ${S.reduceMotion?'checked':''}><span class="control-visual" aria-hidden="true"></span></span></label>
 ${settingsRow('reopen-launch','refresh','Открыть стартовое меню')}
 ${settingsRow('reset-demo','settings','Сбросить настройки Linnea','','','reset-settings')}
 </div></section>
</div>`}
function curator(){if(S.role!=='teacher'||!S.curatorEnabled)return `${title('Куратор','Функция доступна в пространстве преподавателя')}<div class="surface pad">${b('Перейти в профиль','profile','','btn full')}</div>`;
const k=S.curatorGroups.length;return `${title('Куратор','Курируемые группы и изменения','Linnea Hub')}
<div class="tabrow">${[['overview','Обзор'],['groups','Группы'],['compare','Сравнение'],['changes','Изменения']].map(([id,t])=>tabButton(t,id,S.curatorTab,'curator-tab')).join('')}</div>
${S.curatorTab==='overview'?`<section class="hero"><div class="hero-over">МОИ КУРИРУЕМЫЕ ГРУППЫ</div><div class="time">${k} группы</div><h2>Расписание под контролем</h2><p class="sub">Изменения и общее свободное время по выбранным группам.</p></section><div class="kpi-strip"><div class="kpi"><strong>${k}</strong><small>Группы</small></div><div class="kpi"><strong>${changesFor('curated').length}</strong><small>Изменения</small></div><div class="kpi"><strong>${commonWindows(S.curatorGroups).length}</strong><small>Общие окна</small></div></div><div class="section-heading"><h3>Ближайшие занятия · ${S.curatorGroup}</h3>${b('Группы','curator-groups','','small-link')}</div>${lessonTimeline(displayedLessons(S.day,S.curatorGroup).slice(0,3),{target:S.curatorGroup,noData:!targetAvailable(S.curatorGroup)})}`:
 S.curatorTab==='groups'?`<div class="surface pad"><div class="eyebrow">Выберите курируемые группы</div>${GROUPS.map(g=>`<label class="checkline pickline"><span class="control-text">${g}</span><span class="control-ui"><input type="checkbox" data-cur-group="${esc(g)}" ${S.curatorGroups.includes(g)?'checked':''}><span class="control-visual" aria-hidden="true"></span></span></label>`).join('')}<p class="note">Список сохраняется на этом устройстве.</p></div>${S.curatorGroups.map(g=>`<button class="tool-row" data-cur-select="${esc(g)}"><span class="tool-icon">${ic('graduation')}</span><span class="tool-desc"><strong>${g}</strong><small>${pairsLabel(getLessons(S.day,g))} по расписанию</small></span>${ic('right')}</button>`).join('')}<div class="section-heading"><h3>${S.curatorGroup}</h3></div>${lessonTimeline(displayedLessons(S.day,S.curatorGroup),{target:S.curatorGroup,noData:!targetAvailable(S.curatorGroup)})}`:
 S.curatorTab==='compare'?compareMatrix(true):`<div class="notice">Изменения показаны только по подтверждённым версиям расписания. Ошибки загрузки не являются изменениями.</div>${notifications(true)}`}`}
function wordmark(){return S.textStyle==='signature'?'<span aria-label="Linnea">L&#xe100;nnea</span>':'Linnea';}
function typographyPicker(){
 return `<section class="surface pad typography-picker"><h3>Шрифт интерфейса</h3><div class="grid2">${[['system','Системный','Linnea'],['signature','Linnea Signature','L&#xe100;nnea']].map(([id,name,mark])=>`<button class="type-option ${S.textStyle===id?'active':''}" data-action="text-style" data-value="${id}" aria-pressed="${S.textStyle===id}"><span class="type-sample ${id}" aria-hidden="true"><strong>${mark}</strong><small>Пара · 08:30</small></span><span>${name}</span></button>`).join('')}</div></section>`;
}
function ambientScene(id,place){
 let fields='';
 if(id==='aurora'){
  const lights=['ambient-glow','ambient-ray','ambient-ray ambient-middle','ambient-echo','ambient-echo echo-left','ambient-echo echo-right','ambient-bud','ambient-bud bud-right'];
  fields=lights.map(light=>`<i class="ambient-field ${light}"></i>`).join('');
 }else if(id==='flow')fields='<i class="ambient-field"></i><i class="ambient-arc"></i>';
 else if(id==='tide')fields='<i class="ambient-field"></i><i class="ambient-field ambient-glow"></i>';
 return `<span class="ambient-scene ${place}" data-scene="${id}" aria-hidden="true">${fields?`<span class="ambient-shift">${fields}</span>`:''}</span>`;
}
function backdropPicker(){
 const selected=LinneaCore.backdropStyle(S.backgroundStyle),[,label,description]=BACKDROPS.find(([id])=>id===selected);
 const animated=selected!=='static',canPlay=systemAllowsMotion(),playing=animated&&canPlay&&backdropPreview;
 return `<section class="surface pad backdrop-picker"><h3>Фон приложения</h3>
 <div class="backdrop-stage" id="backdrop-preview" data-backdrop="${selected}" aria-label="Предпросмотр: ${label}">${ambientScene(selected,'preview-backdrop')}
 <span class="backdrop-caption">Предпросмотр · ${label}</span>
 <span class="backdrop-example"><small>08:30–10:05</small><strong>Карточка занятия</strong></span></div>
 <div class="backdrop-controls"><p class="note">${animated&&!canPlay?'Анимация отключена в системе.':description}</p>${animated?`<button class="chip-btn backdrop-play" data-action="background-preview" aria-controls="backdrop-preview" aria-pressed="${playing}" ${canPlay?'':'disabled'}>${playing?'Пауза':'Смотреть движение'}</button>`:''}</div>
 <div class="grid2">${BACKDROPS.map(([id,name,desc])=>`<button class="backdrop-option ${selected===id?'active':''}" data-action="background-style" data-value="${id}" aria-pressed="${selected===id}"><span class="backdrop-sample" data-scene="${id}" aria-hidden="true"></span><strong>${name}</strong><small>${desc}</small></button>`).join('')}</div></section>`;
}
function themeStudio(){const opts=[{id:'linnea-signature',name:'Linnea · фирменная',description:'Циан, сирень и розовый',category:'signature'},...PALETTES];const list=opts.filter(t=>(S.themeFilter==='all'||(S.themeFilter==='collection'?(t.category==='collection'||t.category==='signature'):t.category!=='collection'))&&t.name.toLowerCase().includes(S.themeSearch.toLowerCase()));return `${title('Theme Studio','Палитра, фон, шрифт и ярлык','Оформление')}${typographyPicker()}<div class="appearance-motion">${toolRow('motion','activity','Фон и движение','Анимация фона, переходы и тактильный отклик')}</div>
<div class="surface pad"><label class="eyebrow">Свет и настроение</label><div class="tabrow">${[['light','Светлая'],['dark','Тёмная'],['system','Система']].map(([id,t])=>tabButton(t,id,S.mode,'mode')).join('')}</div><label class="eyebrow" for="theme-search">Поиск темы</label><input id="theme-search" value="${esc(S.themeSearch)}" placeholder="Например: северное сияние"><div class="tabrow">${[['all','Все'],['collection','Коллекция'],['basic','Классика']].map(([id,t])=>tabButton(t,id,S.themeFilter,'theme-filter')).join('')}</div><div class="theme-grid">${list.map(t=>`<button class="theme-tile ${S.theme===t.id?'active':''}" data-palette="${t.id}"><div class="theme-swatch palette-sample" data-palette="${t.id}" aria-hidden="true"><div class="sample-backdrop"></div><span class="sample-mark brand-mark"></span><span class="sample-heading">Linnea</span><div class="sample-hero"><b>08:30–10:05</b><span>Занятие</span></div><div class="sample-bottom"><i></i><i></i><i></i></div></div><strong>${esc(t.name)}</strong><small>${esc(t.description)}</small></button>`).join('')}</div></div>
`}
const setupPick={student:{query:'',name:''},teacher:{query:'',name:''}};
function launchSchedulePicker(teacher){
 const pick=setupPick[teacher?'teacher':'student'],all=teacher?TEACHERS:GROUPS,q=SpkPlanner.key(pick.query);
 const rows=q?all.filter(n=>SpkPlanner.key(n).includes(q)):all;
 const selected=rows.includes(pick.name)?pick.name:'';
 return `<div class="launch-schedule-picker"><label class="launch-label" for="setup-search">${teacher?'Поиск преподавателя':'Поиск группы'}</label><input id="setup-search" type="search" enterkeyhint="search" autocomplete="off" placeholder="${teacher?'Введите фамилию':'Введите код группы'}" value="${esc(pick.query)}">
 <label class="launch-label" for="setup-primary">${teacher?'Преподаватель':'Группа'}</label><select id="setup-primary" aria-describedby="setup-matches" ${rows.length?'':'disabled'}><option value="" disabled ${selected?'':'selected'}>${teacher?'Выберите преподавателя':'Выберите группу'}</option>${rows.map(n=>`<option value="${esc(n)}" ${n===selected?'selected':''}>${esc(n)} · ${esc(INDEX.byName.get(n).campuses.map(sourceName).join(' + '))}</option>`).join('')}</select>
 <p id="setup-matches" class="note" role="status">${!all.length?'Нет доступных расписаний.':!rows.length?'Ничего не найдено. Проверьте запрос.':q?'Найдено: '+rows.length:teacher?'Ищем по расписаниям СПК и ЦРК.':'Сверьте код целиком, включая буквы и часть после «/».'}</p></div>
 ${teacher&&S.setupCurator?`<div class="launch-curator">${ic('users','sm')} Куратор · ${S.curatorGroups.length} групп выбрано</div>`:''}<button class="launch-primary" data-action="finish-setup" ${selected?'':'disabled'}>Открыть Linnea ${ic('arrow')}</button>`;
}
function onboarding(){if(S.onboarded)return '';const start=S.setup==='start';const teacher=S.setupRole==='teacher';
 const logo=`<div class="launch-brand"><span class="brand-mark" role="img" aria-label="Linnea"></span><div class="launch-wordmark">Linnea</div></div>`;
 const roleChoice=`<div class="launch-roles" role="group" aria-label="Рабочее пространство"><button class="launch-role student ${!teacher?'chosen':''}" data-setup-role="student" aria-pressed="${!teacher}"><span class="launch-role-icon">${ic('graduation','xl')}</span><span class="launch-role-text"><strong>Студент</strong><small>Расписание группы и избранное</small></span><span class="launch-radio">${!teacher?ic('check','sm'):''}</span></button><button class="launch-role teacher ${teacher?'chosen':''}" data-setup-role="teacher" aria-pressed="${teacher}"><span class="launch-role-icon">${ic('book','xl')}</span><span class="launch-role-text"><strong>Преподаватель</strong><small>Занятия, нагрузка и свободные окна</small><span class="launch-cur-note">${ic('users','sm')} Доступны функции куратора</span></span><span class="launch-radio">${teacher?ic('check','sm'):''}</span></button></div>`;
 const settings=`<div class="launch-settings"><label><span>${ic(S.mode==='light'?'sun':S.mode==='dark'?'moon':'palette','sm')} Тема</span><select data-setting="mode" aria-label="Тема оформления">${[['system','Как в системе'],['light','Светлая'],['dark','Тёмная']].map(([v,n])=>`<option value="${v}" ${S.mode===v?'selected':''}>${n}</option>`).join('')}</select></label><label><span>${ic('activity','sm')} Переходы</span><select id="launch-motion" aria-label="Темп переходов интерфейса">${[['fast','Динамичные'],['smooth','Плавные'],['expressive','Выразительные'],['off','Отключены']].map(([v,n])=>`<option value="${v}" ${(S.reduceMotion?'off':S.motionPreset)===v?'selected':''}>${n}</option>`).join('')}</select></label></div>`;
 const curatorChoice=teacher?`<div class="launch-curator"><label class="checkline switchline"><span class="control-text">Включить пространство куратора</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="setupCurator" ${S.setupCurator?'checked':''}><span class="control-visual" aria-hidden="true"></span></span></label><p class="note">Личный список курируемых групп. Его можно изменить в Linnea Hub.</p>${S.setupCurator?`<div class="launch-group-picks">${GROUPS.map(g=>`<label class="checkline pickline"><span class="control-text">${esc(g)}</span><span class="control-ui"><input type="checkbox" data-cur-group="${esc(g)}" ${S.curatorGroups.includes(g)?'checked':''}><span class="control-visual" aria-hidden="true"></span></span></label>`).join('')}</div>`:''}</div>`:'';
 return `<div class="welcome-wrap launch-wrap" id="welcome" role="dialog" aria-modal="true" aria-label="Первый запуск Linnea"><div class="launch-lightfield" aria-hidden="true"></div><div class="launch-ribbon ribbon-one" aria-hidden="true"></div><div class="launch-ribbon ribbon-two" aria-hidden="true"></div><div class="welcome launch-page" data-launch-stage="${S.setup}">${start?`${logo}<div class="launch-intro"><h1>${S.setupResume?'Linnea обновлена':'Добро пожаловать'}</h1><p>${S.setupResume?'Расписание и настройки сохранены':'Твоё расписание. Твой ритм.'}</p></div><div class="launch-label">Выберите рабочее пространство</div>${roleChoice}<div class="launch-label">Быстрые настройки</div>${settings}${S.setupResume?`<button class="launch-primary" data-action="finish-resume">Продолжить ${ic('arrow')}</button><button class="launch-secondary" data-setup="role">Изменить выбор роли</button>`:`<button class="launch-primary" data-setup="role">Начать ${ic('arrow')}</button>`}<div class="launch-secondary-row"><button data-setup="guest">${ic('search','sm')} Гостевой просмотр</button><button data-setup="restore">${ic('refresh','sm')} Перенос данных</button></div><div class="launch-foot"><span>${ic('wifi-off','sm')} Офлайн-кэш</span><span>${ic('palette','sm')} 49 тем</span><span>${ic('bell','sm')} Изменения</span></div>`:S.setup==='role'?`<button class="launch-back" data-setup="start">${ic('left','sm')} Назад</button><div class="launch-step">01 / 02 · ПРОСТРАНСТВО</div><h1>Ваше пространство</h1><p class="subheading">Выберите роль и посмотрите, как будет выглядеть главная.</p>${roleChoice}<div class="launch-label">Предпросмотр главной</div><div class="launch-preview"><div class="hero-over">БЛИЖАЙШЕЕ ЗАНЯТИЕ</div><div class="time">10:10–11:40</div><h2>${teacher?'Занятие с группой Д193/1':'Разработка программных модулей'}</h2><p>Кабинет 305 · пример</p><div class="meter"><i></i></div></div>${curatorChoice}<button class="launch-primary" data-setup="pick">Продолжить ${ic('arrow')}</button>`:S.setup==='pick'?`<button class="launch-back" data-setup="role">${ic('left','sm')} Назад</button><div class="launch-step">02 / 02 · РАСПИСАНИЕ</div><h1>Основное расписание</h1><p class="subheading">${teacher?'Выберите преподавателя':'Выберите учебную группу'}. Изменить выбор можно в профиле.</p>${launchSchedulePicker(teacher)}`:S.setup==='restore'?`<button class="launch-back" data-setup="start">${ic('left','sm')} Назад</button><div class="launch-step">ПЕРЕНОС ДАННЫХ</div><h1>Восстановление</h1><p class="subheading">Продолжите с сохранённой конфигурацией, если она доступна.</p><div class="notice warn" style="margin:18px 0">Выберите резервную копию Linnea в формате JSON. При обновлении старого приложения данные переносятся автоматически.</div><button class="launch-primary" data-action="backup-import">Выбрать резервную копию ${ic('arrow')}</button>`:`<button class="launch-back" data-setup="start">${ic('left','sm')} Назад</button><div class="launch-step">БЕЗ НАСТРОЙКИ</div><h1>Гостевой просмотр</h1><p class="subheading">Откройте поиск и посмотрите расписания групп или преподавателей.</p><div class="launch-preview"><h2>Поиск расписаний</h2><p>Группы и преподаватели из таблиц колледжа доступны без выбора личного расписания.</p></div><button class="launch-primary" data-action="finish-guest">Открыть поиск ${ic('arrow')}</button>`}<div class="launch-demo-note">Linnea ${APP_VERSION}</div></div></div>`}
function view(){switch(S.page){case 'home':return home();case 'schedule':return schedule();case 'hub':return hub();case 'search':return search();case 'profile':return profile();case 'entity':return entity();case 'curator':return curator();case 'rooms':return rooms();case 'match':return match();case 'insights':return insights();case 'notifications':return notifications();case 'health':return health();case 'theme':return themeStudio();case 'motion':return motionSettings();case 'share':return share();case 'about':return about();case 'choose':return choosePrimary();case 'library':{S.searchTab='favorites';return search()}default:return home()}}
function motionSettings(){const off=S.reduceMotion;return `${title('Фон и движение','Фон использует цвета выбранной темы','Оформление')}${backdropPicker()}
<div class="surface pad"><h3>Темп переходов</h3><div class="tabrow">${[['fast','Динамичный'],['smooth','Плавный'],['expressive','Выразительный']].map(([id,t])=>tabButton(t,id,S.motionPreset,'motion-preset')).join('')}</div><p class="note">${({fast:'Быстрые переходы · 220–300 мс',smooth:'Мягкие переходы · 400–520 мс',expressive:'Выразительное движение · 580–760 мс'})[S.motionPreset]||''}</p><div class="divider"></div>${[['reduceMotion','Уменьшить движение интерфейса',false],['motionGradients','Живые градиенты',false],['motionParallax','Эффект параллакса при прокрутке',off]].map(([k,label,disabled])=>`<label class="checkline switchline"><span class="control-text">${label}</span><span class="control-ui"><input type="checkbox" role="switch" data-checkbox="${k}" ${S[k]?'checked':''} ${disabled?'disabled':''}><span class="control-visual" aria-hidden="true"></span></span></label>`).join('')}<p class="note">Градиенты фона работают отдельно от переходов. Системное уменьшение движения останавливает и фон, и переходы.</p></div>
<div class="section-heading"><h3>Предпросмотр перехода</h3></div><div class="hero motion-demo"><div class="hero-over">LINNEA FLOW</div><div class="time">10:10–11:40</div><h2>Ближайшее занятие</h2><p class="sub">Появление карточки с выбранным темпом</p><div class="meter"><i></i></div></div><div class="row wrap">${b('Повторить переход','motion-demo',off||!systemAllowsMotion()?'disabled':'','btn')}${b('По умолчанию','motion-reset','','btn secondary')}</div>`}
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
const motionTimes={fast:{page:240,day:280,expand:240,stagger:25,theme:360},smooth:{page:420,day:520,expand:460,stagger:55,theme:750},expressive:{page:620,day:740,expand:650,stagger:75,theme:850}};
const motionEase='cubic-bezier(.22,1,.36,1)';
let rendered=null;
function systemAllowsMotion(){return systemMotion&&!motionMedia.matches;}
function foregroundMotionAllowed(){return systemAllowsMotion()&&appForeground&&!document.hidden;}
function motionAllowed(){return !S.reduceMotion&&foregroundMotionAllowed();}
function backdropSettingsOpen(){return S.onboarded&&(S.page==='motion'||S.page==='theme');}
let previewVisible=false;
function previewInViewport(node){
 if(!node)return false;
 const r=node.getBoundingClientRect(),scroll=el('#app-shell > .shell');
 const clip=scroll&&getComputedStyle(scroll).overflowY==='auto'?scroll.getBoundingClientRect():null;
 const visibleHeight=Math.min(r.bottom,clip?.bottom??innerHeight,innerHeight)-Math.max(r.top,clip?.top??0,0);
 return r.height>0&&visibleHeight>=r.height*.12;
}
function toggleBackdropPreview(){
 if(!backdropSettingsOpen()||S.backgroundStyle==='static'||!systemAllowsMotion())return;
 backdropPreview=!backdropPreview;
 if(backdropPreview){
  const node=el('#backdrop-preview');
  node?.scrollIntoView({block:'nearest',behavior:'instant'});
  previewVisible=previewInViewport(node);
 }
}
function syncBackdropPreviewVisibility(){
 const visible=backdropPreview&&previewInViewport(el('#backdrop-preview'));
 if(visible!==previewVisible){previewVisible=visible;motionAttrs();}
}
function mt(){return motionTimes[S.motionPreset]||motionTimes.smooth}
function motionAttrs(){
 const h=document.documentElement,visible=appForeground&&!document.hidden,ui=motionAllowed();
 if(!backdropSettingsOpen()||S.backgroundStyle==='static')backdropPreview=false;
 const preview=foregroundMotionAllowed()&&backdropPreview&&previewVisible;
 h.dataset.motion=ui?'on':'off';
 h.dataset.ambient=foregroundMotionAllowed()&&S.motionGradients&&!preview?'on':'off';
 h.dataset.previewMotion=preview?'on':'off';
 h.dataset.gradients=S.motionGradients?'on':'off';
 if(!S.motionParallax||!ui)h.style.setProperty('--parallax-y','0px');
 h.dataset.hidden=visible?'no':'yes';
 h.style.setProperty('--motion-theme',mt().theme+'ms');
 h.style.setProperty('--motion-press',S.motionPreset==='fast'?'100ms':'160ms');
 if(!ui)for(const a of document.getAnimations?.()||[])if(a.id?.startsWith('linnea-'))a.cancel();
}
function animateMotion(node,frames,options={}){if(!node||!motionAllowed()||!node.animate)return;node.getAnimations().filter(a=>a.id?.startsWith('linnea-')).forEach(a=>a.cancel());const a=node.animate(frames,{duration:mt().page,easing:motionEase,fill:"both",...options});a.id='linnea-'+(options.delay||0);a.onfinish=()=>a.cancel();return a;}
function playMotionDemo(){animateMotion(el('.motion-demo'),[{opacity:.25,transform:'translateY(15px) scale(.98)'},{opacity:1,transform:'none'}]);}
// Patch unchanged DOM in place; keep the gradient canvas, controls and stable cards alive.
function nodeKey(n){if(n.nodeType!==1)return '';for(const k of ['id','data-longpress','data-tab','data-day','data-palette','data-icon-variant','data-open-entity']){const v=n.getAttribute(k);if(v!==null)return n.tagName+':'+k+':'+v}return ''}
function patchNode(a,b){if(a.isEqualNode(b))return a;if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName||(nodeKey(a)&&nodeKey(b)&&nodeKey(a)!==nodeKey(b))){const n=b.cloneNode(true);a.replaceWith(n);return n}if(a.nodeType!==1){a.nodeValue=b.nodeValue;return a}for(const attr of [...a.attributes])if(!b.hasAttribute(attr.name)&&!(attr.name==='open'&&a.matches('details.settings-fold')))a.removeAttribute(attr.name);for(const attr of [...b.attributes])if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value);patchChildren(a,b);if(a.tagName==='INPUT'){if(a.type==='checkbox'||a.type==='radio')a.checked=b.checked;else if(a!==document.activeElement&&a.value!==b.value)a.value=b.value}else if(a.tagName==='SELECT'&&a.value!==b.value)a.value=b.value;return a}
function patchChildren(a,b){let i=0;for(const fresh of [...b.childNodes]){let cur=a.childNodes[i];const key=nodeKey(fresh);if(key&&cur&&nodeKey(cur)!==key){const match=[...a.childNodes].slice(i+1).find(n=>nodeKey(n)===key);if(match){a.insertBefore(match,cur);cur=match}else{a.insertBefore(fresh.cloneNode(true),cur);i++;continue}}if(cur)patchNode(cur,fresh);else a.appendChild(fresh.cloneNode(true));i++}while(a.childNodes.length>i)a.lastChild.remove()}
function rectOf(node){return node?.getBoundingClientRect()}
function syncMarker(container,selector,oldRect){if(!container)return;const active=container.querySelector(selector);if(!active||!container.getClientRects().length)return;const r=rectOf(active),c=rectOf(container);let marker=container.querySelector(':scope > .motion-marker');if(!marker){marker=document.createElement('span');marker.className='motion-marker';marker.setAttribute('aria-hidden','true');container.prepend(marker)}marker.style.cssText=`left:${r.left-c.left-container.clientLeft}px;top:${r.top-c.top-container.clientTop}px;width:${r.width}px;height:${r.height}px`;container.classList.add('has-motion-marker');if(oldRect&&Math.abs(oldRect.left-r.left)+Math.abs(oldRect.top-r.top)>1)animateMotion(marker,[{transform:`translate(${oldRect.left-r.left}px,${oldRect.top-r.top}px)`,width:oldRect.width+'px',height:oldRect.height+'px'},{transform:'none',width:r.width+'px',height:r.height+'px'}],{duration:mt().day});}
let renderPending=0;
function render(){if(renderPending)return;renderPending=requestAnimationFrame(()=>{renderPending=0;renderNow();});}
function renderNow(){const root=el('#root'),old=rendered;const oldNav=rectOf(el('.bottom-nav .active'));const oldExpanded=old?.expanded;const prevRows=new Map();if(old&&old.expanded!==S.expanded&&old.page===S.page){for(const id of [old.expanded,S.expanded].filter(Boolean)){const n=[...root.querySelectorAll('.lesson')].find(n=>n.dataset.longpress===id);if(n)prevRows.set(id,{entryHeight:n.querySelector('.entry')?.getBoundingClientRect().height});}}modeSet();motionAttrs();const tpl=document.createElement('template');tpl.innerHTML=S.onboarded?`<div id="app-shell" data-backdrop="${S.backgroundStyle}">${ambientScene(S.backgroundStyle,'app-backdrop')}<div class="shell">${side()}<div class="page-area">${S.page==='about'?'':window.SpkUpdater?.banner?.()||''}${topbar()}${isTool()?`<button class="top-back" data-action="back">${ic('left','sm')} Назад · ${esc(tabs().find(t=>t.id===S.rootTab)?.label||'Главная')}</button>`:''}<div id="motion-content">${view()}</div></div></div>${nav()}</div>`:`<div id="app-shell" hidden inert></div>${onboarding()}`;
// The marker is a transient decoration, not part of the application state.
root.querySelectorAll('.motion-marker').forEach(n=>n.remove());root.querySelectorAll('.has-motion-marker').forEach(n=>n.classList.remove('has-motion-marker'));patchChildren(root,tpl.content);syncBackdropPreviewVisibility();document.body.classList.toggle('launch-open',!S.onboarded);if(old&&old.setup!==S.setup){const w=el('.launch-page');if(w){el('#welcome').scrollTop=0;animateMotion(w,[{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:mt().page});}}
const visibleScheduleMode=S.page==='entity'?entityScheduleMode:S.scheduleMode;
 const pageChanged=old&&old.page!==S.page,dayChanged=old&&(old.day!==S.day||old.date!==S.date)&&['home','schedule','entity'].includes(S.page),sectionChanged=old&&old.page===S.page&&(old.scheduleMode!==visibleScheduleMode||old.curatorTab!==S.curatorTab&&S.page==='curator'||old.role!==S.role||old.setup!==S.setup);
if(pageChanged||sectionChanged){animateMotion(el('#motion-content'),[{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}]);}
if(dayChanged||pageChanged||!old){const direction=dayChanged?Math.sign(S.day-old.day):0;const rows=[...root.querySelectorAll('.lesson')];rows.forEach((row,i)=>animateMotion(row,[{opacity:.12,transform:`translateX(${direction?direction*22:-24}px)`},{opacity:1,transform:'none'}],{duration:mt().day,delay:Math.min(i,5)*mt().stagger}));if(dayChanged)animateMotion(el('.hero'),[{opacity:.3,transform:`translateX(${direction*14}px)`},{opacity:1,transform:'none'}],{duration:mt().day});}
if(old&&!pageChanged&&!dayChanged&&oldExpanded!==S.expanded){for(const id of [oldExpanded,S.expanded].filter(Boolean)){const prev=prevRows.get(id);const row=[...root.querySelectorAll('.lesson')].find(n=>n.dataset.longpress===id);if(!prev||!row)continue;const entry=row.querySelector('.entry'),next=entry.getBoundingClientRect().height;if(Math.abs(next-prev.entryHeight)>1){animateMotion(entry,[{height:prev.entryHeight+'px',overflow:'hidden'},{height:next+'px',overflow:'hidden'}],{duration:mt().expand});}const detail=row.querySelector('.expand');if(detail)animateMotion(detail,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:mt().expand});}}
syncMarker(el('.bottom-nav'),'.nav-btn.active',oldNav);rendered={page:S.page,date:S.date,day:S.day,expanded:S.expanded,scheduleMode:visibleScheduleMode,curatorTab:S.curatorTab,role:S.role,setup:S.setup};save();afterRender();}
let scrollTick=false;
document.addEventListener('scroll',e=>{
 const scroller=el('#app-shell > .shell');
 const pageScroll=e.target===document||e.target===scroller||e.target===document.scrollingElement;
 if(!pageScroll||!S.onboarded)return;
 if(backdropPreview)syncBackdropPreviewVisibility();
 if(scrollTick||!S.motionParallax||!motionAllowed())return;
 scrollTick=true;
 requestAnimationFrame(()=>{
  scrollTick=false;
  if(motionAllowed()&&S.motionParallax){
   const y=e.target===scroller?scroller.scrollTop:scrollY;
   el('#app-shell')?.style.setProperty('--parallax-y',Math.round(Math.min(y*.05,24))+'px');
  }
 });
},{passive:true,capture:true});
function updateMotionEnvironment(){motionAttrs();if(!motionAllowed()||!S.motionParallax)document.documentElement.style.setProperty('--parallax-y','0px')}
motionMedia.addEventListener?.('change',()=>{updateMotionEnvironment();render();});document.addEventListener('visibilitychange',updateMotionEnvironment);
addEventListener('resize',()=>{syncBackdropPreviewVisibility();syncMarker(el('.bottom-nav'),'.nav-btn.active')});
