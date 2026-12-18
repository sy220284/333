// R10 local relay: real Chromium touches from the hall, no injected saves or game callbacks.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
function observe(){
 const p=window.r10Probe={labels:new Map(),logical:new Map()};const proto=CanvasRenderingContext2D.prototype,fillText=proto.fillText
 proto.fillText=function(t,x,y,...rest){fillText.call(this,t,x,y,...rest);if(!this.canvas.isConnected)return;if(t===document.title){p.labels.clear();p.logical.clear()}const pt=this.getTransform().transformPoint({x,y});p.labels.set(String(t),[pt.x,pt.y]);p.logical.set(String(t),[x,y])}
}
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
async function tap(p,label){
 await p.waitForFunction(t=>r10Probe.labels.has(t),label)
 const xy=await p.evaluate(t=>{const c=document.querySelector('canvas'),b=c.getBoundingClientRect(),v=r10Probe.labels.get(t),x=b.x+v[0]*b.width/c.width,y=b.y+v[1]*b.height/c.height;if(document.elementFromPoint(x,y)!==c)throw Error('Off-screen/covered '+t);return{x,y}},label)
 await p.touchscreen.tap(xy.x,xy.y)
}
async function matching(p,start){await p.waitForFunction(s=>[...r10Probe.labels.keys()].some(t=>t.startsWith(s)),start);return p.evaluate(s=>[...r10Probe.labels.keys()].find(t=>t.startsWith(s)),start)}
async function shot(p,tag){if(process.env.R10_EVIDENCE_DIR){fs.mkdirSync(process.env.R10_EVIDENCE_DIR,{recursive:true});await p.screenshot({path:path.join(process.env.R10_EVIDENCE_DIR,tag+'.png')})}}
async function reload(p){const before=await state(p);await p.reload();await p.waitForFunction(()=>r10Probe.labels.has('菜单'));const after=await state(p);assert.equal(after.state.step,before.state.step);assert.equal(after.user,before.user);assert.deepEqual(after.local.chapter,before.local.chapter);assert.deepEqual(after.letter,before.letter);return after}
async function run(browser,entry,width){
 const context=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,offline:true})
 const p=await context.newPage(),errors=[],tag=entry.replace('.html','')+'-'+width;p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(observe)
 try{
  await p.goto(pathToFileURL(path.resolve(__dirname,'../..',entry)).href)
  await p.locator('main a[href="#5"]').tap();await tap(p,'选择接力方式')
  for(let i=0;i<4;i++){const label=await matching(p,'同机传递 · ');if(label==='同机传递 · 5 人')break;await tap(p,'＋');await p.waitForFunction(t=>!r10Probe.labels.has(t),label)}
  assert.equal(await matching(p,'同机传递 · '),'同机传递 · 5 人')
  if(width===390)await tap(p,'本机篇章 · 海边的一生 ›')
  await tap(p,'同机传递 · 5 人');const seed=(await state(p)).local.chapter?.seed,actors=[]
  for(let baton=0;baton<5;baton++){
   let s=await state(p)
   if(s.cover){
    const wanted=baton%2 // deliberately try to cycle recipients 1,2,1,2,1
    const offered=[]
    for(let j=0;j<5;j++){
     s=await state(p);if(offered.includes(s.user))break;offered.push(s.user)
     if(s.user===wanted)break
     const has=await p.evaluate(()=>r10Probe.labels.has('下一位'));if(!has)break
     const old=s.user;await tap(p,'下一位');await p.waitForFunction(u=>JSON.parse(localStorage.getItem(document.title+'@1')).user!==u,old)
    }
    s=await state(p)
    assert(!actors.includes(s.user),'Repeated seat selected while untouched seats remain: '+JSON.stringify({actors,offered,user:s.user}))
    if(baton)assert(offered.every(i=>!actors.includes(i)),'Already-served player remains selectable')
    s=await reload(p);await tap(p,'我是 '+(s.user+1)+' 号')
   }
   s=await state(p);actors.push(s.user)
   if(s.state.owner<0)await tap(p,'接棒 · 开始一分钟')
   if(baton===0)await shot(p,tag+'-relay-first')
   for(let choice=0;choice<3;choice++){
    s=await state(p);assert.equal(s.state.step,baton*3+choice)
    await p.waitForFunction(()=>[...r10Probe.logical].some(([t,[x,y]])=>y===420&&x>68&&x<100))
    const first=await p.evaluate(()=>[...r10Probe.logical].find(([t,[x,y]])=>y===420&&x>68&&x<100)[0]);await tap(p,first)
    s=await state(p)
    if(s.letter){
     if(baton===0){await shot(p,tag+'-relay-draft');s=await reload(p);await tap(p,'我是 '+(s.user+1)+' 号');assert((await state(p)).letter)}
     await tap(p,'稳妥直交 · 积蓄 +1')
    }
    assert.equal((await state(p)).state.step,baton*3+choice+1)
   }
  }
  const ended=await state(p);assert(ended.end);assert.equal(new Set(actors).size,5);assert.equal(ended.local.chapter?.seed,seed);assert.deepEqual(errors,[])
  await shot(p,tag+'-relay-end');await p.reload();await matching(p,'查看本局记录');assert.deepEqual((await state(p)).end,ended.end)
  console.log(tag+' R10 relay five seats all acted despite repeated-recipient attempts; every baton resumed; sealed draft preserved; 15 choices, ending resumed; actors '+actors.map(i=>i+1).join('→'))
 }finally{await context.close()}
}
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{console.log('Chromium '+browser.version());for(const entry of ['index.html','试玩.html'])for(const width of [320,390])await run(browser,entry,width)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
