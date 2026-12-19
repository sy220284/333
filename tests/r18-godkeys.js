// R18: public God controls, current-layer semantics and rule/RNG parity.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
const {launch,copy}=require('./r10-story'),title='今天轮到你当神',source=fs.readFileSync(title+'/client/game.js','utf8')
const g=vm.createContext({});vm.runInContext(source.split('// 独立微信小游戏')[0],g);const read=s=>vm.runInContext(s,g)
assert.equal(read('typeof keyboardScreen'),'function','God must opt in to native text and keyboard controls')
for(const [state,screen,heading]of [[{i:0,k:0},'god:0:shores','第 1 / 20 世纪 · 施法西岸'],[{i:6,k:1,pledge:true},'god:6:shores','东岸联祷 · 选神迹用 1 印'],[{i:10,k:0,council:true},'god:10:council','两岸议会 · 长老们的梦']]){g.S=state;const before=JSON.stringify(state);assert.equal(read('keyboardScreen()'),screen);assert.equal(read('keyboardHeading()'),heading);assert.equal(JSON.stringify(state),before)}
g.S={i:10,k:0,council:true};read('voyageRead={run:S}');assert.equal(read('keyboardScreen()'),'god:10:voyage');assert.equal(read('keyboardHeading()'),'两岸海路 · 西岸装船');read('S.k=1');assert.equal(read('keyboardScreen()'),'god:10:voyage','switching shore must not invent a new navigation layer')
const secret=new Proxy({}, {get(){throw Error('metadata read undisclosed payload')}});g.S={i:12,k:1,futureEvents:secret,history:secret};assert.equal(read('keyboardScreen()'),'god:12:shores');assert.equal(read('keyboardHeading()'),'第 13 / 20 世纪 · 施法东岸')
const captured=source.replace('const title =','wx.presentAccessibleFrame=f=>globalThis.semantic=f;\nconst title =')
const game=launch(title,{source:captured});game.press('照看两岸部族');game.s.privateFuture='PRIVATE_FUTURE_SENTINEL';
const frame=()=>copy(game.read('({texts:semantic.texts,controls:semantic.controls,screen:semantic.screen,heading:semantic.heading})'))
function names(){const f=frame(),all=copy(game.read('buttons'));assert(game.read('buttons.every(b=>b.name||buttons.some(other=>other.name&&other.f===b.f))'),'each action has one named equivalent touch target');assert.equal(new Set(f.controls.map(x=>x.name)).size,f.controls.length,'unambiguous names');assert(!JSON.stringify(f).includes('PRIVATE_FUTURE_SENTINEL'));return f.controls.map(x=>x.name)}
assert(!frame().texts.some(t=>/^[12✓]$/.test(t)),'prayer glyphs are already represented by the full prayer sentence');assert(names().includes('切换到西岸 · 芦汀族'));assert(names().includes('切换到东岸 · 燧原族'))
assert(names().some(n=>n.startsWith('施法西岸 · 降下甘霖')&&n.includes('西')&&n.includes('东')&&n.includes('结算')))
game.press('赐予火种');game.tick(100);const early=frame();game.tick(5000);assert.deepEqual(frame(),early,'decorative receipt timer must not add/remove reading text');
for(const i of [5,10,15]){game.s.i=i;game.s.council=true;game.tick();names();assert(frame().controls.filter(c=>c.name.includes(' · ')).length>=2)}
game.s.council=false;game.read('voyageRead={run:S}');game.tick();names();assert(!frame().controls.some(c=>c.name.startsWith('施法')),'covered underlying actions hidden');
game.read('voyageRead=null');game.press('菜单');assert(!JSON.stringify(frame()).includes('→ 西'),'menu does not reveal covered forecasts');
console.log('R18 God semantic layers, named controls, current-only exposure, animation-independent reading passed')
// Portable frozen full-state receipts from the R17 baseline. Test-only source override emits fixture data.
function receipts(src){const records=[];let turns=0;for(let seed=0;seed<24;seed++){const a=launch(title,{source:src,seed}),hash=crypto.createHash('sha256');a.press('照看两岸部族');for(let i=0;i<20&&!a.s.end;i++){if(a.s.council)a.press(a.s.i===5?(seed%2?'渡口':'梯田'):a.s.i===10?'星图':seed%2?'神庙':'粮仓');const next=seed%2?a.read('prayer()[S.promised||0]'):null;const k=next?next[0]:(a.s.tribes[0][0]?0:1);a.tap(70+168*k,280);a.press(['降下甘霖','赐予火种','放飞白鸭'][next?next[1]:1]);hash.update(JSON.stringify(a.s));turns++}records.push(hash.digest('hex'))}return{records,turns}}
const current=receipts(source),baseline=JSON.parse(fs.readFileSync('tests/fixtures/r18-god-r17-parity.json','utf8'));assert.deepEqual(current,baseline);console.log('R18 God frozen R17 rule/RNG parity: '+current.turns+' centuries across 24 seeds')
