// R20: native Tab/Enter/Space and canvas touch solve from currently rendered clues.
// The solver remembers visible original facts and approved notices, never S.bad/seq/masks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os')
const {chromium}=require('playwright'),root=process.env.R20_ROOT||path.resolve(__dirname,'../..'),out=process.env.R20_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'r20-floor-'))
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://local').pathname)));assert(f.startsWith(root+'/')&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}})
const epoch=1800000000000,state=p=>p.evaluate(()=>JSON.parse(JSON.stringify(S))),frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))),controls=p=>p.evaluate(()=>buttons.map(b=>b.name).filter(Boolean)),reading=p=>p.locator('#game-reading').textContent()
async function tab(p,b){await b.waitFor();for(let i=0;i<100;i++){if(await b.evaluate(e=>e===document.activeElement))return;await p.keyboard.press('Tab')}throw Error('not Tab reachable: '+await b.textContent())}
async function key(p,n,k='Enter'){await tab(p,p.getByRole('button',{name:n,exact:true}));await p.keyboard.press(k);await frame(p)}
async function touch(p,n){const xy=await p.evaluate(n=>{const b=buttons.find(b=>b.name===n);if(!b)throw Error('missing '+n);const r=cv.getBoundingClientRect(),x=r.x+(ox+(b.x+b.w/2)*scale)*r.width/W,y=r.y+(oy+(b.y+b.h/2)*scale)*r.height/H;if(document.elementFromPoint(x,y)!==cv)throw Error('covered '+n);return{x,y}},n);await p.touchscreen.tap(xy.x,xy.y);await frame(p)}
async function ax(p){const c=await p.context().newCDPSession(p);try{return(await c.send('Accessibility.getFullAXTree')).nodes.filter(n=>!n.ignored).map(n=>n.name?.value||'').join('\n')}finally{await c.detach()}}
async function shot(p,name){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.png'),fullPage:true})}
const facts=names=>Object.fromEntries(names.map(n=>{const [key,...rest]=n.replace(/^(观察|指认) /,'').split(' · ');return[key,rest.join(' · ')]}))
async function run(browser,origin,entry,width,gameMode){let traces=[];for(const mode of['touch','keys']){
 const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:1});await ctx.addInitScript(()=>{let s=92154;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)});const p=await ctx.newPage();p.setDefaultTimeout(8000);await p.clock.setFixedTime(epoch);let now=epoch,trace=[],memory={},firstScene=true,missTested=false,timerTested=false;const tag=entry+'-'+width+'-'+gameMode+'-'+mode,errors=[];p.on('pageerror',e=>errors.push(e.message));
 const capture=async action=>trace.push({action,state:await state(p)});
 const wait=async ms=>{await p.clock.setFixedTime(now+=ms);await frame(p);await capture('wait '+ms)};
 const act=async n=>{await p.clock.setFixedTime(now+=100);await frame(p);if(mode==='keys')await key(p,n,trace.length%2?'Space':'Enter');else await touch(p,n);await p.clock.setFixedTime(now+=100);await frame(p);await capture(n)};
 try{
 await p.goto(origin+'/'+encodeURI(entry));const link=p.locator('main a[href="#6"]');if(mode==='keys'){await tab(p,link);await p.keyboard.press('Enter')}else await link.tap();await p.waitForFunction(()=>typeof S!=='undefined'&&typeof keyboardScreen==='function');await frame(p);if(mode==='keys')await key(p,'文字操作','Space');
 const start=(await controls(p)).find(n=>n.startsWith({normal:'先记住这间展厅',twin:'错位双异常',patrol:'交接巡馆',daily:'每日挑战',fault:'先记住这间展厅'}[gameMode]));await act(start);
 for(let guard=0;guard<120;guard++){
 const cs=await controls(p),snapshot=await state(p);
 if(snapshot.end)break;
 if(cs.includes('签收 · 带新底片进馆')){
  const lines=await p.locator('#game-reading p').allTextContents(),name=Object.keys(memory).find(n=>lines.includes(n)),change=lines.find(n=>n.includes(' → '));assert(name&&change,'approved notice must name the current object and permitted form');memory[name]=memory[name].split(' · ').slice(0,-1).concat(change.split(' → ')[1]).join(' · ');assert(!cs.some(n=>n.startsWith('指认 ')));await act('签收 · 带新底片进馆');continue;
 }
 if(cs.includes('对照原图')||cs.includes('切到现场')){await act(cs.includes('对照原图')?'对照原图':'切到现场');await act((await controls(p)).includes('查看结局')?'查看结局':'进入下一站');continue}
 const originals=cs.filter(n=>n.startsWith('观察 ')),targets=cs.filter(n=>n.startsWith('指认 '));
 if(originals.length){
  assert.equal(originals.length,8);memory=facts(originals);
  await act(originals[0]);assert((await reading(p)).includes('记住：'+memory[Object.keys(memory)[0]]));
  if(mode==='keys'&&firstScene){await p.evaluate(()=>document.documentElement.style.fontSize='200%');await frame(p);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no 200% horizontal overflow');assert(await p.locator('#game-actions button').evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().height>=44)));await shot(p,tag+'-original200');await p.evaluate(()=>document.documentElement.style.fontSize='');await frame(p)}
  await act(cs.find(n=>n.startsWith('记住了')||n==='返回现场'));continue;
 }
 if(!targets.length){
  const dom=await p.locator('#game-text').textContent();assert(!dom.includes('观察 挂钟')&&!dom.includes('指认 挂钟'),'no clue buttons behind lift');await wait(1200);continue;
 }
 assert.equal(targets.length,8);const current=facts(targets);assert.deepEqual(Object.keys(memory),Object.keys(current));
 if(firstScene){
  await shot(p,tag+'-scene');await act('查看剩余时间与灯油');assert((await p.locator('#game-status').textContent()).includes('灯油 3/3'));
  await act('菜单');assert(!(await p.locator('#game-text').textContent()).includes('指认 '));if(mode==='keys')assert(!(await ax(p)).includes('指认 '));await act('继续游戏');
  // Cold resume follows the same visible route; no injected game state.
  await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&typeof keyboardScreen==='function');await frame(p);if(mode==='keys')await key(p,'文字操作');await capture('cold reload');
  if((await controls(p)).includes('回看原图')){await act('回看原图');await wait(700);const peek=(await controls(p)).filter(n=>n.startsWith('观察 '));assert.deepEqual(facts(peek),memory);await act('返回现场');await wait(700)}
  firstScene=false;
 }
 const names=await controls(p),visible=names.filter(n=>n.startsWith('指认 ')),seen=facts(visible),different=Object.keys(seen).filter(n=>seen[n]!==memory[n]);
 // Faults and countdown checks use the same visible controls, with a controlled wall clock.
 if(gameMode==='fault'&&!missTested){const wrong=Object.keys(seen).find(n=>!different.includes(n));await act(visible.find(n=>n.startsWith('指认 '+wrong+' · ')));assert(!(await state(p)).review.ok);assert.equal((await state(p)).hp,2);await shot(p,tag+'-wrong');missTested=true;continue}
 if(gameMode==='fault'&&!timerTested&&(await reading(p)).includes('第 6 / 12 站')){
  await wait(2200);await p.evaluate(()=>{window.floorMutations=0;new MutationObserver(ms=>floorMutations+=ms.length).observe(document.getElementById('game-reading'),{subtree:true,childList:true,characterData:true})});await wait(2000);assert.equal(await p.evaluate(()=>floorMutations),0,'countdown alone must not rewrite reading');
  await act('查看剩余时间与灯油');const left=(await p.locator('#game-status').textContent()).match(/剩余 (\d+) 秒/);assert(left);await wait(Number(left[1])*1000+200);assert((await state(p)).review.timedOut);await shot(p,tag+'-timeout');timerTested=true;continue
 }
 // The test chooses only by its remembered visible facts, not internal puzzle state.
 if(!different.length)await act('一切如常');else for(const name of different){await act(visible.find(n=>n.startsWith('指认 '+name+' · ')))}
 }
 const result=await state(p);assert(result.end,'completed all twelve stations');assert.equal(result.i,12);assert.equal(result.hp,3);assert.equal(result.correct,gameMode==='fault'?10:12);if(gameMode==='fault')assert(missTested&&timerTested);await shot(p,tag+'-ending');await act('查看本局记录');assert((await reading(p)).includes('第12站'));await act('返回');if(gameMode==='fault'){await act('再来一局');await act('传说图册 6/6');assert((await reading(p)).includes('已拾到 6/6'));await act('返回标题页')}assert.deepEqual(errors,[]);traces.push(trace);
 }catch(e){await shot(p,tag+'-FAIL').catch(()=>{});console.error(tag,JSON.stringify(await state(p)),await controls(p));throw e}finally{await ctx.close()}
 }assert.deepEqual(traces[0],traces[1],'same touch/keyboard route retains every runtime and saved S field');return{entry,width,gameMode,checkpoints:traces[0].length}}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});try{const results=[];for(const entry of(process.env.R20_ENTRIES||'index.html,试玩.html').split(','))for(const width of(process.env.R20_WIDTHS||'320,390').split(',').map(Number))for(const gameMode of(process.env.R20_MODES||'normal,twin,patrol,daily,fault').split(',')){const r=await run(browser,'http://127.0.0.1:'+server.address().port,entry,width,gameMode);results.push(r);console.log('PASS',JSON.stringify(r))}fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log('R20 floor real browser passed',results.length,'paired journeys',out)}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
