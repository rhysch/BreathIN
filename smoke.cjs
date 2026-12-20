// Run the actual standalone script with a small simulated DOM in Node 22+.
const assert=require('node:assert/strict')
class Element {
 constructor(){this.style={};this.lastElementChild={}}
 querySelectorAll(){return this.parts??=Array.from({length:5},()=>new Element())}
 add(option){this.value??=option.value}
 replaceChildren(){this.rows=[]}
 append(el){this.rows.push(el)}
 setAttribute(k,v){this[k]=v}
}
const nodes={window:{value:2}}
globalThis.document={getElementById:id=>nodes[id]??=new Element(),createElement:()=>new Element()}
globalThis.localStorage={getItem(){return "[]"},setItem(){}}
globalThis.Option=class{constructor(name,value){this.value=value}}
const html=require('node:fs').readFileSync('dist/BreathIN.html','utf8')
eval(html.split('<script>')[1].split('</script>')[0])
async function test(){
 for(let i=0;i<100&&!nodes.delta?.textContent;i++)await new Promise(r=>setTimeout(r,30))
 const go=globalThis.goPlan
 let calls=0
 globalThis.goPlan=body=>{calls++;return go(body)}
 assert.equal(nodes.result.textContent,'5 PM')
 assert.match(nodes.why.textContent,/6 PM/)
 assert.match(nodes.delta.textContent,/28.1%/)
 assert.equal(nodes.before.textContent,'89')
 assert.equal(nodes.after.textContent,'64')
 assert.equal(nodes.calendar.hidden,true)
 assert.equal(nodes.multi.hidden,true)
 const input=nodes.list.rows[0].parts[0]
 input.value='Training';input.oninput()
 assert.match(nodes.why.textContent,/Training/)
 assert.equal(calls,0)
 await nodes.window.onchange()
 assert.equal(calls,1)
 globalThis.goPlan=go
 const tick=()=>new Promise(resolve=>setTimeout(resolve,10))
 nodes.add.onclick();await tick()
 assert.equal(nodes.multi.hidden,false)
 assert.equal(nodes.before.textContent,'93')
 assert.equal(nodes.after.textContent,'76.33')
 assert.equal(nodes.list.rows.length,2)
 nodes.all.checked=true;nodes.all.onchange()
 const lock=nodes.list.rows[1].parts[3]
 lock.checked=true;lock.onchange();await tick()
 assert.doesNotMatch(nodes.why.textContent,/Training/)
 nodes.list.rows[0].parts[4].onclick();await tick()
 assert.match(nodes.why.textContent,/fixed/)
 const toggle=nodes.list.rows[0].parts[3]
 toggle.checked=false;toggle.onchange();await tick()
 assert.equal(nodes.result.textContent,'5 PM')
 const day=new Date(Date.now()+29.5*3600000).toISOString().slice(0,10)
 globalThis.fetch=async()=>({json:async()=>({hourly:{pm2_5:Array(48).fill(20),time:Array.from({length:48},(_,i)=>day+'T'+String(i%24).padStart(2,'0')+':00')}})})
 await nodes.fetchAir.onclick()
 await new Promise(r=>setTimeout(r,10))
 assert.match(nodes.score.textContent,/20.0 µg/)
 assert.equal(nodes.calendar.hidden,false)
 assert.equal(nodes.delta.textContent,'0%')
 assert.equal(nodes.before.textContent,'20')
 assert.equal(nodes.after.textContent,'20')
 let saved
 globalThis.URL.createObjectURL=b=>{saved=b;return 'blob:mock'}
 Element.prototype.click=()=>{}
 nodes.calendar.onclick()
 assert.match(await saved.text(),/DTSTART:[0-9]+T123000Z/)
 globalThis.fetch=async()=>{throw Error()}
 await nodes.fetchAir.onclick()
 await new Promise(r=>setTimeout(r,10))
 assert.match(nodes.score.textContent,/20.0 µg/)
 assert.match(nodes.notice.textContent,/last forecast/)
 nodes.city.value='Pune';nodes.city.onchange()
 await nodes.fetchAir.onclick()
 assert.equal(nodes.status.textContent,'Sample data')
 nodes.city.value='Delhi';nodes.city.onchange()
 assert.equal(nodes.status.textContent,'Forecast loaded')
 console.log('WebAssembly and simulated forecast tests passed')
}
test().catch(err=>{console.error(err.message.slice(0,300));process.exit(1)})
