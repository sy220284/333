// R12 night-gallery art contract: stable evidence, true route receipt, legacy facts untouched.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
function launch(width=320,height=568,storage={}){
 let now=1800000000000,frame,seed=170;const events={},text=[],trace=[]
 const ctx=new Proxy({font:'15px sans-serif',measureText(s){return {width:[...String(s)].reduce((n,ch)=>n+(/[\u0000-\u007f]/.test(ch)?0.52:1),0)*(parseFloat(this.font.match(/[\d.]+px/)?.[0])||15)}},fillText(s,x,y){text.push({s:String(s),x,y,font:this.font});trace.push(['text',String(s),x,y])},createLinearGradient:(...a)=>({addColorStop(...v){trace.push(['linear',...a,...v])}}),createRadialGradient:(...a)=>({addColorStop(...v){trace.push(['radial',...a,...v])}})},{get:(o,k)=>o[k]||((...a)=>trace.push([k,...a]))})
 const wx={getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:1}),createCanvas:()=>({getContext:()=>ctx}),getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=v}
 for(const n of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+n]=f=>events[n]=f
 const g=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return now}},Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})})
 const read=s=>vm.runInContext(s,g);read(fs.readFileSync('消失的第13层/client/game.js','utf8'))
 return{read,text,storage,get s(){return read('S')},paint(e){trace.length=0;text.length=0;const before=JSON.stringify(read('S')),r=seed;read(e);assert.equal(JSON.stringify(read('S')),before,'art changed rules/save');assert.equal(seed,r,'art consumed game RNG');return JSON.stringify(trace)},tick(dt){now+=dt;frame()},tap(label){const p=text.find(p=>p.s===label);assert(p,'missing '+label);const [x,y,s]=read('[ox,oy,scale]');events.TouchStart({touches:[{clientX:x+p.x*s,clientY:y+p.y*s}]});events.TouchEnd({})}}
}
for(const [width,height] of [[320,568],[390,844]]){
 const g=launch(width,height)
 for(let gallery=0;gallery<3;gallery++)for(const arrangement of [0,1]){
  g.read(`S.gallery=${gallery};S.arrangement=${arrangement};S.baseMasks=[0,0,0];T=0`)
  const first=g.paint('room(-1,-1,false)');g.read('T=8.125')
  assert.equal(g.paint('room(-1,-1,false)'),first,'unchanged exhibits must not move with the clock')
  for(let id=0;id<8;id++){
   const changed=g.paint(`room(${id},-1,false)`);assert.notEqual(changed,first,'valid difference lost')
   g.read(`S.baseMasks[${gallery}]=1<<${id}`)
   assert.equal(g.paint(`room(${id},-1,false)`),first,'old negative inversion semantics changed')
   g.read(`S.baseMasks[${gallery}]=0`)
  }
 }
 g.read('S.gallery=0;S.history=[];S.i=0;S.bad=-1;T=1')
 const home=g.paint("paintGameArt('home',{x:0,y:0,w:360,h:190})")
 assert(home.includes('fillRect,')||home.includes('"fillRect",0,0,360,190'),'new art must completely replace incompatible cover')
 g.read('S.history=["第3站 超时 · 地毯变了——圆点", "第2站 正确 · 房间如常——房间如常", "第1站 误判 · 挂钟变了——挂钟"];S.i=3;S.hp=0;S.score=100')
 const card=g.paint("paintGameArt('result',{x:0,y:57,w:360,h:190})")
 assert(g.text.some(t=>t.s==='巡馆档案'),'specific result object missing')
 assert(g.text.some(t=>t.s==='100'),'score must appear as one unbroken draw')
 assert(g.text.some(t=>t.s==='01')&&g.text.some(t=>t.s==='03'),'route stations missing')
 assert.equal(g.read('JSON.stringify(patrolReceipt())'),JSON.stringify([{station:1,result:'miss'},{station:2,result:'ok'},{station:3,result:'timeout'}]))
 g.read('S.history=[];S.i=12;S.correct=12;S.hp=3;S.score=1590')
 const legacy=g.paint("paintGameArt('result',{x:0,y:57,w:360,h:190})")
 assert.notEqual(card,legacy,'win and failure cannot share the same result panorama')
 assert.equal(g.read('patrolReceipt().filter(x=>x.result!=="unknown").length'),0,'must not invent station history for old saves')
}
console.log('R12 floor: static evidence across three galleries, both arrangements, inverted old masks; state-free art and truthful route receipts passed')
