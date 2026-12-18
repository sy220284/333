// R9 本机剧情玩法：新故事会改变处境，经典房间/旧存档保持原有语义。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const party='全群只有一个正常人',relay='借我一分钟'
const p=require('../'+party+'/client/rules'),b=require('../'+relay+'/client/rules')
const now=1800000000000,copy=x=>JSON.parse(JSON.stringify(x))
function partyRoom(id='island',n=4){const r=p.create(0);for(let i=1;i<n;i++)p.act(r,i,{op:'join'},now);p.openLocal(r,id);p.act(r,0,{op:'start'},now);return r}
function voteRound(r,votes){votes.forEach((v,i)=>p.act(r,i,{op:'vote',round:r.round,v},now))}
function partyStory(){
 for(const id of ['island','market']){
  const a=partyRoom(id),b=copy(a),frozen=copy(p.view(a,0).q)
  a.roles=b.roles=[0,1,2,3];voteRound(a,[0,0,0,1]);voteRound(b,[2,2,2,1])
  assert.deepEqual(p.view(a,0).q,frozen,'揭晓必须保留刚投过的题目')
  assert.notDeepEqual(a.story.a,b.story.a,'多数选择改变公共处境')
  assert.deepEqual(a.scores,b.scores,'同样票型的任务积分不被剧情加分污染')
  assert(p.view(a,0).scene.previous.includes(frozen[1][0]))
  p.act(a,0,{op:'next',round:0},now);p.act(b,0,{op:'next',round:0},now)
  assert.notDeepEqual(p.view(a,0).q,p.view(b,0).q,'下一题随公共处境变化')
  assert(!('recap' in p.view(a,0)))
  const visible=copy(p.view(a,0));a.roles[1]=5;a.votes[1]=2
  const changed=copy(p.view(a,0));changed.total=visible.total
  assert.deepEqual(changed,visible,'秘密任务和选票不能进入情境提示')
  const tie=partyRoom(id),before=tie.story.a.slice();voteRound(tie,[0,0,1,1])
  assert.deepEqual(tie.story.a,before);assert(p.view(tie,0).scene.previous.includes('并列'))
  const absent=partyRoom(id);p.act(absent,0,{op:'timeout',round:0},now+180000)
  assert(p.view(absent,0).scene.previous.includes('无人'))
  const run=partyRoom(id,3)
  while(run.phase!=='end'){
   const q=p.view(run,0).q
   assert.equal(new Set(q[1]).size,3)
   assert(p.view(run,0).scene.effects.every(s=>s.length&&s.includes('→')))
   voteRound(run,[0,1,2])
   if(run.phase!=='end')p.act(run,0,{op:'next',round:run.round},now)
  }
  assert(p.view(run,0).scene.ending)
  assert(run.history.filter(s=>s.startsWith('圆桌决定')).length>=5)
 }
 const old=p.create(0);for(let i=1;i<4;i++)p.act(old,i,{op:'join'},now)
 p.act(old,0,{op:'start',story:'island'},now)
 assert(!p.view(old,0).scene&&!old.story,'网络动作不能开启本机扩展')
 assert.throws(()=>p.openLocal(old,'island'))
 console.log('R9 派对：两组情境、多数后果、并列/缺席、秘密隔离、经典兼容通过')
}
function relayStory(){
 const r=b.create(0);b.openLocal(r,'station');b.act(r,0,{op:'claim',round:0},now)
 const choose=(obj,v)=>{if(obj.owner<0)b.act(obj,0,{op:'claim',round:obj.turn},now);b.act(obj,0,{op:'move',step:obj.step,round:obj.turn,v,...(obj.step%3===2&&obj.step<14?{letterMode:2}:{})},now)}
 assert(b.view(r,0).q[0].includes('车站'))
 const other=copy(r);choose(r,0);choose(other,1)
 choose(r,0);choose(other,0);choose(r,0);choose(other,0)
 assert.notDeepEqual(b.view(r,0).q,b.view(other,0).q)
 assert(b.view(r,0).origin.includes('六岁'))
 while(r.step<15)choose(r,r.step%2)
 assert.equal(b.view(r,0).phase,'end')
 assert.equal(b.causalTrail(r.history).length,7)
 assert.equal(b.causalTrail(r.history.filter(s=>!s.startsWith('1号 · 六岁'))).length,0,'缺页不编造旧选择')
 const old=b.create(0);b.act(old,0,{op:'claim',round:0,chapter:'station'},now)
 assert(!b.view(old,0).chapterTitle&&!old.chapter,'网络动作不能开启新篇章')
 assert.throws(()=>b.openLocal(r,'station'))
 // 穷举新篇章 32768 条完整人生的有界数值、分支和回看。
 for(let bits=0;bits<32768;bits++){
  const run=b.create(0);b.openLocal(run,'station')
  for(let i=0;i<15;i++)choose(run,(bits>>i)&1)
  assert(run.a.every(Number.isFinite)&&run.a[0]>=0)
  assert.equal(b.causalTrail(run.history).length,7)
  assert(b.view(run,0).q.length===0)
 }
 console.log('R9 接力：新篇章、7组跨棒回响、32768条完整人生与旧档兼容通过')
}
partyStory();relayStory()

