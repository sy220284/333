// Native RAF, ordinary touch or Tab/Space/Enter. Transient action availability and actual consumable effects.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {server,epoch,state,frame,touch,key,freehand,points}=require('./r20-draw-browser.cjs');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 try{for(const[entry,width]of[['index.html',320],['试玩.html',390]])for(const tail of['滑翔抬高','俯冲提速'])for(const mode of['touch','keys']){
  const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  await p.clock.install({time:epoch});await p.clock.pauseAt(epoch+1000);await p.goto('http://127.0.0.1:'+server.address().port+'/'+encodeURI(entry));await p.locator('main a[href="#10"]').tap();await p.waitForFunction(()=>typeof S!=='undefined');await frame(p);
  await touch(p,'画出你的选手');await freehand(p,tail==='俯冲提速'?[...points,[180,268]]:points);
  if(mode==='keys')await key(p,'文字操作');const act=n=>mode==='keys'?key(p,n):touch(p,n);
  await act('起跑！');await act('读赛况');assert((await p.locator('#game-status').textContent()).includes('空中技巧 2'));
  await act('跳 跃');await p.clock.runFor(120);const before=await state(p);assert.equal(before.double,2);
  await act(tail);const after=await state(p);assert.equal(after.double,1);assert(tail==='滑翔抬高'?after.glide>0:after.dive>0);
  let count=0;while(count++<150){const names=await p.evaluate(()=>buttons.filter(b=>b.name).map(b=>b.name));if(names.includes('借风冲刺'))break;if((await p.locator('#game-reading').textContent()).includes('现在跳'))await act('跳 跃');await p.clock.runFor(60)}
  assert(count<150,'player can reach wind reward');const wind=await state(p);assert(wind.windWindow>0);await act('借风冲刺');const dash=await state(p);assert(dash.windDash>0);assert.equal(dash.windWindow,0);assert.equal(dash.double,wind.double,'wind does not consume aerial techniques');
  assert.deepEqual(errors,[]);console.log(JSON.stringify({entry,width,mode,tail,air:before.double+'→'+after.double,wind:'offered→active; same resource rules'}));await ctx.close();
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
