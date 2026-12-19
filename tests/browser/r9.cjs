// R9 player journeys: tap visible Canvas controls; only read persisted state for assertions.
// No direct gameplay callbacks, no saved-state injection, no production cloud calls.
// npm run test:r9; CI splits optional R9_WIDTH=320/390. R9_EVIDENCE_DIR saves local screenshots.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const actions = require('../home-actions')
const titles = Object.keys(actions)
const {publicRescue,solveRescue}=require('../r10-story')
// Both real game seeds have two distinct valid warehouses with identical quantities.
const townFixture = width => width===320?{seed:1125,answer:'坡顶运单'}:{seed:278,answer:'南仓运单'}

function observe() {
 const p=window.r9Probe={labels:new Map(),ledgerNumbers:new Map(),logicalRows:[],painted:false}
 const proto=CanvasRenderingContext2D.prototype,{fillText,drawImage}=proto
 proto.fillText=function(text,x,y,...rest){
  fillText.call(this,text,x,y,...rest)
  if(!this.canvas.isConnected)return
  if(text===document.title){p.labels.clear();p.ledgerNumbers.clear();p.logicalRows=[]}
  const t=String(text),pt=this.getTransform().transformPoint({x,y});p.labels.set(t,[pt.x,pt.y]);p.logicalRows.push({t,x,y})
  // Identical accounting text can be painted in distinct rows; retain both.
  if(t.startsWith('发出 '))p.ledgerNumbers.set(pt.y,t)
 }
 proto.drawImage=function(src,...rest){drawImage.call(this,src,...rest);if(this.canvas.isConnected&&src instanceof Image&&src.naturalWidth)p.painted=true}
}
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
async function tap(page,text){
 await page.waitForFunction(t=>r9Probe.labels.has(t),text)
 const point=await page.evaluate(t=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),p=r9Probe.labels.get(t),x=r.x+p[0]*r.width/cv.width,y=r.y+p[1]*r.height/cv.height;if(document.elementFromPoint(x,y)!==cv)throw Error('Control outside canvas: '+t);return{x,y}},text)
 await page.touchscreen.tap(point.x,point.y)
}
async function matching(page,prefix){
 await page.waitForFunction(p=>[...r9Probe.labels.keys()].some(t=>t.startsWith(p)),prefix)
 return page.evaluate(p=>[...r9Probe.labels.keys()].find(t=>t.startsWith(p)),prefix)
}
async function shot(page,tag){
 if(!process.env.R9_EVIDENCE_DIR)return
 fs.mkdirSync(process.env.R9_EVIDENCE_DIR,{recursive:true})
 await page.screenshot({path:path.join(process.env.R9_EVIDENCE_DIR,tag+'.png')})
}
async function reload(page,ready){
 await page.reload();await page.waitForFunction(t=>r9Probe.labels.has(t),ready)
 return saved(page)
}
async function shape(page){
 const stroke=[[65,300],[65,265],[130,244],[230,244],[285,265],[285,300],[65,300],[65,255]]
 const pts=await page.evaluate(stroke=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),m=cv.getContext('2d').getTransform();return stroke.map(([x,y])=>{const p=m.transformPoint({x,y});return{x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}})},stroke)
 const cdp=await page.context().newCDPSession(page)
 try{for(const [i,p] of pts.entries())await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}finally{await cdp.detach()}
 await matching(page,'它叫「')
}
async function craftRace(page,tag){
 await shape(page)
 const original=await saved(page)
 await tap(page,'轻装起跑 ›')
 await tap(page,'护符起跑')
 await tap(page,'标准赛道 · 点此换成变奏 ›')
 await shot(page,tag+'-race-loadout')
 const selected=await saved(page)
 assert.equal(selected.prep,'guard')
 const restored=await reload(page,'赛前折纸策略')
 assert.equal(restored.courseSeed,selected.courseSeed);assert.equal(restored.variableCourse,true);assert.equal(restored.prep,'guard');assert.deepEqual(restored.pts,original.pts)
 await tap(page,'回到画板');await tap(page,'起跑！')
 const running=await saved(page)
 assert.equal(running.double,1);assert.equal(running.windGuard,true)
 await tap(page,'菜单');const paused=await saved(page)
 const resumed=await reload(page,'菜单')
 assert.equal(resumed.double,paused.double);assert.equal(resumed.windGuard,paused.windGuard)
}
async function craftAuction(page,tag){
 const opening=await saved(page)
 await tap(page,await matching(page,'探价 ×'))
 const price=(await saved(page)).price+1
 let bid=(await saved(page)).bid
 while(bid<price){await tap(page,price-bid>=5?'+5':'+1');bid=(await saved(page)).bid}
 await tap(page,'落槌！')
 const won=await saved(page)
 assert.equal(won.i,opening.i+1);assert.equal(won.wins.length,1)
 const k=won.a.findIndex(v=>v>=4);assert(k>=0,'First won lot must supply an exchangeable attribute')
 await tap(page,'待拍册  ›');await tap(page,'人生换探价 ›')
 const names=['爱情','创造','见识'],name=names[k]
 await tap(page,name+' '+won.a[k]+' / 12')
 await shot(page,tag+'-auction-exchange')
 const selected=await saved(page)
 const restored=await reload(page,'人生换探价')
 assert.equal(restored.exchangeAttr,k);assert.deepEqual(restored.deck,selected.deck);assert.deepEqual(restored.a,selected.a)
 await tap(page,'确认交换 · '+name+' −4 / 探价 +1')
 const after=await saved(page)
 assert.equal(after.a[k],won.a[k]-4);assert.equal(after.looks,(won.looks||0)-1);assert.equal(after.exchangeUsed,true)
 assert.equal(after.life,won.life);assert.equal(after.i,won.i);assert.deepEqual(after.deck,won.deck)
 await tap(page,'已换过探价 ›');await page.waitForFunction(()=>r9Probe.labels.has('本局已交换 · 不再扣除'))
 assert(!(await page.evaluate(()=>[...r9Probe.labels.keys()].some(t=>t.startsWith('确认交换')))))
}

