
const MONTHS=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function madrid(now){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));const get=t=>p.find(x=>x.type===t).value;return `${get('year')}-${get('month')}-${get('day')}`;}
function monthKey(label){if(typeof label!=='string')return null;if(/^\d{4}-(0[1-9]|1[0-2])$/.test(label))return label;const m=/^(\S+) (\d{4})$/.exec(label.trim().toLowerCase());const n=m?MONTHS.indexOf(m[1]):-1;return n<0?null:`${m[2]}-${String(n+1).padStart(2,'0')}`;}
function next(m){const [y,n]=m.split('-').map(Number);return n===12?`${y+1}-01`:`${y}-${String(n+1).padStart(2,'0')}`;}
function evolve(previous,now,quote=null,error=null){const today=madrid(now),month=today.slice(0,7);const s=previous?structuredClone(previous):{version:'fx-v44',activationMonth:month,currentMonth:month,months:{},lastGood:{rate:.92,source:'legacy',date:null},lastCheck:null,error:null};
 if(month<s.currentMonth)throw Error('CLOCK_BACKWARDS');
 let cursor=s.currentMonth;for(let i=0;cursor<=month;i++,cursor=next(cursor)){if(i>240)throw Error('CLOCK_RANGE');if(!s.months[cursor])s.months[cursor]={...s.lastGood,closed:false};if(cursor<month)s.months[cursor].closed=true;}
 s.currentMonth=month;
 if(quote){if(!/^\d{4}-\d{2}-\d{2}$/.test(quote.date)||quote.date>today||!Number.isFinite(quote.rate)||quote.rate<=0||quote.rate>100)throw Error('QUOTE_INVALID');
  if(!s.lastGood.date||quote.date>=s.lastGood.date){s.lastGood={rate:quote.rate,date:quote.date,source:'ECB'};s.months[month]={...s.lastGood,closed:false};}
  s.lastCheck=now;s.error=null;
 }else if(error){s.lastCheck=now;s.error='ECB_UNAVAILABLE';}
 return s;
}
function rateFor(state,label){const k=monthKey(label);if(!state||!k)return NaN;if(k<state.activationMonth)return .92;return state.months[k]?.rate??state.lastGood.rate;}
function parseECB(xml,now){if(typeof xml!=='string'||xml.length>200000||!xml.includes('gesmes:Envelope'))throw Error('ECB_FORMAT');const dates=[...xml.matchAll(/<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]/g)],usd=[...xml.matchAll(/<Cube\s+currency=['"]USD['"]\s+rate=['"]([0-9.]+)['"]/g)];if(dates.length!==1||usd.length!==1)throw Error('ECB_FORMAT');const date=dates[0][1],value=Number(usd[0][1]);if(!Number.isFinite(value)||value<.01||value>100||date>madrid(now)||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('ECB_VALUE');return{date,rate:1/value};}
export {madrid,monthKey,rateFor};
