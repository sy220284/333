// R9: touch-driven new branches; saved question data and original editions remain stable.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
function launch(name, storage={}, seed=919) {
 let now=1800000000000,frame,g;const ev={},rows=[]
 const ctx=new Proxy({measureText:s=>({width:[...String(s)].length*12}),fillText:(s,x,y)=>rows.push({s:String(s),x,y}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(a,k)=>a[k]||(()=>{})})
 const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),createCanvas:()=>({getContext:()=>ctx}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=JSON.parse(JSON.stringify(v))}
 for(const e of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+e]=f=>ev[e]=f
 const source=fs.readFileSync(name+'/client/game.js','utf8'),read=s=>vm.runInContext(s,g)
 function boot(){g=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}},Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})});read(source)}
 boot()
 return {read,storage,get s(){return read('S')},rows,
  tick(dt=50){now+=dt;rows.length=0;frame()},
  tap(x,y){rows.length=0;const [ox,oy,k]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:ox+x*k,clientY:oy+y*k}]});ev.TouchEnd({})},
  press(part){const row=rows.find(r=>r.s.includes(part));assert(row,`missing action ${part}: `+rows.map(r=>r.s).join('|'));this.tap(row.x,row.y)},
  has:s=>rows.some(r=>r.s.includes(s)),
  resume(){ev.Hide();boot();ev.Show({});this.tick()}
 }
}

// New observation rule: approved changes update memory, not the detected anomaly.
{
 const g=launch('消失的第13层');g.press('交接巡馆');assert.equal(g.s.patrol,1)
 g.press('记住了');assert(g.has('交接单'));assert.equal(g.s.started,false)
 const before=g.s.baseMasks[g.s.gallery||0],permit=JSON.parse(JSON.stringify(g.s.permit));
 assert(Number.isInteger(permit.id));g.resume();assert.deepEqual(JSON.parse(JSON.stringify(g.s.permit)),permit)
 g.press('签收 ·');g.tick(1100)
 assert.equal(g.s.baseMasks[g.s.gallery||0],before^(1<<permit.id));assert.notEqual(g.s.bad,permit.id)
 let completed=0
 while(!g.s.end&&completed++<12){
  const bad=g.s.bad
  if(bad<0)g.press('一切如常');else{const [x,y]=g.read('places['+bad+']');g.tap(x,y)}
  assert.equal(g.s.correct,completed);g.tick(1200)
  if(g.s.end)break
  if(g.s.view)g.press('记住了')
  assert(g.has('交接单'));g.press('签收 ·');g.tick(1100)
 }
 assert(g.s.end);assert.equal(g.s.correct,12);assert(g.s.end[0].includes('交接'))
}
console.log('R9 巡馆：签收、累积底片、12站、换馆、续档通过')

// Fresh six-case rescue book: the player reads every channel and solves from public facts.
for(let seed=1;seed<=8;seed++){
 const g=launch('未来的我正在求救',{},seed);g.press('灯塔救援')
 assert.equal(g.s.rescue.length,6)
 const original=JSON.stringify(g.s.rescue)
 for(let i=0;i<6;i++){
  const q=g.s.rescue[i]
  const trials=q[9].filter(t=>t.matches.every(Boolean));assert.equal(trials.length,1)
  const previous=g.s.i;g.tap(180,438);assert.equal(g.s.i,previous,'未读三线不能抢答救援卷')
  g.tap(182,300);g.tap(292,300)
  if(i===2){g.resume();assert.equal(JSON.stringify(g.s.rescue),original);assert.equal(g.s.seen,7)}
  g.press('推演台');g.tap(70,162);assert(g.has('假设'));g.press('返回作答')
  g.tap(180,438+55*g.s.order[i].indexOf(q[5]));assert.equal(g.s.i,i+1)
 }
 assert(g.has('灯塔'));g.tap(180,455+55*(seed%2));assert(g.s.end);assert.equal(g.s.hp,4);assert.equal(g.s.end[0],seed%2?'被听见的守灯人':'海上的路标')
 assert(!g.s.history.some(s=>s.includes('合影')||s.includes('灰线不是敌人')))
}
console.log('R9 救援：六份连贯卷宗、唯一解、读线门控、推演、续档与独立结局通过')