async function logicalTap(page,x,y){
 const p=await page.evaluate(([x,y])=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),p=cv.getContext('2d').getTransform().transformPoint({x,y});return{x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}},[x,y])
 await page.touchscreen.tap(p.x,p.y)
}
async function patrol(page,tag){
 await tap(page,'记住了，进电梯')
 const first=await saved(page)
 assert.equal(first.patrol,1);assert.equal(first.permit.accepted,false)
 await shot(page,tag+'-patrol-permit')
 const restored=await reload(page,'第 1 站 · 交接单')
 assert.deepEqual(restored.permit,first.permit);assert.deepEqual(restored.baseMasks,first.baseMasks)
 const coords=[[61,140],[55,342],[184,202],[182,113],[289,250],[272,369],[162,449],[286,140]]
 for(let i=0;i<12;i++){
  if(i>0){
   await page.waitForFunction(()=>{const s=JSON.parse(localStorage.getItem(document.title+'@1'));return s.i>=1&&s.bad!==-2})
   if((await saved(page)).view)await tap(page,await matching(page,'记住了'))
  }
  const permit=await saved(page),g=permit.gallery||0,before=permit.baseMasks[g]
  await tap(page,'签收 · 带新底片进馆')
  await page.waitForFunction(()=>r9Probe.labels.has('一切如常'))
  const active=await saved(page)
  assert.equal(active.baseMasks[g],before^(1<<permit.permit.id));assert.notEqual(active.bad,permit.permit.id)
  if(i===0){await shot(page,tag+'-patrol-scene');const resumed=await reload(page,'一切如常');assert.equal(resumed.bad,active.bad);assert.deepEqual(resumed.permit,active.permit)}
  if(active.bad<0)await tap(page,'一切如常');else await logicalTap(page,...coords[active.bad])
  assert.equal((await saved(page)).correct,i+1)
 }
 await page.waitForFunction(()=>!!JSON.parse(localStorage.getItem(document.title+'@1')).end)
 assert((await saved(page)).end[0].includes('交接'))
}
async function visibleText(page,low,high){
 return page.evaluate(({low,high})=>r9Probe.logicalRows.filter(r=>r.y>=low&&r.y<=high).map(r=>r.t).join(''),{low,high})
}
const compact=s=>s.replace(/\s/g,'')
async function rescue(page,tag){
 const initial=await saved(page),book=initial.rescue
 assert.equal(book.length,6)
 for(let i=0;i<6;i++){
  const expected=publicRescue(book[i]),visible={question:expected.question,lines:[],options:expected.options,exhibits:[]}
  for(const [k,line] of ['蓝线','白线','灰线'].entries()){
   await tap(page,line)
   await page.waitForFunction(k=>JSON.parse(localStorage.getItem(document.title+'@1')).k===k,k)
   visible.lines.push(await visibleText(page,226,247))
   assert.equal(compact(visible.lines[k]),compact(expected.lines[k]),'Full witness text is not visible at '+tag+' case '+(i+1)+' line '+k)
  }
  await tap(page,['查路线图','查时刻表','查电池','查门牌','查航线','查时刻表'][i])
  for(const [choice,option] of expected.options.entries()){
   await tap(page,option)
   await page.waitForFunction(c=>JSON.parse(localStorage.getItem(document.title+'@1')).lab.choice===c,choice)
   const scene=(await visibleText(page,212,252)).replace(/^假设：/,'')
   assert.equal(compact(scene),compact(expected.exhibits.find(x=>x.choice===choice).scene),'Complete physical evidence not visible')
   visible.exhibits.push({choice,scene})
  }
  if(i===0)await shot(page,tag+'-rescue-lab')
  if(i===2){const restored=await reload(page,'返回作答');assert.equal(restored.rescueSeed,initial.rescueSeed);assert.deepEqual(restored.rescue,book);assert.equal(restored.seen,7)}
  await tap(page,'返回作答')
  // Derive the answer from rendered witnesses and physical evidence, not stored answer flags.
  await tap(page,visible.options[solveRescue(visible,i)])
  const after=await saved(page);assert.equal(after.i,i+1);assert.equal(after.hp,initial.hp)
 }
 await shot(page,tag+'-rescue-finale')
 await tap(page,tag.endsWith('320')?'点亮航标 · 给后来者引路':'保存录音 · 留下这次救援')
 assert((await saved(page)).end)
}

