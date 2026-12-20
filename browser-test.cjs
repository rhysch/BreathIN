// Node 22+ and Chrome headless shell. Pass the executable as argument 1.
const {spawn}=require('node:child_process'),assert=require('node:assert/strict')
const child=spawn(process.argv[2],['--remote-debugging-pipe','--disable-gpu','--no-first-run',...process.argv.slice(3)],{stdio:['ignore','ignore','inherit','pipe','pipe']})
child.stdio[4].on('error',err=>{if(!child.killed){console.error(err.message);process.exit(1)}})
child.on('exit',()=>{if(!child.killed)process.exit(1)})
let buffer='',id=0,sessionId
const tasks=new Map(),errors=[]
child.stdio[4].setEncoding('utf8').on('data',chunk=>{
 buffer+=chunk
 while(buffer.includes('\0')){
 const i=buffer.indexOf('\0'),msg=JSON.parse(buffer.slice(0,i));buffer=buffer.slice(i+1)
 if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails)
 if(tasks.has(msg.id)){tasks.get(msg.id)(msg);tasks.delete(msg.id)}
 }
})
function call(method,params={}){
 return new Promise((ok,fail)=>{
 const n=++id;tasks.set(n,msg=>msg.error?fail(Error(msg.error.message)):ok(msg.result))
 child.stdio[3].write(JSON.stringify({id:n,sessionId,method,params})+'\0')
 })
}
async function run(expression){
 const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||expression)
 return r.result.value
}
async function wait(expr){
 for(let i=0;i<100;i++){if(await run(expr))return;await new Promise(r=>setTimeout(r,100))}
 throw Error('Timeout '+expr)
}
async function test(){
 const {targetId}=await call('Target.createTarget',{url:'about:blank'})
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 await call('Page.navigate',{url:require('node:url').pathToFileURL(require('node:path').resolve('dist/BreathIN.html')).href})
 await wait("document.querySelector('#result')?.textContent==='5 PM'")
 for(const width of [1440,390,320]){
 await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600})
 const actual=await run('document.documentElement.scrollWidth')
 console.log('viewport',width,'content',actual)
 assert.ok(actual<=width)
 if(process.env.SHOTS){
 const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})
 require('node:fs').writeFileSync('/tmp/breathin-'+width+'.png',Buffer.from(shot.data,'base64'))
 }
 }
 assert.match(await run("document.querySelector('#delta').textContent"),/28.1%/)
 await run("document.querySelector('#add').click()")
 assert.equal(await run("document.querySelectorAll('.item').length"),2)
 await run("document.querySelector('#all').click();document.querySelectorAll('.item input[type=checkbox]')[1].click()")
 await wait("!document.querySelector('#why').textContent.includes('Evening walk')")
 await run("document.querySelector('.item button').click()")
 assert.equal(await run("document.querySelectorAll('.item').length"),1)
 await run("document.querySelector('#fetchAir').click()")
 await wait("!document.querySelector('#fetchAir').disabled")
 console.log('Forecast:',await run("document.querySelector('#status').textContent+' '+document.querySelector('#notice').textContent"))
 const live=await run("document.querySelector('#status').textContent==='Forecast loaded'")
 if(!live){
 assert.match(await run("document.querySelector('#notice').textContent"),/Forecast unavailable/)
 if(process.env.REQUIRE_LIVE==='1')throw Error('Live forecast unavailable')
 }
 if(live){await wait("!document.querySelector('#calendar').hidden && !document.querySelector('#calendar').disabled")}
 assert.deepEqual(errors,[])
 console.log('Browser interactions passed')
}
const timer=setTimeout(()=>{child.kill();process.exitCode=1},30000)
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{clearTimeout(timer);child.kill()})
