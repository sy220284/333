// R10: solve only player-visible evidence, then audit semantic rewards and frozen R9 saves.
// Canvas events are simulated. These tests are not real-device or human play-tests.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const copy = x => JSON.parse(JSON.stringify(x))
const minutes = s => {const [h,m]=s.split(':').map(Number);return 60*h+m}
const times = s => (s.match(/\d\d:\d\d/g)||[]).map(minutes)
const number = (s,re) => {const m=s.match(re);assert(m,'Missing public fact: '+s);return Number(m[1])}

// Answers, truth flags, strong hints, and cross-round answer summaries never enter the solver.
function publicRescue(q) {
  return {question:q[0],lines:q.slice(1,4),options:q[4].slice(),
    exhibits:q[9].map(t=>({choice:t.choice,scene:t.scene}))}
}
function rescueCandidates(q, index, omit='') {
  const [a,b,c]=q.lines, keep=(key,condition)=>key===omit||condition
  return q.options.map((label,choice)=>({label,choice,scene:q.exhibits.find(t=>t.choice===choice).scene}))
    .filter(({label,scene})=>{
      switch(index) {
      case 0: {
        const offset=/慢三分钟/.test(a)?3:number(a,/慢(\d+)分钟/)
        const arrival=times(a)[0]+offset+number(scene,/行程 (\d+) 分/)
        const window=times(b), low=window.length===2?window[0]:-Infinity, high=window.at(-1)
        return keep('route-open',!c.includes(label+'已封'))&&keep('route-window',arrival>=low&&arrival<=high)
      }
      case 1: {
        const setup=/两分钟/.test(a)?2:number(a,/需 (\d+) 分钟/)
        const duration=/持续/.test(b)?number(b,/持续(\d+)分钟/):number(b,/连续发 (\d+) 分钟/)
        return keep('send-ready',minutes(label)>=times(a)[0]+setup)&&keep('send-window',minutes(label)+duration<=times(c)[0])
      }
      case 2: {
        const duration=/持续/.test(a)?number(a,/持续(\d+)分钟/):number(a,/连续发 (\d+) 分钟/)
        const rate=number(a,/每分钟耗 (\d+) 格/),capacity=number(b,/(\d+)\s*公斤/)
        return keep('power-charge',number(scene,/(\d+) 格电/)>=duration*rate)&&keep('power-weight',number(scene,/(\d+) 公斤/)<=capacity)
      }
      case 3: {
        const code=a.match(/(?:记号|编号) (\d+)/)[1], backwards=/右往左|右向左/.test(a)
        const plate=scene.match(/(?:门牌|记为) (\d+)/)[1]
        const marks=/三道/.test(b)?3:number(b,/(\d+) 道压痕/)
        return keep('plate-code',(backwards?[...plate].reverse().join(''):plate)===code)&&keep('plate-marks',number(scene,/(\d+) 道压痕/)===marks)
      }
      case 4: {
        const names=['避难仓','北码头','灯塔'],short=['仓','北','塔']
        const first=names.findIndex(n=>a.includes(n)),second=names.findIndex(n=>b.startsWith(n)||b.startsWith('绳梯在'+n))
        const last=names.findIndex(n=>n!==names[second]&&b.includes(n))
        return keep('visit-key',label[0]===short[first])&&keep('visit-ladder',label.indexOf(short[second])<label.indexOf(short[last]))
      }
      case 5: {
        const trip=number(b,/(?:需要|航行) (\d+) 分钟/),ready=times(a)[0]??-Infinity
        return keep('leave-ready',minutes(label)>=ready)&&keep('leave-tide',minutes(label)+trip<=times(c)[0]-1)
      }
      default:throw Error('Unknown case '+index)
      }
    }).map(x=>x.choice)
}
function solveRescue(q,index) {
  const choices=rescueCandidates(q,index)
  assert.equal(choices.length,1,'Public facts must identify one answer: '+q.question)
  return choices[0]
}

