const $=id=>document.getElementById(id)
const cities={Delhi:[28.61,77.21],Mumbai:[19.08,72.88],Bengaluru:[12.97,77.59],Kolkata:[22.57,88.36],Pune:[18.52,73.86]}
for(const c in cities)$('city').add(new Option(c,c))
const sample=[76,72,68,65,72,84,97,119,134,101,76,54,43,39,36,42,51,64,89,108,116,103,92,84]
let air=sample,items=saved()||[{name:'Evening walk',start:36,len:2}]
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
let pending
async function solve(signal){
 const body=JSON.stringify({Items:items.map(({start,len,lock})=>({start,len,lock:!!lock})),Air:air,Window:+$('window').value})
 if(offline)return JSON.parse(globalThis.goPlan(body))
 const response=await fetch('/compare',{signal,method:'POST',headers:{'Content-Type':'application/json'},body})
 if(!response.ok)throw Error()
 return response.json()
}
$('all').onchange=()=>{choice=$('all').checked?2:1;show()}
$('retry').onclick=()=>draw()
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
 $('retry').hidden=true
 $('result').textContent='Checking…'
 for(const id of ['why','delta','reason','score','chart'])$(id).textContent=''
 try{
 const result=await solve(pending.signal)
 if(request!==version)return
 if(!Array.isArray(result)||result.length!==3)throw Error()
 plans=result;show()
 $('calendar').disabled=false
 }catch{
 if(request!==version)return
 plans=[]
 $('result').textContent='No result yet'
 $('why').textContent='We couldn’t compare those times. Please try again.'
 $('retry').hidden=false
 }finally{
 clearTimeout(timer)
 if(request===version)$('compare').setAttribute('aria-busy','false')
 }
}
const time=n=>String(Math.floor(n/2)).padStart(2,'0')+(n%2?':30':':00')
const clock=n=>{
 const h=Math.floor(n/2)%24
 return (h%12||12)+(n%2?':30':'')+(h<12?' AM':' PM')
}
const duration=n=>n%2?n*30+' min':n===2?'1 hour':n/2+' hours'
function show(){
 if(!plans.length)return
 const plan=plans[choice]
 const schedule=items.map((a,i)=>({...a,start:plan.Starts[i]}))
 $('score').textContent='Estimated outdoor exposure for your plan: '+plan.Before.toFixed(1)+' µg·h/m³. Suggested plan: '+plan.After.toFixed(1)+' µg·h/m³.'
 explain()
 const peak=Math.max(1,...air)
 const occupied=new Set()
 for(const a of schedule)for(let slot=a.start;slot<a.start+a.len;slot++)occupied.add(slot)
 $('chart').innerHTML=air.map((v,i)=>'<div class="bar" title="'+time(i*2)+' · '+v+' µg/m³" style="height:'+100*v/peak+'%"><span>'+Math.round(v)+'</span>'+[0,1].map(k=>occupied.has(2*i+k)?'<i style="left:'+50*k+'%"></i>':'').join('')+(i%3?'':'<em>'+time(i*2)+'</em>')+'</div>').join('')

}
function highlight(value){
 const number=document.createElement('strong')
 number.textContent=value
 return number
}
function explain(){
 if(!plans.length)return
 const plan=plans[choice]
 const moved=items.flatMap((a,i)=>a.start===plan.Starts[i]?[]:[{...a,to:plan.Starts[i]}])
 $('reason').textContent=''
 const title=a=>a.name.trim()||'Outdoor activity'
 const percent=plan.Before?100*(1-plan.After/plan.Before):0
 const reduction=percent<0.05?'Under 0.1%':percent.toFixed(1)+'%'
 if(!moved.length){
  $('result').textContent=items.length===1?clock(items[0].start):'Keep your times'
  $('why').textContent=items.every(a=>a.lock)?'All start times are fixed. Uncheck a fixed time to try alternatives.':'We found no lower pollution exposure within your time limit.'
  $('delta').textContent=items.length===1?title(items[0])+' · '+duration(items[0].len):'Your schedule stays the same.'
  return
 }
 const a=moved[0]
 $('result').textContent=moved.length===1?clock(a.to):moved.length+' changes'
 $('why').textContent=moved.length===1?
  title(a)+' · '+duration(a.len)+'\nStart at '+clock(a.to)+' instead of '+clock(a.start)+'.':
  moved.map(m=>title(m)+'   '+clock(m.start)+' → '+clock(m.to)).join('\n')
 if(moved.length===1){
  const mean=start=>Array.from({length:a.len},(_,i)=>air[Math.floor((start+i)/2)]).reduce((u,v)=>u+v,0)/a.len
  const fmt=start=>Number(mean(start).toFixed(2))
  if(fmt(a.start)>fmt(a.to))$('reason').replaceChildren(
   'Average fine particle levels fall from ',highlight(fmt(a.start)),' to ',highlight(fmt(a.to)+' µg/m³'),
   ' during '+(items.length===1?'this activity':title(a))+'.'
  )
 }
 $('delta').replaceChildren(highlight(reduction),' less estimated pollution exposure '+(items.length>1?'across your outdoor plans.':'during this activity.'))
}
function render(){
 $('list').replaceChildren()
 const multiple=items.length>1
 $('multi').hidden=!multiple
 if(!multiple){choice=1;$('all').checked=false}
 items.forEach((a,i)=>{
 const el=document.createElement('div')
 el.className='item'
 el.innerHTML='<label>Activity<input type="text" maxlength="45" placeholder="e.g. Morning walk"></label><label>Usual start<select></select></label><label>Duration<select></select></label><div class="row"><label><input type="checkbox"> Keep this time fixed</label><button>Remove</button></div>'
 const [name,start,len,lock,remove]=el.querySelectorAll('input,select,button')
 el.lastElementChild.hidden=!multiple&&!a.lock
 remove.hidden=!multiple
 name.value=a.name
 name.oninput=()=>{a.name=name.value;persist();explain()}
 for(let n=0;n<48;n++)start.add(new Option(clock(n),n))
 for(let n=1;n<=48;n++)len.add(new Option(duration(n),n))
 start.value=a.start;len.value=a.len;lock.checked=!!a.lock
 lock.onchange=()=>{a.lock=lock.checked;draw()}
 start.onchange=len.onchange=()=>{
  const next=items.map(x=>x===a?{...a,start:+start.value,len:+len.value}:x).sort((x,y)=>x.start-y.start)
  if(!valid(next)){
   start.value=a.start;len.value=a.len
   $('formError').textContent='Choose a time that ends by midnight and doesn’t overlap another activity.'
   return
  }
  items=next;render()
 }
 remove.onclick=()=>{items.splice(i,1);render()}
 $('list').append(el)
 })
 $('formError').textContent=''
 draw()
}
$('add').onclick=()=>{
 for(let n=0;n<48;n++){
 const next=[...items,{name:'Outdoor activity',start:(18+n)%48,len:1}].sort((a,b)=>a.start-b.start)
 if(valid(next)){items=next;render();return}
 }
 $('formError').textContent='No free time left.'
}
const tomorrowIST=()=>new Date(Date.now()+29.5*3600000).toISOString().slice(0,10)
const forecasts=new Map()
function cached(){
 const entry=forecasts.get($('city').value)
 return entry&&entry.day===tomorrowIST()&&Date.now()-entry.at<1800000?entry:null
}
function mode(values,day,initial=false){
 air=values
 planDay=day||tomorrowIST()
 const live=air!==sample
 $('context').textContent=live?$('city').value+' · '+day+' IST':'Sample suggestion'
 $('exportInfo').textContent=live?'All activities · '+day+' IST':'Choose “Check tomorrow’s air” to use the forecast and save your plan.'
 $('calendar').hidden=!live
 $('status').setAttribute('data-live',String(live))
 $('status').textContent=live?'Forecast loaded':'Sample data'
 $('date').textContent=live?$('city').value+' · '+day+' IST':'Fictional winter day · All times in IST'
 $('fetchAir').textContent=live?'Refresh forecast':'Check tomorrow’s air'
 if(!initial)draw()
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
mode(sample,null,true)
render()

// Use UTC timestamps so a calendar app can convert IST without a VTIMEZONE block.
function calendar(day,stamp){
 const utc=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const slot=n=>utc(new Date(Date.parse(day+'T00:00:00+05:30')+n*1800000))
 const escape=s=>s.replace(/[\r\n]/g,' ').replace(/[\\,;]/g,'\\$&')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BreathIN//Planner//EN']
 items.forEach((a,i)=>{
 const start=plans[choice].Starts[i]
 lines.push('BEGIN:VEVENT','UID:'+day+'-'+i+'@breathin.local','DTSTAMP:'+utc(stamp),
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
 if(!plans.length||air===sample)return
 const url=URL.createObjectURL(new Blob([calendar(planDay,new Date())],{type:'text/calendar'}))
 const a=document.createElement('a')
 a.href=url;a.download='BreathIN-'+planDay+'.ics';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),10000)
}
