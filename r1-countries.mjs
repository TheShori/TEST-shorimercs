import React,{useState,useEffect,useRef,useId} from 'react';
import {countryInfo,searchCountries} from './r1-countries-data.mjs?v=32';
export {countryInfo} from './r1-countries-data.mjs?v=32';
const h=React.createElement;
const flags=new URL('./r1-country-flags.png',import.meta.url).href;
export function CountryFlag({code}){
 const c=countryInfo(code);
 return c.index<0?h('span',{'aria-label':'Sin país asignado',role:'img'},'🌐'):h('span',{role:'img','aria-label':'Bandera de '+c.name,style:{display:'inline-block',flexShrink:0,width:32,height:24,borderRadius:3,backgroundImage:`url("${flags}")`,backgroundSize:'512px 384px',backgroundPosition:`-${c.index%16*32}px -${Math.floor(c.index/16)*24}px`}});
}
export function CountryPicker({value='',onChange,required=false,disabled=false}){
 const [query,setQuery]=useState(countryInfo(value).index<0?'':countryInfo(value).name),[open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const ref=useRef(null),typing=useRef(false),id=useId();
 useEffect(()=>{if(!value&&typing.current){typing.current=false;return;}typing.current=false;setQuery(countryInfo(value).index<0?'':countryInfo(value).name);},[value]);
 const choices=searchCountries(query);
 useEffect(()=>{ref.current?.setCustomValidity(query.trim()&&!value?'Selecciona un país de la lista.':'');},[query,value]);
 const select=c=>{onChange(c.code);setQuery(c.name);setOpen(false);setActive(-1);ref.current?.focus();};
 function keyDown(e){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setOpen(true);setActive(i=>e.key==='ArrowDown'?Math.min(i+1,choices.length-1):Math.max(i-1,0));}
  else if(e.key==='Enter'&&open&&active>=0&&choices[active]){e.preventDefault();select(choices[active]);}
  else if(e.key==='Escape'){e.preventDefault();setOpen(false);setActive(-1);}
 }
 useEffect(()=>{if(open&&active>=0)document.getElementById(id+'-'+active)?.scrollIntoView({block:'nearest'});},[open,active,id]);
 return h('div',{style:{position:'relative',minWidth:0},onBlur:e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}},
  h('label',{htmlFor:id,className:'block font-bold text-slate-300 mb-1'},'País del cliente'+(required?' *':'')),
  h('div',{style:{display:'flex',gap:10,alignItems:'center',minWidth:0}},h(CountryFlag,{code:value}),
   h('input',{ref,id,role:'combobox','aria-autocomplete':'list','aria-expanded':open,'aria-controls':id+'-list','aria-activedescendant':open&&active>=0?id+'-'+active:undefined,autoComplete:'off',required,disabled,value:query,placeholder:'Escribe un país, por ejemplo Esp',className:'bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white',style:{minWidth:0,width:'100%',fontSize:16},onFocus:()=>{setOpen(true);setActive(-1);},onKeyDown:keyDown,onChange:e=>{const q=e.target.value;typing.current=true;onChange('');setQuery(q);setOpen(true);setActive(-1);}})),
  open&&!disabled?h('ul',{id:id+'-list',role:'listbox','aria-label':'Países',className:'bg-slate-950 border border-slate-700 rounded-xl shadow-xl',style:{position:'absolute',top:'100%',left:0,right:0,zIndex:60,maxHeight:240,overflowY:'auto',marginTop:4,listStyle:'none',padding:0}},
   choices.length?choices.map((c,i)=>h('li',{id:id+'-'+i,key:c.code,role:'option','aria-selected':active===i,onMouseDown:e=>e.preventDefault(),onClick:()=>select(c),style:{display:'flex',gap:10,alignItems:'center',padding:'10px 12px',minHeight:44,cursor:'pointer',background:active===i?'#312e81':undefined}},h(CountryFlag,{code:c.code}),c.name)):h('li',{role:'presentation',style:{padding:12}},'No hay países que empiecen así.')):null,
  disabled?h('p',{className:'text-xs text-slate-400 mt-1'},'Disponible tras actualizar el servicio de TEST.'):h('p',{className:'text-xs text-slate-400 mt-1'},'Selecciona el país de la lista; no se deduce del teléfono.'));
}
