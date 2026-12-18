// R12: real touch paths, observed Canvas labels, deterministic same-lot evidence.
const assert=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const root=path.resolve(__dirname,'../..'), out=process.env.R12_ARTIFACTS
if(out)fs.mkdirSync(out,{recursive:true})
async function tap(p,text,prefix=false){
 await p.waitForFunction(({text,prefix})=>[...painted.keys()].some(t=>prefix?t.startsWith(text):t===text),{text,prefix})
 const pt=await p.evaluate(({text,prefix})=>{
  const ca=document.querySelector('canvas'),r=ca.getBoundingClientRect(),key=[...painted.keys()].find(t=>prefix?t.startsWith(text):t===text),pos=painted.get(key)
  const x=r.left+pos[0]*r.width/ca.width,y=r.top+pos[1]*r.height/ca.height
  if(document.elementFromPoint(x,y)!==ca)throw Error('touch outside canvas: '+text)
  return {x,y}
 },{text,prefix})
 await p.touchscreen.tap(pt.x,pt.y)
}
async function state(p){return p.evaluate(()=>JSON.parse(JSON.stringify(S)))}
const economics=s=>JSON.stringify([s.life,s.a,s.i,s.wins,s.rivals,s.cash,s.looks,s.ledger,s.deck])
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']})
 try{for(const html of ['index.html','试玩.html'])for(const [width,height] of [[320,568],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1})
  await ctx.addInitScript(()=>{
   let seed=20;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
   window.painted=new Map();const original=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){original.call(this,text,x,y,...rest);if(!this.canvas.isConnected)return;if(text===document.title)painted.clear();const p=this.getTransform().transformPoint({x,y});painted.set(String(text),[p.x,p.y])}
  })
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)))
  const take=async label=>{if(out){await p.waitForTimeout(700);await p.screenshot({path:path.join(out,`${html==='index.html'?'index':'bundle'}-${width}-${label}.png`)})}}
  await p.goto(pathToFileURL(path.join(root,html)).href);await p.getByRole('link').filter({hasText:'万物有价'}).tap()
  await p.waitForFunction(()=>painted.has('查看第一件拍品'))
  await take('home');await tap(p,'查看第一件拍品');await take('first-lot')
  const initial=await state(p)
  await tap(p,'珍藏 0 ›');await p.waitForFunction(()=>painted.has('尚未拍下记忆'));await take('empty')
  assert.equal(economics(await state(p)),economics(initial),'empty keepsake viewer changed rules')
  await tap(p,'回到拍台');await tap(p,'探价 × 2');await take('probe');await tap(p,'本件底价',true)
  const first=await state(p);await tap(p,'落槌！');await tap(p,'珍藏 1 ›');await take('collection')
  const purchased=await state(p);assert.equal(purchased.wins.length,1);assert.equal(purchased.ledger[0].paid,first.bid)
  assert.equal(purchased.collectionIndex,0)
  await p.reload();await p.waitForFunction(()=>painted.has('今夜的珍藏'));assert.equal(economics(await state(p)),economics(purchased),'reload lost purchase')
  assert(await p.evaluate(cost=>painted.has('成交款 '+cost+' 年'),first.bid))
  await tap(p,'回到拍台');await tap(p,'探价 × ',true);await tap(p,'本件底价',true);await tap(p,'落槌！')
  assert.equal((await state(p)).wins.length,2)
  await tap(p,'珍藏 2 ›');await tap(p,'上一件');assert.equal((await state(p)).collectionIndex,0)
  await tap(p,'下一件');assert.equal((await state(p)).collectionIndex,1);const browse=await state(p)
  await tap(p,'回到拍台');assert.equal(economics(await state(p)),economics(browse),'browsing spent resources')
  for(let i=2;i<10;i++)await tap(p,'放弃这件')
  await p.waitForFunction(()=>painted.has('查看本局记录'));await take('ending')
  const ending=await state(p);assert.equal(ending.wins.length,2);assert.equal(ending.ledger.length,10)
  assert(await p.evaluate(()=>[...painted.keys()].some(t=>t.startsWith('珍藏 2 件'))))
  await tap(p,'查看本局记录');assert((await p.evaluate(()=>[...painted.keys()].join(' '))).includes('入场'))
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({html,width,height,firstLot:purchased.ledger[0].title,firstPrice:first.bid,won:ending.wins.length,life:ending.life,paths:'empty→win→inspect→reload→win→previous→next→return→ending→ledger'}))
  await ctx.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