// Independent arithmetic from displayed evidence, rather than trusting production truth flags.
{
 const g=launch('未来的我正在求救'),signatures=new Set()
 const minutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m}
 for(let seed=0;seed<128;seed++){
  const qs=JSON.parse(JSON.stringify(g.read('lighthouseCases('+seed+')')));const q=qs[0]
  const start=minutes(q[1].match(/\d\d:\d\d/)[0])+3,close=minutes(q[2].match(/\d\d:\d\d/)[0])
  const candidates=q[9].filter(t=>!q[3].includes(q[4][t.choice])&&start+Number(t.scene.match(/行程 (\d+) 分/)[1])<=close)
  assert.equal(candidates.length,1);assert.equal(candidates[0].choice,q[5])
  const signal=qs[1],arrived=minutes(signal[1].match(/\d\d:\d\d/)[0]),duration=Number(signal[2].match(/持续(\d+)分钟/)?.[1]||3),deadline=minutes(signal[3].match(/\d\d:\d\d/)[0])
  const slots=signal[4].map(minutes).filter(m=>m>=arrived+2&&m+duration<=deadline)
  assert.deepEqual(slots,[minutes(signal[4][signal[5]])])
  const power=qs[2],rate=Number(power[1].match(/每分钟耗 (\d+) 格/)[1]),capacity=Number(power[2].match(/(\d+)公斤/)?.[1]||3)
  const packs=power[9].filter(t=>{const m=t.scene.match(/(\d+) 格电，(\d+) 公斤/);return Number(m[1])>=rate*duration&&Number(m[2])<=capacity})
  assert.deepEqual(packs.map(t=>t.choice),[power[5]])
  const door=qs[3],code=door[1].match(/编号 (\d+)/)[1]
  const doors=door[9].filter(t=>{const m=t.scene.match(/门牌 (\d+)，(\d+) 道/);return [...m[1]].reverse().join('')===code&&Number(m[2])===3})
  assert.deepEqual(doors.map(t=>t.choice),[door[5]])
  const sailing=qs[5],trip=Number(sailing[2].match(/需要 (\d+) 分钟/)[1]),cutoff=minutes(sailing[3].match(/\d\d:\d\d/)[0])
  const departures=sailing[4].map(minutes).filter(t=>t+trip<=cutoff-1)
  assert.deepEqual(departures,[minutes(sailing[4][sailing[5]])])
  assert(qs.every(q=>q[9].filter(t=>t.matches.every(Boolean)).length===1))
  signatures.add(q[4][q[5]]+'|'+signal[4][signal[5]]+'|'+power[9][power[5]].scene)
 }
 assert(signatures.size>=12,'seed must vary actual route and resource/time calculation, not only option labels')
}
console.log('R9 救援：128种子独立校时/行程/电量求解通过')

