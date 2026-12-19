// R16: deterministic visual-preference / rule parity. Simulated Canvas events, not a device playtest.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=path.resolve(__dirname,'..'),copy=x=>JSON.parse(JSON.stringify(x)),starts=require('./home-actions')
function boot(name,{reduced=false,seed=20,media='modern',saved}={}) {
 let now=1800000000000,frame,app,listener;const rows=[],paint=[],events={},disk={}
 if(saved)disk[name+'@1']=JSON.stringify(saved)
 const record=(k,...a)=>paint.push([k,...a]),grad=()=>({addColorStop(...a){record('color',...a)}})
 const canvas=new Proxy({measureText:s=>({width:[...String(s)].length*12}),fillText:(s,x,y)=>{rows.push({s:String(s),x,y});record('text',s,x,y)},createLinearGradient:grad,createRadialGradient:grad},
  {get:(o,k)=>o[k]??((...a)=>record(k,...a)),set:(o,k,v)=>{o[k]=v;record(k,v);return true}})
 const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:1}),createCanvas:()=>({getContext:()=>canvas}),getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
 for(const k of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show'])wx['on'+k]=f=>events[k]=f
 const query={matches:reduced};if(media==='legacy')query.addListener=f=>listener=f;else query.addEventListener=(k,f)=>{assert.equal(k,'change');listener=f}
 const context={wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}},Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}),require:p=>require(path.join(root,name,'client',p))}
 if(media!=='native')context.window={matchMedia:media==='throws'?()=>{throw Error('unsupported')}:q=>{assert.equal(q,'(prefers-reduced-motion: reduce)');return query}}
 app=vm.createContext(context);const read=s=>vm.runInContext(s,app);read(fs.readFileSync(path.join(root,name,'client/game.js'),'utf8'))
 const g={read,rows,disk,get s(){return copy(read('S'))},get paint(){return copy(paint)},get seed(){return seed},
  tick(ms=50){now+=ms;rows.length=paint.length=0;frame()},
  draw(){rows.length=paint.length=0;read('render()')},
  tap(x,y,type='TouchStart',end=true){const[a,b,z]=read('[ox,oy,scale]');rows.length=0;events[type]({touches:[{clientX:a+x*z,clientY:b+y*z}]});if(type==='TouchStart'&&end)events.TouchEnd({})},
  press(s){g.draw();const r=rows.find(r=>r.s===s)||rows.find(r=>r.s.startsWith(s));assert(r,'No visible control '+s+' '+rows.map(r=>r.s));g.tap(r.x,r.y)},
  preference(v){query.matches=v;listener?.({matches:v})},resume(){events.Hide();events.Show({})},
  seen(s){return rows.some(r=>r.s.includes(s))}}
 return g
}
function eq(a,b,label){assert.deepEqual(a.s,b.s,label);assert.deepEqual(a.disk,b.disk,label+' disk');assert.equal(a.seed,b.seed,label+' RNG')}
const games=Object.keys(starts)
// RED on R15: true preference still advances the same decorative clock in every game.
for(const title of games){const a=boot(title),b=boot(title,{reduced:true});for(let i=0;i<10;i++){a.tick(50);b.tick(50)}assert(a.read('T')>0);assert.equal(b.read('T'),0,title+' ambient clock must stop');eq(a,b,title+' idle');a.press(starts[title]);b.press(starts[title]);for(let i=0;i<5;i++){a.tick();b.tick()}eq(a,b,title+' first action')}
for(const media of ['modern','legacy']){const g=boot('今天轮到你当神',{media});g.tick();g.preference(true);g.tick();assert.equal(g.read('T'),0);g.preference(false);g.tick();assert(g.read('T')>0)}
for(const media of ['native','throws']){const g=boot('今天轮到你当神',{media,reduced:true});g.tick();assert.equal(g.read('reducedMotion'),false);assert(g.read('T')>0)}
// Effects retain their expiry clock and RNG consumption; low-motion keeps the fact visible, stationary and opaque.
for(const reduced of [false,true]){const g=boot('今天轮到你当神',{reduced});g.read("setFx('notice');floatText('林 +2','#fff');burst(90,100,'#010203',2)");g.draw();assert.equal(g.paint.some(v=>v[0]==='fillStyle'&&v[1]==='#010203'),!reduced,'particles draw only at normal motion');g.read('c.globalAlpha=.33;drawBursts()');assert.equal(g.read('c.globalAlpha'),1);g.tick(100);assert(g.read("anim('notice',1000)")<1);const first=g.rows.find(r=>r.s==='林 +2');assert(first);g.tick(100);const next=g.rows.find(r=>r.s==='林 +2');assert(next);assert.equal(first.y===next.y,reduced);g.tick(1500);assert(!g.seen('林 +2'));assert.equal(g.read('bursts.length'),0)}
for(const seed of [1,17,920]){const a=boot('今天轮到你当神',{seed}),b=boot('今天轮到你当神',{seed,reduced:true});a.press(starts['今天轮到你当神']);b.press(starts['今天轮到你当神']);for(let i=0;i<20&&!a.s.end;i++){if(a.s.council){for(const g of[a,b])g.press(a.s.i===5?'梯田':a.s.i===10?'星图':'粮仓')}for(const g of[a,b]){g.tap(65+(i%2)*168,280);g.press(['降下甘霖','赐予火种','放飞白鸭'][i%3]);g.tick(300)}eq(a,b,'God '+seed+'/'+i)}}
for(const seed of [2,51]){const a=boot('谁偷了我的时间',{seed}),b=boot('谁偷了我的时间',{seed,reduced:true});for(const g of[a,b]){g.press(starts['谁偷了我的时间']);g.tap(53,179);g.press('扩建麦田 · 4 齿轮');g.press('回到全镇')}eq(a,b,'Town built');for(let i=0;i<3;i++){for(const g of[a,b]){g.tap(180,140);g.tick(500)}eq(a,b,'Town season '+i)}for(const g of[a,b])g.tick(60001);eq(a,b,'Town actual rule timer')}
function sketch(g){for(let i=0;i<=44;i++){const t=i*Math.PI/22;g.tap(180-88*Math.cos(t),250+85*Math.sin(t),i?'TouchMove':'TouchStart',false)}g.read('settlePointer()')}
let raceFrames=0
for(const jump of [false,true]){const a=boot('你画的它活了'),b=boot('你画的它活了',{reduced:true});for(const g of[a,b]){g.press(starts['你画的它活了']);sketch(g);g.press('起跑！')}eq(a,b,'Race start');for(let i=0;i<1300&&a.s.race;i++){if(jump&&a.read('jumpCue().kind')==='jump')for(const g of[a,b])g.tap(100,530);a.tick(20);b.tick(20);eq(a,b,'Race frame '+i);raceFrames++}assert(!a.s.race);assert(a.s.lastRace);eq(a,b,'Race receipt');assert.equal(b.s.lastRace.collisions===0,jump)}
// Anim is still elapsed time, so textual race/impact feedback and timed stage gates are not skipped.
const hint=boot('你画的它活了',{reduced:true});hint.read("setFx('go');setFx('bonk')");hint.tick(100);assert(hint.read("anim('go',900)")<1);assert(hint.read("anim('bonk',700)")<1)
console.log('R16 motion: 10 openings, live/legacy/native media, transient feedback, 3 God runs, town clocks and '+raceFrames+' race frames preserve state, disk and RNG')
module.exports={boot}
