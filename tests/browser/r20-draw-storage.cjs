// Real browser + ordinary touch. Targeted @best failure is injected; normal @1 full-quota case is a genuine browser quota.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {server,out,epoch,state,frame,touch,freehand}=require('./r20-draw-browser.cjs');
const title='你画的它活了';
const disk=p=>p.evaluate(title=>({normal:localStorage.getItem(title+'@1'),best:localStorage.getItem(title+'@best'),pending:savePending}),title);
async function fill(p){return p.evaluate(()=>{let low=0,high=8*1024*1024;while(low+1<high){const n=Math.floor((low+high)/2);try{localStorage.setItem('__r20_quota_fixture','x'.repeat(n));low=n}catch{high=n}}return low})}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 try{for(const entry of(process.env.R20_ENTRIES||'index.html,试玩.html').split(','))for(const width of(process.env.R20_WIDTHS||'320,390').split(',').map(Number)){
  const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{
   window.__r20FailBest=true;window.__r20Writes=[];
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(window.__r20FailBest&&k==='你画的它活了@best'){window.__r20Writes.push({key:k,injected:true});throw new DOMException('Test: best-key failure','QuotaExceededError')}
    try{return write.call(this,k,v)}catch(e){window.__r20Writes.push({key:k,injected:false,error:e.name});throw e}
   };
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
  await p.clock.install({time:epoch});await p.clock.pauseAt(epoch+1000);
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+encodeURI(entry));await p.locator('main a[href="#10"]').tap();await p.waitForFunction(()=>typeof S!=='undefined');await frame(p);
  await touch(p,'画出你的选手');await freehand(p);await touch(p,'起跑！');
  let count=0;while((await state(p)).race&&count++<500){if((await p.locator('#game-reading').textContent()).includes('现在跳'))await touch(p,'跳 跃');await p.clock.runFor(60)}
  const won=await state(p),pb=won.best[0];assert(won.lastRace.won);assert.equal(won.bestPending,true);
  let d=await disk(p);assert.equal(d.best,null);assert.equal(d.pending,false,'@1 is saved while only @best failed');assert.deepEqual(JSON.parse(d.normal).standardBest,[pb]);
  await p.clock.runFor(2500);await touch(p,'独立纪录待同步 · 点此重试');assert.equal((await state(p)).bestPending,true);
  await touch(p,'擦掉重画');await touch(p,'换选手，重开三段');assert.deepEqual((await state(p)).best,[]);assert.deepEqual((await state(p)).standardBest,[pb]);
  await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.active);await frame(p);
  assert.deepEqual((await state(p)).standardBest,[pb]);assert.equal((await disk(p)).pending,false);
  await touch(p,'菜单');await touch(p,'重新开始');await touch(p,'确定重开');await touch(p,'画出你的选手');
  assert.deepEqual((await state(p)).standardBest,[pb]);assert.equal((await state(p)).bestPending,true);
  // Now really exhaust same-origin localStorage. A new larger normal save must not report success.
  const before=(await disk(p)).normal,filled=await fill(p);assert(filled>4e6);
  await freehand(p);d=await disk(p);assert.equal(d.pending,true);assert.equal(d.normal,before);
  assert(await p.evaluate(()=>__r20Writes.some(x=>x.key==='你画的它活了@1'&&!x.injected&&x.error==='QuotaExceededError')));
  await p.clock.runFor(2500);assert(await p.evaluate(()=>buttons.some(b=>b.name==='尚未保存 · 点此重试')));
  await p.screenshot({path:path.join(out,entry+'-'+width+'-normal-and-best-pending.png'),fullPage:true});
  await p.evaluate(()=>localStorage.removeItem('__r20_quota_fixture'));await touch(p,'尚未保存 · 点此重试');
  d=await disk(p);assert.equal(d.pending,false);assert.deepEqual(JSON.parse(d.normal),await state(p));assert.equal((await state(p)).bestPending,true);
  // Recover the independent record explicitly, without awarding another win or replaying a stage.
  const s=await state(p);await p.evaluate(()=>window.__r20FailBest=false);await touch(p,'独立纪录待同步 · 点此重试');
  const recovered=await state(p);assert.equal(recovered.bestPending,false);assert.deepEqual(recovered.pts,s.pts);assert.deepEqual(recovered.best,[]);assert.equal(recovered.stage,0);
  assert.deepEqual(JSON.parse((await disk(p)).best),[pb]);
  await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.active);await frame(p);
  assert.deepEqual((await state(p)).standardBest,[pb]);assert.equal((await state(p)).bestPending,false);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({entry,width,pb,filled,paths:'real win → @best-only injection → @1 fallback → retry → redraw → cold reload → reset → real @1 quota → retry latest → independent PB recovery → reload'}));
  await ctx.close();
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