async function readLedger(page){
 await page.waitForFunction(()=>r9Probe.labels.has('钟楼卷三 · 冬粮复核'))
 return page.evaluate(()=>{
  const {labels,ledgerNumbers}=r9Probe
  const buttons=[...labels.keys()].filter(t=>t.endsWith('运单'))
  if(buttons.length!==3||ledgerNumbers.size!==3)throw Error(`Expected three visible winter ledger rows, got ${buttons.length} buttons and ${ledgerNumbers.size} numeric lines`)
  return buttons.map(button=>{
   const rowY=labels.get(button.slice(0,-2))?.[1]
   const text=ledgerNumbers.get(rowY)
   const values=text?.match(/^发出 (\d+) · 路损 (\d+) · 实收 (\d+)$/)?.slice(1).map(Number)
   if(!values)throw Error('Cannot match visible ledger numbers to '+button+' at y='+rowY)
   return {button,values}
  })
 })
}
async function town(page,tag){
 // Fast-forward actual browser timers: no state fixtures and no gameplay callback invocation.
 await tap(page,'麦田 × 1')
 for(let quarter=1;quarter<=3;quarter++){
  await page.clock.fastForward(240050)
  await page.waitForFunction(q=>JSON.parse(localStorage.getItem(document.title+'@1')).q===q,quarter*4)
  await tap(page,'追查·2齿轮')
 }
 await page.waitForFunction(()=>r9Probe.labels.has('钟楼听证会'))
 const owner=await page.evaluate(()=>{
  const rows=[...r9Probe.labels.keys()],names=['阿穗','阿澈','老温'];
  const copper=rows.find(t=>t.endsWith('保管铜钥匙')).replace('保管铜钥匙',''),silver=rows.find(t=>t.endsWith('拿的是银钥匙')).replace('拿的是银钥匙','')
  const metal=rows.find(t=>t.startsWith('锁孔里留下了')).match(/([铜银铁])屑/)[1]
  return metal==='铜'?copper:metal==='银'?silver:names.find(n=>n!==copper&&n!==silver)
 })
 await tap(page,await matching(page,owner+' · '));await tap(page,'确认结案 · 返回小镇')
 await tap(page,'冬粮复核');await shot(page,tag+'-winter-ledger')
 const before=await saved(page),scale=tag.endsWith('390'),fixture=townFixture(scale?390:320)
 assert.equal(before.supplySeed,fixture.seed,'Town opened without the intended colliding seed')
 const rows=await readLedger(page)
 assert.equal(new Set(rows.map(r=>JSON.stringify(r.values))).size,2,'Expected two visible warehouses with duplicate quantities')
 const bad=rows.filter(({values:[sent,loss,received]})=>sent-loss!==received)
 assert.equal(bad.length,1,'Visible winter ledger must have exactly one mismatch')
 assert.equal(bad[0].button,fixture.answer)
 const restored=await reload(page,'钟楼卷三 · 冬粮复核')
 assert.equal(restored.supplySeed,before.supplySeed)
 assert.deepEqual(await readLedger(page),rows,'Reload must preserve all three visible ledger rows')
 await tap(page,bad[0].button)
 const stock=await saved(page)
 assert.equal(stock.supplyRight,true,'Visible ledger choice was rejected: '+bad[0].button+' for seed '+before.supplySeed)
 await page.waitForFunction(()=>r9Probe.labels.has('核对成立 · 仓秤少计了粮'))
 await tap(page,scale?'修好仓秤 · 付2齿轮，每季+1粮':'追回冬粮 · 即刻 +6 粮')
 const settled=await saved(page)
 assert.equal(settled.supplyResult,scale?'scale':'food');assert.equal(settled.food,stock.food+(scale?0:6));assert.equal(settled.g,stock.g-(scale?2:0))
 await shot(page,tag+'-winter-receipt')
 const resumed=await reload(page,'冬粮复核 · 处置回执')
 assert.equal(resumed.supplyResult,settled.supplyResult);assert.equal(resumed.food,settled.food);assert.equal(resumed.g,settled.g)
 await tap(page,'收好冬粮回执');await page.clock.fastForward(60050)
 const next=await saved(page)
 assert.equal(next.q,stock.q+1);assert.equal(next.food,settled.food+2*settled.b[0]-Math.ceil(settled.p/3)+(scale?1:0))
}

