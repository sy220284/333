// Real HTTP storage quota, real touch navigation. Never removes actual user saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'../..'),out=process.env.R14_ARTIFACTS
if(out)fs.mkdirSync(out,{recursive:true})
const server=http.createServer((q,r)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://local').pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error();r.setHeader('Content-Type',file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(file))}catch{r.writeHead(404).end()}})
function observe(){
 window.painted=new Map();window.quotaErrors=[]
 const original=CanvasRenderingContext2D.prototype.fillText
 CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...a){original.call(this,t,x,y,...a);if(!this.canvas.isConnected)return;if(t===document.title)painted.clear();const p=this.getTransform().transformPoint({x,y});painted.set(String(t),[p.x,p.y])}
 const write=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){try{return write.call(this,k,v)}catch(e){if(k!=='__r14_fixture_quota')quotaErrors.push({key:k,error:e.name});throw e}}
}
async function tap(p,text){await p.waitForFunction(text=>painted.has(text),text);const pt=await p.evaluate(text=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),v=painted.get(text);return{x:r.left+v[0]*r.width/c.width,y:r.top+v[1]*r.height/c.height}},text);await p.touchscreen.tap(pt.x,pt.y)}
async function step(p,id){if(id===7)return tap(p,'放弃这件');const pt=await p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),v=c.getContext('2d').getTransform().transformPoint({x:180,y:413});return{x:r.left+v.x*r.width/c.width,y:r.top+v.y*r.height/c.height}});await p.touchscreen.tap(pt.x,pt.y)}
async function fill(p){return p.evaluate(()=>{let low=0,high=8*1024*1024;while(low+1<high){const n=Math.floor((low+high)/2);try{localStorage.setItem('__r14_fixture_quota','x'.repeat(n));low=n}catch{high=n}}return low})}
async function stored(p){return p.evaluate(()=>localStorage.getItem(document.title+'@1'))}
async function live(p){return p.evaluate(()=>JSON.stringify(S))}
async function dialog(p,action,accept,type){let observed;const event=p.waitForEvent('dialog').then(async d=>{observed={type:d.type(),message:d.message()};await d[accept?'accept':'dismiss']()});await action();await event;assert.equal(observed.type,type);return observed}
;(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const results=[]
try{if(process.env.R14_ONLY!=='collection')for(const html of ['index.html','试玩.html'])for(const [width,height]of [[320,568],[390,844]])for(const[id,start]of [[1,'翻开第一篇日记'],[7,'查看第一件拍品']]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(observe)
 const p=await ctx.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(base+'/'+encodeURI(html));await p.locator('main a[href="#'+id+'"]').tap();await p.waitForFunction(s=>painted.has(s),start)
 const old=await stored(p),filled=await fill(p);assert(filled>4e6,'fixture must fill real browser storage')
 await tap(p,start);await step(p,id);assert.equal(JSON.parse(await live(p)).i,1);assert.equal(await stored(p),old,'failed write must preserve existing disk bytes')
 await p.waitForTimeout(2800)
 assert(await p.evaluate(()=>painted.has('尚未保存 · 点此重试')),'persistent saving warning must survive tutorial and toast timeout')
 assert(await p.evaluate(()=>quotaErrors.some(e=>e.error==='QuotaExceededError')),'must observe real quota exception')
 const pending=await live(p),hash=await p.evaluate(()=>location.hash)
 await dialog(p,()=>p.locator('#back').tap(),false,'confirm');assert.equal(await live(p),pending);assert.equal(await p.evaluate(()=>location.hash),hash)
 // Browser hash navigation is also guarded, not only the on-screen link.
 await dialog(p,()=>p.evaluate(()=>{location.hash='#'+(location.hash==='#1'?7:1)}),false,'confirm');assert.equal(await p.evaluate(()=>location.hash),hash);assert.equal(await live(p),pending)
 // Chromium supports beforeunload after the real taps above. Dismiss keeps the document.
 await dialog(p,()=>p.evaluate(()=>{setTimeout(()=>location.reload(),0)}),false,'beforeunload');assert.equal(await live(p),pending)
 if(out)await p.screenshot({path:path.join(out,`${html==='index.html'?'index':'single'}-${id}-${width}-pending.png`)})
 await p.evaluate(()=>localStorage.removeItem('__r14_fixture_quota'));await tap(p,'尚未保存 · 点此重试')
 assert.equal(await stored(p),await live(p),'retry must save latest state, not initial snapshot')
 assert.equal(await p.evaluate(()=>savePending),false)
 await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.i===1);assert.equal(await live(p),pending)
 // Make another real choice fail. Cancel protects it; explicitly leave discards only unsaved actions.
 const saved=await stored(p);await fill(p);await step(p,id);assert.equal(JSON.parse(await live(p)).i,2);assert.equal(await stored(p),saved)
 const leave=await dialog(p,()=>p.locator('#back').tap(),true,'confirm');assert.match(leave.message,/未保存/)
 await p.locator('main a[href="#'+id+'"]').waitFor();await p.locator('main a[href="#'+id+'"]').tap();await p.waitForFunction(()=>typeof S!=='undefined'&&S.i===1)
 assert.equal(await stored(p),saved,'confirmed leaving must not delete/replace the existing save');assert.equal(await live(p),saved)
 assert.deepEqual(errors,[]);results.push({html,width,id,filled,paths:'full→choice→persistent warning→cancel return/hash/reload→release→retry latest→reload→full→explicit leave→old save intact'})
 console.log(JSON.stringify(results.at(-1)));await ctx.close()
 }
 for(const html of ['index.html','试玩.html'])for(const [width,height]of [[320,568],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(observe)
  const p=await ctx.newPage();p.setDefaultTimeout(15000)
  await p.goto(base+'/'+encodeURI(html));await p.locator('main a[href="#7"]').tap();await p.waitForFunction(()=>painted.has('查看第一件拍品'))
  await tap(p,'查看第一件拍品');for(let n=0;n<9;n++)await tap(p,'放弃这件')
  await p.evaluate(()=>localStorage.setItem('collection@1',JSON.stringify({'消失的第13层':['已有结局']})))
  const old=await stored(p),oldCollection=await p.evaluate(()=>localStorage.getItem('collection@1'))
  await fill(p);await tap(p,'放弃这件');await p.waitForFunction(()=>S.end&&S.resultWorld)
  const end=await live(p);assert.equal(await stored(p),old);assert.equal(await p.evaluate(()=>localStorage.getItem('collection@1')),oldCollection)
  // Release precisely enough for the game record, but not the additional collection entry.
  await p.evaluate(delta=>{const x=localStorage.getItem('__r14_fixture_quota');localStorage.setItem('__r14_fixture_quota',x.slice(0,x.length-delta))},end.length-old.length)
  await tap(p,'尚未保存 · 点此重试')
  assert.equal(await stored(p),end,'main record must actually fit the remaining quota')
  assert.equal(await p.evaluate(()=>localStorage.getItem('collection@1')),oldCollection)
  assert(await p.evaluate(()=>savePending),'collection failure must stay pending after main save succeeds')
  assert(await p.evaluate(()=>quotaErrors.some(e=>e.key==='collection@1'&&e.error==='QuotaExceededError')))
  // Another legitimate stored collection change while this page is pending must survive the merge.
  await p.evaluate(()=>{localStorage.removeItem('__r14_fixture_quota');const col=JSON.parse(localStorage.getItem('collection@1'));col['我死后成了祖宗']=['另一条已有结局'];localStorage.setItem('collection@1',JSON.stringify(col))})
  await tap(p,'尚未保存 · 点此重试');const collection=await p.evaluate(()=>JSON.parse(localStorage.getItem('collection@1')))
  assert.deepEqual(collection['消失的第13层'],['已有结局']);assert.deepEqual(collection['我死后成了祖宗'],['另一条已有结局'])
  assert.deepEqual(collection['万物有价'],[JSON.parse(end).end[0]]);assert.equal(await p.evaluate(()=>savePending),false)
  assert.equal(await live(p),end,'retry must not finish/award twice');assert.equal(await stored(p),end)
  await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.end);assert.equal(await live(p),end)
  results.push({html,width,id:7,paths:'ending quota failure→space only for main→collection still pending→merge new and old collections→no duplicate settlement'})
  console.log(JSON.stringify(results.at(-1)));await ctx.close()
 }
 if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2))
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