// Seeded late-game fixture represents an existing new-run save; all interactions use visible buttons.
for(const choice of ['粮','齿轮']){
 const g=launch('谁偷了我的时间');g.press('接管钟楼');
 g.read('Object.assign(S,{q:12,clue:3,factIds:[0,1,2],food:20,g:8,b:[2,1,1]})');g.tick()
 g.press('冬粮复核');assert(g.has('发出')&&g.has('实收'))
 const records=g.read('supplyRecords()');g.resume();assert.equal(JSON.stringify(g.read('supplyRecords()')),JSON.stringify(records));const bad=records.findIndex(r=>r.sent-r.loss!==r.received)
 assert.equal(records.filter(r=>r.sent-r.loss!==r.received).length,1)
 const gears=g.s.g,q=g.s.q;g.tap(180,379+55*((bad+1)%3));assert.equal(g.s.g,gears-1)
 g.tap(180,379+55*((bad+1)%3));assert.equal(g.s.g,gears-1)
 g.tick(240000);assert.equal(g.s.q,q)
 g.tap(180,379+55*bad);assert(g.has('核对成立'));g.resume();assert(g.s.supplyRight)
 const stock={food:g.s.food,g:g.s.g};g.press(choice==='粮'?'追回冬粮':'修好仓秤')
 assert.equal(g.s.supplyResult,choice==='粮'?'food':'scale');g.press('收好');g.tick(400)
 assert.equal(g.s.food,stock.food+(choice==='粮'?6:0));assert.equal(g.s.g,stock.g-(choice==='粮'?0:2))
 g.press('冬粮回执');g.press('收好');assert.equal(g.s.food,stock.food+(choice==='粮'?6:0))
 const outcome=g.s.supplyResult,beforeSeason=g.s.food;g.tick(60000);assert.equal(g.s.food,beforeSeason+2+(choice==='粮'?0:1));g.tap(285,568);assert.equal(g.s.supplyResult,outcome)
}
{
 const g=launch('谁偷了我的时间');g.press('接管钟楼');g.read('Object.assign(S,{q:12,clue:3,factIds:[0,1,2]});delete S.supplyVersion');g.tick();assert(!g.has('冬粮复核'),'不把新案插进旧存档')
}
console.log('R9 冬粮：唯一差额、排除去重、资源处置、时钟冻结、回拨和旧档通过')

{
 const g=launch('谁偷了我的时间');const patterns=new Set()
 for(let seed=0;seed<128;seed++){
  g.read('S.supplySeed='+seed);const rows=g.read('supplyRecords()')
  assert.equal(rows.filter(r=>r.sent-r.loss!==r.received).length,1)
  patterns.add(JSON.stringify(rows))
 }
 assert(patterns.size>=20,'不同新局应有真正不同的货单数量和差额')
}

// Re-entry never repeats approval or rerolls the currently observed scene.
{
 const runs=new Set()
 for(let seed=1;seed<=16;seed++){
  const g=launch('消失的第13层',{},seed);g.press('交接巡馆');g.press('记住了');g.press('签收 ·');g.tick(1100)
  const snap=JSON.stringify([g.s.baseMasks,g.s.permit,g.s.bad]);g.resume()
  assert.equal(JSON.stringify([g.s.baseMasks,g.s.permit,g.s.bad]),snap)
  runs.add(snap)
  const hp=g.s.hp,[x,y]=g.read('places[S.permit.id]');g.tap(x,y)
  assert.equal(g.s.hp,hp-1,'把合法变更误报为异常，应进入误判复盘')
  assert(g.s.review && !g.s.review.ok)
 }
 assert(runs.size>=8)
}
{
 const g=launch('未来的我正在求救');g.press('灯塔救援');g.tap(182,300);g.tap(292,300)
 const wrong=(g.s.rescue[0][5]+1)%3,pos=g.s.order[0].indexOf(wrong),hp=g.s.hp
 g.tap(180,438+55*pos);assert.equal(g.s.hp,hp-1);g.tap(180,438+55*pos);assert.equal(g.s.hp,hp-1)
 g.resume();assert.equal(g.s.hp,hp-1);assert(g.s.rejected.includes(wrong))
}
{
 const g=launch('谁偷了我的时间');g.press('接管钟楼');g.read('Object.assign(S,{q:12,clue:3,factIds:[0,1,2],food:20,g:0})');g.tick();g.press('冬粮复核')
 const bad=g.read('supplyRecords()').findIndex(r=>r.sent-r.loss!==r.received);g.tap(180,379+55*bad)
 g.press('修好仓秤');assert.equal(g.s.g,0);assert(!g.s.supplyResult,'库存不够不能先发长期收益')
 g.press('暂回小镇');g.tick(400);g.press('冬粮复核');g.press('追回冬粮');assert.equal(g.s.food,26)
}
console.log('R9 边界：16局巡馆重进不重抽、误报批准项、错题去重、修秤资金不足通过')
