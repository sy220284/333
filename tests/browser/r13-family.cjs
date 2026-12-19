// Actual touch journeys. RNG is fixed for paired screenshots; no game callbacks invoked.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const TITLE='我死后成了祖宗',ROOT=path.resolve(__dirname,'../..'),OUT=process.env.R13_FAMILY_EVIDENCE
function observe(){
 window.fp={labels:new Map()};const proto=CanvasRenderingContext2D.prototype,fill=proto.fillText
 proto.fillText=function(t,x,y,...rest){fill.call(this,t,x,y,...rest);if(!this.canvas.isConnected)return;if(t===document.title)fp.labels.clear();const p=this.getTransform().transformPoint({x,y});fp.labels.set(String(t),[p.x,p.y])}
 let seed=11;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
async function matching(p,part){await p.waitForFunction(part=>[...fp.labels.keys()].some(t=>t.includes(part)),part);return p.evaluate(part=>[...fp.labels.keys()].find(t=>t.includes(part)),part)}
async function tap(p,part){const t=await matching(p,part),pt=await p.evaluate(t=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),q=fp.labels.get(t);return{x:r.x+q[0]*r.width/c.width,y:r.y+q[1]*r.height/c.height}},t);await p.touchscreen.tap(pt.x,pt.y);await p.waitForTimeout(110)}
async function shot(p,tag){if(!OUT)return;await p.waitForTimeout(900);await p.screenshot({path:path.join(OUT,tag+'.png')})}
async function open(browser,entry,width,tag){const context=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,offline:true});const p=await context.newPage();p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(45000);p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));await p.addInitScript(observe);await p.goto(pathToFileURL(path.join(ROOT,entry)).href+'#4');await matching(p,'挑选第一代继承人');await shot(p,tag+'-home');await tap(p,'挑选第一代继承人');return{p,context}}
async function nextHeir(p,prefer){
 const s=await state(p),list=[]
 for(const k of s.kids){await tap(p,k.name);const t=await matching(p,'顺志后 产'),m=t.match(/产(-?\d+) 丁(-?\d+)/);list.push({name:k.name,t:k.t,g:+m[1],p:+m[2],safe:!t.includes('失宅')&&+m[1]>0&&+m[2]>0});await tap(p,'重选继承人')}
 const safe=list.filter(k=>k.safe),needed=safe.filter(k=>prefer?.includes(k.t));const k=(needed.length?needed:safe.length?safe:list).sort((a,b)=>b.g-a.g||b.p-a.p)[0]
 await tap(p,k.name);await tap(p,'顺其自然 ·');return k
}
async function full(browser,entry,width){
 const tag=entry.replace('.html','')+'-'+width,{p,context}=await open(browser,entry,width,tag)
 try{
  await shot(p,tag+'-gen1');await tap(p,'翻开家传');await matching(p,'这一代尚未结算');await shot(p,tag+'-prospects');const first=(await state(p)).kids[0];await tap(p,'接棒 · '+first.name);assert.equal((await state(p)).sel,0);await tap(p,'重选继承人')
  for(let n=0;n<12;n++){
   let s=await state(p);if(s.end)break
   if(s.offer){
    if(n===2){await tap(p,'乡约工程');await tap(p,'出资开工')}
    else await tap(p,'出租一年')
   }
   s=await state(p);if(s.decree)await tap(p,'勤俭持家');if((await state(p)).betrothal)await tap(p,'江南陆家')
   s=await state(p);await nextHeir(p,s.commission?.jobs.filter(j=>!s.commission.seen.includes(j)))
   const after=await state(p);assert.equal(after.i,n+1);assert.equal(after.lineage.length,n+1)
   if(!after.end&&[0,3,5,10].includes(n)){
    await shot(p,tag+'-gen'+(n+2));const snapshot=await state(p);await tap(p,'翻开家传');await matching(p,'这一代留下什么');await shot(p,tag+'-book'+(n+1));await tap(p,'上一代');await tap(p,'下一代');await tap(p,'返回家议');assert.deepEqual(await state(p),snapshot)
    await p.reload();await matching(p,'翻开家传');assert.deepEqual(await state(p),snapshot)
   }
  }
  const end=await state(p);assert(end.end);await shot(p,tag+'-ending');await p.reload();await matching(p,'查看本局记录');assert.deepEqual((await state(p)).lineage,end.lineage)
  if(OUT)fs.writeFileSync(path.join(OUT,tag+'-save.json'),JSON.stringify(end,null,2));assert.deepEqual(p.errors,[])
  console.log(tag,'touch completed',end.i,end.end[0],end.projects)
 }finally{await context.close()}
}
async function response(browser,width,accepted){
 const tag='response-'+width+'-'+(accepted?'accepted':'declined'),{p,context}=await open(browser,'index.html',width,tag)
 try{
  const before=await state(p),k=before.kids[0];await tap(p,k.name)
  // Controlled random draw exercises both visible outcomes; state/economy remains real.
  await p.evaluate(accepted=>Math.random=()=>accepted?0:.999999,accepted)
  const alternatives=await p.evaluate(()=>[...fp.labels.keys()].filter(t=>t.startsWith('托梦 ·')));assert(alternatives.length===2)
  await tap(p,alternatives[0]);const s=await state(p);assert.equal(s.lineage[0].accepted,accepted)
  await shot(p,tag+'-receipt')
  if(!s.end){await tap(p,'翻开家传');await shot(p,tag+'-book');await matching(p,accepted?'听劝改行':'未听劝');await tap(p,'返回家议')}
  assert.deepEqual(p.errors,[]);console.log(tag,'passed',s.end?.[0]||'living')
 }finally{await context.close()}
}
;(async()=>{if(OUT)fs.mkdirSync(OUT,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});try{console.log('Chromium',browser.version());for(const width of [320,390].filter(w=>!process.env.R13_WIDTH||w===+process.env.R13_WIDTH)){for(const entry of ['index.html','试玩.html'].filter(e=>!process.env.R13_ENTRY||e===process.env.R13_ENTRY))await full(browser,entry,width);if(!process.env.R13_ENTRY||process.env.R13_ENTRY==='index.html')for(const accepted of [true,false])await response(browser,width,accepted)}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
