// Run the actual standalone script with a small simulated DOM in Node 22+.
const assert=require('node:assert/strict')
class Element {
 constructor(){this.style={};this.firstChild={}}
 get children(){return this.parts??=Array.from({length:5},()=>new Element())}
 add(option){this.value??=option.value}
 replaceChildren(){this.rows=[]}
 append(el){this.rows.push(el)}
 setAttribute(k,v){this[k]=v}
}
const nodes={window:{value:2}}
globalThis.document={getElementById:id=>nodes[id]??=new Element(),createElement:()=>new Element()}
globalThis.localStorage={getItem(){return "[]"},setItem(){}}
globalThis.Option=class{constructor(name,value){this.value=value}}
const html=require('node:fs').readFileSync('dist/BreatheTwin.html','utf8')
eval(html.split('<script>')[1].split('</script>')[0])
async function test(){
 for(let i=0;i<100&&!nodes.all?.innerHTML;i++)await new Promise(r=>setTimeout(r,30))
 const go=globalThis.goPlan
 let calls=0
 globalThis.goPlan=body=>{calls++;return go(body)}
 const input=nodes.list.rows[2].children[0]
 input.value="Running";input.oninput()
 assert.match(nodes.why.textContent,/Running/)
 assert.equal(calls,0)
 await nodes.window.onchange()
 assert.equal(calls,1)
 globalThis.goPlan=go
 console.log(nodes.one.innerHTML,nodes.why.textContent)
 assert.match(nodes.one.innerHTML,/152.5/)
 nodes.all.onclick()
 let saved;globalThis.URL.createObjectURL=b=>{saved=b;return "blob:mock"};Element.prototype.click=()=>{};nodes.calendar.onclick();assert.match(await saved.text(),/DTSTART:[0-9]+T033000Z/)
 assert.match(nodes.all.innerHTML,/23.4%/)
 assert.match(nodes.why.textContent,/09:00/)
 const day=new Date(Date.now()+29.5*3600000).toISOString().slice(0,10)
 globalThis.fetch=async()=>({json:async()=>({hourly:{pm2_5:Array(48).fill(20),time:Array.from({length:48},(_,i)=>day+'T'+String(i%24).padStart(2,'0')+':00')}})})
 await nodes.fetchAir.onclick()
 await new Promise(r=>setTimeout(r,10))
 assert.match(nodes.score.innerHTML,/^40.0 /)
 globalThis.fetch=async()=>{throw Error()}
 await nodes.fetchAir.onclick()
 await new Promise(r=>setTimeout(r,10))
 assert.match(nodes.score.innerHTML,/^40.0 /)
 assert.match(nodes.notice.textContent,/last forecast/)
 nodes.city.value='Pune';nodes.city.onchange()
 await nodes.fetchAir.onclick()
 assert.equal(nodes.status.textContent,'Illustrative data')
 nodes.city.value='Delhi';nodes.city.onchange()
 assert.equal(nodes.status.textContent,'Forecast loaded')
 console.log('WebAssembly and simulated forecast tests passed')
}
test().catch(err=>{console.error(err.message.slice(0,300));process.exit(1)})
