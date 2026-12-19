// Reduced motion is presentation-only. Real Canvas input callbacks compare state/disk/RNG.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
function boot(reduced){
 let now=1800000000000,frame,seed=20,game,listener;const paint=[],rows=[],disk={},events={}
 const record=(k,...a)=>paint.push([k,...a]),gradient=()=>({addColorStop(...a){record('color',...a)}})
 const canvas=new Proxy({measureText:s=>({width:[...String(s)].length*12}),fillText:(s,x,y)=>{rows.push({s:String(s),x,y});record('text',s,x,y)},createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??((...a)=>record(k,...a)),set:(o,k,v)=>{o[k]=v;record(k,v);return true}})
 const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:1}),createCanvas:()=>({getContext:()=>canvas}),getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
 for(const k of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+k]=f=>events[k]=f
 const media={matches:reduced,addEventListener:(n,f)=>listener=f}
 game=vm.createContext({wx,window:{matchMedia:()=>media},requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}},Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})})
 const read=s=>vm.runInContext(s,game);read(fs.readFileSync('未来的我正在求救/client/game.js','utf8'))
 return {read,disk,rows,paint,get s(){return JSON.parse(JSON.stringify(read('S')))},get seed(){return seed},
  tick(dt=50){now+=dt;rows.length=paint.length=0;frame()},
  press(text,minY=0){const r=rows.find(r=>r.s===text&&r.y>=minY);assert(r,'missing '+text);const[x,y,s]=read('[ox,oy,scale]');events.TouchStart({touches:[{clientX:x+r.x*s,clientY:y+r.y*s}]});events.TouchEnd({})},
  preference(v){media.matches=v;listener?.({matches:v})}}
}
const normal=boot(false),quiet=boot(true),pair=[normal,quiet]
function same(label){assert.deepEqual(quiet.s,normal.s,label+' state');assert.deepEqual(quiet.disk,normal.disk,label+' disk');assert.equal(quiet.seed,normal.seed,label+' RNG')}
for(const g of pair){g.press('接通第一条求救');const q=g.read('activeCases()[0]');g.press(q[4][(q[5]+1)%3]);g.tick(100)}
same('wrong reply');assert(quiet.read("anim('badfx',520)")<1,'source effect lifetime must be retained')
assert(quiet.read("vAnim('badfx',520)")<1,'reduce preserves effect expiry clock')
assert(normal.read("vAnim('badfx',520)")<1,'normal mode keeps designed feedback')
assert(quiet.rows.some(r=>/弱信号/.test(r.s)),'wrong-answer explanation stays visible')
const moving=normal.paint.filter(p=>p[0]==='translate'&&(p[1]!==0||p[2]!==0)),still=quiet.paint.filter(p=>p[0]==='translate'&&(p[1]!==0||p[2]!==0));assert(moving.length>still.length,'only ordinary rendering shakes')
for(const g of pair){g.press('白线');g.tick(100)}same('read line');assert(quiet.read("vAnim('flip',300)")<1)
for(const g of pair){g.press('强信号 · 消耗 1 信号');g.tick(100)}same('paid hint');assert(quiet.read("vAnim('hintfx',700)")<1);assert(quiet.rows.some(r=>/强信号/.test(r.s)))
// Finish using ordinary buttons; mock Canvas tests are not reported as browser/device play.
for(let i=0;i<6;i++)for(const g of pair){const q=g.read('activeCases()[S.i]');g.press(q[4][q[5]],415);g.tick(100)}same('six chapters')
assert.equal(quiet.s.i,6);assert(quiet.read("vAnim('finale',1600)")<1);assert(quiet.rows.some(r=>r.s==='留下 · 记住消失的人'))
const a=JSON.stringify(quiet.paint);quiet.tick(100);assert.equal(JSON.stringify(quiet.paint),a,'reduced finale has no moving/fading decoration')
// The preference updates immediately without editing the run or skipping a game clock.
const before=quiet.s;quiet.preference(false);quiet.tick(10);assert(quiet.read("vAnim('finale',1600)")<1);assert.deepEqual(quiet.s,before)
console.log('R16 Future motion: wrong/scan/hint/finale visual guards; feedback, same state/disk/RNG, live preference passed')