function randomness(){
 const scenarios=new Set(),lives=new Set(),outcomes=new Set()
 for(let seed=0;seed<30;seed++){
  const r=p.create(0);for(let i=1;i<4;i++)p.act(r,i,{op:'join'},now)
  p.openLocal(r,'island',seed);p.act(r,0,{op:'start'},now)
  const before=copy(p.view(r,0));assert.deepEqual(p.view(copy(r),0),before,'同一存档保持问题与后果')
  scenarios.add(JSON.stringify(before.scene.effects))
  const life=b.create(0);b.openLocal(life,'station',seed)
  while(life.step<15){
   if(life.owner<0)b.act(life,0,{op:'claim',round:life.turn},now)
   const seen=b.view(life,0);assert.deepEqual(b.view(copy(life),0),seen)
   if(life.step===4)lives.add(seen.q[0])
   b.act(life,0,{op:'move',round:life.turn,step:life.step,v:0},now)
  }
  outcomes.add(life.a.join(','))
 }
 assert(scenarios.size>=4,'种子改变选项排序和票位对应后果')
 assert(lives.size===3&&outcomes.size>=3,'新人生种子改变真实事件与结局数值')
 for(const name of [party,relay]){
  assert.equal(fs.readFileSync(name+'/client/rules.js','utf8'),fs.readFileSync(name+'/cloud/room/rules.js','utf8'))
  const endpoint=fs.readFileSync(name+'/cloud/room/index.js','utf8')
  assert(!endpoint.includes('openLocal'),'在线入口不会开启本地扩展')
 }
 console.log('R9 随机性：30种子跨局变化、存档不重抽、规则镜像/线上入口不变通过')
}
function boot(name,saved){
 const disk={},ev={},texts=[]
 if(saved)disk[name+'@1']=JSON.stringify({active:true,history:[],...saved})
 let app,frame,clock=now
 const canvas=new Proxy({fillText:s=>texts.push(String(s)),measureText:s=>({width:String(s).length*13}),
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
 {get:(o,k)=>o[k]??(()=>{})})
 const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),createCanvas:()=>({getContext:()=>canvas}),
 getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
 for(const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+e]=f=>ev[e]=f
 const read=s=>vm.runInContext(s,app)
 function launch(){texts.length=0;app=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return clock}},require:()=>name===party?p:b});read(fs.readFileSync(name+'/client/game.js','utf8'))}
 launch()
 return {get s(){return read('S')},has:s=>texts.some(t=>t.includes(s)),texts,
 tap(y,x=180){texts.length=0;const[a,c,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+x*z,clientY:c+y*z}]});ev.TouchEnd()},
 step(){texts.length=0;clock+=1000;frame()},reload(){ev.Hide();launch();ev.Show({});this.step()}}
}
function ui(){
 for(const id of ['island','market']){
  const g=boot(party);g.tap(437);g.tap(400);g.tap(405);if(id==='market')g.tap(405)
  assert.equal(g.s.local.story.id,id)
  assert(g.has(id==='island'?'荒岛一夜':'深夜夜市'))
  g.tap(451)
  for(let n=0;n<4;n++){
   g.tap(304);g.step();assert(g.has('多数选中'))
   if(n===0){const seed=g.s.local.story.seed,current=copy(g.s.state.q);g.reload();assert(g.s.cover);g.tap(304);assert.equal(g.s.local.story.seed,seed);assert.deepEqual(copy(g.s.state.q),current)}
   g.tap(365+(n===3?55:0))
  }
  assert.equal(g.s.state.phase,'reveal');assert(g.has('多数决定'))
  const next=copy(g.s.local);g.tap(451);g.tap(304);g.step()
  assert(g.has('多数决定')&&g.s.state.round===1)
  assert.notEqual(g.s.state.q[0],next.story.current[0])
 }
 const g=boot(relay);g.tap(437);g.tap(570);assert(g.has('小城来信'));g.tap(455)
 const seed=g.s.local.chapter.seed
 while(!g.s.end){
  if(g.s.cover)g.tap(304)
  if(g.s.state.owner<0)g.tap(425)
  if(g.s.state.step===4){const q=copy(g.s.state.q);g.reload();assert(g.s.cover);g.tap(304);assert.deepEqual(copy(g.s.state.q),q);assert.equal(g.s.local.chapter.seed,seed)}
  g.tap(425)
  if(g.s.letter)g.tap(545)
 }
 assert(g.s.end[1].includes('小城来信')&&g.s.end[1].includes('7 组人生回响'))
 assert(g.s.history.filter(s=>s.includes('→')).length===7)
 const old=boot(relay);old.tap(437);old.tap(455);assert(!old.s.local.chapter)
 console.log('R9 触控：两情境开局/投票/揭晓/下一轮，新篇章15站/冷启动/结局，经典默认通过')
}
randomness();ui()
