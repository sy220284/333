// R15 Canvas contract tests. Simulated events, not a human or production-cloud session.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=process.env.R15_ROOT||path.resolve(__dirname,'..'),name='全群只有一个正常人',rules=require(path.join(root,name,'client/rules'))
const now=1800000000000,copy=x=>JSON.parse(JSON.stringify(x))
function boot(saved,width=320){
 let clock=now,frame,app;const rows=[],paint=[],ev={},disk={};if(saved)disk[name+'@1']=JSON.stringify(saved)
 const record=(key,...args)=>paint.push([key,...args]),gradient=()=>({addColorStop(...a){record('stop',...a)}})
 const ctx=new Proxy({fillText:(s,x,y)=>{rows.push({s:String(s),x,y});record('text',String(s),x,y)},measureText:s=>({width:String(s).length*8}),createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??((...args)=>record(k,...args)),set:(o,k,v)=>{o[k]=v;record('style',k,v);return true}})
 const wx={getWindowInfo:()=>({windowWidth:width,windowHeight:width===320?568:844,pixelRatio:2}),createCanvas:()=>({getContext:()=>ctx}),getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
 for(const e of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+e]=f=>ev[e]=f
 const read=s=>vm.runInContext(s,app)
 function launch(){app=vm.createContext({wx,Date:class extends Date{static now(){return clock}},require:()=>rules,requestAnimationFrame:f=>frame=f});read(fs.readFileSync(path.join(root,name,'client/game.js'),'utf8'))}
 launch();const g={read,rows,paint,get s(){return read('S')},has:s=>rows.some(t=>t.s.includes(s)),render(){rows.length=0;paint.length=0;read('render()')},tick(ms=700){clock+=ms;rows.length=0;paint.length=0;frame()},press(s){const p=rows.find(p=>p.s===s);assert(p,'Missing button '+s+' in '+rows.map(r=>r.s));const[a,b,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+p.x*z,clientY:b+p.y*z}]});ev.TouchEnd({});g.tick()},reload(){ev.Hide();launch();ev.Show({});g.tick()}}
 g.tick();return g
}
function room(n=3,id='island'){
 const r=rules.create(0);for(let i=1;i<n;i++)rules.act(r,i,{op:'join'},now);if(id)rules.openLocal(r,id,8);rules.act(r,0,{op:'start'},now);return r
}
function saved(r,user=0){return {active:true,history:r.history,local:r,user,cover:true,state:rules.view(r,user)}}
function paintPrivacy(){
 for(const width of [320,390]){
  const r=room(8),g=boot(saved(r),width);assert(g.has('背面朝上'))
  const deadline=g.s.state.deadline;g.render();const base=JSON.stringify(g.paint)
  for(let role=0;role<6;role++){g.s.local.roles[0]=role;g.s.state=rules.view(g.s.local,0);g.render();assert.equal(JSON.stringify(g.paint),base,'handoff canvas must be independent of secret role')}
  g.press('我是 1 号，查看任务');assert(g.has('这一票，只给你看'),'private stage needs a distinct first-person instruction');assert(g.has('秘密任务 · '));assert(g.has('点一张票，随后交给下一席'))
  const snapshot=copy(g.s.local);g.render();g.render();assert.deepEqual(copy(g.s.local),snapshot,'art must not mutate gameplay')
  g.press('菜单');g.press('继续游戏');assert(g.s.cover);assert(!g.has('秘密任务 · '));assert.equal(g.s.state.deadline,deadline)
  g.press('我是 1 号，查看任务');g.reload();assert(g.s.cover);assert(!g.has('秘密任务 · '));assert.equal(g.s.state.deadline,deadline)
 }
}
function publicReceipt(){
 for(const votes of [[0,1,2],[0,0,1],[-1,-1,-1]]){
  const r=room();for(let i=0;i<3;i++)if(votes[i]>=0)rules.act(r,i,{op:'vote',round:0,v:votes[i]},now);if(votes[0]<0)rules.act(r,0,{op:'timeout',round:0},now+180000)
  const g=boot({...saved(r),cover:false}),raw=copy(g.s.local),counts=[0,0,0];votes.forEach(v=>{if(v>=0)counts[v]++})
  assert(g.has('每张票都已公开'),'revealed stage must announce the privacy change')
  for(let k=0;k<3;k++)assert(g.has('ABC'[k]+' · '+counts[k]+' 票'),'票叠显示实际票数')
  if(votes[0]<0)assert(g.has('无人投票 · 处境不变'))
  else if(votes[1]===1)assert(g.has('本轮平票 · 并列热门'))
  assert.equal(g.read('bursts.length'),0,'reveal never manufactures a celebration for equal/empty ballots')
  assert.deepEqual(copy(g.s.local),raw)
  // Neither a reveal nor wait page may paint the viewer’s secret front again.
  assert(!g.has('秘密任务 · '))
 }
}
function waitSealed(){
 const r=room(8);rules.act(r,0,{op:'vote',round:0,v:1},now)
 const g=boot({active:true,state:rules.view(r,0),history:[],room:'a'.repeat(32)})
 assert(g.has('选票已经封好'));assert(!g.has('秘密任务 · '),'submitted voter sees sealed page, not private face')
 assert(!g.has(rules.view(r,0).role.slice(0,3)))
}
function remoteGuidance(){
 const r=room(8),g=boot({active:true,state:rules.view(r,0),room:'a'.repeat(32),history:[]})
 assert(g.has('点一张票，封好后等待揭晓'),'remote voter must not be told to pass the phone')
 const buttons=copy(g.read('buttons.map(({x,y,w,h})=>({x,y,w,h}))'))
 const redraw=buttons.find(b=>b.w===324&&b.y>500&&b.y<563);assert(redraw)
 assert(redraw.y+redraw.h<=563,'redraw must end before online toolbar begins')
}
function highSeats(){
 const r=room(20,null);for(let i=0;i<20;i++)rules.act(r,i,{op:'vote',round:0,v:i%3},now)
 const g=boot({...saved(r),cover:false});for(let i=0;i<4;i++)g.press('下一组');assert(g.has('20号'));assert(g.has('席位 17–20 / 20'))
 g.press('积分走势');for(let i=0;i<3;i++)g.press('下一组');assert(g.has('16–20 / 20'))
}
if(require.main===module){for(const [name,test] of Object.entries({paintPrivacy,publicReceipt,waitSealed,remoteGuidance,highSeats})){test();console.log('PASS R15 party '+name)}}
module.exports={boot,room,saved,copy}
