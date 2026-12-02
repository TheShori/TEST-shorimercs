import React,{useEffect,useState} from 'react';
const h=React.createElement,URL='https://najovisunas.synology.me:18443/api/r1/whatsapp-status';
export function describeWA(view,enabled=true){
 if(!view||view.status==='checking')return {title:'WhatsApp · comprobando conexión',text:'Consultando el estado del bot en el NAS.',tone:'neutral'};
 if(view.status==='missing')return {title:'WhatsApp · protección pendiente de instalar',text:'Instala la protección en el NAS para comprobar la conexión real.',tone:'warning'};
 if(view.status==='unknown')return {title:'WhatsApp · conexión sin comprobar',text:'No se puede consultar el NAS. No podemos confirmar que los avisos estén saliendo.',tone:'warning'};
 if(view.status==='connected')return {title:enabled?'WhatsApp conectado':'WhatsApp conectado · avisos desactivados',text:enabled?'Conexión comprobada. La entrega de cada aviso se confirma en el historial.':'La conexión está disponible, pero los avisos automáticos están desactivados.',tone:enabled?'ok':'warning'};
 const extra={needs_link:'La sesión necesita revisión y puede requerir volver a vincular el iPhone.',checking_version:'Comprobando una versión de conexión compatible.',trying_version:'Probando una nueva versión de conexión.',rolled_back:'La nueva versión no conectó. Se ha recuperado la anterior.',needs_review:'La recuperación automática no ha resuelto el fallo. Revisa el diagnóstico.',storage_error:'No se ha podido guardar el estado de recuperación. Revisa el NAS.'};
 return {title:'WhatsApp desconectado · los avisos no están saliendo',text:extra[view.recovery]||'El NAS está intentando recuperar la conexión.',tone:'error'};
}
export function useWAStatus(authUser,admin){
 const [view,setView]=useState(null);
 useEffect(()=>{
  setView(null);if(!admin||!authUser)return;
  let active=true,busy=false,controller=null,last=0;
  async function check(){
   if(!active)return;
   if(document.visibilityState==='hidden'){if(last&&Date.now()-last>70000)setView({status:'unknown',owner:authUser});return;}
   if(busy)return;busy=true;controller=new AbortController();const signal=controller.signal;
   const timeout=setTimeout(()=>{controller?.abort();if(active)setView({status:'unknown',owner:authUser});},10000);
   try{const token=await authUser.getIdToken();if(!active||signal.aborted)return;
    const r=await fetch(URL,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}',signal,cache:'no-store'});
    if(r.status===404){if(active)setView({status:'missing',owner:authUser});return;}
    if(!r.ok)throw Error('HTTP');const d=await r.json();if(d.version!=='wa-protection-v42'||!['connected','disconnected'].includes(d.status))throw Error('DATA');
    if(active){last=Date.now();setView({...d,owner:authUser,receivedAt:last});}
   }catch{if(active)setView({status:'unknown',owner:authUser});}finally{clearTimeout(timeout);busy=false;}
  }
  check();const timer=setInterval(check,30000);document.addEventListener('visibilitychange',check);window.addEventListener('online',check);
  return()=>{active=false;controller?.abort();clearInterval(timer);document.removeEventListener('visibilitychange',check);window.removeEventListener('online',check);};
 },[authUser,admin]);
 return view?.owner===authUser?view:null;
}
export function WAConnectionBanner({view,enabled}){
 const d=describeWA(view,enabled),colors={neutral:'#94a3b8',warning:'#fbbf24',ok:'#34d399',error:'#fb7185'};
 return h('section',{role:d.tone==='error'?'alert':'status','aria-live':'polite',style:{padding:'12px 16px',border:'1px solid '+colors[d.tone],borderRadius:14,background:'#0f172a',minWidth:0,overflowWrap:'anywhere'}},
 h('strong',{style:{color:colors[d.tone],fontSize:14}},d.title),
 h('p',{style:{fontSize:13,color:'#cbd5e1',margin:'4px 0 0'}},d.text),
 view?.status==='disconnected'&&h('p',{style:{fontSize:12,color:'#cbd5e1',margin:'4px 0 0'}},'Los avisos fallidos no se reenvían automáticamente.'),
 view?.lastConnectedAt&&view.status==='disconnected'&&h('small',{style:{color:'#94a3b8'}},'Última conexión: '+new Date(view.lastConnectedAt).toLocaleString('es-ES')));
}
