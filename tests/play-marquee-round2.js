// 第二轮首局体验专项触摸回归。仓库根目录运行：node tests/play-marquee-round2.js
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
  tap(run,180,436)
  run('S.deck=[0,5,4,38,1,2,3,6,7,8]; S.rivals=[0,2]; S.cash=[49,55]; render()')
  assert.equal(run('JSON.stringify(bidRange(cur()))'), '[10,17]')
  assert(has('对手估价 10–17 年'))
  assert.equal(run('S.price'),undefined,'估价不替玩家探价')
  run('S.wins=[0];S.i=2;render()')
  tap(run,265,609)
  assert(run('S.catalog'))
  assert(has('待拍册') && has('雨天的旧书屋') && has('回响预备'))
  assert.equal(run('S.i'),2)
  assert.equal(run('S.looks'),undefined)
  tap(run,180,600)
  assert(!run('S.catalog'))
  assert(has('拍品') || has('对手估价'))
  console.log('拍卖二轮：可查待拍收益与回响，估价只读且不消耗探价')
}

{
  disk.clear()
  const code = fs.readFileSync("你画的它活了/client/game.js", 'utf8')
  let run = boot(code)
  tap(run,180,436)
  tap(run,90,195)
  for(let i=1;i<100;i++)tap(run,180-88*Math.cos(i*.063),250+38*Math.sin(i*.063),'TouchMove')
  event.TouchEnd()
  tap(run,85,520)
  assert(run('S.race'))
  run('S.m.leap=190; S.x=110; render()')
  assert.equal(run('jumpCue().kind'),'wait', '矮跳的造型离栏过远不能亮现在跳')
  run('S.x=130; render()')
  assert.equal(run('jumpCue().kind'),'jump')
  assert(has('现在跳'))
  tap(run,180,533)
  for(let i=0;i<18&&run('S.passed<1');i++)tick(25)
  assert.equal(run('S.passed'),1)
  assert.equal(run('S.collisions'),0)
  run('S.h=0;S.vy=0;S.x=hurdle(S.passed)-1')
  tick(25)
  assert.equal(run('S.collisions'),1)
  run('S.time=999')
  tick(25)
  assert(has('撞栏 1 次'))
  assert(!run('S.race'))
  console.log('竞速二轮：真实跳力决定提示，按提示过栏，撞栏原因可复盘')
}

{
  disk.clear()
  const code = fs.readFileSync("消失的第13层/client/game.js", 'utf8')
  let run = boot(code)
  tap(run,180,436)
  tap(run,85,550)
  const pick=i=>{
    if(i<0)return tap(run,85,550)
    const [x,y]=JSON.parse(run('JSON.stringify(places['+i+'])'));tap(run,x,y)
  }
  pick(run('S.bad'))
  assert.equal(run('S.i'),0,'门没打开不能猜')
  for(let i=0;i<4;i++){
    tick(1000)
    pick(run('S.bad'))
    assert.equal(run('S.i'),i+1)
    tick(1200)
  }
  assert(run('S.arriving'))
  tap(run,85,550)
  assert.equal(run('S.clockLeft'),20000)
  tick(500)
  assert.equal(run('S.clockLeft'),20000,'开门不消耗观察时间')
  tick(3500)
  assert.equal(run('S.clockLeft'),16980,'前台慢帧照常走钟')
  tap(run,314,25)
  assert.equal(run('popup'),'菜单')
  tick(750)
  tap(run,180,140)
  assert.equal(run('popup'),'')
  assert.equal(run('S.clockLeft'),16980,'打开菜单暂停，不因短时间仍扣秒')
  tick(50)
  assert.equal(run('S.clockLeft'),16930,'返回现场继续消耗观察时间')
  event.Hide()
  const left=run('S.clockLeft')
  time+=120000
  run=boot(code)
  event.Show({})
  tick(50)
  assert(run('!S.review&&S.hp===3'))
  assert.equal(run('S.clockLeft'),left-50,'冷启动继承已保存的剩余时间')
  tick(left+50)
  assert(run('S.review.timedOut'),'耗尽才进入超时复盘')
  console.log('第13层二轮：开门防误触、可见后走钟、前台长帧、菜单暂停及读档通过')
}