async function diary(page,tag){
 await logicalTap(page,180,412);await logicalTap(page,180,412)
 assert.equal((await saved(page)).i,2)
 const letter=await matching(page,'旧物来信 · ')
 await tap(page,letter);await shot(page,tag+'-diary-letter')
 const label=await matching(page,'修好留下 · 积蓄 −'),cost=Number(label.split('−')[1]),before=await saved(page)
 await tap(page,label)
 const accepted=await saved(page);assert.equal(accepted.promise.stage,'waiting');assert.equal(accepted.a[0],before.a[0]-cost)
 const resumed=await reload(page,letter.replace('旧物来信','已修好'));assert.deepEqual(resumed.promise,accepted.promise);assert.equal(resumed.storySeed,accepted.storySeed)
 for(let n=0;n<8&&(await saved(page)).i<7;n++){const old=(await saved(page)).i;await logicalTap(page,180,412);assert.equal((await saved(page)).i,old+1,'Diary first choice did not advance')}
 assert.equal((await saved(page)).i,7)
 await tap(page,await matching(page,'旧约待兑现 · '));await shot(page,tag+'-diary-payoff')
 const due=await saved(page);await tap(page,'留给大家共用 · 兑现旧约')
 const after=await saved(page);assert.equal(after.promise.stage,'shared');assert.equal(after.a[1],due.a[1]+3);assert.equal(after.a[2],due.a[2]-2)
 for(let n=0;n<12&&!(await saved(page)).end;n++)await logicalTap(page,180,412)
 assert((await saved(page)).end)
}
async function voyage(page,tag){
 await tap(page,'降下甘霖');await logicalTap(page,265,280);await tap(page,'赐予火种');await logicalTap(page,94,280)
 assert.equal((await saved(page)).i,2)
 await tap(page,'海路 · 互通');await shot(page,tag+'-voyage-offer')
 const launch=await matching(page,'树种船 · 林−'),before=await saved(page),cost=Number(launch.match(/林−(\d+)/)[1])
 await tap(page,launch)
 const sent=await saved(page);assert.equal(sent.voyage.target,1);assert.equal(sent.tribes[0][1],before.tribes[0][1]-cost)
 const resumed=await reload(page,'海路 · 待接应');assert.deepEqual(resumed.voyage,sent.voyage);assert.equal(resumed.storySeed,sent.storySeed)
 await logicalTap(page,265,280);await tap(page,'降下甘霖')
 const after=await saved(page);assert.equal(after.voyage,null);assert.equal(after.voyages[0].result,'arrived')
 await tap(page,'海路 · 互通');await shot(page,tag+'-voyage-arrived')
 assert(await page.evaluate(()=>[...r9Probe.labels.keys()].some(t=>t.includes('已通航'))))
}
async function pickHeir(page,preferred){
 const kids=(await saved(page)).kids,candidates=[]
 for(const k of kids){
  await tap(page,await matching(page,k.name))
  const reading=await page.evaluate(()=>[...r9Probe.labels.keys()].find(t=>t.includes('顺志后 产')))
  assert(reading,'Natural-choice consequence missing')
  const [,g,p]=reading.match(/产(-?\d+) 丁(-?\d+)/)
  candidates.push({name:k.name,t:k.t,g:Number(g),p:Number(p),safe:!reading.startsWith('失宅')&&Number(g)>0&&Number(p)>0})
  await tap(page,'重选继承人')
 }
 const safe=candidates.filter(k=>k.safe),matchingJob=safe.filter(k=>preferred?.includes(k.t))
 const chosen=(matchingJob.length?matchingJob:safe.length?safe:candidates).sort((a,b)=>b.g-a.g||b.p-a.p)[0]
 await tap(page,await matching(page,chosen.name));await tap(page,await matching(page,'顺其自然 ·'))
}
async function family(page,tag){
 await pickHeir(page);await pickHeir(page)
 let s=await saved(page);assert.equal(s.i,2);assert(s.offer)
 await tap(page,'乡约工程 · 两代合办，查看条件');await shot(page,tag+'-family-project')
 const button=await matching(page,'出资开工 · 家产 −'),cost=Number(button.split('−')[1])
 assert(s.g>cost,'Natural first two generations did not retain commissioning budget')
 await tap(page,button);const accepted=await saved(page)
 assert.equal(accepted.g,s.g-cost);assert.equal(accepted.commission.left,2)
 await reload(page,'菜单');s=await saved(page);assert.deepEqual(s.commission,accepted.commission);assert.equal(s.storySeed,accepted.storySeed)
 for(let step=0;step<2;step++){
  s=await saved(page)
  if(s.decree)await tap(page,'勤俭持家')
  if((await saved(page)).betrothal)await tap(page,'江南陆家')
  s=await saved(page)
  if(s.offer)await tap(page,'出租一年 · 立得 3 家产')
  s=await saved(page)
  await pickHeir(page,s.commission.jobs.filter(j=>!s.commission.seen.includes(j)))
 }
 const settled=await saved(page)
 assert.equal(settled.commission,null);assert(/落成|未完工/.test(settled.commissionReceipt),'Two-generation project must settle once, including honest shortfall outcome')
 await shot(page,tag+'-family-settlement')
 const receipt=settled.commissionReceipt;await page.reload();await page.waitForFunction(()=>r9Probe.labels.has('菜单'))
 assert.equal((await saved(page)).commissionReceipt,receipt)
}

