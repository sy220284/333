// R17 family: navigation metadata is derived from public layer only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('我死后成了祖宗/client/game.js','utf8').split('// 独立微信小游戏')[0]
const g=vm.createContext({});vm.runInContext(source,g);const read=s=>vm.runInContext(s,g)
assert.equal(read('typeof keyboardScreen'),'function','family keyboard pilot must opt in')
for(const [state,screen,heading]of [
 [{i:0,sel:-1},'family:0:heirs','第1代 · 挑选继承人'],
 [{i:1,sel:0},'family:1:dream','第2代 · 顺志或托梦'],
 [{i:2,offer:true},'family:2:offer','第2代家议'],
 [{i:3,decree:true},'family:3:decree','修订祖训'],
 [{i:3,betrothal:true},'family:3:kinship','两姓之约']
]){g.S=state;const before=JSON.stringify(state);assert.equal(read('keyboardScreen()'),screen);assert.equal(read('keyboardHeading()'),heading);assert.equal(JSON.stringify(state),before)}
g.S={i:2,sel:-1,offer:true};read('commissionRead={run:S}');assert.equal(read('keyboardScreen()'),'family:2:commission');assert.equal(read('keyboardHeading()'),'乡约工程');read('familyRead={run:S,generation:1,notePage:0}');assert.equal(read('keyboardScreen()'),'family:2:book');assert.equal(read('keyboardHeading()'),'沈氏家传');read('familyRead.generation=12;familyRead.notePage=2');assert.equal(read('keyboardScreen()'),'family:2:book','book buttons must keep their focus while browsing');
const secret=new Proxy({}, {get(){throw Error('metadata read private or future payload')}});g.S={i:4,sel:0,kids:secret,history:secret,lineage:secret};assert.equal(read('keyboardScreen()'),'family:4:dream');assert.equal(read('keyboardHeading()'),'第5代 · 顺志或托梦');
console.log('R17 family navigation: public-only, distinct active layers, stable book and immutable game state passed')

const {launch}=require('./r10-story'),{createHash}=require('node:crypto')
const title='我死后成了祖宗',current=fs.readFileSync(title+'/client/game.js','utf8'),baseline=require('./fixtures/r17-family-r16-parity.json')
// Frozen R16 full-state receipts are portable, including shallow checkouts without local commits.
// Static parity complements (never replaces) actual browser input tests.
let generations=0
for(let seed=0;seed<24;seed++){
 const g=launch(title,{seed,source:current}),states=[];g.tap(180,439)
 for(let n=0;n<12&&!g.s.end;n++){
  if(g.s.offer)g.press('出租一年');if(g.s.decree)g.press('勤俭持家');if(g.s.betrothal)g.press('江南陆家')
  const plans=g.read('S.kids.map((k,i)=>({i,...yearPlan(k,k.t,0)}))'),safe=plans.filter(p=>!p.lost),best=(safe.length?safe:plans).sort((a,b)=>b.next.g-a.next.g||b.next.p-a.next.p)[0]
  g.tap(180,403+best.i*55);g.press('顺其自然');states.push(createHash('sha256').update(JSON.stringify(g.s)).digest('hex'));generations++
 }
 assert.deepEqual(states,baseline.seeds[seed],'R16/new complete rules state seed '+seed)
}
const captured=current.replace('const title =','wx.presentAccessibleFrame=f=>globalThis.semantic=f;\nconst title =')
const book=launch(title,{source:captured,seed:11});book.tap(180,439);book.tap(180,403);book.press('顺其自然');book.tap(180,403);book.press('顺其自然');book.s.lineage[0].notes=['PAST_NOTE_NOT_YET_OPEN'];book.s.unreadPrivateMemory='PRIVATE_MEMORY_NEVER_PUBLIC';book.tick();book.press('翻开家传')
const frameText=()=>book.read('JSON.stringify({texts:semantic.texts,controls:semantic.controls,heading:semantic.heading,screen:semantic.screen})')
assert(!frameText().includes('PAST_NOTE_NOT_YET_OPEN'));assert(!frameText().includes('PRIVATE_MEMORY_NEVER_PUBLIC'))
book.press('上一代');assert(frameText().includes('PAST_NOTE_NOT_YET_OPEN'),'selected already-settled note appears when it is actually drawn')
book.tap(308,162);assert(!frameText().includes('PAST_NOTE_NOT_YET_OPEN'));assert(book.has('这一代尚未结算'));assert(!frameText().includes('PRIVATE_MEMORY_NEVER_PUBLIC'));assert(!frameText().includes('天下名门'))
console.log('R17 family: baseline economics/RNG parity '+generations+' generations across 24 seeds; selected-only record and private payload nonexposure passed')
