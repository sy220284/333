// R13 双岸沙盘：画面必须来自同一局真实状态；不替代浏览器触控/人工审美验收。
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const name='今天轮到你当神'
const g=launch(name)
assert.equal(g.read('typeof godWorld'),'function','首页、进行中与结局需要同一个真实状态沙盘，而非常绿星球')
g.press('照看两岸部族')
function world(state){Object.assign(g.s,copy(state));return copy(g.read('godWorld(S)'))}
for(const forest of [0,1,2,3,7,14,15]){
 const w=world({tribes:[[12,forest,1,0],[0,0,0,0]],tech:[]})
 assert.equal(w.shores[0].trees,forest)
 assert.equal(w.shores[0].stumps,15-forest)
 assert.equal(w.shores[1].houses,0)
 assert.equal(w.shores[1].people,0)
 assert.equal(w.shores[1].ruined,true)
 assert.deepEqual(w.monuments,[],'未建造的工程不能出现在背景')
}
const bare=world({tribes:[[44,0,28,0],[40,4,27,0]],tech:[0,3],kept:3,rites:[],i:20})
g.read('finishMyth(...S.tribes)');g.tick()
assert.equal(g.s.end[0],'群星航路')
assert.equal(copy(g.read('godWorld(S)')).shores[0].trees,0,'成功也可能代价巨大，结局不能补绿森林')
assert.deepEqual(bare.monuments,[0,3])
const live=world({tribes:[[12,7,1,0],[12,7,1,0]],tech:[],i:0,end:undefined})
assert(live.shores[0].houses>0&&live.shores[0].people>0)
// Drawing a world or art slot is pure: no gameplay state, history, random sequence or saved schema changes.
for(const part of ['home','result']){
 const before=copy(g.s)
 g.read(`paintGameArt('${part}',{x:0,y:57,w:360,h:190})`)
 assert.deepEqual(copy(g.s),before)
}
const fx=launch(name);fx.press('照看两岸部族');fx.press('降下甘霖')
assert.equal(fx.read('G.run===S'),true)
assert.deepEqual(copy(fx.read('G.before')),[[12,7,1,0],[12,7,1,0]])
assert(!('before' in fx.s)&&!('run' in fx.s))
fx.read('reset()');assert.equal(fx.read('G.run===S'),false,'new games must not show another run’s spell receipt')
console.log('R13 god: zero forests, extinct shores, actual monuments and pure shared-world projection passed')

// Compare all gameplay state against the R12 implementation if a frozen source is supplied.
// Action decisions use real available options; only a seed/date is held fixed, no invented outcomes.
if(process.env.R13_GOD_BASELINE){
 const source=fs.readFileSync(process.env.R13_GOD_BASELINE,'utf8')
 let turns=0,endings=new Set(),frozen=0
 for(const width of [320,390])for(let seed=1;seed<=32;seed++){
  const old=launch(name,{source,width,seed}),now=launch(name,{width,seed})
  old.press('照看两岸部族');now.press('照看两岸部族')
  old.s.seed=now.s.seed=20800+seed
  // Both versions intentionally use a corrected place name in only the initial instruction.
  old.s.event=now.s.event
  for(let i=0;i<20&&!old.s.end;i++){
   if(old.s.council){
    const project=(old.s.i===5?['梯田','渡口']:old.s.i===10?['灯塔','星图']:['神庙','粮仓'])[(seed+i)%2]
    old.press(project);now.press(project)
   }
   const next=seed%2?old.read('prayer()[S.promised||0]'):null
   const shore=next?next[0]:(seed+i)%2
   old.tap(50+shore*168,280);now.tap(50+shore*168,280)
   const spell=next?next[1]:(seed*3+i*7)%3
   for(const x of [old,now])x.press(['降下甘霖','赐予火种','放飞白鸭'][spell])
   turns++
   assert.deepEqual(copy(now.s),copy(old.s),'rule / RNG / settlement changed at '+seed+'/'+i)
   if(i%4===1){const save=copy(old.storage);const restored=launch(name,{width,storage:copy(save),seed:444});restored.tick();assert.deepEqual(copy(restored.s),copy(old.s),'R12 save changed on R13 boot');frozen++}
  }
  if(old.s.end)endings.add(old.s.end[0])
 }
 console.log('R13 god: R12-equivalent '+turns+' actual simulated-touch turns; '+frozen+' cold restores; endings '+[...endings])
}
