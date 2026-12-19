// R11: semantic evidence access and story-specific lighthouse art; no answer/seed changes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
function launch(name,width=320,height=568,storage={}) {
 let now=1800000000000,frame,g;const ev={},rows=[],draw=[]
 const ctx=new Proxy({font:'15px sans-serif',measureText(s){return {width:[...String(s)].length*(parseFloat(this.font.match(/[\d.]+px/)?.[0])||15)}},fillText(s,x,y,max){rows.push({s:String(s),x,y,max,font:this.font})},createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(a,k)=>a[k]||((...v)=>draw.push([k,...v]))})
 const wx={getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:1}),createCanvas:()=>({getContext:()=>ctx}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=JSON.parse(JSON.stringify(v))}
 for(const e of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+e]=f=>ev[e]=f
 const source=fs.readFileSync(name+'/client/game.js','utf8'),read=s=>vm.runInContext(s,g)
 function boot(){g=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}}});read(source)}
 boot()
 return {read,storage,rows,draw,get s(){return read('S')},tick(dt=50){now+=dt;rows.length=0;draw.length=0;frame()},tap(x,y){rows.length=0;const [ox,oy,k]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:ox+x*k,clientY:oy+y*k}]});ev.TouchEnd({})},press(text){const r=rows.find(r=>r.s===text);assert(r,'missing '+text+': '+rows.map(r=>r.s).join('|'));this.tap(r.x,r.y)},has:t=>rows.some(r=>r.s.includes(t)),resume(){ev.Hide();boot();ev.Show({});this.tick()}}
}
const future='未来的我正在求救',floor='消失的第13层'
for(const width of [320,390]) {
 const g=launch(future,width,width===320?568:844);g.press('灯塔救援')
 const book=JSON.stringify(g.s.rescue),hp=g.s.hp
 g.tap(177,136);g.tap(288,136)
 assert(g.has('查路线图'),'the evidence entry must identify the route map')
 assert(g.has('已查 0/3'),'new case starts with no inspected evidence')
 g.press('查路线图');assert(g.has('路线图 · 卷宗 1'))
 const order=[...g.s.order[0]]
 g.tap(70,162);assert(g.has('已查 1/3'))
 g.tap(70,162);assert(g.has('已查 1/3'),'re-reading one item does not inflate coverage')
 g.press('返回作答');assert(g.has('已查 1/3'))
 g.resume();assert(g.has('已查 1/3'),'inspection survives reload')
 g.press('查路线图');g.tap(180,162);g.tap(290,162);assert(g.has('已查 3/3'))
 assert.equal(g.s.hp,hp);assert.equal(g.s.hintsUsed||0,0);assert.equal(JSON.stringify(g.s.rescue),book)
 g.press('返回作答');g.tap(180,438+55*order.indexOf(g.s.rescue[0][5]));assert.equal(g.s.i,1)
 g.tap(177,136);g.tap(288,136);assert(g.has('查时刻表'));assert(g.has('已查 0/3'))
 // Older saved open labs lack an inspection mask: only their actually selected exhibit is known.
 g.read('S.lab={open:true,choice:2,way:0};render()');assert(g.has('已查 1/3'))
 assert.equal(g.s.hp,hp)
}
{
 const g=launch(future);g.press('接通第一条求救');g.tap(177,136);g.tap(288,136)
 assert(g.has('推演台'));assert(!g.has('已查 0/3'),'original editions keep their wording')
 g.press('推演台');assert(g.has('推演台 · 卷宗 1'))
}
{
 const g=launch(future);g.press('灯塔救援');g.read('S.i=6;render()')
 const before=JSON.stringify(g.s);g.draw.length=0
 g.read('paintGameArt("result",{x:0,y:57,w:360,h:190})')
 assert(g.draw.some(d=>d[0]==='fillRect'&&d[1]===0&&d[2]===0&&d[3]===360&&d[4]===190),'lighthouse composition must cover the whole cafe illustration')
 assert.equal(JSON.stringify(g.s),before,'painting does not change saves')
 const a=JSON.stringify(g.draw);g.read('S.end=["海上的路标",""]');g.draw.length=0;g.read('paintGameArt("result",{x:0,y:57,w:360,h:190})');const b=JSON.stringify(g.draw)
 g.read('S.end=["被听见的守灯人",""]');g.draw.length=0;g.read('paintGameArt("result",{x:0,y:57,w:360,h:190})');assert.notEqual(JSON.stringify(g.draw),b,'light and recording endings have distinct scene cues')
 assert(a.length>100)
}
{
 const g=launch(future);g.press('灯塔救援')
 g.read('S.i=3;S.seen=7;render()')
 const book=JSON.stringify(g.s.rescue)
 g.press('弱信号 · 免费')
 assert(g.s.hint.includes('推演台'),'saved clue wording remains unchanged for legacy books')
 assert(!g.has('推演台列出'),'the shown rescue hint must use the actual evidence entrance')
 assert(g.has('「查门牌」列出各牌细节'))
 assert.equal(JSON.stringify(g.s.rescue),book)
}
for(const [width,height] of [[320,568],[390,844]]) {
 const g=launch(floor,width,height)
 assert.equal(g.read('typeof resultTextLayout'), 'function', 'floor needs its small-screen result text hook')
 const layout=g.read('resultTextLayout()')
 if(width===320){assert.equal(layout.size,18);assert.equal(layout.lineHeight,22);assert.equal(layout.maxLines,6);assert(layout.size*g.read('scale')>=13.5)}
 else assert.equal(layout,undefined,'normal phone keeps the shared default layout')
 // The copy hook is read-only and cannot enable peeks or relax the daily clock.
 const before=JSON.stringify(g.s);g.read('resultTextLayout()');assert.equal(JSON.stringify(g.s),before)
}
console.log('R11 mysteries: evidence labels/count/persistence/legacy mask, original mode, full-scene art passed')
module.exports={launch}
