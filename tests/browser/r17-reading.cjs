// R17 public reading reflow, enlarged text and actual keyboard paths. No gameplay state writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=process.env.R17_ROOT||path.resolve(__dirname,'../..'),out=process.env.R17_OUT;
const server=http.createServer((q,r)=>{try{const f=fs.realpathSync(path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname)));assert(f.startsWith(root+path.sep));r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}});
async function key(p,name,k='Enter'){const b=p.getByRole('button',{name,exact:true});await b.waitFor();let found=false;for(let n=0;n<85;n++){if(await b.evaluate(e=>e===document.activeElement)){found=true;break}await p.keyboard.press('Tab')}assert(found,'Tab unreachable '+name);await p.keyboard.press(k);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
async function shot(p,n){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,n+'.png'),fullPage:true})}}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium'}),base='http://127.0.0.1:'+server.address().port;try{
for(const entry of process.env.R17_RED?['index.html']:['index.html','试玩.html'])for(const width of process.env.R17_RED?[320]:[320,390])for(const game of [7,9]){
 const ctx=await b.newContext({viewport:{width,height:width===320?568:844},hasTouch:true});await ctx.addInitScript(()=>{let s=20;Math.random=()=>((s=(1664525*s+1013904223)>>>0)/4294967296)});const p=await ctx.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/'+encodeURI(entry));const start=p.locator('main a[href="#'+game+'"]');await start.tap();await key(p,'文字操作');await key(p,game===7?'查看第一件拍品':'灯塔救援');
 assert.equal(await p.locator('#reading-jump').count(),1,'reading needs an explicit short path to current actions');
 // Isolated layout fixture through the public native-view interface; not a played game step.
 const layout=await p.evaluate(()=>{
  wx.presentAccessibleFrame({screen:'layout-fixture',heading:'长决策排版样本',texts:[],controls:[{id:'long',name:'先为这次相聚留出时间，再选择是否把未寄出的信送给对方。左页与右页记录各自的行动与资源变化。'},{id:'short1',name:'上一页'},{id:'short2',name:'下一页'}],status:'',activate:()=>{}});
  const box=document.querySelector('#game-actions').getBoundingClientRect(),nodes=[...document.querySelectorAll('#game-actions button')].map(e=>e.getBoundingClientRect());
  return{full:nodes[0].width>=box.width-1,shortPair:nodes[1].y===nodes[2].y}
 });
 assert(layout.full,'long public actions must span the full row');assert(layout.shortPair,'short actions should keep two columns at normal 320/390');
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));

 const heading=await p.locator('#game-text h2').innerText();assert(!(await p.locator('#game-reading').allTextContents())[0].startsWith(heading),'main heading should not repeat in reading stream');
 await p.evaluate(()=>scrollTo(0,0));await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${game}-initial`);
 // The root is enlarged as a real text-size preference, not a screenshot transform.
 await p.addStyleTag({content:'html{font-size:200% !important}'});
 assert.equal(await p.locator('#game-reading p').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),32);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow at 200%');
 await key(p,'跳到可用操作');assert.equal(await p.evaluate(()=>document.activeElement.id),'game-action-heading');
 for(const name of await p.locator('#game-actions button').allTextContents()){
  const target=p.getByRole('button',{name,exact:true});let found=false;for(let n=0;n<85;n++){if(await target.evaluate(e=>e===document.activeElement)){found=true;break}await p.keyboard.press('Tab')}assert(found);
  assert(await target.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top<innerHeight&&r.bottom>0}),name+' focused control must be visible');
 }
 await key(p,'返回阅读');assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H2');
 await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${game}-200`);
 // Three popup excursions x eight combinations = 24 explicit focus-restoration routes.
 for(const menu of ['玩法说明','本局记录','玩法说明']){await key(p,'菜单');await key(p,menu);await key(p,'下一页','Space');await key(p,'上一页');await key(p,'返回');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单')}
 if(game===7){assert(!(await p.locator('#game-reading').innerText()).includes('本件底价 '));await key(p,'探价 × 2');const floor=await p.evaluate(()=>S.price+1);await key(p,'填入已探底价 '+floor+' 年');await key(p,'落槌！');assert.equal(await p.evaluate(()=>S.i),1);await key(p,'打开上一槌账单');await key(p,'回到拍台');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'打开上一槌账单')}
 else{const unseen=await p.evaluate(()=>activeCases()[0].slice(2,4));const text=await p.locator('#game-reading').innerText();for(const t of unseen)assert(!text.replace(/\s/g,'').includes(t.replace(/\s/g,'')));await key(p,'切换到白线','Space');await key(p,'切换到灰线');await key(p,'查路线图');await key(p,'返回作答');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查路线图')}
 await p.waitForTimeout(2400);await p.evaluate(()=>{window.changes=0;new MutationObserver(ms=>changes+=ms.length).observe(document.querySelector('#game-text'),{subtree:true,childList:true,characterData:true,attributes:true})});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>changes),0);
 await key(p,'回到画面');assert.equal(await p.locator('#game-text').isVisible(),false);assert.equal(await p.evaluate(()=>document.activeElement.id),'text-toggle');await key(p,'文字操作');assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H2');
 await p.addStyleTag({content:'html{font-size:100% !important}'});await p.evaluate(()=>scrollTo(0,0));await shot(p,`${entry==='index.html'?'index':'single'}-${width}-${game}-normal`);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({entry,width,game,textSize:'200%',focusReturns:4,overflow:false,idleDOMChanges:0}));await ctx.close();
}
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
