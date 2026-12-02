import React,{useEffect,useRef,useState} from 'react';
const h=React.createElement;
const KEYS=['creatorTab','statusFilter','tagFilter','workerFilter','paymentFilter','monthFilter','tagStatsPeriod','financeSelectedMonth','searchQuery'];
export function cleanView(value){const out={};if(!value||typeof value!=='object')return out;for(const k of KEYS)if(typeof value[k]==='string'&&value[k].length<=200)out[k]=value[k];if(!['missions','ranking','finances','workers','tags'].includes(out.creatorTab))delete out.creatorTab;if(!['ALL','ACTIVE','Pendiente','En Progreso','En Pausa','Completada'].includes(out.statusFilter))delete out.statusFilter;if(!['ALL','Bizum','PayPal'].includes(out.paymentFilter))delete out.paymentFilter;return out;}
export function cleanPins(value){return Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&x.length>0&&x.length<=200))].slice(0,500):[];}
export function searchTemplates(templates,q){const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const words=norm(q).trim().split(/\s+/).filter(Boolean);return templates.filter(t=>words.every(w=>norm(t.name+' '+t.missionTitle).includes(w)));}
const monthNow=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit'}).format(new Date());
export function useAdminComfort({uid,enabled,ready,view,onRestore}){
 const key=enabled&&uid?'mcoc-comfort-v47:'+location.pathname+':'+uid:null;
 const [owner,setOwner]=useState(null),[pins,setPins]=useState([]),[warning,setWarning]=useState('');
 const current=useRef(view),restore=useRef(onRestore),saved=useRef(null),restoring=useRef(false);current.current=view;restore.current=onRestore;
 useEffect(()=>{setOwner(null);setPins([]);setWarning('');saved.current=null;if(!key)return;
  try{setPins(cleanPins(JSON.parse(localStorage.getItem(key+':pins')||'[]')));}catch{setWarning('No se pueden guardar las chinchetas en este navegador.');}
  let restored={};try{const x=JSON.parse(sessionStorage.getItem(key)||'null');if(x&&Date.now()-x.at<12*60*60*1000){const v=cleanView(x.view);if(x.month!==monthNow()){delete v.tagStatsPeriod;delete v.financeSelectedMonth;}saved.current=x;restored=v;}}catch{}
  restore.current(restored);setOwner(key);
 },[key]);
 useEffect(()=>{if(!key||owner!==key||!ready||!saved.current)return;const x=saved.current;saved.current=null;restoring.current=true;let stopped=false;const cancel=()=>{stopped=true;restoring.current=false;};const events=['touchstart','wheel','pointerdown','keydown'];events.forEach(e=>window.addEventListener(e,cancel,{passive:true}));
 const timers=[0,150,500,1200].map(ms=>setTimeout(()=>{if(stopped)return;const target=typeof x.anchor==='string'?document.getElementById(x.anchor):null;const y=target?window.scrollY+target.getBoundingClientRect().top-(Number(x.offset)||0):Number(x.y)||0;window.scrollTo({top:Math.max(0,y),behavior:'instant'});if(ms===1200)cancel();},ms));
 return()=>{timers.forEach(clearTimeout);events.forEach(e=>window.removeEventListener(e,cancel));restoring.current=false;};
 },[key,owner,ready]);
 useEffect(()=>{if(!key||owner!==key)return;
 function save(){if(restoring.current||saved.current)return;const anchor=[...document.querySelectorAll('[data-admin-mission]')].find(e=>e.getBoundingClientRect().bottom>0&&e.getBoundingClientRect().top<innerHeight);try{sessionStorage.setItem(key,JSON.stringify({view:cleanView(current.current),at:Date.now(),month:monthNow(),y:scrollY,anchor:anchor?.id||null,offset:anchor?.getBoundingClientRect().top||0}));}catch{}}
 let timer;const scroll=()=>{clearTimeout(timer);timer=setTimeout(save,200);};window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);save();
 return()=>{clearTimeout(timer);window.removeEventListener('scroll',scroll);window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',save);};
 },[key,owner,view]);
 function togglePin(id){if(!key||owner!==key)return;setPins(previous=>{const next=previous.includes(id)?previous.filter(x=>x!==id):cleanPins([id,...previous]);try{localStorage.setItem(key+':pins',JSON.stringify(next));}catch{setWarning('La chincheta solo se conservará mientras esta página siga abierta.');}return next;});}
 return {pins:owner===key&&key?pins:[],togglePin,warning};
}
export function TemplateSearch({templates,onSelect}){
 const [query,setQuery]=useState(''),[selected,setSelected]=useState('');const matches=searchTemplates(templates,query);
 return h('div',{className:'bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-3 space-y-2'},
 h('label',{className:'block text-xs font-bold text-indigo-300'},'Buscar plantilla',h('input',{type:'search',value:query,onChange:e=>setQuery(e.target.value),placeholder:'Acto 9, Carina…',className:'block mt-2 w-full min-w-0 bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-base text-white'})),
 h('div',{className:'max-h-44 overflow-y-auto space-y-1'},...matches.map(t=>h('button',{key:t.id,type:'button',onClick:()=>{onSelect({target:{value:t.id}});setSelected(t.name);},className:'w-full min-h-[44px] px-3 py-2 text-left text-sm rounded-lg bg-slate-950 hover:bg-indigo-900 text-amber-300'},'⭐ '+t.name+' · €'+t.priceTotalEUR))),
 !matches.length&&h('p',{className:'text-sm text-slate-400'},'No hay plantillas que coincidan.'),
 selected&&h('p',{role:'status',className:'text-xs text-emerald-300'},'Plantilla aplicada: '+selected));
}
