const $=id=>document.getElementById(id)
const cities={Delhi:[28.61,77.21],Mumbai:[19.08,72.88],Bengaluru:[12.97,77.59],Kolkata:[22.57,88.36],Pune:[18.52,73.86]}
for(const c in cities)$('city').add(new Option(c,c))
const sample=[76,72,68,65,72,84,97,119,134,101,76,54,43,39,36,42,51,64,89,108,116,103,92,84]
let air=sample,items=saved()||[
{name:'Morning commute',start:16,len:1},{name:'Lunch walk',start:25,len:1,lock:true},{name:'Evening practice',start:36,len:2}]
function saved(){
 try{
 const data=JSON.parse(localStorage.getItem('btGo'))
 if(Array.isArray(data)&&data.length&&valid(data)&&data.every(a=>typeof a.name==='string'))return data
 }catch{}
 return null
}
function persist(){try{localStorage.setItem('btGo',JSON.stringify(items))}catch{}}
function valid(rows){
 let end=0
 return rows.every(a=>{const ok=Number.isInteger(a.start)&&Number.isInteger(a.len)&&a.len>0&&a.start>=end;end=a.start+a.len;return ok&&end<=48})
}
let planDay,choice=1,version=0,plans=[]
const offline=typeof globalThis.goPlan==='function'
$('engine').textContent=offline?'Go · WebAssembly · Schedule calculated on this device':'Go · HTTP planner · Activity names stay on this device'
let pending
async function solve(signal){
 const body=JSON.stringify({Items:items.map(({start,len,lock})=>({start,len,lock:!!lock})),Air:air,Window:+$('window').value})
 if(offline)return JSON.parse(globalThis.goPlan(body))
 const response=await fetch('/compare',{signal,method:'POST',headers:{'Content-Type':'application/json'},body})
 if(!response.ok)throw Error()
 return response.json()
}
const cards=['base','one','all']
cards.forEach((id,i)=>$(id).onclick=()=>{choice=i;show()})
$('window').onchange=()=>draw()
async function draw(){
 const request=++version
 persist()
 pending?.abort()
 pending=new AbortController()
 const timer=setTimeout(()=>pending.abort(),12000)
 plans=[]
 $('calendar').disabled=true
 $('compare').setAttribute('aria-busy','true')
 $('why').textContent='Comparing schedules…'
 try{
 const result=await solve(pending.signal)
 if(request!==version)return
 if(!Array.isArray(result)||result.length!==3)throw Error()
 plans=result;show()
 $('calendar').disabled=false
 }catch{
 if(request!==version)return
 plans=[]
 $('why').textContent='Planner unavailable. Use Compare plans to retry.'
 $('score').textContent='—'
 for(const id of ['delta','changes','chart'])$(id).textContent=''
 }finally{
 clearTimeout(timer)
 if(request===version)$('compare').setAttribute('aria-busy','false')
 }
}
const time=n=>String(Math.floor(n/2)).padStart(2,'0')+(n%2?':30':':00')
// Layered contour lines fade from violet to cyan across the exposure panel.
let wave='<defs><linearGradient id="spectrum"><stop stop-color="#805bff"/><stop offset=".44" stop-color="#cb91ff"/><stop offset=".76" stop-color="#739dff"/><stop offset="1" stop-color="#4efaff"/></linearGradient></defs>'
for(let j=0;j<40;j++){
 const t=j/39
 wave+='<path stroke="url(#spectrum)" opacity="'+(.78-.56*t)+'" fill="none" d="M0 '+(150+50*t)+' C175 '+(180-240*t)+' 192 '+(-100+330*t)+' 345 '+(96+60*t)+' S508 '+(202-265*t)+' 620 '+(28+126*t)+'"/>'
}
$('wave').innerHTML=wave
function show(){
 if(!plans.length)return
 const plan=plans[choice],value=plan.After,before=plan.Before
 const schedule=items.map((a,i)=>({...a,start:plan.Starts[i]}))
 const change=p=>before?Math.max(0,100*(1-p.After/before)).toFixed(1):'0.0'
 cards.forEach((id,i)=>{
 const p=plans[i]
 $(id).setAttribute('aria-pressed',String(choice===i))
 $(id).innerHTML=['Original','One change','Flexible'][i]+'<strong>'+p.After.toFixed(1)+'</strong><small>'+(i?change(p)+'% lower':'µg·h/m³')+'</small>'
 })
 $('score').innerHTML=value.toFixed(1)+' <span>µg·h/m³</span>'
 $('delta').textContent=plan.Moved?change(plan)+'% lower · '+plan.Moved+' moved · '+plan.Minutes+' min total shift':'Original routine · '+items.reduce((s,a)=>s+a.len/2,0)+' hours outdoors'
 explain()
 const peak=Math.max(1,...air)
 const occupied=new Set()
 for(const a of schedule)for(let slot=a.start;slot<a.start+a.len;slot++)occupied.add(slot)
 $('chart').innerHTML=air.map((v,i)=>'<div class="bar" title="'+time(i*2)+' · '+v+' µg/m³" style="height:'+100*v/peak+'%"><span>'+Math.round(v)+'</span>'+[0,1].map(k=>occupied.has(2*i+k)?'<i style="left:'+50*k+'%"></i>':'').join('')+(i%3?'':'<em>'+time(i*2)+'</em>')+'</div>').join('')

}
function explain(){
 if(!plans.length)return
 const schedule=items.map((a,i)=>({...a,start:plans[choice].Starts[i]}))
 const avg=a=>Array.from({length:a.len},(_,i)=>air[Math.floor((a.start+i)/2)]).reduce((x,y)=>x+y)/a.len
 const changes=schedule.flatMap((a,i)=>{
 const prev=items[i]
 return a.start===prev.start?[]:[a.name+'   '+time(prev.start)+' → '+time(a.start)+'   ·   average PM2.5 '+avg(prev).toFixed(1)+' → '+avg(a).toFixed(1)+' µg/m³']
 })
 $('changes').textContent=choice===0?'Your unmodified day':choice===1?'At most one activity moves':'All unlocked activities can move'
 $('why').textContent=changes.join('\n')||(choice?'No improvement within these limits. Keep your routine.':'Choose One change or Flexible to compare your options.')
}
function render(update=true){
 $('list').replaceChildren()
 items.forEach((a,i)=>{
 const el=document.createElement('div');el.className='item'
 el.innerHTML='<input type=text maxlength=45 aria-label="Activity"><select aria-label="Start time"></select><select aria-label="Duration"></select><label><input type=checkbox> Lock</label><button aria-label="Remove activity">×</button>'
 const [name,start,len,label,remove]=el.children
 name.value=a.name;name.oninput=()=>{a.name=name.value;persist();explain()}
 for(let n=0;n<48;n++)start.add(new Option(time(n),n))
 for(let n=1;n<=48;n++)len.add(new Option(n*30+' min',n))
 start.value=a.start;len.value=a.len;label.firstChild.checked=!!a.lock
 start.onchange=len.onchange=label.firstChild.onchange=()=>{
 const next=items.map(x=>x===a?{...a,start:+start.value,len:+len.value,lock:label.firstChild.checked}:x).sort((x,y)=>x.start-y.start)
 if(valid(next)){items=next;$('notice').textContent=''}
 else {
 start.value=a.start;len.value=a.len
 $('formError').textContent='Activities must fit within one day without overlapping.'
 return
 }
 $('formError').textContent=''
 render()
 }
 remove.disabled=items.length===1
 remove.onclick=()=>{$('formError').textContent='';$('notice').textContent='';items.splice(i,1);render()}
 $('list').append(el)
 })
 if(update)draw()
}
$('add').onclick=()=>{
 for(let n=0;n<48;n++){
 const next=[...items,{name:'Outdoor activity',start:(18+n)%48,len:1}].sort((a,b)=>a.start-b.start)
 if(valid(next)){items=next;$('formError').textContent='';$('notice').textContent='';render();return}
 }
 $('formError').textContent='No free time left.'
}
$('plan').onclick=()=>{if(!plans.length)draw();$('compare').scrollIntoView({behavior:'smooth'})}
const tomorrowIST=()=>new Date(Date.now()+29.5*3600000).toISOString().slice(0,10)
const forecasts=new Map()
function cached(){
 const entry=forecasts.get($('city').value)
 return entry&&entry.day===tomorrowIST()&&Date.now()-entry.at<1800000?entry:null
}
function mode(values,day){
 air=values
 planDay=day||tomorrowIST()
 document.getElementById("exportInfo").textContent=(day?'Selected plan':'Sample events')+' · '+planDay+' IST'
 $('status').setAttribute('data-live',String(air!==sample))
 $('status').textContent=air===sample?'Illustrative data':'Forecast loaded'
 $('date').textContent=(day||'Fictional winter day · same sample for all cities')+' · India Standard Time'
 $('fetchAir').textContent=day?'Refresh forecast':'Load tomorrow’s forecast'
 draw()
}
$('city').onchange=()=>{
 $('notice').textContent=''
 const entry=cached()
 if(entry)mode(entry.values,entry.day)
 else mode(sample)
}
$('fetchAir').onclick=async()=>{
 $('fetchAir').disabled=$('city').disabled=true
 $('notice').textContent='Loading forecast…'
 const [lat,lon]=cities[$('city').value]
 try{
 const r=await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&hourly=pm2_5&timezone=Asia%2FKolkata&forecast_days=2',{signal:AbortSignal.timeout(9000)})
 const {hourly}=await r.json(),values=hourly.pm2_5.slice(24,48)
 const tomorrow=tomorrowIST()
 if(!values.every((_,i)=>hourly.time[24+i]===tomorrow+'T'+time(i*2)))throw Error()
 if(values.length!==24||!values.every(v=>Number.isFinite(v)&&v>=0&&v<=100000))throw Error()
 forecasts.set($('city').value,{values,day:tomorrow,at:Date.now()})
 mode(values,tomorrow);$('notice').textContent=''
 }catch{
 const entry=cached()
 if(entry){mode(entry.values,entry.day);$('notice').textContent='Refresh failed. Using the last forecast loaded within 30 minutes.'}
 else{mode(sample);$('notice').textContent='Forecast unavailable. Showing fictional sample data.'}
 }
 finally{$('fetchAir').disabled=$('city').disabled=false}
}
render(false)
mode(sample)

