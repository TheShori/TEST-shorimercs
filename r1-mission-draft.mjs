import React,{useEffect,useRef,useState} from 'react';
const h=React.createElement;
const fields=['clientName','clientPhone','clientContact','countryCode','missionTitle','gameCategory','loginMethod','instructions','priority','workerId','priceTotalEUR','workerPayUSD','paymentMethod'];
export function cleanDraft(form={},pending=''){
 const out={};for(const k of fields)if(typeof form[k]==='string')out[k]=form[k].slice(0,k==='instructions'?10000:1000);
 out.tags=Array.isArray(form.tags)?form.tags.filter(x=>typeof x==='string').slice(0,100):[];
 out.checklist=Array.isArray(form.checklist)?form.checklist.filter(x=>x&&typeof x.id==='string'&&typeof x.text==='string').slice(0,200).map(x=>({id:x.id.slice(0,100),text:x.text.slice(0,2000),done:x.done===true})):[];
 return {form:out,pending:typeof pending==='string'?pending.slice(0,2000):''};
}
export function meaningful(d){return ['clientName','clientPhone','clientContact','missionTitle','instructions'].some(k=>d.form[k]?.trim())||d.form.checklist.length>0||d.pending.trim()||d.form.tags.length>0;}
export function draftKey(uid,path){return 'mcoc-mission-draft-v55:'+path+':'+uid;}
export function readDraft(storage,key){const raw=storage.getItem(key);if(!raw)return null;const d=JSON.parse(raw);if(d.version!==1||!Number.isFinite(d.at)||!d.form)throw Error('invalid');return {...cleanDraft(d.form,d.pending),at:d.at};}
export function useMissionDraft({uid,enabled,open,editing,form,pending,onRestore,result}){
 const key=enabled&&uid?draftKey(uid,location.pathname):null;
 const active=!!key&&open&&!editing;
 const [state,setState]=useState({key:null,offer:null,message:'',error:''});
 const session=useRef(null),latest=useRef(null),seen=useRef(result);
 latest.current={form,pending};
 function fail(){setState(s=>({...s,key,error:'No se pudo guardar el borrador en este navegador.'}));}
 function complete(){const current=session.current;if(!key||state.key!==key||state.offer)return;if(current)current.suppressed=true;try{localStorage.removeItem(key);setState({key,offer:null,message:'',error:''});}catch{fail();}}
 useEffect(()=>{
  if(seen.current===result)return;seen.current=result;
  if(result?.action==='create'&&['committed','duplicate'].includes(result.status))complete();
 },[result,key]);
 useEffect(()=>{
  if(!active){session.current=null;return;}
  const current={key,blocked:false,suppressed:false};session.current=current;
  try{const offer=readDraft(localStorage,key);current.blocked=!!offer;setState({key,offer,message:'',error:''});}
  catch{current.blocked=true;setState({key,offer:{invalid:true},message:'',error:'El borrador guardado no se puede leer. Puedes descartarlo para empezar otro.'});}
  return()=>{if(session.current===current)session.current=null;};
 },[active,key]);
 function persist(){const current=session.current;if(!active||current?.key!==key||current.blocked||current.suppressed)return;const d=cleanDraft(latest.current.form,latest.current.pending);try{if(meaningful(d)){localStorage.setItem(key,JSON.stringify({version:1,at:Date.now(),...d}));setState(s=>({...s,key,error:'',message:'Borrador guardado en este navegador'}));}else{localStorage.removeItem(key);setState(s=>({...s,key,error:'',message:''}));}}catch{fail();}}
 // Immediate small writes also cover closing the form or switching apps without a debounce race.
 useEffect(()=>{persist();},[active,key,form,pending]);
 useEffect(()=>{if(!active)return;const flush=()=>persist();window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',flush);return()=>{window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',flush);};},[active,key]);
 function recover(){if(state.key!==key||!state.offer||state.offer.invalid)return;onRestore(cleanDraft(state.offer.form,state.offer.pending));session.current.blocked=false;setState({key,offer:null,error:'',message:'Borrador recuperado. Introduce de nuevo los datos de acceso.'});}
 function discard(){try{localStorage.removeItem(key);if(session.current)session.current.blocked=false;setState({key,offer:null,error:'',message:'Borrador descartado. Puedes continuar con esta misión.'});}catch{fail();}}
 return {visible:active,...(state.key===key?state:{}),recover,discard,complete};
}
export function DraftNotice({draft}){if(!draft.visible)return null;const button='min-h-[44px] px-3 py-2 rounded-lg border border-slate-600 text-sm font-bold';return h('div',{className:'rounded-xl bg-slate-950/60 border border-slate-700 p-3 text-sm space-y-2'},draft.offer?h(React.Fragment,null,h('p',{className:'font-bold text-indigo-200'},'Tienes una misión sin terminar'),!draft.offer.invalid&&h('p',{className:'text-slate-400'},'Guardada: '+new Date(draft.offer.at).toLocaleString('es-ES')),h('div',{className:'flex flex-wrap gap-2'},!draft.offer.invalid&&h('button',{type:'button',className:button,onClick:draft.recover},'Recuperar'),h('button',{type:'button',className:button,onClick:draft.discard},'Descartar')),h('p',{className:'text-xs text-slate-400'},'El borrador anterior se conserva hasta que elijas una opción.')):h('p',{role:'status',className:'text-slate-300'},draft.message||'Guardado automático al rellenar la misión.'),h('p',{className:'text-xs text-slate-400'},'Solo en este navegador. No se guardan el correo de acceso ni la contraseña.'),draft.error&&h('p',{role:'alert',className:'text-amber-300'},draft.error));}
