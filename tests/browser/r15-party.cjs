const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=process.env.R15_ROOT||require('path').resolve(__dirname,'../..'),out=process.env.R15_PARTY_OUT||'/tmp/333-r15-party-browser';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((q,s)=>{let p=path.join(root,decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!p.startsWith(root+'/'))return s.end();try{const b=fs.readFileSync(p);s.setHeader('Content-Type',/\.html$/.test(p)?'text/html; charset=utf-8':/\.js$/.test(p)?'text/javascript; charset=utf-8':/\.jpg$/.test(p)?'image/jpeg':'application/octet-stream');s.end(b)}catch{s.statusCode=404;s.end('not found')}});
function observe(){window.probe={labels:new Map(),history:[],privatePainted:false};const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...rest){orig.call(this,t,x,y,...rest);if(!this.canvas.isConnected)return;const p=window.probe;if(t===document.title)p.labels.clear();const pt=this.getTransform().transformPoint({x,y});p.labels.set(String(t),{px:pt.x,py:pt.y,x,y,font:this.font});if(String(t).startsWith('秘密任务 · '))p.privatePainted=true;}}
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')));
const labels=p=>p.evaluate(()=>[...probe.labels.keys()]);
async function has(p,t){return p.evaluate(t=>probe.labels.has(t),t)}
async function waitLabel(p,t){await p.waitForFunction(t=>probe.labels.has(t),t)}
async function tap(p,t){await waitLabel(p,t);const point=await p.evaluate(t=>{const c=document.querySelector('canvas'),b=c.getBoundingClientRect(),v=probe.labels.get(t),x=b.x+v.px*b.width/c.width,y=b.y+v.py*b.height/c.height;if(document.elementFromPoint(x,y)!==c)throw Error('covered:'+t);return{x,y}},t);await p.touchscreen.tap(point.x,point.y);await p.waitForTimeout(80)}
async function starts(p,prefix){await p.waitForFunction(s=>[...probe.labels.keys()].some(t=>t.startsWith(s)),prefix);return p.evaluate(s=>[...probe.labels.keys()].find(t=>t.startsWith(s)),prefix)}
async function snap(p,tag){await p.screenshot({path:out+'/'+tag+'.png'});fs.writeFileSync(out+'/'+tag+'.json',JSON.stringify({state:await state(p),labels:await labels(p)},null,2))}
async function reload(p){await p.reload({waitUntil:'domcontentloaded'});await waitLabel(p,'菜单');await p.waitForTimeout(150)}
async function reset(p){await tap(p,'菜单');await tap(p,'重新开始');await tap(p,'确定重开')}
async function ctx(browser,entry,width){const c=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>console.log('PAGEERROR',e.message));await p.addInitScript(observe);await p.goto('http://127.0.0.1:'+server.address().port+'/'+encodeURI(entry),{waitUntil:'domcontentloaded'});return[c,p]}
async function party(browser,entry,width){const[c,p]=await ctx(browser,entry,width),tag=entry.replace('.html','')+'-'+width+'-party';try{
await p.locator('main a[href="#3"]').tap();await tap(p,'选择人数与玩法');await tap(p,'同机传递 · 3 至 8 人');await tap(p,'8人');await tap(p,'开始五轮博弈');assert.equal((await state(p)).state.scores.length,8);
await snap(p,tag+'-handoff');await tap(p,'我是 1 号，查看任务');await starts(p,'秘密任务 · ');await p.waitForTimeout(750);await snap(p,tag+'-private');assert(await has(p,'这一票，只给你看'));assert(await has(p,'点一张票，随后交给下一席'));let s=await state(p),deadline=s.state.deadline,role=s.state.role;
await tap(p,'菜单');await tap(p,'继续游戏');assert((await state(p)).cover);assert(!(await labels(p)).some(t=>t.startsWith('秘密任务 · ')));assert(!(await p.locator('body').ariaSnapshot()).includes('秘密任务 · '+role.slice(0,3)));assert(!(await p.locator('body').innerText()).includes('秘密任务 · '+role.slice(0,3)));
await tap(p,'我是 1 号，查看任务');await reload(p);s=await state(p);assert(s.cover);assert.equal(s.state.deadline,deadline);assert.equal(s.state.role,role);assert(!(await p.evaluate(()=>probe.privatePainted)),'private rendered at cold load');
await tap(p,'我是 1 号，查看任务');await tap(p,'菜单');await tap(p,'重新开始');await tap(p,'保留进度');assert.equal((await state(p)).state.deadline,deadline);assert((await state(p)).cover);
await tap(p,'我是 1 号，查看任务');s=await state(p);await tap(p,s.state.q[1][0]);assert.equal((await state(p)).state.total,1);await reload(p);assert.equal((await state(p)).state.total,1);assert((await state(p)).cover);assert(!(await p.evaluate(()=>probe.privatePainted)));await snap(p,tag+'-privacy');
for(let seat=1;seat<8;seat++){await tap(p,'我是 '+(seat+1)+' 号，查看任务');s=await state(p);await tap(p,s.state.q[1][seat%3]);}
assert.equal((await state(p)).state.recap.length,8);await tap(p,'下一组');await snap(p,tag+'-eight-reveal');assert(await has(p,'每张票都已公开'));for(let i=0;i<3;i++)assert(await has(p,'ABC'[i]+' · '+[3,3,2][i]+' 票'));await tap(p,'积分走势');await tap(p,'下一组');await snap(p,tag+'-eight-scores');await tap(p,'返回揭晓');
await reset(p);await tap(p,'选择人数与玩法');await tap(p,'同机传递 · 3 至 8 人');await tap(p,'3人');await tap(p,'本机情境 · 经典随机题 ›');await tap(p,'开始五轮博弈');const originalAxes=(await state(p)).state.scene.a;
for(let round=0;round<6;round++){for(let seat=0;seat<3;seat++){await tap(p,'我是 '+(seat+1)+' 号，查看任务');s=await state(p);await tap(p,s.state.q[1][seat]);}s=await state(p);assert.deepEqual(s.state.scene.a,originalAxes,'ties changed resource');if(round===0){assert(await has(p,'本轮平票 · 并列热门'));await snap(p,tag+'-tie');await tap(p,'换票试算');await snap(p,tag+'-trial');await tap(p,'返回揭晓');}if(s.state.phase==='end')break;await tap(p,'下一轮')}
s=await state(p);assert.equal(s.state.phase,'end');assert.equal(s.state.scene.ending,'未达成共识');await snap(p,tag+'-end');const count=s.clears||0;await tap(p,'保存战绩 · 同桌再战');s=await state(p);assert.equal(s.clears,count+1);assert.equal(s.state.phase,'lobby');assert.equal(s.state.scores.length,3);await reload(p);assert.equal((await state(p)).state.phase,'lobby');
console.log('PASS',tag,'8seat privacy/menu/reload/cancel, 3seat six ties, score pages, rematch');
}catch(e){await snap(p,tag+'-FAIL').catch(()=>{});throw e}finally{await c.close()}}
// Synthetic rule snapshots cover cloud-sized rooms. These are real Canvas/touch tests,
// but they are not a production cloud or twenty-friend network play-test.
async function fixtures(browser,entry,width){
 const game='全群只有一个正常人',rules=require(path.join(root,game,'client/rules')),now=Date.now(),r=rules.create(0,'玩家01');
 for(let i=1;i<20;i++)rules.act(r,i,{op:'join',name:'席位'+(i+1)},now);
 rules.act(r,0,{op:'start'},now);
 for(let round=0;round<6;round++){
  r.roles=r.ids.map((_,i)=>round===5&&i===19?1:4);
  for(let i=0;i<20;i++)rules.act(r,i,{op:'vote',round,v:0},now);
  if(round<5)rules.act(r,0,{op:'next',round},now);
 }
 const saved={active:true,history:r.history,clears:0,state:rules.view(r,19)},tag=entry.replace('.html','')+'-'+width+'-fixtures';
 const[c,p]=await ctx(browser,entry,width);
 async function load(save){await p.goto('http://127.0.0.1:'+server.address().port+'/'+encodeURI(entry),{waitUntil:'domcontentloaded'});await p.evaluate(({game,save})=>localStorage.setItem(game+'@1',JSON.stringify(save)),{game,save});await p.locator('main a[href="#3"]').tap();await waitLabel(p,'菜单');await p.waitForTimeout(750)}
 try{
  await load(saved);await waitLabel(p,'查看最终结果');for(let i=0;i<4;i++)await tap(p,'下一组');
  await snap(p,tag+'-twenty');assert((await labels(p)).includes('席位20'));assert(await has(p,'A · 20 票'));
  await reload(p);assert.equal((await state(p)).state.scores.length,20);assert.equal((await state(p)).state.recap.length,20);
  await tap(p,'积分走势');await snap(p,tag+'-ranking');await tap(p,'返回揭晓');await tap(p,'查看最终结果');assert.equal((await state(p)).record.length,128);await snap(p,tag+'-ending');
  if(await has(p,'展开完整结局'))await tap(p,'展开完整结局');await tap(p,await has(p,'返回')?'返回':'查看本局记录');if(await has(p,'查看本局记录'))await tap(p,'查看本局记录');for(let i=0;i<7;i++)await tap(p,'下一页');await snap(p,tag+'-last-record');
  const wait=rules.create(0);for(let i=1;i<8;i++)rules.act(wait,i,{op:'join'},now);rules.act(wait,0,{op:'start'},now);rules.act(wait,0,{op:'vote',round:0,v:1},now);
  await load({active:true,state:rules.view(wait,0),history:[]});assert(await has(p,'选票已经封好'));assert(!(await labels(p)).some(t=>t.startsWith('秘密任务 · ')));assert(!(await p.locator('body').ariaSnapshot()).includes('秘密任务 · '));await snap(p,tag+'-sealed');await reload(p);assert(await has(p,'选票已经封好'));
  rules.act(wait,0,{op:'timeout',round:0},now+180000);await load({active:true,state:rules.view(wait,0),history:wait.history});assert(await has(p,'B · 1 票'));assert((await labels(p)).some(t=>t.includes('缺席 7')));await snap(p,tag+'-absent');
  const empty=rules.create(0);for(let i=1;i<3;i++)rules.act(empty,i,{op:'join'},now);rules.openLocal(empty,'island',1);rules.act(empty,0,{op:'start'},now);rules.act(empty,0,{op:'timeout',round:0},now+180000);
  await load({active:true,state:rules.view(empty,0),history:empty.history});assert(await has(p,'无人投票 · 没有热门'));assert(await has(p,'无人投票 · 处境不变'));await snap(p,tag+'-empty');
  console.log('PASS simulated snapshots + real touch',tag,'20 seats/128 records/reload, sealed task-free, 7 absent and all absent');
 }catch(e){await snap(p,tag+'-FAIL').catch(()=>{});throw e}finally{await c.close()}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});console.log('BASE',root,'HTTP',server.address().port,'Chromium',browser.version());try{for(const entry of ['index.html','试玩.html'])for(const width of [320,390]){await (process.env.R15_PARTY_MODE==='fixtures'?fixtures:party)(browser,entry,width)}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