async function party(page,tag){
 await tap(page,'同机传递 · 3 至 8 人');await tap(page,'4人')
 await tap(page,'本机情境 · 经典随机题 ›')
 if(tag.endsWith('390'))await tap(page,'本机情境 · 荒岛一夜 ›')
 await shot(page,tag+'-party-scenario');await tap(page,'开始五轮博弈')
 const original=await saved(page),seed=original.local.story.seed
 for(let round=0;round<6;round++){
  const before=await saved(page),q=before.state.q
  for(let seat=0;seat<4;seat++){
   await tap(page,'我是 '+(seat+1)+' 号，查看任务')
   if(!round&&!seat){
    await shot(page,tag+'-party-ballot')
    const restored=await reload(page,'请交给 1 号玩家')
    assert.equal(restored.local.story.seed,seed);assert.deepEqual(restored.state.q,q);assert.equal(restored.state.total,0)
    await tap(page,'我是 1 号，查看任务')
   }
   await tap(page,q[1][seat===3?1:0])
  }
  const revealed=await saved(page)
  assert(['reveal','end'].includes(revealed.state.phase))
  if(before.state.scene.teamLocked){
   assert.deepEqual(revealed.state.scene.a,before.state.scene.a,'Individual tie-break changed locked team resources')
   assert.equal(revealed.state.scene.ending,before.state.scene.ending,'Individual tie-break changed locked team ending')
   assert.equal(revealed.state.scene.previous,before.state.scene.previous,'Individual tie-break replaced public-round result')
  }else assert(revealed.state.scene.previous.includes(q[1][0]))
  if(!round)assert.notDeepEqual(revealed.state.scene.a,before.state.scene.a,'A majority decision must affect the scene')
  if(!round)await shot(page,tag+'-party-reveal')
  if(revealed.state.phase==='end'){assert(revealed.state.scene.ending);await tap(page,'查看最终结果');assert((await saved(page)).end);return}
  await tap(page,'下一轮')
  assert.equal((await saved(page)).state.round,round+1)
 }
 assert.fail('Party did not settle within the designed tie-break round')
}
async function relay(page,tag){
 await tap(page,'本机篇章 · 海边的一生 ›');await shot(page,tag+'-relay-chapter')
 await tap(page,await matching(page,'同机传递 · '))
 const initial=await saved(page),seed=initial.local.chapter.seed
 for(let step=0;step<15;step++){
  let s=await saved(page)
  if(s.cover)await tap(page,'我是 '+(s.user+1)+' 号')
  s=await saved(page)
  if(s.state.owner<0)await tap(page,'接棒 · 开始一分钟')
  s=await saved(page);assert.equal(s.state.step,step)
  if(step===4){
   await shot(page,tag+'-relay-branch')
   const restored=await reload(page,'请还给 '+(s.user+1)+' 号玩家')
   assert.equal(restored.local.chapter.seed,seed);assert.deepEqual(restored.state.q,s.state.q)
   await tap(page,'我是 '+(restored.user+1)+' 号')
  }
  await tap(page,await matching(page,s.state.q[1]))
  if((await saved(page)).letter){if(step===2)await shot(page,tag+'-relay-handoff');await tap(page,'稳妥直交 · 积蓄 +1')}
  assert.equal((await saved(page)).state.step,step+1)
 }
 const end=await saved(page)
 assert(end.end[1].includes('小城来信')&&end.end[1].includes('7 组人生回响'))
 await shot(page,tag+'-relay-ending')
 const resumed=await reload(page,'查看本局记录');assert.deepEqual(resumed.end,end.end);assert.equal(resumed.local.chapter.seed,seed)
}

