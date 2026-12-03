import React,{useMemo,useState} from 'react';
import {tagDistribution} from './r1-tag-charts-core.mjs?v=63';
const h=React.createElement;
const presets={indigo:'#6366F1',emerald:'#10B981',amber:'#F59E0B',rose:'#F43F5E',purple:'#A855F7',cyan:'#06B6D4'};
const color=v=>presets[v]||(/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(v||'')?v:'#6366F1');
const pct=n=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(n)+' %';
const point=(angle,r=132)=>[160+Math.cos(angle)*r,160+Math.sin(angle)*r];
export function TagCharts({missions,tags,period}){
 const data=useMemo(()=>tagDistribution(missions,tags,period),[missions,tags,period]);
 const [selection,setSelection]=useState(null);
 const current=data.items.find(t=>t.id===selection?.id&&selection.period===period);
 let angle=-Math.PI/2;
 const slices=data.items.map(t=>{const start=angle;angle+=t.percentage/100*Math.PI*2;return {...t,start,end:angle,mid:(start+angle)/2};});
 const pick=t=>setSelection({id:t.id,period});
 return h('section',{className:'r1-tag-pie bg-slate-900 border border-slate-800 rounded-2xl p-5','aria-label':'Contrataciones por etiqueta'},
 h('style',null,`.r1-tag-pie .pie-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:center;margin-top:16px}.r1-tag-pie svg{display:block;width:100%;max-width:380px;margin:auto;overflow:visible}.r1-tag-pie .pie-slice{cursor:pointer;outline:none}.r1-tag-pie .pie-slice:focus-visible{stroke:#fff;stroke-width:5}.r1-tag-pie .pie-legend{display:grid;gap:6px;min-width:0}.r1-tag-pie .pie-legend button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:10px;border:1px solid transparent;border-radius:10px;color:#e2e8f0;background:transparent;text-align:left;font-size:14px}.r1-tag-pie .pie-legend button[aria-pressed=true]{border-color:#718399;background:#182638}.r1-tag-pie .pie-legend button:focus-visible{outline:2px solid #73ead3}.r1-tag-pie .pie-detail{margin-top:16px;padding:16px;background:#0a1322;border-radius:12px;min-height:72px;color:#94a3b8;font-size:14px}.r1-tag-pie .pie-detail strong{color:#fff;font-size:18px}.r1-tag-pie .pie-note{color:#94a3b8;font-size:12px;margin-top:12px}@media(max-width:640px){.r1-tag-pie .pie-layout{grid-template-columns:minmax(0,1fr);gap:12px}.r1-tag-pie svg{max-width:310px}}`),
 h('div',{style:{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}},h('h3',{className:'font-extrabold text-white text-base'},'Contrataciones por etiqueta'),h('span',{style:{color:'#94a3b8',fontSize:14}},`${data.total} ${data.total===1?'misión':'misiones'} · ${period==='ALL'?'Histórico global':period}`)),
 !data.total?h('p',{style:{color:'#94a3b8',padding:'24px 0'}},'No hay misiones contratadas en este periodo.'):
 h(React.Fragment,null,h('div',{className:'pie-layout'},
 h('svg',{viewBox:'0 0 320 320',role:'group','aria-label':'Gráfico circular de etiquetas'},slices.map(t=>{
 const a=point(t.start),b=point(t.end),label=point(t.mid,88);
 const props={className:'pie-slice',fill:color(t.color),stroke:current?.id===t.id?'#fff':'#0f172a',strokeWidth:current?.id===t.id?4:2,role:'button',tabIndex:0,'aria-pressed':current?.id===t.id,'aria-label':`${t.name}: ${pct(t.percentage)}, ${t.count} misiones`,onClick:()=>pick(t),onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(t);}}};
 return h('g',{key:t.id},data.items.length===1?h('circle',{...props,cx:160,cy:160,r:132}):h('path',{...props,d:`M160 160 L${a[0]} ${a[1]} A132 132 0 ${t.percentage>50?1:0} 1 ${b[0]} ${b[1]} Z`}),t.percentage>=5&&h('text',{x:data.items.length===1?160:label[0],y:data.items.length===1?160:label[1],textAnchor:'middle',dominantBaseline:'central',fill:'#fff',stroke:'#0b1220',strokeWidth:3,paintOrder:'stroke',fontSize:14,fontWeight:800,pointerEvents:'none','aria-hidden':true},pct(t.percentage)));
 })),
 h('div',{className:'pie-legend'},slices.map(t=>h('button',{key:t.id,type:'button','aria-pressed':current?.id===t.id,onClick:()=>pick(t)},h('span',{'aria-hidden':true,style:{width:12,height:12,borderRadius:3,background:color(t.color),flexShrink:0,border:'1px solid #64748b'}}),h('span',{style:{flex:1,minWidth:0,overflowWrap:'anywhere'}},t.name),h('b',{style:{whiteSpace:'nowrap'}},pct(t.percentage)))))),
 h('div',{className:'pie-detail','aria-live':'polite'},current?h(React.Fragment,null,h('span',{style:{display:'block',marginBottom:4}},current.name),h('strong',null,`${current.count} ${current.count===1?'misión contratada':'misiones contratadas'}`),h('span',null,` · ${pct(current.percentage)}`)):'Pulsa un quesito para ver cuántas misiones tiene.'),
 data.multiple&&h('p',{className:'pie-note'},'Porcentajes sobre las contrataciones por etiqueta. Las misiones con varias etiquetas cuentan en cada una.')));
}
