export function tagDistribution(missions,tags,period){
  const selected=missions.filter(m=>period==='ALL'||m.monthYear===period);
  const groups=new Map(tags.map(t=>[t.id,{id:t.id,name:t.name,color:t.color,count:0}]));
  let multiple=false;
  for(const m of selected){
    const ids=[...new Set((Array.isArray(m.tags)?m.tags:(m.tagId?[m.tagId]:[])).filter(Boolean))];
    if(ids.length>1)multiple=true;
    if(!ids.length){if(!groups.has('__untagged'))groups.set('__untagged',{id:'__untagged',name:'Sin etiqueta',color:'#94A3B8',count:0});groups.get('__untagged').count++;}
    for(const id of ids){if(!groups.has(id))groups.set(id,{id,name:'Etiqueta eliminada',color:'#94A3B8',count:0});groups.get(id).count++;}
  }
  const items=[...groups.values()].filter(t=>t.count>0);
  const assignments=items.reduce((sum,t)=>sum+t.count,0);
  return {total:selected.length,multiple,assignments,items:items.map(t=>({...t,percentage:t.count/assignments*100}))};
}
