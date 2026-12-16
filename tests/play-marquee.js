// 首推三款的触摸回归。仓库根目录运行：node tests/play-marquee.js
const fs = require('node:fs')

const vm = require('node:vm'), assert = require('node:assert/strict')
let time = 1800000000000, event = {}, labels = [], shared = [], disk = new Map(), frame
function boot(code) {
  event = {}; labels = []; shared = []
  const grad = () => ({addColorStop(){}})
  const ctx = new Proxy({createLinearGradient:grad,createRadialGradient:grad,measureText:s=>({width:String(s).length*12}),fillText:s=>labels.push(String(s))}, {get:(x,k)=>x[k]||(()=>{})})
  const wx = {getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:2}),createCanvas:()=>({getContext:()=>ctx}),createImage:()=>({}),getStorageSync:k=>disk.get(k),setStorageSync:(k,v)=>disk.set(k,v),shareAppMessage:x=>shared.push(x)}
  for(const k of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show'])wx['on'+k]=f=>event[k]=f
  const context = vm.createContext({wx,Date:class extends Date{static now(){return time}},requestAnimationFrame:f=>frame=f})
  vm.runInContext(code,context)
  return s=>vm.runInContext(s,context)
}
const has=s=>labels.some(x=>x.includes(s))
function tap(read,x,y,m='TouchStart'){
  const [a,b,c]=read('[ox,oy,scale]')
  labels.length=0
  event[m]({touches:[{clientX:a+x*c,clientY:b+y*c}]})
}
const tick=(dt)=>{time+=dt;labels.length=0;frame()}

{
  disk.clear()
  const code = fs.readFileSync("万物有价/client/game.js", 'utf8')
  let run = boot(code)
  tap(run,180,436);
  for(let i=0;i<run('pool.length');i++){
    const name=run('pool['+i+'][0]'),note=run('lore[pool['+i+'][0]]')
    labels.length=0;run('S.deck=['+i+',1,2];S.i=0;render()')
    assert(has(note), name+' 的小传缺失')
    assert(labels.some(x=>x.includes(['回春','明镜','补缺','普通拍品'][i%4])), '小传挤掉印记')
  }
  run('S.deck=[0,4,3];S.i=0;S.price=9;S.buyer=0;S.bid=7;render()')
  tap(run,85,522)
  assert.equal(run('S.i'),1)
  assert(has('上件少 3 年'))
  assert(!has('本件底价'), '未探价不显示本件确切底价')
  tap(run,270,201)
  assert(has('本件底价'))
  console.log('万物有价：40 件小传与印记可见，触摸落槌反馈、探价分离通过')
}

{
  disk.clear()
  const code = fs.readFileSync("你画的它活了/client/game.js", 'utf8')
  let run = boot(code)
  tap(run,180,436)
  tap(run,92,200)
  for(let i=1;i<100;i++)tap(run,180-88*Math.cos(i*.063),250+80*Math.sin(i*.063),'TouchMove')
  event.TouchEnd()
  assert(run('fx.awake'), '画完成品时触发觉醒')
  tick(75)
  assert(run('help.includes("二段跳")'))
  assert(run('(() => {const w=shape([[0,0],[15,30],[30,42],[65,45],[95,42],[150,0]]),t=shape([[0,0],[15,70],[25,120],[32,125],[40,120],[50,0]]);return racePace(w,0)>racePace(t,0)&&t.leap>w.leap})()'))
  for(let stage=0;stage<3;stage++){
    tap(run,85,520)
    assert(run('S.race'))
    for(let i=0;i<1500&&run('S.race');i++){
       if(run('hurdle(S.passed)-S.x<38&&!S.h'))tap(run,180,530)
       tick(30)
    }
    assert.equal(run('S.stage'),stage+1)
    if (stage === 0) {
      const drawn=run('encodePts()')
      tap(run,265,520)
      assert(run('S.redrawPrompt'), '不能悄悄换选手拼接不属于同一只怪兽的成绩')
      tap(run,180,495)
      assert.equal(run('encodePts()'),drawn)
      assert.equal(run('S.best.length'),1)
    }
  }
  assert(run('S.end'))
  assert.equal(run('S.best.length'),3)
  const q=run('S.card.query')
  const scores=String(new URLSearchParams(q).get('times')).split('.').map(Number)
  assert.deepEqual(scores,JSON.parse(run('JSON.stringify(S.best.map(x=>Math.round(x*100)))')))
  assert.equal(run('decodePts(encodePts()).length'),60)
  event.Hide()
  run=boot(code)
  assert.equal(run('S.card.query'),q)
  assert(has('分享三段挑战'), '读档后显示挑战入口')
  assert.equal(shared.length,0,'完赛与读档不能自动分享')
  tap(run,85,545)
  assert.equal(shared.length,1)
  assert.equal(shared[0].query,q,'结局按钮实际传出本次笔迹和三段成绩')
  disk.clear()
  run=boot(code)
  const challenge=Object.fromEntries(new URLSearchParams(q))
  event.Show({query:challenge})
  assert.equal(run('JSON.stringify(S.pendingPet.scores)'), JSON.stringify(scores.map(x=>x/100)))
  tick(50)
  tap(run,180,448)
  assert(run('S.active&&S.rival&&!S.pendingPet'))
  assert.equal(run('Math.round(1020/rivalSpeed()*100)'),scores[0])
  console.log('你画的它活了：触摸画线、觉醒、三段完赛与挑战参数存档通过')
}

{
  disk.clear()
  const code = fs.readFileSync("消失的第13层/client/game.js", 'utf8')
  let run = boot(code)
  tap(run,85,554)
  tap(run,80,550)
  tick(1000)
  const pick=i=>{let [x,y]=JSON.parse(run('JSON.stringify(places['+i+'])'));tap(run,x,y)}
  let first=run('S.bad'),second=run('S.second');
  pick(first);pick(run('Array.from({length:8},(_,i)=>i).find(i=>i!==S.bad&&i!==S.second)'))
  assert(run('S.review'), '误判后不自动跳过复盘')
  assert.equal(run('S.i'),1)
  assert.equal(run('S.hp'),2)
  for(const i of [first,second])assert(has(run('details[0]['+(i+1)+']')), '每处都解释')
  tick(5000)
  assert(run('S.review'))
  tap(run,85,590)
  assert(run('S.review.baseline'))
  assert(has('原图'))
  event.Hide()
  run=boot(code)
  assert(run('S.review.baseline'))
  tap(run,85,590)
  assert(!run('S.review.baseline'))
  tap(run,264,590)
  assert(!run('S.review'))
  tick(1000)
  pick(run('S.bad'));pick(run('S.second'))
  assert(run('S.review.ok'), '双异常答对也可主动复盘')
  tap(run,264,590)
  assert(!run('S.review'))
  tick(1000)
  run('S.deadline=Date.now()+500;render()')
  tick(650)
  assert(run('S.review.timedOut&&!S.deadline'))
  tap(run,264,590)
  assert(!run('S.review'))
  tick(1000)
  // 灯油耗尽也先提供双证据，不抢走结局控制权。
  run('S.hp=1;render()')
  pick(run('Array.from({length:8},(_,i)=>i).find(i=>i!==S.bad&&i!==S.second)'))
  assert(run('S.review&&!S.end'))
  tap(run,264,590)
  assert(run('S.end'))
  console.log('消失的第13层：错题原图/双证据、可停留复盘、读档及手动结局通过')
}
