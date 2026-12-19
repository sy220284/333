// Real HTTP lobby, native Tab/Enter/Space vs touch; only RNG is replaced in normal journeys.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright')
const root=process.env.R17_ROOT||path.resolve(__dirname,'../..'),out=process.env.R17_OUT
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname)));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}})
function observe(){let seed=20;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const live=p=>p.evaluate(()=>JSON.parse(JSON.stringify(S)))
const text=p=>p.locator('#game-reading').innerText()
async function tabTo(p,b){await b.waitFor();for(let i=0;i<90;i++){if(await b.evaluate(e=>e===document.activeElement))return;await p.keyboard.press('Tab')}assert.fail('Tab unreachable: '+await b.textContent())}
async function key(p,name,k='Enter'){const b=p.getByRole('button',{name,exact:true});await tabTo(p,b);await p.keyboard.press(k);await frame(p)}
async function touch(p,name){await p.waitForFunction(n=>buttons.some(b=>b.name===n),name);const pt=await p.evaluate(n=>{const b=buttons.find(b=>b.name===n),r=cv.getBoundingClientRect(),x=r.x+(ox+(b.x+b.w/2)*scale)*r.width/W,y=r.y+(oy+(b.y+b.h/2)*scale)*r.height/H;if(document.elementFromPoint(x,y)!==cv)throw Error('covered touch '+n);return{x,y}},name);await p.touchscreen.tap(pt.x,pt.y);await frame(p)}
async function ax(p){const session=await p.context().newCDPSession(p);try{const t=await session.send('Accessibility.getFullAXTree');return t.nodes.filter(n=>!n.ignored).map(n=>n.name?.value||'').join('\n')}finally{await session.detach()}}
async function hidden(p,strings){const s=(await p.locator('#game-text').innerText()).replace(/\s/g,''),a=(await ax(p)).replace(/\s/g,'');for(const t of strings.filter(Boolean)){assert(!s.includes(t.replace(/\s/g,'')),'future DOM leak: '+t);assert(!a.includes(t.replace(/\s/g,'')),'future AX leak: '+t)}}
async function shot(p,n){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,n+'.png'),fullPage:true})}}
async function create(browser,base,entry,width,mode){const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+encodeURI(entry));const link=p.locator('main a[href="#1"]');if(mode==='keys'){await tabTo(p,link);await p.keyboard.press('Enter')}else await link.tap();await p.waitForFunction(()=>typeof S!=='undefined'&&document.title==='如果那天');await p.getByRole('button',{name:'文字操作',exact:true}).waitFor();if(mode==='keys')await key(p,'文字操作','Space');return{ctx,p,errors}}
async function journey(browser,base,entry,width,island){const traces=[];for(const mode of ['touch','keys']){
 const{ctx,p,errors}=await create(browser,base,entry,width,mode),trace=[],obj=island?'小渡船':'相机'
 const act=async name=>{if(mode==='keys')await key(p,name,trace.length%2?'Space':'Enter');else await touch(p,name);trace.push({action:name,state:await live(p)})}
 const starts=async prefix=>{const name=await p.evaluate(pre=>buttons.map(b=>b.name).find(n=>n.startsWith(pre)),prefix);assert(name,'missing '+prefix);await act(name)}
 const choose=async slot=>{const opts=await p.evaluate(()=>buttons.map(b=>b.name).filter(n=>n.startsWith('选择：')));assert.equal(opts.length,2);await act(opts[slot])}
 try{
  await starts(island?'另一段人生':'翻开第一篇日记');assert.equal((await live(p)).i,0);await shot(p,`${entry}-${width}-${mode}-${island?'island':'home'}-first`)
  if(mode==='keys')await hidden(p,island?['邮局的人说，这只信箱在海上漂了十年。','海图上的红圈，像父亲留的一句话。']:['小说印出来那天，我把校报叠好，藏进课本。','校样寄回来了。她在书里没能回家。'])
  await act('菜单');if(mode==='keys')assert(!(await ax(p)).includes('选择：'))
  await act('玩法说明');await act('下一页');await act('返回')
  if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单')
  for(let i=0;i<12;i++){
   assert.equal((await live(p)).i,i)
   if(i===1||i===5){const before=await live(p);await act('阅读这页人生的因果边注');await act('切换到另一页人生');await act('切换到这条人生');await act('合上边注 · 继续写');assert.deepEqual(await live(p),before);if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'阅读这页人生的因果边注')}
   if(i===2){await act('旧物来信 · '+obj);await act('收好来信 · 返回日记');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'旧物来信 · '+obj);await act('旧物来信 · '+obj);await starts('修好留下')}
   if(i===3){await starts('寄给另一页 · 寄出');await starts('已夹入日记 · 撤回');await starts('寄给另一页 · 寄出')}
   if(i===5||i===9){await act('交换人生');assert.equal((await live(p)).swap,i)}
   if(i===7){await act('旧约待兑现 · '+obj);await act('留给大家共用 · 兑现旧约');assert.equal((await live(p)).promise.stage,'shared')}
   if(i===9){const sealed=await p.evaluate(()=>gift(S.letter).slice(1));if(mode==='keys')await hidden(p,sealed);await starts('拆开回信');await act('合上回信 · 回到原题');if(mode==='keys')await hidden(p,sealed);await starts('拆开回信')}
   if(i===4||i===10){const before=await live(p);await act('逐站图册 ›');await act('上一站');await act('下一站');if(i===4){await starts('这页人生 · 回看第');await act('下一站')};await shot(p,`${entry}-${width}-${mode}-${island?'island':'home'}-album${i}`);await act('合上图册');assert.deepEqual(await live(p),before);if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'逐站图册 ›')}
   if(i===8){const before=await live(p);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.i===8);await frame(p);assert.deepEqual(await live(p),before);if(mode==='keys'){await key(p,'文字操作');await key(p,'回到画面');await key(p,'文字操作');assert.deepEqual(await live(p),before)}}
   await choose(0)
  }
  assert((await live(p)).end);await shot(p,`${entry}-${width}-${mode}-${island?'island':'home'}-result`)
  await act('查看本局记录');await act('下一页');await act('上一页');await act('返回');await starts('再来一局')
  await act('改写第六站');assert.equal((await live(p)).i,5);await act('交换人生');for(let i=5;i<12;i++)await choose(1)
  assert((await live(p)).end);await starts('再来一局');await act('改写第十站');assert.equal((await live(p)).i,9);for(let i=9;i<12;i++)await choose(0)
  assert((await live(p)).end);assert.deepEqual(errors,[]);traces.push(trace)
 }catch(e){await shot(p,`FAIL-${entry}-${width}-${mode}-${island}`);throw e}finally{await ctx.close()}
 }assert.deepEqual(traces[1],traces[0],'all saved S must match with touch and keyboard');return{entry,width,island,checkpoints:traces[0].length}}