// Lane-specific journeys are registered after their final, reviewed handoffs.
const scenarios = {
 '你画的它活了':{test:craftRace},'万物有价':{test:craftAuction},
 '消失的第13层':{start:'交接巡馆',test:patrol},'未来的我正在求救':{start:'灯塔救援',test:rescue},
 '如果那天':{test:diary},'我死后成了祖宗':{test:family,rngSeed:0},'今天轮到你当神':{test:voyage},
 '全群只有一个正常人':{test:party},'借我一分钟':{test:relay},
 '谁偷了我的时间':{test:town,clock:true,seed:townFixture}
}
async function run(browser,entry,viewport){
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:2,offline:true})
 const page=await context.newPage(),errors=[],completed=[],tag=entry.replace('.html','')+'-'+viewport.width
 page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.stack||e.message));page.on('crash',()=>errors.push('Page crashed'))
 await page.addInitScript(observe)
 try{
  for(const [title,scenario] of Object.entries(scenarios)){
   if(process.env.R9_GAMES&&!process.env.R9_GAMES.split(',').includes(title))continue
   if(scenario.clock)await page.clock.install()
   // This commissioned-project journey needs spare capital after two natural heirs.
   // Fix browser RNG, not game state; keep the >cost assertion and all touch decisions intact.
   if(Number.isInteger(scenario.rngSeed))await page.addInitScript(({hash,seed})=>{if(location.hash!==hash)return;Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296},{hash:'#'+(titles.indexOf(title)+1),seed:scenario.rngSeed})
   // Seed only this scenario's browser RNG; game state and the save are still created by touch.
   if(scenario.seed)await page.addInitScript(seed=>{Math.random=()=>seed/0x100000000},scenario.seed(viewport.width).seed)
   await page.goto('about:blank')
   await page.goto(pathToFileURL(path.resolve(__dirname,'../..',entry)).href+'#'+(titles.indexOf(title)+1))
   await page.waitForFunction(action=>r9Probe.painted&&r9Probe.labels.has(action),actions[title])
   await tap(page,scenario.start||actions[title]);console.log(tag+' checking '+title);await scenario.test(page,tag);assert.deepEqual(errors,[]);completed.push(title);const state=await saved(page);const seed=state.courseSeed??state.rescueSeed??state.supplySeed??state.storySeed??state.local?.story?.seed??state.local?.chapter?.seed;console.log(tag+' passed '+title+(seed===undefined?'':' · run seed '+seed))
  }
  console.log(entry+' '+viewport.width+'×'+viewport.height+' R9：'+completed.join('、')+'玩家操作/新决策/续档通过')
 }catch(e){console.error(tag,decodeURI(page.url()),...errors);throw e}finally{await context.close()}
}
module.exports={run}
if(require.main===module){
 const {chromium}=require('playwright')
 ;(async()=>{const started=Date.now(),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
  console.log('Chromium',browser.version())
  const viewports=[{width:320,height:568},{width:390,height:844}].filter(v=>!process.env.R9_WIDTH||v.width===Number(process.env.R9_WIDTH))
  assert(viewports.length,'R9_WIDTH must be 320 or 390')
  for(const entry of ['index.html','试玩.html'])for(const viewport of viewports)await run(browser,entry,viewport)
  console.log('R9 browser duration seconds',Math.round((Date.now()-started)/1000))
 }finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1})
}
