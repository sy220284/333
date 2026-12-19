// R18: HTTP ordinary lobby, native Tab/Enter/Space and real canvas touch. No gameplay/state injection.
// A paused browser clock advances identically in both journeys, replacing waiting only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const{chromium}=require('playwright')
const root=path.resolve(__dirname,'../..'),out=process.env.R18_OUT
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname)));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}})
const state=p=>p.evaluate(()=>JSON.parse(JSON.stringify(S)))
const frame=async p=>{await p.clock.runFor(32)}
const names=p=>p.evaluate(()=>buttons.map(b=>b.name).filter(Boolean))
const text=p=>p.locator('#game-reading').evaluate(e=>[...e.children].map(p=>p.textContent).join('\n'))
async function tabTo(p,b){await b.waitFor();for(let i=0;i<100;i++){if(await b.evaluate(e=>e===document.activeElement))return;await p.keyboard.press('Tab')}throw Error('unreachable Tab '+await b.textContent())}
async function key(p,n,k='Enter'){const b=p.getByRole('button',{name:n,exact:true});await tabTo(p,b);await p.keyboard.press(k);await frame(p)}
async function touch(p,n){const pt=await p.evaluate(n=>{const b=buttons.find(b=>b.name===n);if(!b)throw Error('missing touch '+n);const r=cv.getBoundingClientRect(),x=r.x+(ox+(b.x+b.w/2)*scale)*r.width/W,y=r.y+(oy+(b.y+b.h/2)*scale)*r.height/H;if(document.elementFromPoint(x,y)!==cv)throw Error('covered touch '+n);return{x,y}},n);await p.touchscreen.tap(pt.x,pt.y);await frame(p)}
async function ax(p){const s=await p.context().newCDPSession(p);try{return(await s.send('Accessibility.getFullAXTree')).nodes.filter(n=>!n.ignored).map(n=>n.name?.value||'').join('\n')}finally{await s.detach()}}
async function sealed(p){const data=await p.evaluate(()=>({facts:evidence(),ids:S.factIds||[],known:!!S.caseDue||!!S.caseConfirmed||caseClosed()&&!S.caseOpen,confessions:confessions.slice(),culprit:S.culprit,view:S.caseOpen}));const d=await p.locator('#game-text').innerText(),a=await ax(p)
 for(let i=0;i<3;i++)if(!data.ids.includes(i)){assert(!d.includes(data.facts[i]),'unacquired DOM clue '+data.facts[i]);assert(!a.includes(data.facts[i]),'unacquired AX clue '+data.facts[i])}
 if(!data.known)for(const c of data.confessions){assert(!d.includes(c));assert(!a.includes(c))}
}
async function shot(p,n){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,n+'.png'),fullPage:true})}}
async function open(browser,origin,entry,width,seed,mode){const c=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:new Date('2026-12-19T02:00:00Z')});await p.clock.pauseAt(new Date('2026-12-19T02:00:01Z'));await p.addInitScript(n=>{Math.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)},seed);await p.goto(origin+'/'+encodeURI(entry));const link=p.getByRole('link').filter({hasText:'谁偷了我的时间'});if(mode==='keys'){await tabTo(p,link);await p.keyboard.press('Enter')}else await link.tap();await p.waitForFunction(()=>typeof S!=='undefined'&&document.title==='谁偷了我的时间');await frame(p);if(mode==='keys')await key(p,'文字操作','Space');else await frame(p);return{c,p,errors}}
function solve(lines){const lock=lines.match(/锁孔里留下了([铜银铁])屑/)?.[1],copper=lines.match(/(阿穗|阿澈|老温)保管铜钥匙/)?.[1],silver=lines.match(/(阿穗|阿澈|老温)拿的是银钥匙/)?.[1];return lock==='铜'?copper:lock==='银'?silver:lock&&copper&&silver?['阿穗','阿澈','老温'].find(n=>n!==copper&&n!==silver):null}
async function journey(browser,origin,entry,width,seed,failure=false){const traces=[];for(const mode of['touch','keys']){
 const{c,p,errors}=await open(browser,origin,entry,width,seed,mode),trace=[],tag=`${entry}-${width}-${seed}-${mode}-${failure?'fail':'win'}`
 const take=async(action)=>trace.push({action,state:await state(p)})
 const act=async n=>{if(mode==='keys')await key(p,n,trace.length%2?'Space':'Enter');else await touch(p,n);await take(n)}
 const starts=async pre=>{const n=(await names(p)).find(n=>n.startsWith(pre));assert(n,'missing '+pre);await act(n)}
 const wait=async ms=>{await p.clock.fastForward(ms);await frame(p);await take('wait '+ms)}
 const reload=async()=>{const before=await state(p);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined');await frame(p);if(mode==='keys')await key(p,'文字操作');else await frame(p);const after=await state(p);assert.deepEqual(after,before,'cold reload keeps saved state');await take('reload')}
 const advance=async n=>{const target=(await state(p)).q+n;while((await state(p)).q<target){let s=await state(p);assert(!s.end);if(!s.pins){await wait(20050);s=await state(p);if(s.q>=target)continue}await act('钟面 · 推进一季，消耗1枚拨针');assert.equal((await state(p)).q,s.q+1)}}
 const replenish=async n=>{const missing=n-(await state(p)).pins;if(missing>0)await wait(20050*missing)}
 const wrongThenRight=async()=>{if(mode==='keys')await sealed(p);const answer=solve(await text(p));assert(answer,'visible facts identify suspect');const wrong=['阿穗','阿澈','老温'].find(n=>n!==answer),old=await state(p);await starts(wrong+' · ');assert.equal((await state(p)).food,Math.max(0,old.food-2));await act(wrong+' · 已排除');assert.equal((await state(p)).food,Math.max(0,old.food-2));await reload();await starts(answer+' · ');return answer}
 try{
 await act('接管钟楼小镇');if(mode==='keys')await sealed(p)
 if(failure){while(!(await state(p)).end)await advance(1);assert.equal((await state(p)).end[0],'空荡的钟楼');await shot(p,tag+'-result');await reload();await starts('再来一局');assert.equal((await state(p)).q,0);assert(!(await state(p)).end);assert.deepEqual(errors,[]);traces.push(trace);continue}
 // Silent static clock description; opening the text view is not a game action.
 await act('查看麦田');assert((await text(p)).includes('每季共产 2 粮'));await act('扩建麦田 · 4 齿轮');await act('回到全镇');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查看麦田')
 await act('查看粮仓');if(mode==='keys')await sealed(p);await act('翻开线索簿');if(mode==='keys')await sealed(p);await act('返回小镇')
 await act('集市');const cash=await state(p);await act('买入 5 粮  ·  花费 3 齿轮');assert.equal((await state(p)).g,cash.g);await act('返回小镇')
 await act('菜单');await act('玩法说明');await act('下一页');await act('返回');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单')
 await advance(3);await act('钟面 · 上发条补拨针');assert((await text(p)).includes('每20秒自动恢复1枚拨针'));await shot(p,tag+'-winding');await act('带着已拿到的拨针回镇');await advance(1);assert.equal((await state(p)).q,4);await wait(180050);assert.equal((await state(p)).q,4)
 await act('追查·2齿轮');await act('扩建书院 · 3 齿轮');await advance(4);await replenish(2);await act('截查·2拨针');await act('推理奖针');if(mode==='keys')await sealed(p);const facts=await text(p),owner=solve(facts),known=facts.match(/(阿穗|阿澈|老温)保管铜钥匙/)[1],invalid=owner||['阿穗','阿澈','老温'].find(n=>n!==known);await act('排除 '+invalid);assert.equal((await state(p)).verified.ok,false);await act('返回小镇');const early=(await names(p)).includes('提前听证 ›');assert.equal(early,!!owner)
 if(early){await act('提前听证 ›');await act('暂缓听证 · 返回小镇');await act('提前听证 ›');await wrongThenRight();assert.equal((await state(p)).caseDue,12);await shot(p,tag+'-due');await reload()}
 await act('扩建麦田 · 5 齿轮');await advance(3);const pre12=await state(p);await advance(1)
 if(!early){await act('追查·2齿轮');await wrongThenRight()}
 assert((await state(p)).caseReceipt);await shot(p,tag+'-receipt');await reload();await act('确认结案 · 返回小镇');await starts('回拨 ×');const rewind=await state(p);assert.equal(rewind.q,11);assert.equal(rewind.back,pre12.back-1);for(const k of['p','g','food','clue','thefts'])assert.deepEqual(rewind[k],pre12[k]);assert(!rewind.caseReceipt);await reload();await advance(1)
 if(!early){await act('追查·2齿轮');await starts(solve(await text(p))+' · ')}
 assert((await state(p)).caseReceipt);await act('确认结案 · 返回小镇');await act('冬粮复核');let content=await text(p);const nums=[...content.matchAll(/发出 (\d+) · 路损 (\d+) · 实收 (\d+)/g)].map(m=>m.slice(1).map(Number));assert.equal(nums.length,3);const good=nums.findIndex(([a,l,r])=>a-l===r),bad=nums.findIndex(([a,l,r])=>a-l!==r),place=['河埠','南仓','坡顶'];const beforeWrong=await state(p);await act(place[good]+'运单');assert.equal((await state(p)).g,beforeWrong.g-1);await act(place[good]+' · 账目相符');assert.equal((await state(p)).g,beforeWrong.g-1);await act(place[bad]+'运单');await act('暂回小镇');await act('冬粮复核');await act('修好仓秤 · 付2齿轮，每季+1粮');assert.equal((await state(p)).supplyResult,'scale');await reload();await act('收好冬粮回执');await advance(4)
 await act('支钟停摆');content=await text(p);const times=[...content.matchAll(/06:(\d+)/g)].map(m=>+m[1]);assert.equal(times.length,4);const fault=times.slice(1).findIndex((n,i)=>n-times[i]!==4),normal=times.slice(1).findIndex((n,i)=>n-times[i]===4),routes=['中央钟 → 水车','水车 → 磨坊','磨坊 → 城门'];const beforeRelay=await state(p);await act(routes[normal]);assert.equal((await state(p)).g,beforeRelay.g-1);await act(routes[normal]+' · 已排除');assert.equal((await state(p)).g,beforeRelay.g-1);await act(routes[fault]);await starts('拨给灌渠');await reload();await act('收好修复回执');await act('查阅已结案件的线索簿');await act('返回小镇');while(!(await state(p)).end)await advance(1)
 assert.notEqual((await state(p)).end[0],'空荡的钟楼');await shot(p,tag+'-result');await reload();await act('查看本局记录');await act('下一页');await act('上一页');await act('返回');assert.deepEqual(errors,[]);traces.push(trace)
 }catch(e){await shot(p,tag+'-FAIL');console.error(tag,JSON.stringify(await state(p)),await names(p));throw e}finally{await c.close()}
 }assert.equal(traces[1].length,traces[0].length);for(let i=0;i<traces[0].length;i++)assert.deepEqual(traces[1][i],traces[0][i],'same seeded keyboard/touch action '+i+': '+traces[0][i].action);return{entry,width,seed,failure,checkpoints:traces[0].length}}
async function clockAudit(browser,origin,entry,width){
 const traces=[]
 for(const mode of ['touch','keys']){
  const{c,p,errors}=await open(browser,origin,entry,width,9,mode),trace=[]
  const act=async n=>{if(mode==='keys')await key(p,n);else await touch(p,n);trace.push({action:n,state:await state(p)})}
  try{
   await act('接管钟楼小镇')
   if(mode==='keys'){
    await p.evaluate(()=>{document.documentElement.style.fontSize='200%'})
    await shot(p,`${entry}-${width}-text-200`)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'200% text horizontal overflow')
    await p.evaluate(()=>document.documentElement.style.fontSize='')
    await tabTo(p,p.getByRole('button',{name:'查看粮仓',exact:true}))
   }
   await p.clock.runFor(5000);await frame(p)
   await p.evaluate(()=>{window.textMutations=0;new MutationObserver(ms=>textMutations+=ms.length).observe(document.getElementById('game-text'),{subtree:true,childList:true,characterData:true})})
   await p.clock.runFor(3000);await frame(p);assert.equal(await p.evaluate(()=>textMutations),0,'second counter must not churn text DOM')
   if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查看粮仓','second counter keeps focus')
   for(let i=0;i<3;i++)await act('钟面 · 推进一季，消耗1枚拨针')
   await act('钟面 · 上发条补拨针')
   const align=async green=>{for(let i=0;i<150;i++){if((await text(p)).includes(green?'指针在金色区 · 可锁定':'指针在金色区外 · 等待进入'))return;await p.clock.runFor(40);await frame(p)}throw Error('missing public dial phase')}
   await align(false);await act('锁定指针');assert.equal((await state(p)).pins,0)
   const gear=(await state(p)).g
   for(let i=1;i<=3;i++){await align(true);await act('锁定指针');assert.equal((await state(p)).pins,i)}
   assert.equal((await state(p)).g,gear+2);assert(!(await state(p)).winding)
   if(mode==='keys')await tabTo(p,p.getByRole('button',{name:'查看粮仓',exact:true}))
   // First theft really occurs and pauses; it must not relocate focus on an unchanged town screen.
   await p.clock.setFixedTime(new Date((await state(p)).time+60010));await p.clock.runFor(96);assert.equal((await state(p)).q,4)
   if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查看粮仓','automatic season keeps focus')
   trace.push({action:'automatic first theft',state:await state(p)});await sealed(p);assert.deepEqual(errors,[]);traces.push(trace)
  }finally{await c.close()}
 }
 assert.deepEqual(traces[1],traces[0]);return{entry,width,clockAudit:true,checkpoints:traces[0].length}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']}),origin='http://127.0.0.1:'+server.address().port;try{for(const entry of(process.env.R18_ENTRIES||'index.html,试玩.html').split(','))for(const width of(process.env.R18_WIDTHS||'320,390').split(',').map(Number))for(const seed of(process.env.R18_SEEDS||'0,124887,-1,-2').split(',').map(Number))console.log(JSON.stringify(seed===-2?await clockAudit(browser,origin,entry,width):await journey(browser,origin,entry,width,seed<0?9:seed,seed<0)))}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