async function poor(browser,base,entry,width){const{ctx,p,errors}=await create(browser,base,entry,width,'keys');try{
 const choose=async slot=>{const opts=await p.evaluate(()=>buttons.map(b=>b.name).filter(n=>n.startsWith('选择：')));await key(p,opts[slot])}
 const start=await p.evaluate(()=>buttons.map(b=>b.name).find(n=>n.startsWith('翻开第一篇日记')));await key(p,start);await choose(0);await choose(0);await choose(1)
 await key(p,'旧物来信 · 相机');const before=await live(p),repair=await p.evaluate(()=>buttons.map(b=>b.name).find(n=>n.startsWith('修好留下')));await key(p,repair);assert.deepEqual(await live(p),before,'unaffordable repair must neither charge nor award');assert((await p.locator('#game-status').innerText()).includes('修复要'));await key(p,'收好来信 · 返回日记')
 await key(p,'菜单');await key(p,'重新开始');await key(p,'保留进度');assert.deepEqual(await live(p),before,'cancel restart preserves full state')
 await p.waitForTimeout(2400);await p.evaluate(()=>{window.changes=0;window.sameButton=document.querySelector('#game-actions button');new MutationObserver(ms=>changes+=ms.length).observe(document.querySelector('#game-text'),{subtree:true,childList:true,characterData:true,attributes:true})});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>changes),0);assert(await p.evaluate(()=>sameButton===document.querySelector('#game-actions button')))
 assert.deepEqual(errors,[]);return{entry,width,route:'poor',failedRepair:true,cancelRestart:true,idleStable:true}
 }finally{await ctx.close()}}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),base='http://127.0.0.1:'+server.address().port;try{for(const entry of(process.env.R17_ENTRIES||'index.html,试玩.html').split(','))for(const width of(process.env.R17_WIDTHS||'320,390').split(',').map(Number))for(const route of(process.env.R17_CASES||'home,island,poor').split(','))console.log(JSON.stringify(route==='poor'?await poor(browser,base,entry,width):await journey(browser,base,entry,width,route==='island')))}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