// Use UTC timestamps so a calendar app can convert IST without a VTIMEZONE block.
function calendar(day,stamp){
 const utc=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const slot=n=>utc(new Date(Date.parse(day+'T00:00:00+05:30')+n*1800000))
 const escape=s=>s.replace(/[\r\n]/g,' ').replace(/[\\,;]/g,'\\$&')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BreatheTwin//Planner//EN']
 items.forEach((a,i)=>{
 const start=plans[choice].Starts[i]
 lines.push('BEGIN:VEVENT','UID:'+day+'-'+i+'@breathetwin.local','DTSTAMP:'+utc(stamp),
 'DTSTART:'+slot(start),'DTEND:'+slot(start+a.len),
 'SUMMARY:'+(air===sample?'[Sample] ':'')+escape(a.name),'END:VEVENT')
 })
 lines.push('END:VCALENDAR')
 return lines.map(line=>{
 let out='',size=0
 for(const c of line){
 const bytes=new TextEncoder().encode(c).length
 if(size+bytes>75){out+='\r\n ';size=1}
 out+=c;size+=bytes
 }
 return out
 }).join('\r\n')+'\r\n'
}
$('calendar').onclick=()=>{
 if(!plans.length)return
 const url=URL.createObjectURL(new Blob([calendar(planDay,new Date())],{type:'text/calendar'}))
 const a=document.createElement('a')
 a.href=url;a.download='BreatheTwin-'+planDay+'.ics';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),10000)
}
