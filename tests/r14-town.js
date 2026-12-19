// R14: truthful town scene and explicit place actions; browser test separately proves real touch.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const title='谁偷了我的时间',g=launch(title)
assert.equal(g.read('typeof townWorld'),'function','all town views need the same public-state projection')
g.press('接管钟楼小镇')
const world=()=>copy(g.read('townWorld(S)'))
for(const p of [0,3,14,32,67]){
 Object.assign(g.s,{p,b:[0,0,0],food:0,g:0,q:24,clue:0,factIds:[],end:['空荡的钟楼','']})
 assert.equal(world().people,p);assert.deepEqual(world().buildings,[0,0,0]);assert.equal(world().restored,false)
}
Object.assign(g.s,{p:14,b:[3,2,1],food:29,g:12,clue:2,factIds:[0,2],caseConfirmed:true,end:['远方的灯火','']})
assert.equal(world().restored,true);assert.equal(world().food,29)
for(const part of ['home','result']){const before=copy(g.s);g.read(`paintGameArt('${part}',{x:0,y:57,w:360,h:190})`);assert.deepEqual(copy(g.s),before)}
Object.assign(g.s,{clue:3,caseConfirmed:false,caseOpen:true});assert.equal(world().solved,false,'three clues still awaiting a hearing must not show a sealed warehouse');assert.equal(world().restored,false)
g.s.caseOpen=false;assert.equal(world().solved,true)
// A hidden culprit, unknown key-owner and future side-case answers cannot alter the projection.
Object.assign(g.s,{clue:0,factIds:[],caseConfirmed:false,end:undefined})
let base=world()
for(let culprit=0;culprit<3;culprit++)for(let keyOwner=0;keyOwner<3;keyOwner++)for(const reverse of [false,true]){
 Object.assign(g.s,{culprit,keyOwner,reverse});assert.deepEqual(world(),base)
}
// Places are inspection first, not new spend/advance hit areas.
const a=launch(title);a.press('接管钟楼小镇');const opening=copy(a.s)
a.tap(53,179);assert(a.has('麦田 · 生产地块'));assert.deepEqual(copy(a.s),opening)
a.press('扩建麦田');assert.equal(a.s.b[0],opening.b[0]+1);assert.equal(a.s.g,opening.g-4)
a.press('回到全镇');assert(a.has('麦田 × 2'))
a.tap(287,213);assert(a.has('粮仓 · 公开卷宗'));assert(a.has('未取得'))
a.press('翻开线索簿');assert(a.has('钟楼线索簿'))
console.log('R14 town: state-exact world, no hidden-solution influence, pure art and explicit map actions passed')

// Frozen-source differential test. Node touch/time simulation, not a browser playthrough.
if(process.env.R14_TOWN_BASELINE){
 const source=fs.readFileSync(process.env.R14_TOWN_BASELINE,'utf8');let turns=0,restores=0
 for(const width of [320,390])for(let seed=1;seed<=16;seed++){
  const old=launch(title,{source,width,seed}),now=launch(title,{width,seed})
  for(const g of [old,now])g.press(seed%2?'接管钟楼小镇':'挑战  ·  漫长冬季')
  function both(action){action(old);action(now);assert.deepEqual(copy(now.s),copy(old.s),'state diverged seed '+seed+' season '+old.s.q)}
  both(g=>g.press('麦田 × 1'))
  for(let n=0;n<30&&!old.s.end;n++){
   both(g=>g.tick(60010));turns++
   if(old.s.thefts>old.s.clue&&!old.read('caseClosed()')&&old.s.g>=2)both(g=>g.press('追查·2齿轮'))
   if(old.s.caseOpen){const culprit=old.s.culprit;both(g=>g.press(['阿穗','阿澈','老温'][culprit]+' · '));both(g=>g.press('确认结案 · 返回小镇'))}
   if(old.s.end)break
   const k=(n+seed)%3,level=old.s.b[k]
   if(old.s.g>=3+level&&level<3)both(g=>g.press(['麦田','工坊','书院'][k]+' × '+level))
   if(n%6===2){
    const storage=copy(old.storage),base=launch(title,{source,storage:copy(storage),width,seed:555}),fresh=launch(title,{storage:copy(storage),width,seed:555})
    base.tick();fresh.tick();assert.deepEqual(copy(fresh.s),copy(base.s),'old save migration changed state');restores++
   }
  }
 }
 console.log('R14 town: '+turns+' baseline-equivalent turns; '+restores+' frozen-source cold restores')
}
