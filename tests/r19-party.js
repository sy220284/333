// R19 native party reading: simulated Canvas/keyboard events, not production multiplayer.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const name='全群只有一个正常人',rules=require('../'+name+'/client/rules'),raw=fs.readFileSync(path.join(__dirname,'..',name,'client/game.js'),'utf8'),copy=x=>JSON.parse(JSON.stringify(x)),epoch=1800000000000
function boot(saved,source=raw){let now=epoch,loop,app;const rows=[],ev={},disk={};if(saved)disk[name+'@1']=JSON.stringify(saved)
 const gradient=()=>({addColorStop(){}}),c=new Proxy({measureText:s=>({width:[...String(s)].length*9}),fillText:(s,x,y)=>rows.push({s:String(s),x,y}),createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
 const wx={presentAccessibleFrame:f=>app.semantic=f,getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:1}),createCanvas:()=>({getContext:()=>c}),getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
 for(const e of ['TouchStart','TouchEnd','TouchMove','Show','Hide'])wx['on'+e]=f=>ev[e]=f
 const read=s=>vm.runInContext(s,app);function init(){app=vm.createContext({wx,Date:class extends Date{static now(){return now}},requestAnimationFrame:f=>loop=f,require:()=>rules});read(source)}init()
 const g={read,get s(){return read('S')},get f(){return app.semantic},tick(ms=500){now+=ms;rows.length=0;loop()},press(n){const b=read('buttons').find(b=>b.name===n);assert(b,'missing action '+n);g.f.activate([b.x,b.y,b.w,b.h].join(':'),n);g.tick()},touch(n){const p=rows.find(r=>r.s===n);assert(p,'missing paint '+n);const[a,b,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+p.x*z,clientY:b+p.y*z}]});ev.TouchEnd({});g.tick()},reload(){ev.Hide();init();ev.Show({});g.tick()},texts(){return g.f.texts.join('\n')}};g.tick();return g}
function room(n=3){const r=rules.create(0,'玩家1');for(let i=1;i<n;i++)rules.act(r,i,{op:'join',name:'玩家'+(i+1)},epoch);rules.openLocal(r,'island',8);rules.act(r,0,{op:'start'},epoch);return r}
const saved=(r,i=0)=>({active:true,history:r.history,local:r,user:i,cover:true,state:rules.view(r,i)})
const g=boot(saved(room()));assert.equal(g.read('typeof keyboardScreen'),'function','party must explicitly opt in to native text controls')
assert(g.f.controls.some(b=>b.name==='我是 1 号，查看任务'))
assert(!g.texts().includes('秘密任务 ·'))
const secretBase=JSON.stringify({...g.f,activate:null});for(let role=0;role<6;role++){g.s.local.roles[0]=role;g.s.state=rules.view(g.s.local,0);g.read('render()');assert.equal(JSON.stringify({...g.f,activate:null}),secretBase,'closed semantic projection independent of role')}
g.press('我是 1 号，查看任务');assert(g.texts().includes('秘密任务 ·'));const frozen=copy(g.s.local),screen=g.f.screen;const before=g.texts();g.tick(1000);assert.equal(g.texts(),before,'timer must not rewrite every second');g.press('查看剩余时间');assert(g.read("notice.includes('剩余')"));assert.deepEqual(copy(g.s.local),frozen)
g.press('遮住任务');assert(g.s.cover);assert(!g.texts().includes('秘密任务 ·'));assert.notEqual(g.f.screen,screen);assert(!g.f.controls.some(b=>b.name.startsWith('投票 ')));g.press('我是 1 号，查看任务');assert.equal(g.s.user,0)
g.press('菜单');assert(g.s.cover);assert(!g.texts().includes('秘密任务 ·'));g.press('继续游戏');assert(g.s.cover);g.press('我是 1 号，查看任务');g.reload();assert(g.s.cover);assert(!g.texts().includes('秘密任务 ·'));g.press('我是 1 号，查看任务');
for(let seat=0;seat<3;seat++){if(seat)g.press('我是 '+(seat+1)+' 号，查看任务');const option=g.s.state.q[1][seat],old=copy(g.s.local);g.press('投票 '+ 'ABC'[seat]+' · '+option);assert.equal(g.s.local.phase,seat===2?'reveal':'vote');if(seat<2){assert(g.s.cover);assert(!g.texts().includes('秘密任务 ·'));assert(!g.f.controls.some(b=>b.name.startsWith('投票 ')))}assert.notDeepEqual(copy(g.s.local),old)}
assert.equal(g.s.state.phase,'reveal');assert(g.texts().includes('处境不变'));for(let i=0;i<3;i++){const row=g.s.state.recap[i];assert(g.f.texts.some(t=>t.includes('玩家'+(i+1))&&t.includes(row.task)&&t.includes(g.s.state.q[1][row.value])&&t.includes('累计')),'public row is one complete receipt')}
const receipt=copy(g.s.local);g.press('换票试算');g.press('下一席');g.press('返回揭晓');g.press('积分走势');g.press('返回揭晓');assert.deepEqual(copy(g.s.local),receipt)
g.press('下一轮');assert(g.s.cover);assert(!g.f.controls.some(b=>b.name.startsWith('投票 ')))
for(const phase of ['reveal','end']){const r=room(8);for(let i=0;i<8;i++)rules.act(r,i,{op:'vote',round:0,v:i%3},epoch);r.phase=phase;const p=boot({...saved(r),cover:false});p.press('下一组');assert(p.f.texts.some(t=>t.includes('玩家8')&&t.includes('累计')));p.press('积分走势');p.press('下一组');assert(p.f.texts.some(t=>t.includes('名次')&&t.includes('累计')))}
console.log('R19 party current-seat reveal/cover, silent clock, public complete receipts and navigation passed')
module.exports={boot,room,saved,copy}
// Timeout uses the same public expiry boundary, not an invitation to reopen an expired card.
const expired=boot(saved(room()));expired.tick(180001);assert.equal(expired.f.heading,'本轮投票已截止');assert(!expired.f.controls.some(b=>b.name.includes('查看任务')));expired.press('结算本轮');assert.equal(expired.s.state.phase,'reveal');assert(expired.texts().includes('缺席 3'))
