'use strict';
const APP_VERSION='2.0.9';
const DAYS=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const SHORTDAYS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const GROUPS=[],TEACHERS=[],SUBJECTS=[],SOURCE={};
const iconIds=['light','midnight','aurora','ocean','amoled'];
const BACKDROPS=[['flow','Фирменный поток','Живой градиент с тонкой световой дугой'],['aurora','Сияние','Крупные и мелкие блики плавно появляются и гаснут'],['tide','Прилив','Волна цвета поднимается снизу'],['static','Спокойный','Ровный фон без движения']];
const ICON_LABELS={light:'Light',midnight:'Midnight',aurora:'Aurora',ocean:'Ocean',amoled:'AMOLED'};
const native=()=>typeof window.College!=='undefined';
const today=()=>SpkPlanner.dateKey(new Date());
const defaults={page:'home',rootTab:'home',history:[],role:'student',curatorEnabled:false,curatorGroups:[],teacher:'',group:'',entity:'',viewGroup:'',viewTeacher:'',date:today(),day:(new Date().getDay()+6)%7,weekParity:'even',parityMode:'auto',anchorDate:'2026-10-19',anchorEven:true,scheduleMode:'day',month:today().slice(0,7),expanded:'',context:'',sourceStatus:{spk:'cached',crk:'cached'},cache:{spk:false,crk:false},loading:false,theme:'linnea-signature',mode:'system',iconVariant:'light',backgroundStyle:'flow',textStyle:'system',reduceMotion:false,motionPreset:'smooth',motionGradients:true,motionParallax:true,motionHaptic:true,searchTab:'all',searchKind:'all',searchCampus:'all',searchFilters:false,searchLimit:40,searchQuery:'',favorites:[],recent:[],curatorTab:'overview',curatorGroup:'',matchGroups:[],roomArea:'all',roomStatus:'all',roomStart:'08:30',roomEnd:'10:00',shareScope:'day',shareFormat:'text',shareRooms:true,shareTeachers:true,shareDate:true,shareGroup:'',themeSearch:'',themeFilter:'all',setup:'start',setupRole:'student',setupCurator:false,setupResume:false,onboarded:false,welcomeVersion:'',toast:''};
function readJSON(key,fallback={}){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}}
const stored=readJSON('linnea.preferences.v2',null),legacy=readJSON('spk.preferences.v1');
let S={...defaults,...stored,history:[],page:'home',rootTab:'home',entity:'',viewGroup:'',viewTeacher:'',date:today(),day:(new Date().getDay()+6)%7,expanded:'',loading:false,toast:''};
S.backgroundStyle=LinneaCore.backdropStyle(S.backgroundStyle);
let DATA={groups:[],sources:{}},INDEX=LinneaCore.index(DATA),changeItems=[],historyData=SpkChanges.restore(localStorage.getItem('spk.schedule-changes.v1')),lastRefresh=0,systemDark=native()?College.isSystemDark():matchMedia('(prefers-color-scheme: dark)').matches;
let reminder={enabled:false,hour:20,minute:0,group:'',subgroup:0,exact:false,allowed:false},migrationDone=!!stored,lessonCache=new Map();

let launchInitialized=false,dataFingerprint='',lastSavedPreferences='';
let systemMotion=native()?College.areAnimationsEnabled():true,appForeground=true,backdropPreview=false;
// null follows the selected date, -1 collapses all cards.
let expandedWeekDay=null;

let inspectionParity='',changesScope='own',changeLimit=20,changeScopesCache=null,reminderOptionsOpen=false;
