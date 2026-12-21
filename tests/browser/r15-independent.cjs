const {widths}=require('./matrix-widths.cjs');
// Independent R15 integration gate: actual HTTP, ordinary lobby, native keys and real touches.
// No gameplay-state writes, no callback invocation, no clock acceleration. Fixed RNG only for input parity.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.env.R15_ROOT||path.resolve(__dirname,'../..'),out=process.env.R15_QA_OUT;
const cases=(process.env.R15_QA_CASES||'keyboard,quota,party').split(',');
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname)));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}});
function observe(){
 const p=window.qaPaint={labels:new Map(),privateSeen:false};const fill=CanvasRenderingContext2D.prototype.fillText;
 CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){fill.call(this,t,x,y,...args);if(!this.canvas.isConnected)return;if(t===document.title)p.labels.clear();if(/^秘密任务 · (?!封印解除中).+/.test(String(t)))p.privateSeen=true;const pos=this.getTransform().transformPoint({x,y});p.labels.set(String(t),[pos.x,pos.y]);};
 let seed=20;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
}
const live=p=>p.evaluate(()=>JSON.parse(JSON.stringify(S)));
const disk=p=>p.evaluate(()=>localStorage.getItem(document.title+'@1'));
const frame=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
async function tabTo(p,locator){await locator.waitFor();for(let n=0;n<80;n++){if(await locator.evaluate(el=>el===document.activeElement))return;await p.keyboard.press('Tab')}assert.fail('Unreachable by Tab: '+await locator.textContent())}
async function press(p,name,key='Enter'){const button=p.getByRole('button',{name,exact:true});await tabTo(p,button);await p.keyboard.press(key);await frame(p)}
async function touch(p,text){await p.waitForFunction(t=>qaPaint.labels.has(t),text);const pt=await p.evaluate(t=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),v=qaPaint.labels.get(t),x=r.left+v[0]*r.width/c.width,y=r.top+v[1]*r.height/c.height;if(document.elementFromPoint(x,y)!==c)throw Error('Painted target covered: '+t);return{x,y}},text);await p.touchscreen.tap(pt.x,pt.y);await frame(p)}
async function touchAction(p,name){await p.waitForFunction(n=>buttons.some(b=>b.name===n),name);const pt=await p.evaluate(n=>{const b=buttons.find(b=>b.name===n),c=document.querySelector('canvas'),r=c.getBoundingClientRect();const x=r.left+(ox+(b.x+b.w/2)*scale)*r.width/W,y=r.top+(oy+(b.y+b.h/2)*scale)*r.height/H;if(document.elementFromPoint(x,y)!==c)throw Error('Touch target covered: '+n);return{x,y}},name);await p.touchscreen.tap(pt.x,pt.y);await frame(p)}
async function ax(p){const s=await p.context().newCDPSession(p);try{const t=await s.send('Accessibility.getFullAXTree');return t.nodes.filter(n=>!n.ignored).map(n=>({role:n.role?.value,name:n.name?.value||''}))}finally{await s.detach()}}
async function shot(p,name){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.png'),fullPage:true})}}
async function create(browser,base,html,width,game,keys=false){const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+encodeURI(html));const link=p.locator('main a[href="#'+game+'"]');if(keys){await tabTo(p,link);await p.keyboard.press('Enter')}else await link.tap();await p.waitForFunction(()=>typeof S!=='undefined'&&qaPaint.labels.has(document.title));return{ctx,p,errors}}
async function keyboard(browser,base,html,width){
 const traces=[];
 for(const mode of ['touch','keyboard']){
  const{ctx,p,errors}=await create(browser,base,html,width,7,mode==='keyboard');try{
   if(mode==='keyboard')await press(p,'文字操作','Space');const trace=[];
   const act=async(name,key)=>{if(mode==='keyboard')await press(p,name,key);else await touchAction(p,name);trace.push({action:name,state:await live(p)})};
   await act('查看第一件拍品','Space');
   assert(!(await ax(p)).some(n=>/^本件底价 \d|^填入已探底价/.test(n.name)),'blind exact price exposed before buying information');
   for(const[n,k]of [['+1','Space'],['-1','Enter'],['菜单','Enter'],['玩法说明','Space'],['下一页','Enter'],['上一页','Space'],['返回','Enter']])await act(n,k);
   if(mode==='keyboard')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单','help return lost focus');
   await act('探价 × 2','Space');const floor=(await live(p)).price+1;await act('填入已探底价 '+floor+' 年','Enter');await act('落槌！','Space');
   assert.equal((await live(p)).wins.length,1);await act('打开上一槌账单','Enter');await act('回到拍台','Space');
   for(let i=1;i<10;i++)await act('放弃这件',i%2?'Enter':'Space');assert((await live(p)).end);
   await shot(p,`${html==='index.html'?'index':'single'}-${width}-${mode}-end`);assert.deepEqual(errors,[]);traces.push(trace);
  }catch(e){await shot(p,'FAIL-'+html+'-'+width+'-'+Date.now()).catch(()=>{});throw e}finally{await ctx.close()}
 }
 assert.deepEqual(traces[1],traces[0],'native keyboard and touch must keep every saved gameplay field identical');
 return{case:'keyboard-parity',html,width,checkpoints:traces[0].length,ordinaryLobby:true};
}
async function quota(browser,base,html,width){
 const{ctx,p,errors}=await create(browser,base,html,width,7,true);try{
  await press(p,'文字操作');await press(p,'查看第一件拍品','Space');await press(p,'放弃这件');const old=await disk(p);
  const filled=await p.evaluate(()=>{let lo=0,hi=8*1024*1024;while(lo+1<hi){const n=Math.floor((lo+hi)/2);try{localStorage.setItem('__r15_qa_filler','x'.repeat(n));lo=n}catch{hi=n}}return lo});assert(filled>4e6);
  for(let n=0;n<2;n++)await press(p,'放弃这件',n?'Enter':'Space');const pending=await live(p);assert.equal(pending.i,3);assert.equal(await disk(p),old);
  await p.waitForTimeout(2500);const status=p.getByRole('status');assert.match(await status.innerText(),/尚未保存/);assert((await ax(p)).some(n=>n.role==='button'&&n.name==='尚未保存 · 点此重试'));
  await press(p,'菜单');const names=await p.locator('#game-actions button').allTextContents();assert(names.includes('尚未保存 · 点此重试'));assert(!names.includes('放弃这件'));
  await press(p,'继续游戏');await press(p,'尚未保存 · 点此重试','Space');assert.equal(await disk(p),old);assert(await p.evaluate(()=>savePending));
  const d=p.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');assert.match(d.message(),/未保存/);await d.dismiss()});await tabTo(p,p.locator('#back'));await p.keyboard.press('Enter');await d;assert.deepEqual(await live(p),pending);
  await p.evaluate(()=>localStorage.removeItem('__r15_qa_filler'));await press(p,'尚未保存 · 点此重试','Space');assert.equal(await disk(p),JSON.stringify(pending));assert.equal(await p.evaluate(()=>savePending),false);
  assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY','retry removal must preserve useful keyboard focus');
  await shot(p,`${html==='index.html'?'index':'single'}-${width}-quota-recovered`);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.i===3);assert.deepEqual(await live(p),pending);
  await press(p,'文字操作');assert(!(await ax(p)).some(n=>n.role==='button'&&n.name==='尚未保存 · 点此重试'));assert.deepEqual(errors,[]);
  return{case:'keyboard-quota',html,width,filled,steps:3,oldDiskPreserved:true,retryNoDuplicate:true};
 }catch(e){await shot(p,'FAIL-'+html+'-'+width+'-'+Date.now()).catch(()=>{});throw e}finally{await ctx.close()}
}
async function hiddenParty(p){await frame(p);assert(await p.evaluate(()=>S.cover));assert(!(await p.evaluate(()=>[...qaPaint.labels.keys()])).some(t=>/^秘密任务 · (?!封印解除中).+/.test(t)),'covered canvas leaks personal task');assert(!(await ax(p)).some(n=>/^秘密任务 · (?!封印解除中).+/.test(n.name)),'covered AX leaks personal task');assert.equal(await p.locator('#text-toggle').count(),1,'party now has its own text controls');assert.match(await p.locator('#game-text h2').textContent(),/交给 \d+ 号|本轮投票已截止/,'party heading must not retain auction text');assert(!(await p.locator('#game-text').textContent()).includes('秘密任务 · '),'closed DOM must not contain the role');assert.equal(await p.locator('#game-actions button').filter({hasText:/^投票 [ABC] ·/}).count(),0,'closed view must not retain vote actions')}
async function party(browser,base,html,width){
 const{ctx,p,errors}=await create(browser,base,html,width,3);try{
  await touch(p,'选择人数与玩法');await touch(p,'同机传递 · 3 至 8 人');await touch(p,'3人');await touch(p,'本机情境 · 经典随机题 ›');await touch(p,'开始五轮博弈');
  const baseline=(await live(p)).state.scene.a;let rounds=0,teamEnding;
  while((await live(p)).state.phase==='vote'){
   const round=(await live(p)).state.round;
   for(let seat=0;seat<3;seat++){
    await hiddenParty(p);const before=await live(p);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.cover);await hiddenParty(p);assert.equal(await p.evaluate(()=>qaPaint.privateSeen),false,'private task briefly painted during cold reload');assert.equal((await live(p)).state.total,before.state.total);assert.equal((await live(p)).state.round,round);
    await touch(p,'我是 '+(seat+1)+' 号，查看任务');await p.waitForFunction(()=>[...qaPaint.labels.keys()].some(t=>/^秘密任务 · (?!封印解除中).+/.test(t)));const state=await live(p);await touch(p,state.state.q[1][seat]);
   }
   const r=(await live(p)).state;assert(['reveal','end'].includes(r.phase));assert.equal(r.total,3);assert.deepEqual(r.scene.a,baseline,'tie must not change common resources');
   if(round<5){assert.match(r.scene.previous,/处境不变/);if(round===4)teamEnding=r.scene.ending}else assert.equal(r.scene.ending,teamEnding,'personal extra round changed locked common ending');
   const rendered=await p.evaluate(()=>[...qaPaint.labels.keys()]);assert(rendered.includes('本轮揭晓')||rendered.includes('终轮揭晓'));assert(rendered.some(t=>/平票|并列/.test(t)),'tie must be announced neutrally');
   const reveal=await live(p);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&['reveal','end'].includes(S.state.phase));assert.deepEqual((await live(p)).state,reveal.state);
   rounds++;if(r.phase==='end')break;assert(rounds<12,'personal tiebreak failed to terminate');await touch(p,'下一轮');
  }
  await touch(p,'查看最终结果');assert((await live(p)).end);await shot(p,`${html==='index.html'?'index':'single'}-${width}-party-ties-end`);assert.deepEqual(errors,[]);return{case:'party-privacy-ties',html,width,rounds,threeVotesPerRound:true,refreshEverySeat:true};
 }catch(e){await shot(p,'FAIL-'+html+'-'+width+'-'+Date.now()).catch(()=>{});throw e}finally{await ctx.close()}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium'}),results=[];try{console.log('Chromium',browser.version());for(const html of ['index.html','试玩.html'])for(const width of widths())for(const name of cases){const f={keyboard,quota,party}[name];assert(f,'Unknown case '+name);const result=await f(browser,base,html,width);results.push(result);console.log(JSON.stringify(result))}}finally{await browser.close();server.close();if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2))}}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
