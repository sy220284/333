// R9: real state transitions, save/resume, bounded rewards, and canvas touch paths.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const clone = x => JSON.parse(JSON.stringify(x))
function launch(name) {
  const source = new vm.Script(fs.readFileSync(name+'/client/game.js','utf8'))
  const storage={}, events={}, rows=[]
  const ctx=new Proxy({measureText:s=>({width:String(s).length*12}),fillText:(s,x,y)=>rows.push({s:String(s),x,y}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get:(o,k)=>o[k]||(()=>{})})
  const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),createCanvas:()=>({getContext:()=>ctx}),
    getStorageSync:k=>storage[k],setStorageSync:(k,v)=>{storage[k]=clone(v)}}
  for(const event of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+event]=cb=>{events[event]=cb}
  let game,frame,now=20001*86400000
  const read=s=>vm.runInContext(s,game)
  function boot(){game=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}},Math});source.runInContext(game)}
  boot()
  return {read,get s(){return read('S')},redraw(){rows.length=0;now+=2200;frame()},line:s=>rows.some(r=>r.s.includes(s)),
    tap(x,y){const [ox,oy,scale]=read('[ox,oy,scale]');events.TouchStart({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]});events.TouchEnd({});this.redraw()},
    resume(){events.Hide();boot();events.Show({});this.redraw()}}
}
function variants(){
  const diary=launch('如果那天');diary.tap(180,439)
  assert.equal(diary.read('typeof promiseTerms'), 'function', 'randomized old-object terms must be available')
  diary.s.storySeed=0;const d0=clone(diary.read('promiseTerms()'))
  diary.s.storySeed=1;const d1=clone(diary.read('promiseTerms()'))
  assert.equal(d0.cost,2);assert.equal(d1.cost,3);assert.equal(d1.sale,8)
  diary.resume();assert.deepEqual(clone(diary.read('promiseTerms()')),d1,'reopen keeps the displayed quote')
  const family=launch('我死后成了祖宗');family.tap(180,439)
  Object.assign(family.s,{i:2,trade:0,storySeed:0})
  const f0=clone(family.read('commissionOffer()'))
  family.s.storySeed=1;const f1=clone(family.read('commissionOffer()'))
  assert.equal(f0.cost,6);assert.equal(f1.cost,8);assert.notDeepEqual(f0.jobs,f1.jobs)
  family.resume();assert.deepEqual(clone(family.read('commissionOffer()')),f1)
  const god=launch('今天轮到你当神');god.tap(180,438)
  god.s.storySeed=0;const v0=clone(god.read('voyageTerms(0)'))
  god.s.storySeed=1;const v1=clone(god.read('voyageTerms(0)'))
  assert.equal(v0.cost,3);assert.equal(v1.cost,4);assert(v1.gain>v0.gain)
  god.resume();assert.deepEqual(clone(god.read('voyageTerms(0)')),v1)
}
function notebook(){
  for(const island of [false,true])for(const variant of [0,1]){
    const g=launch('如果那天');g.tap(180,island?556:439);g.s.storySeed=variant
    g.tap(180,412);g.tap(180,412)
    assert.equal(g.s.i,2)
    assert(g.line('旧物来信'),'visible invitation, not hidden-only gameplay')
    const old=clone(g.s);g.tap(180,96);assert(g.line(island?'小渡船':'相机'))
    g.tap(180,599);assert.deepEqual(clone(g.s),old,'closing invitation changes no resources')
    const before=g.s.a[0]
    g.tap(180,96);g.tap(180,458)
    assert.equal(g.s.a[0],before-(variant?3:2));assert.equal(g.s.promise.stage,'waiting')
    const accepted=clone(g.s);g.read('choosePromise(0)');assert.deepEqual(clone(g.s),accepted,'duplicate invitation cannot pay twice')
    g.resume();assert.equal(g.s.promise.owner,0)
    while(g.s.i<5)g.tap(180,412)
    assert(g.s.stops[5].promise,'checkpoint includes promised object')
    assert.equal(g.s.stops[5].storySeed,variant,'checkpoint includes its run variation')
    g.tap(180,521);assert.equal(g.s.path[0],1)
    while(g.s.i<7)g.tap(180,412)
    const a=clone(g.s.a),b=clone(g.s.b)
    g.tap(180,96);assert(g.line('另一页'))
    g.tap(180,458)
    assert.deepEqual(clone(g.s.a),a,'promise follows original person, not current page')
    assert.equal(g.s.b[1],b[1]+3);assert.equal(g.s.b[2],b[2]-2)
    assert.equal(g.s.promise.stage,'shared')
    const pure=clone(g.s);g.read('pathsFor(1,fork(),fork(oppositePath()))');assert.deepEqual(clone(g.s),pure,'forecast is pure')
    const result=clone(g.read('pathsFor(1,fork(),fork(oppositePath()))'))
    g.tap(180,467);assert.deepEqual(clone(g.s.a),result.a);assert.deepEqual(clone(g.s.b),result.b)
    g.resume();assert.equal(g.s.promise.stage,'shared')
    while(!g.s.end)g.tap(180,412)
    g.tap(265,546);g.tap(180,555)
    assert.equal(g.s.i,5);assert.equal(g.s.promise.stage,'waiting','rewind restores earlier contract, not future payoff')
    const legacy=launch('如果那天');legacy.tap(180,island?556:439)
    Object.assign(legacy.s,{i:8,path:[0,0,0,0,0,0,0,0]});delete legacy.s.promise
    legacy.resume();assert(!legacy.line('旧物来信'),'late legacy save does not invent old purchase')
    while(!legacy.s.end)legacy.tap(180,412)
  }
}
function family(){
  for(const job of [0,1,2])for(const variant of [0,1]){
    const g=launch('我死后成了祖宗');g.tap(180,439)
    Object.assign(g.s,{i:2,g:40,p:8,r:5,f:10,trade:job,offer:true,storySeed:variant})
    g.redraw();assert(g.line('乡约工程'))
    g.tap(180,594);assert(g.line('两代'))
    g.tap(180,514);assert.equal(g.s.g,40-(variant?8:6));assert.equal(g.s.offer,false)
    assert.equal(g.s.commission.left,2)
    const snapshot=clone(g.s);g.read('acceptCommission()');assert.deepEqual(clone(g.s),snapshot)
    g.resume();const required=clone(g.s.commission.jobs)
    const first=g.read('yearPlan({name:"沈小川",t:'+required[0]+'},'+required[0]+',0)')
    assert.deepEqual(clone(g.s),snapshot,'preview copies commission progress')
    assert.equal(first.next.commission.left,1)
    Object.assign(g.s,clone(first.next));g.s.i++
    g.resume();const before=clone(g.s)
    const without=g.read('(()=>{const keep=S.commission;delete S.commission;const p=yearPlan({name:"沈小林",t:'+required[1]+'},'+required[1]+',0);S.commission=keep;return p})()')
    const second=g.read('yearPlan({name:"沈小林",t:'+required[1]+'},'+required[1]+',0)')
    assert.equal(second.next.commission,null);assert.equal(second.next.g,without.next.g+(variant?16:12))
    assert.equal(second.next.r,without.next.r+4);assert.equal(second.next.f,without.next.f+2)
    assert(second.notes.some(s=>s.includes('落成')))
    assert.deepEqual(clone(g.s),before)
  }
  const low=launch('我死后成了祖宗');low.tap(180,439)
  Object.assign(low.s,{i:2,g:6,trade:0,offer:true});low.read('acceptCommission()');assert.equal(low.s.g,6);assert(!low.s.commission)
  const miss=launch('我死后成了祖宗');miss.tap(180,439)
  Object.assign(miss.s,{i:10,g:40,p:10,offer:true,trade:0});miss.read('acceptCommission()');assert(miss.s.commission,'two final generations are sufficient')
  for(let n=0;n<2;n++){const p=miss.read('yearPlan({name:"沈末",t:2},2,0)');Object.assign(miss.s,clone(p.next));miss.s.i++}
  assert.equal(miss.s.commission,null);assert(miss.s.commissionReceipt.includes('退回 2'))
  const old=launch('我死后成了祖宗');old.tap(180,439);old.resume();assert(old.read('yearPlan(S.kids[0],S.kids[0].t,0)').next.g!=null)
}
function voyage(){
  for(const kind of [0,1])for(const variant of [0,1]){
    const g=launch('今天轮到你当神');g.tap(180,438)
    Object.assign(g.s,{i:2,k:0,storySeed:variant,tribes:[[20,12,8,3],[20,8,8,3]]})
    g.redraw();assert(g.line('海路'))
    const snapshot=clone(g.s);g.tap(180,224);assert(g.line('航行三世纪'))
    g.tap(180,599);assert.deepEqual(clone(g.s),snapshot)
    g.tap(180,224);g.tap(180,kind?514:459)
    assert.equal(g.s.voyage.target,1);assert.equal(g.s.voyage.due,5)
    assert.equal(g.s.tribes[0][kind?2:1],snapshot.tribes[0][kind?2:1]-(variant?4:3))
    const launched=clone(g.s);g.read('launchVoyage('+kind+')');assert.deepEqual(clone(g.s),launched)
    g.resume();g.s.k=1
    const pure=clone(g.s),forecast=clone(g.read('century('+kind+')'))
    assert.deepEqual(clone(g.s),pure,'voyage forecast cannot settle repeatedly')
    assert.equal(forecast.state.voyage,null);assert.equal(forecast.state.voyages[0].result,'arrived')
    g.read('age('+kind+')');assert.deepEqual(clone(g.s.tribes),forecast.state.tribes)
    assert(g.s.event.includes('抵岸'));g.resume();assert.equal(g.s.voyages.length,1)
    assert(!g.read('canLaunchVoyage('+kind+')'),'completed cargo cannot farm another reward')
  }
  const g=launch('今天轮到你当神');g.tap(180,438)
  Object.assign(g.s,{i:2,k:0,storySeed:0,tribes:[[20,12,8,0],[20,8,8,0]]});g.read('launchVoyage(0)')
  for(let i=0;i<3;i++)g.read('age(2)')
  assert.equal(g.s.voyage,null);assert.equal(g.s.voyages[0].result,'returned')
  assert(g.s.event.includes('返航'))
  const old=launch('今天轮到你当神');old.tap(180,438);old.resume();assert(old.read('century(0)').state.i===1)
  Object.assign(old.s,{i:18,tribes:[[20,12,8,0],[20,8,8,0]]});assert(!old.read('canLaunchVoyage(0)'),'late departure cannot overrun ending')
}
variants();notebook();family();voyage()
console.log('R9 story: notebook promises, intergenerational projects, sea voyages; choices, pure previews, deadlines, resume, old saves and rewinds passed')