function launch(name, {storage={},seed=919,width=320,source}={}) {
  source=source||fs.readFileSync(path.join(__dirname,'..',name,'client/game.js'),'utf8')
  let now=1800000000000,frame,game;const events={},rows=[]
  const ctx=new Proxy({measureText:s=>({width:[...String(s)].length*12}),fillText:(s,x,y)=>rows.push({s:String(s),x,y}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
  const wx={getWindowInfo:()=>({windowWidth:width,windowHeight:width===320?568:844,pixelRatio:2}),
    createCanvas:()=>({getContext:()=>ctx}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>{storage[k]=copy(v)}}
  for(const e of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+e]=f=>{events[e]=f}
  const read=s=>vm.runInContext(s,game)
  function boot(){rows.length=0;game=vm.createContext({wx,requestAnimationFrame:f=>{frame=f},Date:class extends Date{static now(){return now}},
    Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})});read(source)}
  boot()
  const g={read,storage,rows,get s(){return read('S')},
    tick(ms=2200){rows.length=0;now+=ms;frame()},
    tap(x,y){const [ox,oy,k]=read('[ox,oy,scale]');events.TouchStart({touches:[{clientX:ox+x*k,clientY:oy+y*k}]});events.TouchEnd({});g.tick()},
    press(part){const row=rows.find(r=>r.s.startsWith(part))||rows.find(r=>r.s.includes(part));assert(row,`Missing control ${part}: `+rows.map(r=>r.s).join('|'));g.tap(row.x,row.y)},
    has:s=>rows.some(r=>r.s.includes(s)),
    resume(){events.Hide();boot();events.Show({});g.tick()},
    persist(){events.Hide();return copy(storage)}
  }
  return g
}

function checkRescueGeneration() {
  const g=launch('未来的我正在求救'),hist=Array.from({length:6},()=>[0,0,0]),semantic=Array.from({length:6},()=>new Set())
  const omissions=['route-open','route-window','send-ready','send-window','power-charge','power-weight','plate-code','plate-marks','visit-key','visit-ladder','leave-ready','leave-tide']
  const ambiguous=Object.fromEntries(omissions.map(k=>[k,0]))
  const shortcutHits=[0,0,0],pools=[new Map(),new Map(),new Map()]
  let seed=901713
  for(let n=0;n<4096;n++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const qs=copy(g.read(`lighthouseCases(${seed})`))
    assert.equal(qs.length,6)
    for(let i=0;i<6;i++) {
      const q=qs[i],visible=publicRescue(q),answer=solveRescue(visible,i)
      assert.equal(answer,q[5],`seed ${seed} case ${i+1}`)
      hist[i][answer]++;semantic[i].add(q[4][answer])
      if(i>=2&&i<=4) {
        const attrs=i===2 ? visible.exhibits.map(t=>[number(t.scene,/(\d+) 格电/),number(t.scene,/(\d+) 公斤/)])
          :i===3 ? visible.exhibits.map(t=>[t.scene.match(/记为 (\d+)/)[1],number(t.scene,/(\d+) 道压痕/)])
          :visible.options.map(s=>[s[0],s.at(-1)])
        const guess=i===2?attrs.findIndex(a=>a[0]===[...attrs].sort((a,b)=>a[0]-b[0])[1][0])
          :attrs.findIndex(a=>[0,1].every(k=>attrs.filter(b=>b[k]===a[k]).length===2))
        shortcutHits[i-2]+=Number(guess===answer)
        const key=JSON.stringify(attrs),solutions=pools[i-2].get(key)||new Set()
        solutions.add(answer);pools[i-2].set(key,solutions)
      }
      for(const omission of omissions.slice(i*2,i*2+2))if(rescueCandidates(visible,i,omission).length>1)ambiguous[omission]++
      assert.equal(Object.hasOwn(visible,'answer'),false)
    }
    if(n<32)assert.deepEqual(copy(g.read(`lighthouseCases(${seed})`)),qs,'same seed must preserve the case book')
  }
  hist.forEach((row,i)=>assert(row.every(n=>n>600&&n<2200),`case ${i+1} has a dominant answer label/index: ${row}`))
  semantic.forEach((set,i)=>assert(set.size>=3,`case ${i+1} has no meaningful answer variation`))
  for(const [key,n] of Object.entries(ambiguous))assert(n>200,`${key} must sometimes be decisive, not decorative`)
  shortcutHits.forEach((hits,i)=>assert(hits<1900,`Q${i+3} candidate-only shortcut still predicts ${hits}/4096`))
  pools.forEach((pool,i)=>assert([...pool.values()].filter(set=>set.size===3).length>=10,
    `Q${i+3} needs identical physical candidates yielding all three answers under different evidence`))
  // Fixture with truth/hint data removed still solves; each checker above only consumes public facts.
  console.log('R10 rescue: 4096 independent-evidence seeds, label distributions '+JSON.stringify(hist)+'; old shortcuts '+JSON.stringify(shortcutHits)+'/4096; same-candidate/different-evidence pairs and 12 decisive-clue ablations passed')
}

function checkRescueTouches() {
  for(const width of [320,390])for(const seed of [5,91,3047]) {
    const g=launch('未来的我正在求救',{width,seed});g.press('灯塔救援')
    assert.equal(g.s.rescueVersion,2)
    const book=copy(g.s.rescue)
    for(let i=0;i<6;i++) {
      const answer=solveRescue(publicRescue(book[i]),i)
      g.tap(180,438);assert.equal(g.s.i,i,'unread witnesses must block answering')
      g.press('白线');g.press('灰线');g.press(['查路线图','查时刻表','查电池','查门牌','查航线','查时刻表'][i])
      for(let pos=0;pos<3;pos++) {g.tap(70+110*pos,162);assert(g.has('假设'))}
      const snapshot=copy(g.s);g.resume();assert.deepEqual(copy(g.s),snapshot,'cold resume must preserve hints, evidence and open lab')
      g.press('返回作答')
      if(i===0) {
        const wrong=(answer+1)%3,hp=g.s.hp
        g.tap(180,438+55*g.s.order[i].indexOf(wrong));assert.equal(g.s.hp,hp-1)
        const rejected=copy(g.s);g.resume();assert.deepEqual(copy(g.s),rejected)
        g.tap(180,438+55*g.s.order[i].indexOf(wrong));assert.equal(g.s.hp,hp-1)
      }
      g.tap(180,438+55*g.s.order[i].indexOf(answer));assert.equal(g.s.i,i+1)
    }
    g.press(seed%2?'保存录音':'点亮航标');assert(g.s.end);assert.equal(g.s.hp,3)
    assert.deepEqual(copy(g.s.rescue),book)
    g.resume();assert(g.s.end)
  }
  console.log('R10 rescue: six full touch journeys at 320/390, wrong-answer dedupe and open-lab cold restores passed')
}

function enterDiary({island=false,swap=false,seed=919,source}={}) {
  const g=launch('如果那天',{seed,source});g.tap(180,island?556:439)
  g.tap(180,412);g.tap(180,412);g.press('旧物来信');g.press('修好留下')
  assert.equal(g.s.promise.stage,'waiting')
  while(g.s.i<5)g.tap(180,412)
  if(swap)g.press('交换人生')
  while(g.s.i<7)g.tap(180,412)
  g.press('旧约待兑现');g.press('留给大家共用')
  assert.equal(g.s.promise.stage,'shared');return g
}
function checkDiarySemantic() {
  // Unit contract: independently relocate BOTH complete options, including stable action metadata.
  for(const island of [false,true])for(const owner of ['a','b'])for(const i of [8,10])for(const prior of [0,1]) {
    const g=enterDiary({island,swap:owner==='b'})
    g.read(`S.i=${i};while(S.path.length<${i})S.path.push(0);S.path[echoes[+!!S.island][S.i][0]]=${owner==='a'?prior:1-prior}`)
    const q=g.read(owner==='a'?'fork()':'fork(oppositePath())'),other=g.read(owner==='a'?'fork(oppositePath())':'fork()')
    const keys=Object.keys(q.promiseActions||{});assert.equal(keys.length,1)
    assert.equal(other.promiseActions,undefined,'unrelated person cannot borrow the bonus')
    const slot=+keys[0],bonus=copy(g.read(`promiseBonus(${serializeQuestion(q)},${slot},'${owner}')`))
    assert.equal(bonus[1],q[4+slot][1]+1)
    const unrelated=copy(g.read(`promiseBonus(${serializeQuestion(q)},${1-slot},'${owner}')`))
    assert.deepEqual(unrelated,copy(q[5-slot]),'good intentions alone must not earn an object-specific bonus')
    const swapped=copy(q);[swapped[2],swapped[3]]=[q[3],q[2]];[swapped[4],swapped[5]]=[q[5],q[4]]
    swapped.promiseActions={[1-slot]:copy(q.promiseActions[slot])}
    assert.deepEqual(copy(g.read(`promiseBonus(${serializeQuestion(swapped)},${1-slot},'${owner}')`)),bonus,'moving action to other button must preserve reward')
    assert.deepEqual(copy(g.read(`promiseBonus(${serializeQuestion(q)},${slot},'${owner==='a'?'b':'a'}')`)),copy(q[4+slot]))
    const before=copy(g.s);g.read('pathsFor(0,fork(),fork(oppositePath()))');g.read('pathsFor(1,fork(),fork(oppositePath()))');assert.deepEqual(copy(g.s),before)
  }
  // Whole journeys: bonus only on stations 9/11, actual owner survives page swap, repaint/resume pays zero.
  for(const island of [false,true])for(const swap of [false,true]) {
    const g=enterDiary({island,swap});assert.equal(g.s.promiseVersion,2)
    while(!g.s.end) {
      const before=copy(g.s),owner=g.read('promiseOwner()'),q=g.read('fork()'),other=g.read('fork(oppositePath())')
      const mine=Object.keys(q.promiseActions||{}),theirs=Object.keys(other.promiseActions||{})
      const k=mine.length?+mine[0]:theirs.length?1-(+theirs[0]):0
      const use=(owner==='a'?q:other).promiseActions?.[owner==='a'?k:1-k]
      const base=owner==='a'?q[4+k]:other[5-k]
      const expected=before[owner][1]+base[1]+Number(Boolean(use))
      g.tick();g.resume();assert.deepEqual(copy(g.s),before)
      g.tap(180,412+55*k)
      assert.equal(g.s[owner][1],expected)
      if(use){
        assert(g.s.history.some(h=>h.includes(use.receipt)),`missing semantic receipt ${use.id}`)
        const actual=g.read(`entryAt(${owner==='a'?'S.path':'oppositePath()'},${before.i})`)
        assert.equal(actual,use.receipt,'visible margin/last-event text must describe the action actually taken')
      }
    }
    const stopped=copy(g.s.stops[5]);assert.equal(stopped.promiseVersion,2)
    const later=copy(g.s.stops[9]),endingStorage=g.persist();g.resume()
    assert.deepEqual(Object.keys(later.promise.receipts),['8'],'later station-11 receipt cannot mutate the earlier replay checkpoint')
    const replay=launch('如果那天',{storage:copy(endingStorage)})
    replay.tap(265,546);replay.press('改写第十站');assert.equal(replay.s.i,9)
    assert.deepEqual(copy(replay.s.a),later.a);assert.deepEqual(copy(replay.s.b),later.b)
    assert.deepEqual(copy(replay.s.promise),later.promise)
    replay.resume();assert.deepEqual(copy(replay.s.promise),later.promise)
    while(!replay.s.end)replay.tap(180,412)
    assert.deepEqual(copy(replay.s.stops[9].promise),later.promise)

    g.tap(265,546);g.press('改写第六站');assert.equal(g.s.i,5)
    assert.equal(g.s.promise.stage,'waiting');assert.equal(g.s.promiseVersion,2)
    assert.deepEqual(copy(g.s.a),stopped.a);assert.deepEqual(copy(g.s.b),stopped.b)
  }
  // Sharing only after station 9 must not invent an earlier semantic use or rewrite its receipt.
  {
    const late=launch('如果那天');late.tap(180,439);late.tap(180,412);late.tap(180,412)
    late.press('旧物来信');late.press('修好留下')
    while(late.s.i<9)late.tap(180,412)
    const past=late.read('entryAt(S.path,8)')
    late.press('旧约待兑现');late.press('留给大家共用')
    assert.equal(late.read('entryAt(S.path,8)'),past);assert.equal(late.s.promise.receipts,undefined)
  }
  // The previous false-positive: the shared camera cannot boost an unrelated reply/first button.
  const g=enterDiary({swap:true})
  g.read('S.i=9;while(S.path.length<9)S.path.push(0);S.letter={source:1,choice:1,open:true};S.path[1]=1')
  for(const side of ['a','b'])for(const k of [0,1]) {
    const q=g.read(side==='a'?'fork()':'fork(oppositePath())')
    assert.equal(q.promiseActions,undefined)
    assert.deepEqual(copy(g.read(`promiseBonus(${serializeQuestion(q)},${k},'${side}')`)),copy(q[4+k]))
  }
  console.log('R10 diary: 16 semantic option-order/owner combinations, four full object journeys, rewind and unrelated-letter checks passed')
}
function serializeQuestion(q) {
  return `Object.assign(${JSON.stringify(q)},${JSON.stringify({promiseActions:q.promiseActions})})`
}

function checkLegacy() {
  const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','r10-story-legacy.json'),'utf8'))
  assert.equal(fixtures.sourceCommit,'166d6832fcb3572db65547de2d16b486f4b3d9cb')
  for(const f of fixtures.cases) {
    const g=launch(f.name,{storage:copy(f.storage)})
    assert.deepEqual(copy(g.s),f.snapshot,`restore ${f.kind}`)
    g.resume();assert.deepEqual(copy(g.s),f.snapshot,`second restore ${f.kind}`)
    if(f.name==='未来的我正在求救') {
      assert.equal(g.s.rescueVersion,undefined)
      if(g.s.lab?.open)g.press('返回作答')
      if(Number.isInteger(g.s.dossier))g.press('返回当前卷宗')
      const book=copy(g.s.rescue)
      while(g.s.i<6) {
        const i=g.s.i,answer=solveRescue(publicRescue(book[i]),i)
        g.press('白线');g.press('灰线');g.tap(180,438+55*g.s.order[i].indexOf(answer));assert.equal(g.s.i,i+1)
      }
      if(!g.s.end)g.press('点亮航标')
      assert.deepEqual(copy(g.s.rescue),book,'legacy book must never reroll into V2')
    } else {
      assert.equal(g.s.promiseVersion,undefined)
      const before=copy(g.s)
      if(!g.s.end) {
        const q=g.read('fork()'),other=g.read('fork(oppositePath())'),owner=g.read('promiseOwner()')||'a'
        const k=owner==='a'?0:1,base=owner==='a'?q[4+k]:other[5-k]
        const add=g.s.promise?.stage==='shared'?1:0
        const expected=before[owner][1]+base[1]+add
        g.tap(180,412+55*k);assert.equal(g.s[owner][1],expected,'legacy first-option settlement must retain its rule')
      }
      if(f.kind==='diary-shared-swapped') {
        while(!g.s.end)g.tap(180,412)
        g.tap(265,546);g.press('改写第六站');assert.equal(g.s.promiseVersion,1)
        assert.equal(g.s.promise.stage,'waiting')
      }
    }
  }
  console.log(`R10 legacy: ${fixtures.cases.length} frozen R9 touch-created saves restored, continued and rewound without V2 migration`)
}

module.exports={publicRescue,rescueCandidates,solveRescue,launch,enterDiary,copy}
if(require.main===module) {checkRescueGeneration();checkRescueTouches();checkDiarySemantic();checkLegacy()}
