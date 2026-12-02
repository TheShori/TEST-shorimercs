import React,{useState,useRef,useEffect} from 'react';
const h=React.createElement;
const money=(n,c='USD')=>new Intl.NumberFormat('es-ES',{style:'currency',currency:c}).format(n);
export function pendingRows(missions,workerId){return missions.filter(m=>m.workerId===workerId&&m.status==='Completada'&&!m.isPaidToWorker&&Number(m.workerPayUSD)>0).map(m=>({id:m.id,revision:m.r1Revision,title:m.missionTitle||'Misión',client:m.clientName||'',cents:Math.round(Number(m.workerPayUSD)*100)})).sort((a,b)=>a.id.localeCompare(b.id));}
export function reviewKey(rows){return JSON.stringify(rows.map(m=>[m.id,m.revision,m.cents]));}
export function summaryText(name,rows,settlement){return [`Liquidación registrada · ${name}`,new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(settlement.at)),...rows.map(m=>`• ${m.title} — ${m.client}: ${money(m.cents/100)}`),`Total para el merc: ${money(settlement.amountCentsUSD/100)}`,`Comisión PayPal a cargo del admin: ${money(settlement.feeCentsEUR/100,'EUR')}`,`Misiones: ${rows.length}`].join('\n');}
const button='min-h-[44px] rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-40';
export function SettlementReview({worker,missions,busy,connected,pending,onConfirm}){
 const [review,setReview]=useState(null),[paid,setPaid]=useState(null),[error,setError]=useState(''),[copy,setCopy]=useState('');
 const dialog=useRef(null),lock=useRef(false),[saving,setSaving]=useState(false);
 const current=pendingRows(missions,worker.id),changed=review&&reviewKey(review)!==reviewKey(current);
 useEffect(()=>{if(review&&!dialog.current.open)dialog.current.showModal();},[review]);
 function close(){if(saving)return;dialog.current?.close();setReview(null);setPaid(null);setError('');setCopy('');}
 async function confirm(){if(lock.current||busy||pending||!connected||changed)return;lock.current=true;setSaving(true);setError('');try{const result=await onConfirm(worker.id,{reviewed:review.map(m=>({id:m.id,revision:m.revision,cents:m.cents}))});if(!result?.settlement)throw Error('Consulta el resultado de la operación antes de repetir.');setPaid(result.settlement);}catch(e){setError(e.message||'No se ha podido confirmar. Revisa el estado de la operación.');}finally{lock.current=false;setSaving(false);}}
 const text=paid?summaryText(worker.name,review,paid):'';
 return h(React.Fragment,null,h('button',{type:'button',disabled:!current.length||busy||pending||!connected,onClick:()=>{setReview(current);setPaid(null);setError('');},className:button+' w-full bg-emerald-600 text-slate-950'},'Revisar liquidación · '+money(current.reduce((s,m)=>s+m.cents,0)/100)),
 h('dialog',{ref:dialog,onCancel:e=>{e.preventDefault();close();},className:'r1-private w-[calc(100%-24px)] max-w-lg max-h-[85dvh] overflow-y-auto rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 p-5 backdrop:bg-black/70'},review&&h('div',{className:'space-y-4'},
 h('h3',{className:'text-lg font-extrabold'},paid?'Liquidación registrada':'Revisar liquidación de '+worker.name),
 h('p',{className:'text-sm text-slate-400'},paid?'Puedes copiar el resumen del pago.':'Comprueba el pago antes de registrarlo. Este botón no transfiere dinero.'),
 h('ul',{className:'space-y-2'},...review.map(m=>h('li',{key:m.id,className:'rounded-lg bg-slate-950 p-3 text-sm break-words'},h('strong',null,m.title),h('div',{className:'text-slate-400'},m.client),h('div',{className:'font-bold text-emerald-300'},money(m.cents/100))))),
 h('p',{className:'font-bold'},'Total para '+worker.name+': '+money((paid?.amountCentsUSD??review.reduce((s,m)=>s+m.cents,0))/100)),
 h('p',{className:'text-amber-300'},'Comisión PayPal: '+money((paid?.feeCentsEUR??399)/100,'EUR')+' · una sola vez'),
 h('p',{className:'text-xs text-slate-400'},'La comisión la asumes tú; no se descuenta del importe del merc. USD y EUR se muestran por separado.'),
 !paid&&changed&&h('div',{role:'alert',className:'text-amber-300'},'Las misiones han cambiado. Revisa el resumen actualizado antes de confirmar.',h('button',{type:'button',onClick:()=>setReview(current),disabled:saving,className:button+' block bg-slate-700 mt-2'},'Actualizar resumen')),
 error&&h('p',{role:'alert',className:'text-amber-300'},error),
 paid&&h('textarea',{readOnly:true,value:text,'aria-label':'Resumen para copiar',className:'w-full min-h-[150px] bg-slate-950 rounded-xl p-3 text-sm'}),
 h('div',{className:'flex flex-wrap gap-2'},h('button',{type:'button',onClick:close,disabled:saving,className:button+' bg-slate-700'},paid?'Cerrar':'Cancelar'),paid?h('button',{type:'button',className:button+' bg-indigo-600',onClick:async()=>{try{await navigator.clipboard.writeText(text);setCopy('Resumen copiado');}catch{setCopy('Selecciona el texto del resumen para copiarlo manualmente.');}}},'Copiar resumen'):h('button',{type:'button',onClick:confirm,disabled:saving||busy||pending||!connected||changed||!current.length,className:button+' bg-emerald-600 text-slate-950'},saving?'Registrando…':'Confirmar liquidación')),
 copy&&h('p',{role:'status',className:'text-sm text-emerald-300'},copy))));
}
