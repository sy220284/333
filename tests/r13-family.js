// R13 family: truthful generational ledger; no balance or random-stream change.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const title='我死后成了祖宗'
const keys=['g','p','r','f']
const resources=s=>Object.fromEntries(keys.map(k=>[k,s[k]]))
function step(g,mode='natural'){
 g.tap(180,402)
 if(mode==='natural')g.tap(180,568)
 else {g.read('Math.random=()=>'+(mode==='accepted'?0:.999999));g.tap(180,402)}
}
function receipts(){
 for(const width of [320,390])for(const mode of ['natural','accepted','declined']){
  const g=launch(title,{width,seed:11});g.tap(180,439)
  Object.assign(g.s,{g:30,p:12,f:8,w:0});const old=copy(g.s),k=copy(g.s.kids[0]);step(g,mode)
  assert.equal(g.s.lineage?.length,1,'actual settlement must create one durable generational record')
  const row=copy(g.s.lineage[0]);assert.equal(row.name,k.name);assert.equal(row.wish,k.t)
  assert.equal(row.generation,1);assert.deepEqual(row.before,resources(old));assert.deepEqual(row.after,resources(g.s))
  assert.equal(row.accepted,mode==='natural'?null:mode==='accepted')
  assert.equal(row.job,mode==='accepted'?[0,1,2].find(j=>j!==k.t):k.t)
  const snapshot=copy(g.s);g.press('翻开家传');assert(g.has('这一代留下什么'))
  assert(g.has(k.name));assert.deepEqual(copy(g.s),snapshot,'opening history never charges or advances')
  g.press('返回家议');assert.deepEqual(copy(g.s),snapshot)
  g.resume();assert.deepEqual(copy(g.s.lineage[0]),row)
 }
}
function projects(){
 for(const completed of [true,false]){
  const g=launch(title);g.tap(180,439)
  Object.assign(g.s,{i:3,g:40,p:12,f:8,w:0,commission:{name:'测试书市',cost:6,reward:12,jobs:[0,1],seen:[0],left:1}})
  g.s.kids[0].t=completed?1:2
  const preview=copy(g.s);g.read('yearPlan(S.kids[0],S.kids[0].t,0)');assert.deepEqual(copy(g.s),preview)
  step(g)
  assert.equal(g.s.projects?.length,1,'settled project must create exactly one history fact')
  assert.equal(g.s.projects[0].completed,completed)
  assert.equal(g.s.projects[0].generation,4)
  const snap=copy(g.s);g.resume();assert.deepEqual(copy(g.s),snap)
  assert.equal(g.read('estateFacts().projects.length'),completed?1:0,'never draw an unfinished project as a completed estate')
 }
}
function oldSaves(){
 const g=launch(title);g.tap(180,439);step(g)
 delete g.s.lineage;delete g.s.projects;delete g.s.succession
 const old=copy(g.s);g.resume();g.press('翻开家传')
 assert(g.has('旧档仅留姓名与职业'))
 assert.deepEqual(copy(g.s),old,'reading old history must not migrate invented finances or events')
 g.press('返回家议');step(g)
 assert.equal(g.s.lineage.length,1);assert.equal(g.s.lineage[0].generation,2)
 assert.equal(g.read('recordsOfKin()[0].limited'),true)
 assert.equal(g.read('recordsOfKin()[1].limited'),undefined)
}
function estate(){
 const g=launch(title);g.tap(180,439)
 assert.equal(g.read('estateFacts().halls.length'),0)
 Object.assign(g.s,{halls:{1:'沈长川'},books:[2],commission:{name:'尚未完工',left:1,seen:[],jobs:[0,1]},projects:[{name:'旧完工',completed:true,generation:2},{name:'退款项目',completed:false,generation:4}]})
 assert.deepEqual(copy(g.read('estateFacts()')),{halls:[1],books:[2],projects:[{name:'旧完工',completed:true,generation:2}]})
}
function prospects(){
 const g=launch(title);g.tap(180,439);const before=copy(g.s),k=g.s.kids[1]
 g.press('翻开家传');assert(g.has('接棒 · '+k.name),'current chronicle page must let players compare and select actual heirs')
 g.press('接棒 · '+k.name);assert.equal(g.s.sel,1);assert.deepEqual(resources(g.s),resources(before));assert.equal(g.s.i,0)
 assert(g.has('顺其自然 ·'))
 g.press('重选继承人');g.s.offer=true;g.s.i=2;g.s.trade=0;g.tick();g.press('翻开家传');g.press('下一代')
 assert(g.has('先完成本次家议'));assert(!g.has('接棒 ·'))
}
const tests={receipts,projects,oldSaves,estate,prospects}
if(require.main===module)for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(tests)){tests[name]();console.log('R13 family: '+name+' passed')}
module.exports={step,resources}
