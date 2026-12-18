// 首屏契约：每款目标、第一步与主按钮都可见，说明不挡开局，续局不重置。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const actions=require('./home-actions')
for(const [name,action] of Object.entries(actions)){
 for(const width of [320,390]){
  const labels=[],events={},data={}
  const c=new Proxy({
   font:'',fillText(s,x,y){labels.push({s:String(s),x,y,font:this.font})},
   measureText(s){return {width:[...String(s)].length*(parseFloat(this.font.match(/[\d.]+/)?.[0])||15)}},
   createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}
  },{get:(o,k)=>o[k]??(()=>{})})
  const wx={createCanvas:()=>({getContext:()=>c}),createImage:()=>({}),
   getWindowInfo:()=>({windowWidth:width,windowHeight:width===320?568:844,pixelRatio:1}),
   getStorageSync:k=>data[k],setStorageSync:(k,v)=>data[k]=v}
  for(const e of ['TouchStart','TouchMove','TouchEnd','Hide','Show'])wx['on'+e]=f=>events[e]=f
  const env=vm.createContext({wx,requestAnimationFrame(){},require:p=>require(path.resolve(name,'client',p))})
  const read=s=>vm.runInContext(s,env)
  read(fs.readFileSync(name+'/client/game.js','utf8'))
  const first=()=>labels.find(l=>l.s===action)
  assert(first(),name+' 缺少具体开局动作')
  assert(labels.some(l=>l.s==='这一局的目标'),name+' 缺少直观目标')
  assert(labels.some(l=>l.s==='先做这一步'),name+' 缺少第一步')
  assert(!labels.some(l=>l.s==='开始游戏'),'不能只写笼统的开始游戏')
  const before=read('JSON.stringify(S)')
  labels.length=0;read('render()')
  assert.equal(read('JSON.stringify(S)'),before,'绘制首屏不得改变存档')
  const hit=first(),[ox,oy,scale]=read('[ox,oy,scale]')
  events.TouchStart({touches:[{clientX:ox+hit.x*scale,clientY:oy+hit.y*scale}]})
  events.TouchEnd({touches:[]})
  assert(read('S.active'),name+' 实际触点未开局')
  read("S.active=false;S.paused=true;S.history.unshift('真实进度');save()")
  const paused=read('JSON.stringify(S)')
  labels.length=0;read('render()')
  assert(labels.some(l=>l.s==='继续本局'),name+' 续局入口缺失')
  assert(!labels.some(l=>l.s==='先做这一步'),name+' 续局不再重复新手卡')
  assert.equal(read('JSON.stringify(S)'),paused,'续局首屏不改状态')
  const resume=labels.find(l=>l.s==='继续本局')
  events.TouchStart({touches:[{clientX:ox+resume.x*scale,clientY:oy+resume.y*scale}]})
  assert(read('S.active && !S.paused && S.history[0]==="真实进度"'),'续局丢进度')
 }
}
console.log('10 款 × 2 手机尺寸：目标、第一步、独立主按钮、触控开局与无损续玩通过')
