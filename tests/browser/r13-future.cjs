// Real-touch receiver and six physical exhibits, wrong/correct choices, side cases and reload.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright'),{publicRescue,solveRescue}=require('../r10-story')
const root=path.resolve(__dirname,'../..'),out=process.env.R13_ARTIFACTS
if(out)fs.mkdirSync(out,{recursive:true})
function observe(){const p=window.probe={rows:[],labels:new Map()};const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...r){orig.call(this,t,x,y,...r);if(!this.canvas.isConnected)return;if(t===document.title){p.rows=[];p.labels.clear()}const pt=this.getTransform().transformPoint({x,y});p.rows.push({t:String(t),x,y});p.labels.set(String(t),[pt.x,pt.y])}}
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
const text=p=>p.evaluate(()=>probe.rows.map(r=>r.t).join('|'))
const compact=s=>s.replace(/\s/g,'')
async function tap(p,t){await p.waitForFunction(t=>probe.labels.has(t),t);const pt=await p.evaluate(t=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),a=probe.labels.get(t);return{x:r.x+a[0]*r.width/cv.width,y:r.y+a[1]*r.height/cv.height}},t);await p.touchscreen.tap(pt.x,pt.y)}
async function ready(p,t){await p.waitForFunction(t=>probe.labels.has(t),t)}
async function shot(p,t){if(out)await p.screenshot({path:path.join(out,t+'.png')})}
async function restore(p){const s=await saved(p);await p.reload();await ready(p,'返回作答');const r=await saved(p);assert.deepEqual(r.rescue,s.rescue);assert.deepEqual(r.lab,s.lab);assert.equal(r.hp,s.hp);assert.equal(r.hintsUsed||0,s.hintsUsed||0)}
;(async()=>{for(const width of (process.env.R13_WIDTH?[+process.env.R13_WIDTH]:[320,390])){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']})
 try{for(const entry of ['index.html','试玩.html']){
  const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,offline:true})
  await ctx.addInitScript(observe)
  const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(String(e)))
  const tag=(entry==='index.html'?'index':'bundle')+'-'+width
  await p.goto(pathToFileURL(path.join(root,entry)).href+'#9');try{await ready(p,'灯塔救援')}catch(e){console.error(tag,'startup',await p.evaluate(()=>({title:document.title,body:document.body.innerText.slice(0,500),rows:probe.rows})),errors);await shot(p,tag+'-startup-failure');throw e}await shot(p,tag+'-home')
  await tap(p,'灯塔救援');const initial=await saved(p),book=initial.rescue
  for(let i=0;i<6;i++){
   const pub=publicRescue(book[i]),visible={question:pub.question,options:pub.options,lines:[],exhibits:[]}
   for(const k of ['蓝线','白线','灰线']){await tap(p,k);visible.lines.push(await p.evaluate(()=>probe.rows.filter(r=>r.y>=226&&r.y<=247).map(r=>r.t).join('')))}
   for(let j=0;j<3;j++)assert.equal(compact(visible.lines[j]),compact(pub.lines[j]))
   if(!i)await shot(p,tag+'-receiver')
   await tap(p,['查路线图','查时刻表','查电池','查门牌','查航线','查时刻表'][i]);await shot(p,tag+'-uninspected-'+i)
   for(const [choice,option] of pub.options.entries()){
    await tap(p,option);await p.waitForFunction(c=>JSON.parse(localStorage.getItem(document.title+'@1')).lab.choice===c,choice)
    const scene=await p.evaluate(()=>probe.rows.filter(r=>r.y>=212&&r.y<=252).map(r=>r.t).join('').replace(/^假设：/,''))
    assert.equal(compact(scene),compact(pub.exhibits.find(t=>t.choice===choice).scene));visible.exhibits.push({choice,scene})
    const lines=await p.evaluate(()=>[0,1,2].map(i=>probe.rows.filter(r=>r.y>=381+i*53+25&&r.y<=381+i*53+42).map(r=>r.t).join('')))
    for(let j=0;j<3;j++)assert.equal(compact(lines[j]),compact(pub.lines[j]),'Full transcript on physical exhibit '+i)
    if(i===0){
     const mask=(await saved(p)).lab.inspected,shown=await text(p)
     for(let id=0;id<3;id++){
      const mins=pub.exhibits.find(t=>t.choice===id).scene.match(/^行程 (\d+) 分/)[1]
      assert(shown.includes(pub.options[id]+' · '+(mask&(1<<id)?mins+' 分':'待查')),'map reveals exactly inspected route data')
     }
    }
    assert.equal((await saved(p)).hp,initial.hp-(width===320&&i>0?1:0))
    await shot(p,tag+'-case'+i+'-item'+choice)
   }
   const inspected=await saved(p);assert.equal(inspected.lab.inspected,7);await restore(p)
   await tap(p,'返回作答');const answer=solveRescue(visible,i)
   if(!i&&width===320){const wrong=(answer+1)%3;await tap(p,pub.options[wrong]);assert.equal((await saved(p)).hp,initial.hp-1);assert.equal((await saved(p)).i,0);await shot(p,tag+'-wrong')}
   await tap(p,pub.options[answer]);assert.equal((await saved(p)).i,i+1)
   console.log(tag,'case',i+1,'public evidence solved')
   if(process.env.R13_ROUTE_ONLY)break
  }
  if(process.env.R13_ROUTE_ONLY){assert.deepEqual(errors,[]);await ctx.close();console.log(tag,'route comparison, hidden-data gate, wrong/correct and reload passed');continue}
  await shot(p,tag+'-final-choice');await tap(p,width===320?'点亮航标 · 给后来者引路':'保存录音 · 留下这次救援');assert((await saved(p)).end);await shot(p,tag+'-ending');assert.deepEqual(errors,[]);await ctx.close()
  // Ordinary side-recording entry; the new physical table must not change original deductions.
  const side=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,offline:true});await side.addInitScript(observe)
  const q=await side.newPage();q.setDefaultTimeout(10000);await q.goto(pathToFileURL(path.join(root,entry)).href+'#9');await ready(q,'旁路录音 · 三卷新案');await tap(q,'旁路录音 · 三卷新案');await tap(q,'相片卷 · 底片与交接')
  for(const a of ['拾光','15:30']){await tap(q,'白线');await tap(q,'灰线');await tap(q,a)}
  await tap(q,'白线');await tap(q,'灰线');await tap(q,'推演台');await tap(q,'乙 · 17');await shot(q,tag+'-side-evidence');const before=await saved(q);await q.reload();await ready(q,'返回作答');assert.equal((await saved(q)).lab.choice,before.lab.choice);await tap(q,'返回作答');await tap(q,'乙 · 17');assert.equal((await saved(q)).i,3);await side.close()
  console.log(tag,'wrong/correct, all specimens, reload, ending and side case passed')
 }}finally{await browser.close()}
}})().catch(e=>{console.error(e);process.exitCode=1})
