import React from 'react';
import {madrid,monthKey,rateFor} from './r1-fx-core.mjs?v=44';
import {feesFor} from './r1-settlement-fees.mjs?v=45';
const h=React.createElement;
const label=k=>new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(k+'-15T12:00:00Z'));
const days=k=>new Date(Date.UTC(Number(k.slice(0,4)),Number(k.slice(5,7)),0)).getUTCDate();
export function compareMonths(missions,selected,fx,now=Date.now(),workers=[]){
 const key=monthKey(selected); if(!key)return null;
 const today=madrid(now), current=today.slice(0,7); if(key>current)return null;
 const d=new Date(key+'-15T12:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);const previous=d.toISOString().slice(0,7);
 const partial=key===current, limit=partial?Math.min(Number(today.slice(8)),days(previous)):null;
 function total(k){let missing=0;const rows=missions.filter(m=>{
  if(monthKey(m.monthYear)!==k)return false;
  if(!partial)return true;
  const ts=Number(m.createdAt)||(/^mission-\d+$/.test(m.id||'')?Number(m.id.slice(8)):0);
  if(!Number.isFinite(ts)||ts<=0){missing++;return false;}
  const date=madrid(ts);if(date.slice(0,7)!==k){missing++;return false;}
  return Number(date.slice(8))<=limit;
 });
 const revenue=rows.reduce((s,m)=>s+(Number(m.priceTotalEUR)||0),0);
 const cost=rows.filter(m=>m.status==='Completada'&&m.workerId!=='unassigned').reduce((s,m)=>s+(Number(m.originalWorkerPayUSD??m.workerPayUSD)||0),0)*rateFor(fx,k);
 return{revenue,profit:revenue-cost-feesFor(workers,k,limit??31),count:rows.length,missing};}
 return {key,previous,partial,limit,a:total(key),b:total(previous)};
}
export function change(a,b){if(!Number.isFinite(a)||!Number.isFinite(b))return 'Sin cotización';if(a===b)return 'Sin cambios';if(b===0)return 'Sin base para calcular %';return `${a>b?'+':''}${((a-b)/Math.abs(b)*100).toFixed(1)} %`;}
const money=n=>Number.isFinite(n)?new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n):'—';
export function MonthComparison({missions,month,fxState,workers}){
 const [now,setNow]=React.useState(Date.now);
 React.useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),60000);return()=>clearInterval(id);},[]);
 const c=compareMonths(missions,month,fxState,now,workers);
 if(!c)return null;
 return h('section',{className:'r1-private bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3', 'aria-label':'Comparativa mensual'},
 h('h3',{className:'text-white font-extrabold'},'Comparativa con el mes anterior'),
 h('p',{className:'text-xs text-slate-400'},`${label(c.key)} frente a ${label(c.previous)} · ${c.partial?'Del día 1 al '+c.limit+' de ambos meses':'Meses completos'}`),
 h('div',{className:'grid grid-cols-1 sm:grid-cols-3 gap-3'},...[
 ['Ingresos','revenue'],['Beneficio','profit'],['Misiones','count']
 ].map(([title,k])=>h('div',{key:k,className:'min-w-0 bg-slate-950 rounded-xl p-4 border border-slate-800'},
 h('div',{className:'text-xs text-slate-400'},title),h('div',{className:'text-xl font-bold text-white mt-1'},k==='count'?c.a[k]:money(c.a[k])),
 h('div',{className:'text-xs text-slate-400 mt-1'},'Anterior: '+(k==='count'?c.b[k]:money(c.b[k]))),
 h('div',{className:'text-sm font-bold mt-2 '+(c.a[k]>c.b[k]?'text-emerald-300':c.a[k]<c.b[k]?'text-rose-300':'text-slate-300')},change(c.a[k],c.b[k]))))),
 h('p',{className:'text-xs text-slate-400'},'Comisiones registradas descontadas en la fecha del pago. Beneficio según el estado actual de las misiones y el cambio de cada mes. La comparación parcial selecciona las misiones por su fecha de creación; no reconstruye su estado histórico.'),
 c.a.missing+c.b.missing>0?h('p',{className:'text-xs text-amber-300'},`${c.a.missing+c.b.missing} misiones excluidas de la comparación parcial por no tener una fecha de creación válida dentro de su mes.`):null);
}
