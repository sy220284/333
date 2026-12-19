// R18 public-only town text bridge. Node input tests; real keyboard parity lives in browser suite.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const title='谁偷了我的时间',raw=fs.readFileSync(title+'/client/game.js','utf8')
const boot=opts=>launch(title,{...opts,source:'wx.presentAccessibleFrame=f=>globalThis.currentFrame=f;\n'+raw})
const frame=g=>copy(g.read('currentFrame')),text=g=>frame(g).texts.join('\n'),names=g=>frame(g).controls.map(c=>c.name)
const act=(g,n)=>{assert(names(g).includes(n),'missing '+n);g.read(`currentFrame.activate(currentFrame.controls.find(c=>c.name===${JSON.stringify(n)}).id,${JSON.stringify(n)})`);g.tick()}
const g=boot();assert.equal(g.read('typeof keyboardScreen'),'function','town must explicitly opt in to the public text bridge')
g.press('接管钟楼小镇');assert.equal(frame(g).screen,'town:town')
for(const n of ['钟面 · 推进一季，消耗1枚拨针','查看麦田','查看工坊','查看书院','查看粮仓','扩建麦田 · 4 齿轮','扩建工坊 · 3 齿轮','扩建书院 · 3 齿轮'])assert(names(g).includes(n),n)
assert(text(g).includes('人口 4'));assert(!text(g).includes('自动 60 秒'))
const before=copy(g.s);act(g,'查看粮仓');assert.equal(frame(g).screen,'town:place3');assert(text(g).includes('证物 1 · 未取得'));assert.deepEqual(copy(g.s),before)
act(g,'翻开线索簿');assert.equal(frame(g).screen,'town:casebook');assert(!names(g).includes('钟面 · 推进一季，消耗1枚拨针'))
const original=text(g)
for(let culprit=0;culprit<3;culprit++)for(let keyOwner=0;keyOwner<3;keyOwner++)for(const reverse of [false,true]){Object.assign(g.s,{culprit,keyOwner,reverse});g.tick();assert.equal(text(g),original,'unknown identity must not affect readable evidence')}
act(g,'返回小镇');act(g,'集市');assert.equal(frame(g).screen,'town:market');assert(!names(g).some(n=>n.startsWith('钟面')||n.startsWith('查看')))
act(g,'返回小镇');act(g,'查看麦田');act(g,'扩建麦田 · 4 齿轮');assert.equal(g.s.b[0],2);act(g,'回到全镇')
for(let n=0;n<3;n++)act(g,'钟面 · 推进一季，消耗1枚拨针')
act(g,'钟面 · 上发条补拨针');assert.equal(frame(g).screen,'town:winding');assert(names(g).includes('锁定指针'));assert(text(g).includes('每20秒自动恢复1枚拨针'))
act(g,'带着已拿到的拨针回镇');g.tick(20050);act(g,'钟面 · 推进一季，消耗1枚拨针');assert.equal(g.s.q,4)
const resource=copy(g.s);g.tick(180050);assert.equal(g.s.q,4);assert.equal(g.s.food,resource.food)
act(g,'追查·2齿轮');act(g,'线索簿 1/3');assert(text(g).includes(g.read('evidence()[S.factIds[0]]')))
assert(!text(g).includes(g.read('evidence()[2]')),'uncollected lock evidence absent')
for(const setup of [
 {caseBook:false,caseOpen:'early',clue:2,factIds:[0,2],culprit:0,keyOwner:0,excluded:[]},
 {caseBook:false,caseOpen:true,clue:3,factIds:[0,1,2],culprit:0,keyOwner:0,excluded:[]},
 {caseOpen:false,caseReceipt:true},
 {caseReceipt:false,caseConfirmed:true,q:16,relayOpenedAt:1800000000000},
 {relayOpenedAt:undefined,supplyOpenedAt:1800000000000}
]){Object.assign(g.s,setup);g.tick();assert(frame(g).controls.length>1);assert(!names(g).some(n=>n.startsWith('钟面')||n.startsWith('查看麦田')));const before=copy(g.s);for(let i=0;i<20;i++){g.read('keyboardScreen()');g.read('keyboardHeading()')};assert.deepEqual(copy(g.s),before,'semantic routing is pure')}
console.log('R18 town text: named world controls, layers, public evidence only, quiet timers and pure routing passed')

const clock=boot();clock.press('接管钟楼小镇');const screen=frame(clock).screen;clock.tick(60010);assert.equal(clock.s.q,1);assert.equal(frame(clock).screen,screen,'automatic season must keep the same focus screen');
// Exhaust the public boundary independently of random playthroughs. Test fixtures only;
// these synthetic states are not counted as human/browser gameplay.
const boundary=boot();boundary.press('接管钟楼小镇');let checked=0
for(let culprit=0;culprit<3;culprit++)for(let keyOwner=0;keyOwner<3;keyOwner++)for(const reverse of [false,true])for(const ids of[[],[0],[1],[2],[0,1],[0,2],[1,2]]){
 Object.assign(boundary.s,{q:8,culprit,keyOwner,reverse,clue:ids.length,factIds:ids.slice(),caseBook:true,caseOpen:false,caseReceipt:false,caseConfirmed:false,caseDue:undefined,verified:undefined,relayOpenedAt:undefined,supplyOpenedAt:undefined})
 boundary.tick(100);const words=text(boundary),facts=copy(boundary.read('evidence()'))
 for(let i=0;i<3;i++)assert.equal(words.includes(facts[i]),ids.includes(i),'evidence '+i+' subset '+ids)
 for(const end of copy(boundary.read('confessions')))assert(!words.includes(end),'unconfirmed motive absent')
 checked++
}
console.log('R18 town public boundary: '+checked+' key/lock/subset fixtures passed')
// The same public map and resource labels should read as coherent sentences, not tiny decorative fragments.
const compact=boot();compact.press('接管钟楼小镇');const full=text(compact)
assert(frame(compact).texts.includes('镇中地标 · 麦田 1 · 工坊 0 · 书院 0 · 粮仓'))
assert(frame(compact).texts.includes('人口 4 · 粮 8 · 齿轮 5'))
assert(frame(compact).texts.includes('麦田 × 1 · 每季 +2 粮 · 扩建 4 齿轮'))
assert(!frame(compact).texts.includes('工坊空地'));assert(!frame(compact).texts.includes('粮 8'))
