// R16 Future native text pilot: ordinary HTTP lobby, actual Tab/Enter/Space and touch.
// State is read-only except explicitly labelled legacy-save restoration; RNG seed is fixed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright'),{publicRescue,solveRescue}=require('../r10-story')
const root=process.env.R16_ROOT||path.resolve(__dirname,'../..'),out=process.env.R16_OUT
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname)));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}})
function observe(){const p=window.paint={labels:new Map()};const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){fill.call(this,t,x,y,...args);if(!this.canvas.isConnected)return;if(t===document.title)p.labels.clear();const pos=this.getTransform().transformPoint({x,y});p.labels.set(String(t),[pos.x,pos.y])};let seed=20;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const live=p=>p.evaluate(()=>JSON.parse(JSON.stringify(S)))
const compact=s=>s.replace(/\s/g,'')
const read=p=>p.locator('#game-reading').innerText()
async function tabTo(p,b){await b.waitFor();for(let i=0;i<90;i++){if(await b.evaluate(e=>e===document.activeElement))return;await p.keyboard.press('Tab')}assert.fail('Tab unreachable: '+await b.textContent())}
async function key(p,name,k='Enter'){const b=p.getByRole('button',{name,exact:true});await tabTo(p,b);await p.keyboard.press(k);await frame(p)}
async function touch(p,name){await p.waitForFunction(n=>buttons.some(b=>b.name===n),name);const pt=await p.evaluate(n=>{const b=buttons.find(b=>b.name===n),r=cv.getBoundingClientRect(),x=r.x+(ox+(b.x+b.w/2)*scale)*r.width/W,y=r.y+(oy+(b.y+b.h/2)*scale)*r.height/H;if(document.elementFromPoint(x,y)!==cv)throw Error('covered touch '+n);return{x,y}},name);await p.touchscreen.tap(pt.x,pt.y);await frame(p)}
async function ax(p){const s=await p.context().newCDPSession(p);try{const t=await s.send('Accessibility.getFullAXTree');return t.nodes.filter(n=>!n.ignored).map(n=>n.name?.value||'').join('\n')}finally{await s.detach()}}
async function shot(p,name){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.png'),fullPage:true})}}
async function create(browser,base,entry,width,mode){const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+encodeURI(entry));const link=p.locator('main a[href="#9"]');if(mode==='keys'){await tabTo(p,link);await p.keyboard.press('Enter')}else await link.tap();await p.waitForFunction(()=>typeof S!=='undefined'&&paint.labels.has('灯塔救援'));assert.equal(await p.getByRole('button',{name:'文字操作',exact:true}).count(),1,'Future must expose native text controls');if(mode==='keys')await key(p,'文字操作','Space');return{ctx,p,errors}}
async function hidden(p,lines){const dom=compact(await p.locator('#game-text').innerText()),tree=compact(await ax(p));for(const line of lines){assert(!dom.includes(compact(line)),'unread DOM: '+line);assert(!tree.includes(compact(line)),'unread AX: '+line)}}
async function rescue(browser,base,entry,width){const traces=[];for(const mode of ['touch','keys']){const{ctx,p,errors}=await create(browser,base,entry,width,mode);const trace=[];try{
 const act=async n=>{if(mode==='keys')await key(p,n,trace.length%2?'Space':'Enter');else await touch(p,n);trace.push({action:n,state:await live(p)})}
 await act('灯塔救援');const book=(await live(p)).rescue
 for(let i=0;i<6;i++){
  const pub=publicRescue(book[i]),visible={question:pub.question,options:pub.options,lines:[],exhibits:[]}
  if(mode==='keys')await hidden(p,pub.lines.slice(1))
  if(i===0){await act(pub.options[0]);assert.equal((await live(p)).i,0,'locked answer cannot submit');assert.equal((await live(p)).hp,4);await act('菜单');assert(!(await ax(p)).includes(pub.question),'modal hides current question');await act('玩法说明');await act('下一页');await act('上一页');await act('返回');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单')}
  for(let k=0;k<3;k++){await act('阅读'+['蓝线','白线','灰线'][k]+'证词');const actual=await p.evaluate(()=>paint.labels.keys().toArray().join(''));assert(compact(actual).includes(compact(pub.lines[k])));visible.lines.push(pub.lines[k])}
  const opener=['查路线图','查时刻表','查电池','查门牌','查航线','查时刻表'][i];await act(opener)
  if(mode==='keys')await hidden(p,pub.exhibits.map(t=>t.scene))
  for(const [choice,option]of pub.options.entries()){
   await act(option);visible.exhibits.push(pub.exhibits.find(t=>t.choice===choice));if(mode==='keys'){
    assert(compact(await read(p)).includes(compact(visible.exhibits.at(-1).scene)),'current public exhibit missing')
    await hidden(p,pub.exhibits.filter(t=>t.choice>choice).map(t=>t.scene))
    assert(!(await ax(p)).includes('已确认 · '+option),'unanswered exhibit marked correct')
   }
   assert.equal((await live(p)).lab.choice,choice)
  }
  await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${mode}-case${i+1}`)
  const saved=await live(p);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.lab?.open);await frame(p);assert.deepEqual(await live(p),saved,'cold reload must preserve full state');if(mode==='keys')await key(p,'文字操作');await act('返回作答');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'未来的我正在求救','cold reload has no prior focus; lands on screen heading')
  const answer=solveRescue(visible,i)
  if(i===0){await act(pub.options[(answer+1)%3]);assert.equal((await live(p)).hp,3);assert.equal((await live(p)).hintLv,1);await act('强信号 · 消耗 1 信号');assert.equal((await live(p)).hp,2);assert.equal((await live(p)).hintLv,2)}
  await act(pub.options[answer]);assert.equal((await live(p)).i,i+1)
  if(i===1){await act('已解卷宗');await act('上一题');await act('下一题');await act('返回当前卷宗');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'已解卷宗')}
 }
 await act(width===320?'点亮航标 · 给后来者引路':'保存录音 · 留下这次救援');assert((await live(p)).end);await act('查看本局记录');await act('下一页');await act('上一页');await act('返回');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查看本局记录');await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${mode}-ending`);assert.deepEqual(errors,[]);traces.push(trace)
 }catch(e){await shot(p,'FAIL-'+entry+'-'+width+'-'+mode);throw e}finally{await ctx.close()}}
 assert.deepEqual(traces[1],traces[0],'touch and keys complete saved S must match');return{entry,width,route:'rescue',checkpoints:traces[0].length}
}
// Each non-rescue book is entered normally. City deductions use only the visible
// trial's 符合/冲突 lines, never q[5] or hidden matches; fixed books use public clues.
async function books(browser,base,entry,width){
 const specs=[
  {name:'photo',open:['接通第一条求救'],answers:['拾光','15:30','西门','四号','灰线','15:35'],end:'留下 · 记住消失的人'},
  {name:'train',open:['第二卷 · 末班车'],answers:['白桥','454','第四站','蓝箱454','00:07','蓝线'],end:'按下停止键'},
  {name:'city',open:['随机案 · 午夜失城'],end:'让过去的我登船'},
  {name:'side-photo',open:['旁路录音 · 三卷新案','相片卷 · 底片与交接'],answers:['拾光','15:30','乙 · 17','封号 71 · 完整','灰线','15:35'],end:'留下 · 记住消失的人'},
  {name:'side-train',open:['旁路录音 · 三卷新案','末班车 · 换乘与接线'],answers:['白桥','454','东线 00:18','闩→地→电','00:07','蓝线'],end:'按下停止键'},
  {name:'side-city',open:['旁路录音 · 三卷新案','失城 · 通行牌与银柜'],end:'让过去的我登船'}
 ]
 const results=[]
 for(const spec of specs){const traces=[];for(const mode of ['touch','keys']){
  const {ctx,p,errors}=await create(browser,base,entry,width,mode),trace=[]
  try{
   const act=async n=>{if(mode==='keys')await key(p,n,trace.length%2?'Space':'Enter');else await touch(p,n);trace.push({action:n,state:await live(p)})}
   for(const n of spec.open)await act(n)
   for(let i=0;i<6;i++){
    // Reading the frozen question here supports leakage assertions only; no truth fields.
    const q=await p.evaluate(()=>activeCases()[S.i].slice(0,5))
    if(mode==='keys')await hidden(p,q.slice(2,4))
    await act('切换到白线');await act('切换到灰线');await act('推演台')
    let answer=spec.answers?.[i]
    for(const opt of q[4]){
     await act(opt)
     const ways=await p.evaluate(()=>buttons.map(b=>b.name).find(n=>/^换排法 /.test(n)))
     for(let w=0;w<(ways?2:1);w++){
      const current=await p.evaluate(()=>[...paint.labels.keys()])
      if(!spec.answers&&current.filter(t=>/^(蓝|白|灰)线 · 符合$/.test(t)).length===2)answer=opt
      if(ways){const name=await p.evaluate(()=>buttons.map(b=>b.name).find(n=>/^换排法 /.test(n)));await act(name)}
     }
    }
    assert(answer,'public trial must identify one city candidate')
    if(i===2)await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${mode}-${spec.name}-lab`)
    await act('返回作答');if(mode==='keys')assert.equal(await p.evaluate(()=>document.activeElement.textContent),'推演台','lab return restores originating control')
    await act(answer);assert.equal((await live(p)).i,i+1,spec.name+' public solve '+i)
   }
   await act(spec.end);assert((await live(p)).end);assert.deepEqual(errors,[]);traces.push(trace)
  }finally{await ctx.close()}
 }
 assert.deepEqual(traces[1],traces[0],spec.name+' full keyboard/touch state parity')
 const result={entry,width,route:spec.name,checkpoints:traces[0].length};results.push(result);console.log(JSON.stringify(result))
 }
 return results
}
async function legacy(browser,base,entry,width){
 const{ctx,p,errors}=await create(browser,base,entry,width,'keys')
 try{
  await key(p,'灯塔救援');await key(p,'切换到白线');await key(p,'切换到灰线');await key(p,'查路线图')
  const q=await p.evaluate(()=>activeCases()[0].slice(0,5)),opt=q[4][0];await key(p,opt)
  // Exact supported historical shape: choice existed before inspected mask was introduced.
  const old=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem(document.title+'@1'));delete s.lab.inspected;return s})
  await p.addInitScript(s=>localStorage.setItem('未来的我正在求救@1',JSON.stringify(s)),old)
  await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.lab?.open);await frame(p);assert.deepEqual(await live(p),old)
  await key(p,'文字操作');assert((await read(p)).includes('已查 1/3'))
  const all=await p.evaluate(()=>activeCases()[0][9].map(t=>({choice:t.choice,scene:t.scene})))
  await hidden(p,all.filter(t=>t.choice!==0).map(t=>t.scene));assert(compact(await read(p)).includes(compact(all.find(t=>t.choice===0).scene)))
  const snapshot=await live(p);await key(p,'回到画面');assert.equal(await p.locator('#game-text').isVisible(),false);await key(p,'文字操作');assert.deepEqual(await live(p),snapshot)
  await p.waitForTimeout(2400);await p.evaluate(()=>{window.changes=0;window.restNode=document.querySelector('#game-actions button');new MutationObserver(ms=>changes+=ms.length).observe(document.querySelector('#game-text'),{subtree:true,childList:true,characterData:true,attributes:true})});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>changes),0);assert(await p.evaluate(()=>restNode===document.querySelector('#game-actions button')))
  await key(p,'返回作答');await key(p,'查路线图');await key(p,'返回作答');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查路线图')
  assert.deepEqual(errors,[]);return{entry,width,route:'legacy',oldChoice:true,unreadHidden:true,idleDOMStable:true,focusRestored:true}
 }finally{await ctx.close()}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),base='http://127.0.0.1:'+server.address().port;try{if(process.env.R16_RED){const a=await create(browser,base,'index.html',320,'keys');await a.ctx.close();return}const cases=(process.env.R16_CASES||'rescue,books,legacy').split(',');for(const entry of (process.env.R16_ENTRIES||'index.html,试玩.html').split(','))for(const width of (process.env.R16_WIDTHS||'320,390').split(',').map(Number))for(const name of cases){const f={rescue,books,legacy}[name];assert(f,'unknown test '+name);const result=await f(browser,base,entry,width);if(name!=='books')console.log(JSON.stringify(result))}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
