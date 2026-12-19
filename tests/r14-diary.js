// R14: only authored choices become visible artifacts. Reading never writes or consumes RNG.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {launch,enterDiary,copy}=require('./r10-story')
const title='如果那天'
function facts(){
 const g=launch(title);g.tap(180,439)
 assert.equal(g.read('typeof diaryFacts'),'function','project real diary facts before drawing any artifacts')
 assert.deepEqual(copy(g.read('diaryFacts(0).entries')),[])
 const before=copy(g.s);g.read('diaryFacts(0)');g.read('diaryFacts(1)');assert.deepEqual(copy(g.s),before)
 g.tap(180,412)
 let a=copy(g.read('diaryFacts(0)')),b=copy(g.read('diaryFacts(1)'))
 assert.equal(a.entries[0].action,'把我的小说登上去');assert.equal(b.entries[0].action,'替同桌登寻人启事')
 assert.equal(a.entries[0].variant,0);assert.equal(b.entries[0].variant,1)
 assert.equal(a.entries.length,1);assert.equal(a.item,null);assert.equal(a.letter,null)
 while(g.s.i<5)g.tap(180,412)
 a=copy(g.read('diaryFacts(0)'));b=copy(g.read('diaryFacts(1)'))
 g.press('交换人生')
 assert.deepEqual(copy(g.read('diaryFacts(0).entries')),b.entries,'life history moves with people, not screen position')
 assert.deepEqual(copy(g.read('diaryFacts(1).entries')),a.entries)
 const old=copy(g.s);g.read('S.path[0]=null');assert.equal(g.read('diaryFacts(0).entries.some(e=>e.i===0)'),false)
 g.read('S.letter={source:0,choice:0,open:true,joined:true}');assert.equal(g.read('diaryFacts(0).letter'),null,'unknown original identity must not manufacture a sender')
 Object.assign(g.s,old)
}
function objects(){
 for(const island of [false,true])for(const swap of [false,true]){
  const g=enterDiary({island,swap}),side=swap?1:0
  const own=copy(g.read(`diaryFacts(${side})`));assert.equal(own.item.stage,'shared');assert.equal(own.item.present,true)
  assert.equal(g.read(`diaryFacts(${1-side}).item`),null)
  g.tap(180,412)
  const q=g.read(side?'fork(oppositePath())':'fork()'),slot=+Object.keys(q.promiseActions)[0]
  g.tap(180,412+55*(swap?1-slot:slot))
  const receipt=copy(g.s.promise.receipts[8]);assert.equal(g.read(`diaryFacts(${side}).entries.find(e=>e.i===8).receipt`),receipt.receipt)
  assert.equal(g.read(`diaryFacts(${side}).entries.find(e=>e.i===8).oldItemUse`),true)
  const before=copy(g.s);g.tick();g.resume();assert.deepEqual(copy(g.s),before)
  g.read("S.promise.stage='sold'");const sold=copy(g.read(`diaryFacts(${side}).item`));assert.equal(sold.present,false);assert.equal(sold.stage,'sold')
  assert.equal(g.read(`diaryFacts(${side}).entries.find(e=>e.i===8).oldItemUse`),true,'sold now never erases a real historical use')
 }
}
function album(){
 const g=launch(title);g.tap(180,439);g.tap(180,412);g.tap(180,467)
 const before=copy(g.s);g.press('逐站图册');assert(g.has('两个人，同一岁'));assert(g.has('第2站'))
 g.press('上一站');assert(g.has('把我的小说登上去'));assert(g.has('替同桌登寻人启事'))
 g.press('下一站');assert(g.has('留下，陪奶奶过日子'));g.press('合上图册');assert.deepEqual(copy(g.s),before)
 g.tap(180,412);g.tap(180,412);const echo=copy(g.s);g.press('逐站图册');g.press('回看第1站');assert(g.has('第1站'));g.press('合上图册');assert.deepEqual(copy(g.s),echo)
}
function endings(){
 const g=enterDiary();while(!g.s.end)g.tap(180,412)
 assert(g.has('卷末留存')||g.has('两页合订'))
 assert.equal(g.read('typeof diaryFinale'),'function','ending artifacts follow saved outcome, not a selected old memory')
 assert.equal(g.read('diaryFinale(0).name'),g.s.end[0]);assert.equal(g.read('diaryFinale(0).motif'),'news')
 assert(g.has('校报最后一版'))
 assert(g.has('相机 · 共用中'),'finale shows actual object rather than a train-station cover')
 const s=copy(g.s);g.read("paintGameArt('result',{x:0,y:57,w:360,h:190})");assert.deepEqual(copy(g.s),s)
 const legacy=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/r10-story-legacy.json')))
 for(const f of legacy.cases.filter(f=>f.name===title)){
  const old=launch(title,{storage:copy(f.storage)});const before=copy(old.s)
  old.read('diaryFacts(0)');old.read('diaryFacts(1)');old.resume();assert.deepEqual(copy(old.s),before)
 }
}
function parity(){
 if(!process.env.R14_BASE_SOURCE)return console.log('R14 parity: baseline not supplied; run R14_BASE_SOURCE for before/after comparison')
 const source=fs.readFileSync(process.env.R14_BASE_SOURCE,'utf8')
 for(let seed=0;seed<24;seed++)for(const island of [false,true]){
  const a=launch(title,{seed,source}),b=launch(title,{seed});const games=[a,b]
  for(const g of games)g.tap(180,island?556:439)
  for(let i=0;i<12;i++){
   for(const g of games){if(i===2){g.press('旧物来信');g.press(seed%3?'修好留下':'现在转让');if(g.read('promiseRead?.run===S'))g.press('收好来信')}
    if([5,9].includes(i)&&seed%2)g.press('交换人生')
    if(i===7&&g.s.promise?.stage==='waiting'){g.press('旧约待兑现');g.press(seed%4?'留给大家共用':'交给收藏者');if(g.read('promiseRead?.run===S'))g.press('收好来信')}
    if(i===3&&seed%2)g.tap(180,532)
    if(i===9&&g.s.letter)g.tap(180,580)
    g.tap(180,412+55*((seed+i)%2))}
   assert.deepEqual(copy(b.s),copy(a.s),'unchanged rules at seed '+seed+' island '+island+' step '+i)
  }
 }
}
function historyProjection(){
 for(let seed=0;seed<16;seed++)for(const island of [false,true]){
  const g=launch(title,{seed});g.tap(180,island?556:439);let expected=[[],[]]
  for(let i=0;i<12;i++){
   if(i===2){g.press('旧物来信');g.press(seed%3?'修好留下':'现在转让');if(g.read('promiseRead?.run===S'))g.press('收好来信')}
   if([5,9].includes(i)&&seed%2){g.press('交换人生');expected.reverse()}
   if(i===7&&g.s.promise?.stage==='waiting'){g.press('旧约待兑现');g.press('留给大家共用');if(g.read('promiseRead?.run===S'))g.press('收好来信')}
   if(i===3&&seed%2)g.tap(180,532)
   if(i===9&&g.s.letter)g.tap(180,580)
   const k=(seed+i)%2,q=g.read('fork()'),other=g.read('fork(oppositePath())')
   expected[0].push(q[k+2]);expected[1].push(other[3-k]);g.tap(180,412+55*k)
   assert.equal(g.s.i,i+1)
   for(const side of [0,1])assert.deepEqual(copy(g.read(`diaryFacts(${side}).entries.map(e=>e.action)`)),expected[side],`each drawn event was really offered and selected: ${seed}/${island}/${i}/${side}`)
  }
 }
}
const tests={facts,objects,album,endings,historyProjection,parity}
if(require.main===module)for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(tests)){tests[name]();console.log('R14 diary: '+name+' passed')}
