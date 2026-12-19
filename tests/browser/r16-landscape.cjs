// Real player input over loopback HTTP; canvas observations never activate game callbacks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),homes=require('../home-actions');
const root=path.resolve(__dirname,'../..'),out=process.env.R16_ARTIFACTS;
const server=http.createServer((q,r)=>{try{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://local').pathname));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}});
function observe(){
 window.painted=new Map();const original=CanvasRenderingContext2D.prototype.fillText;
 CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...a){original.call(this,t,x,y,...a);if(!this.canvas.isConnected)return;if(t===document.title)painted.clear();const p=this.getTransform().transformPoint({x,y}),font=parseFloat(this.font.match(/[\d.]+px/)?.[0]||'0');painted.set(String(t),{x:p.x,y:p.y,size:font*this.getTransform().a,lx:x,ly:y})};
}
async function geometry(p){return p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),t=c.getContext('2d').getTransform();return{scale:t.a*r.width/c.width,canvasWidth:r.width,canvasHeight:r.height,scrollWidth:document.documentElement.scrollWidth,innerWidth,viewport:document.querySelector('#game-viewport')?.getBoundingClientRect().toJSON(),viewportOverflowX:document.querySelector('#game-viewport').scrollWidth-document.querySelector('#game-viewport').clientWidth}})}
async function point(p,text){return p.evaluate(text=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),v=painted.get(text);if(!v)throw Error('Missing '+text+': '+[...painted.keys()].join('/'));return{x:r.x+v.x*r.width/c.width,y:r.y+v.y*r.height/c.height,visible:document.elementFromPoint(r.x+v.x*r.width/c.width,r.y+v.y*r.height/c.height)===c,cover:document.elementFromPoint(r.x+v.x*r.width/c.width,r.y+v.y*r.height/c.height)?.outerHTML.slice(0,180),scroll:document.querySelector('#game-viewport').scrollTop}},text)}
async function reveal(p,text){await p.waitForFunction(t=>painted.has(t),text);for(let i=0;i<8;i++){const v=await point(p,text);if(v.visible)return v;const control=p.locator(v.y<0?'#view-up':'#view-down');if(await control.isDisabled()){await shot(p,'unreachable');throw Error('Disabled scroll for '+text+' '+JSON.stringify(v))}await control.tap()}throw Error('Cannot reveal '+text)}
async function tap(p,text){const v=await reveal(p,text);await p.touchscreen.tap(v.x,v.y)}
async function open(p,base,entry,id){await p.goto(base+'/'+encodeURI(entry));await p.locator('main a[href="#'+id+'"]').tap();await p.waitForFunction(()=>painted.has(document.title))}
async function live(p){return p.evaluate(()=>JSON.stringify(S))}
async function shot(p,name){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.png')})}}
async function resize(p,size){
 await p.setViewportSize(size)
 await p.waitForFunction(({width,height})=>{const landscape=width>height&&height<=480&&width>=480,w=landscape?Math.min(480,width-148):Math.min(width,480),h=landscape?Math.ceil(w*640/360)+8:height,c=document.querySelector('canvas');return c.width===w*devicePixelRatio&&c.height===h*devicePixelRatio&&document.body.classList.contains('landscape-play')===landscape},size)
}
async function focusViaTab(p,selector){for(let n=0;n<30;n++){if(await p.locator(selector).evaluate(e=>e===document.activeElement))return;await p.keyboard.press('Tab')}throw Error('Tab cannot reach '+selector)}
async function scrollRoundTrip(p){
 const before=await live(p),saved=await p.evaluate(()=>localStorage.getItem(document.title+'@1')),origin=await p.evaluate(()=>performance.timeOrigin)
 await focusViaTab(p,'#view-scroll');await p.keyboard.press('End');await p.waitForFunction(()=>document.querySelector('#view-scroll').value==='100')
 const bottom=await p.locator('#game-viewport').evaluate(e=>e.scrollTop);assert(bottom>400)
 await resize(p,{width:480,height:900});await p.waitForFunction(()=>!document.body.classList.contains('landscape-play'))
 assert.equal(await p.evaluate(()=>document.activeElement.id),'back','focus must not remain in hidden landscape controls')
 assert.equal(await live(p),before);assert.equal(await p.evaluate(()=>localStorage.getItem(document.title+'@1')),saved)
 await resize(p,{width:568,height:320});await p.waitForFunction(()=>document.body.classList.contains('landscape-play'))
 assert(Math.abs(await p.locator('#game-viewport').evaluate(e=>e.scrollTop)-bottom)<2,'landscape reading position must survive portrait round trip')
 assert.equal(await p.evaluate(()=>performance.timeOrigin),origin)
}
async function matrix(browser,base,entry,results){
 for(const[id,title]of Object.keys(homes).map((v,i)=>[i+1,v])){
  const ctx=await browser.newContext({viewport:{width:480,height:900},isMobile:true,hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(String(e)))
  await open(p,base,entry,id);await tap(p,homes[title]);await tap(p,'菜单');const before=await live(p),origin=await p.evaluate(()=>performance.timeOrigin)
  for(const size of [{width:568,height:320},{width:480,height:900},{width:1280,height:900}]){
   await resize(p,size);await p.waitForFunction(({width,height})=>{const landscape=width>height&&height<=480&&width>=480,w=landscape?Math.min(480,width-148):Math.min(width,480),h=landscape?Math.ceil(w*640/360)+8:height,c=document.querySelector('canvas');return c.width===w*devicePixelRatio&&c.height===h*devicePixelRatio&&painted.has('继续游戏')},size);const g=await geometry(p);assert.equal(g.scrollWidth,g.innerWidth);if(size.height===320)assert(g.scale>=1)
   assert.equal(await live(p),before,'rotation must preserve the open menu and game state');await tap(p,'继续游戏');await tap(p,'菜单');assert.equal(await p.evaluate(()=>performance.timeOrigin),origin)
  }
  assert.deepEqual(errors,[]);await ctx.close();results.push({entry,id,title,matrix:'480 portrait → 568 landscape → 480 portrait → 1280 desktop; menu/resume/state retained'});console.log('MATRIX',entry,id)
 }
}
async function quota(p){return p.evaluate(()=>{let low=0,high=8*1024*1024;while(low+1<high){const n=Math.floor((low+high)/2);try{localStorage.setItem('__r16_quota','x'.repeat(n));low=n}catch{high=n}}return low})}
async function gesture(p,points){const cdp=await p.context().newCDPSession(p);try{for(const[i,pt]of points.entries())await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pt]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}finally{await cdp.detach()}}
async function slider(p,percent){const r=await p.locator('#view-scroll').boundingBox();await p.touchscreen.tap(r.x+8+(r.width-16)*percent/100,r.y+r.height/2)}
async function deep(browser,base,entry,results){
 const ctx=await browser.newContext({viewport:{width:568,height:320},isMobile:true,hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(String(e)))
 // Strategy + native reading mode + true browser quota failure.
 await open(p,base,entry,7);await tap(p,homes['万物有价']);await tap(p,'放弃这件');await scrollRoundTrip(p)
 await p.locator('#text-toggle').tap();assert.equal(await p.locator('#landscape-nav').isVisible(),false);assert.equal(await p.locator('canvas').evaluate(e=>getComputedStyle(e).visibility),'hidden')
 // R17 replaces the fixed 60px mask with a wrapping in-flow text toolbar.
 const header=await p.evaluate(()=>{const t=document.querySelector('#text-toolbar'),r=t.getBoundingClientRect(),h=document.querySelector('#game-text h2').getBoundingClientRect();return{position:getComputedStyle(t).position,height:r.height,bottom:r.bottom,headingTop:h.top,children:[...t.children].map(n=>getComputedStyle(n).position)}});assert.equal(header.position,'static');assert(header.height>=44);assert(header.headingTop>=header.bottom,'toolbar must not cover the current reading heading');assert(header.children.every(p=>p==='static'),'large text toolbar controls must wrap in normal flow')
 await p.getByRole('button',{name:'放弃这件',exact:true}).tap();assert.equal(await p.evaluate(()=>S.i),2)
 await resize(p,{width:480,height:900});assert(await p.locator('body').evaluate(e=>e.classList.contains('text-play')))
 await resize(p,{width:568,height:320});await p.locator('#text-toggle').tap();assert.equal(await p.locator('#landscape-nav').isVisible(),true)
 const old=await p.evaluate(()=>localStorage.getItem(document.title+'@1'));assert(await quota(p)>4e6);await tap(p,'放弃这件');assert(await p.evaluate(()=>savePending));assert.equal(await p.evaluate(()=>localStorage.getItem(document.title+'@1')),old)
 const retry=await p.locator('#landscape-save').boundingBox();assert(retry.height>=44&&retry.y>=0&&retry.y+retry.height<=320,'retry remains visible while the canvas is scrolled down')
 await shot(p,entry+'-pending-landscape');await p.evaluate(()=>localStorage.removeItem('__r16_quota'));await p.locator('#landscape-save').tap();assert.equal(await p.evaluate(()=>savePending),false);assert.equal(await p.evaluate(()=>localStorage.getItem(document.title+'@1')),await live(p));await p.locator('#back').tap()
 // Local private ballots remain covered through both orientations.
 await p.locator('main a[href="#3"]').tap();await tap(p,homes['全群只有一个正常人']);await tap(p,'同机传递 · 3 至 8 人');await tap(p,'3人');await tap(p,'开始五轮博弈');await tap(p,'我是 1 号，查看任务')
 const choice=await p.evaluate(()=>S.state.q[1][0]);await tap(p,choice);assert.equal(await p.evaluate(()=>S.cover),true);assert.equal(await p.evaluate(()=>S.state.total),1)
 await scrollRoundTrip(p);assert(!(await p.evaluate(()=>[...painted.keys()].some(t=>t.startsWith('秘密任务 · ')))),'rotation must not reveal the next seat’s private task')
 await shot(p,entry+'-party-cover');await p.reload();await p.waitForFunction(()=>painted.has('请交给 2 号玩家'));assert(!(await p.evaluate(()=>[...painted.keys()].some(t=>t.startsWith('秘密任务 · ')))))
 await tap(p,'我是 2 号，查看任务');assert.equal(await p.evaluate(()=>S.state.total),1);await p.locator('#back').tap()
 // A relay deadline remains absolute: scrolling and rotation cannot refill the minute.
 await p.locator('main a[href="#5"]').tap();await tap(p,homes['借我一分钟']);await tap(p,'同机传递 · 3 人');await tap(p,'接棒 · 开始一分钟')
 const due=await p.evaluate(()=>S.local.deadline),remaining=await p.evaluate(()=>S.local.deadline-Date.now());await p.locator('#view-bottom').tap();await resize(p,{width:480,height:900});await p.waitForTimeout(1700);await resize(p,{width:568,height:320})
 assert.equal(await p.evaluate(()=>S.local.deadline),due);assert(await p.evaluate(()=>S.local.deadline-Date.now())<remaining-1500);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.cover);assert.equal(await p.evaluate(()=>S.local.deadline),due);await tap(p,'我是 1 号');assert.equal(await p.evaluate(()=>S.state.step),0)
 await p.waitForFunction(()=>[...painted].some(([t,v])=>v.ly===420&&v.lx>68&&v.lx<100));const first=await p.evaluate(()=>[...painted].find(([t,v])=>v.ly===420&&v.lx>68&&v.lx<100)?.[0]);assert(first);await tap(p,first);assert.equal(await p.evaluate(()=>S.state.step),1);await shot(p,entry+'-relay-landscape');await p.locator('#back').tap()
 // Independent slider gesture scrolls; canvas drawing gesture never pans or steals control.
 await p.locator('main a[href="#10"]').tap();await tap(p,homes['你画的它活了']);await slider(p,40)
 const scroll=await p.locator('#game-viewport').evaluate(e=>e.scrollTop),stroke=[[65,200],[65,180],[130,160],[230,160],[285,180],[285,230],[65,230],[65,190]]
 const points=await p.evaluate(points=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),m=c.getContext('2d').getTransform();return points.map(([x,y])=>{const v=m.transformPoint({x,y});return{x:r.x+v.x*r.width/c.width,y:r.y+v.y*r.height/c.height}})},stroke)
 assert(points.every(v=>v.y>=0&&v.y<320));await gesture(p,points);await p.waitForFunction(()=>S.pts.length>5);assert.equal(await p.locator('#game-viewport').evaluate(e=>e.scrollTop),scroll,'drawing must not scroll the viewport')
 const original=await p.evaluate(()=>JSON.stringify(S.pts));const range=await p.locator('#view-scroll').boundingBox();await gesture(p,[{x:range.x+range.width*.3,y:range.y+range.height/2},{x:range.x+range.width*.8,y:range.y+range.height/2}]);assert.equal(await p.evaluate(()=>JSON.stringify(S.pts)),original,'slider drag must not overwrite the character')
 assert.notEqual(await p.locator('#game-viewport').evaluate(e=>e.scrollTop),scroll)
 await slider(p,40);const inFlight=await p.context().newCDPSession(p)
 try{for(const[i,pt]of points.entries())await inFlight.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:pt.x+5,y:pt.y+3}]})
  await p.waitForFunction(old=>S.pts.length===8&&JSON.stringify(S.pts)!==old,original);const draft=await p.evaluate(()=>JSON.stringify(S.pts));assert.notEqual(draft,original)
  await resize(p,{width:480,height:900});await p.waitForFunction(()=>!document.body.classList.contains('landscape-play'))
  await inFlight.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  assert.equal(await p.evaluate(()=>JSON.stringify(S.pts)),draft,'rotating mid-stroke must settle, not clear, the valid draft')
  assert.equal(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem(document.title+'@1')).pts)),draft,'the settled stroke must be saved')
 }finally{await inFlight.detach()}
 await resize(p,{width:568,height:320});await tap(p,'起跑！');assert(await p.evaluate(()=>S.race));await slider(p,40)
 const track=await p.evaluate(()=>{const r=cv.getBoundingClientRect(),q=c.getTransform().transformPoint({x:82,y:290});return{x:r.x+q.x*r.width/cv.width,y:r.y+q.y*r.height/cv.height}});await p.touchscreen.tap(track.x,track.y);await p.waitForFunction(()=>S.h>0);assert(await p.evaluate(()=>S.race));await shot(p,entry+'-draw-track-jump')
 assert.deepEqual(errors,[]);results.push({entry,deep:'auction/text/quota retry; party private cover; relay absolute clock/reload/choice; drawing and slider independent; direct track jump'});console.log('DEEP',entry);await ctx.close()
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const results=[];
try{
 for(const entry of ['index.html','试玩.html']){
  const ctx=await browser.newContext({viewport:{width:568,height:320},isMobile:true,hasTouch:true,deviceScaleFactor:1});await ctx.addInitScript(observe);const p=await ctx.newPage();p.setDefaultTimeout(10000);
  await open(p,base,entry,7);const g=await geometry(p);assert(g.scale>=.95,'landscape logical scale must be readable; actual '+g.scale);assert.equal(g.scrollWidth,g.innerWidth,'no horizontal overflow');assert.equal(g.viewportOverflowX,0,'canvas viewport must not require horizontal scrolling');
  await tap(p,homes['万物有价']);await tap(p,'放弃这件');assert.equal(await p.evaluate(()=>S.i),1);await shot(p,entry+'-auction-landscape');results.push({entry,...g});await ctx.close();
  if(process.env.R16_ONLY!=='geometry'){if(process.env.R16_ONLY!=='deep')await matrix(browser,base,entry,results);if(process.env.R16_ONLY!=='matrix')await deep(browser,base,entry,results)}
 }
 if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
