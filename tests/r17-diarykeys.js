// R17: read exactly the current Diary layer; all activations use production input handlers.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const file='如果那天/client/game.js'
const raw=fs.readFileSync(file,'utf8')
function boot(options={}){return launch('如果那天',{...options,source:'wx.presentAccessibleFrame=f=>globalThis.currentFrame=f;\n'+raw})}
const frame=g=>copy(g.read('currentFrame'))
const read=g=>frame(g).texts.join('\n')
const names=g=>frame(g).controls.map(c=>c.name)
const act=(g,name)=>{g.read(`currentFrame.activate(currentFrame.controls.find(c=>c.name===${JSON.stringify(name)}).id,${JSON.stringify(name)})`);g.tick()}
function pilot(){
 const g=boot();assert.equal(g.read('typeof keyboardScreen'),'function','Diary must explicitly opt into native text bridge')
 g.tap(180,439);assert.equal(frame(g).screen,'diary:0')
 assert(names(g).includes('阅读这页人生的因果边注'));assert(names(g).includes('阅读另一页人生的因果边注'))
 assert(names(g).some(s=>s.startsWith('选择：把我的小说登上去；另一页：替同桌登寻人启事')))
 assert(read(g).includes('这页人生 · 积蓄 5、亲密 5、自由 5'),'read both named resources as one coherent line');assert(read(g).includes('另一页人生 · 积蓄 5、亲密 5、自由 5'))
 assert(!frame(g).texts.includes('¥'),'decorative currency icon is not a reading paragraph')
 assert(!frame(g).texts.includes('把我的小说登上去'),'the native action already owns its complete choice text')
 assert(!read(g).includes('小说印出来那天'),'unselected receipt is sealed')
 const before=copy(g.s);act(g,'阅读这页人生的因果边注');assert.equal(frame(g).screen,'margins');assert(!names(g).some(s=>s.startsWith('选择：')))
 act(g,'切换到另一页人生');assert(read(g).includes('另一页人生 · 已选'));act(g,'合上边注 · 继续写');assert.deepEqual(copy(g.s),before)
 g.tap(180,412);assert.equal(frame(g).screen,'diary:1');act(g,'逐站图册 ›');assert.equal(frame(g).screen,'album:0')
 assert(read(g).includes('这条人生 · 插画：校报剪页'));assert(read(g).includes('另一页人生 · 插画：校报剪页'))
 assert(read(g).includes('小说印出来那天'));assert(!read(g).includes('海风把课本'),'future outcome is sealed')
 act(g,'合上图册');g.tick();assert.equal(frame(g).screen,'diary:1')
}
function ownership(){
 for(const island of [false,true]){
 const g=boot();g.tap(180,island?556:439);g.tap(180,412);g.tap(180,412)
 act(g,'旧物来信 · '+(island?'小渡船':'相机'));assert.equal(frame(g).screen,'old-item');assert(read(g).includes('收信人：这条人生'))
 g.press('修好留下');while(g.s.i<5)g.tap(180,412)
 act(g,'交换人生');assert.equal(g.read('promiseOwner()'),'b');assert(read(g).includes('另一页人生 · '+(island?'小渡船':'相机')+' · 修复后保留'))
 const before=copy(g.s);act(g,'阅读另一页人生的因果边注');act(g,'逐站图册 ›');act(g,'合上图册');assert.deepEqual(copy(g.s),before)
 while(g.s.i<7)g.tap(180,412);g.press('旧约待兑现');g.press('交给收藏者');assert(read(g).includes('已转让'))
 while(!g.s.end)g.tap(180,412);assert.equal(frame(g).screen,'result');assert(read(g).includes('另一页人生 · '+(island?'小渡船':'相机')+' · 已转让'))
 }
}
function navigation(){
 const g=boot();g.tap(180,439)
 const before=copy(g.s);for(let i=0;i<20;i++){g.read('keyboardScreen()');g.read('keyboardHeading()')};assert.deepEqual(copy(g.s),before)
 g.read('albumRead={run:{},i:7};promiseRead={run:{}};marginRead={run:{},side:1}');assert.equal(g.read('keyboardScreen()'),'diary:0','stale UI from a previous run ignored')
 const old=JSON.parse(fs.readFileSync('tests/fixtures/r10-story-legacy.json'))
 for(const f of old.cases.filter(f=>f.name==='如果那天')){const p=boot({storage:copy(f.storage)}),s=copy(p.s);p.tick();p.read('keyboardScreen()');p.read('keyboardHeading()');assert.deepEqual(copy(p.s),s)}
}
for(const [name,test]of Object.entries({pilot,ownership,navigation})){test();console.log('R17 diary text: '+name+' passed')}
