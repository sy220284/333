// R14 real-touch diary journeys through the ordinary lobby. No gameplay calls/state injection.
// Run with CHROMIUM_PATH; HTTP is intentional because Chromium158 file:// storage is unreliable.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright'),actions=require('../home-actions')
const ROOT=path.resolve(__dirname,'../..')
const OUT=process.env.R14_DIARY_EVIDENCE
if(OUT){fs.mkdirSync(OUT,{recursive:true});process.env.R9_EVIDENCE_DIR=OUT}
function observe() {
 const p=window.r9Probe={labels:new Map(),ledgerNumbers:new Map(),logicalRows:[],painted:false}
 const proto=CanvasRenderingContext2D.prototype,{fillText,drawImage}=proto
 proto.fillText=function(text,x,y,...rest){
  fillText.call(this,text,x,y,...rest)
  if(!this.canvas.isConnected)return
  if(text===document.title){p.labels.clear();p.ledgerNumbers.clear();p.logicalRows=[]}
  const t=String(text),pt=this.getTransform().transformPoint({x,y});p.labels.set(t,[pt.x,pt.y]);p.logicalRows.push({t,x,y})
  // Identical accounting text can be painted in distinct rows; retain both.
  if(t.startsWith('发出 '))p.ledgerNumbers.set(pt.y,t)
 }
 proto.drawImage=function(src,...rest){drawImage.call(this,src,...rest);if(this.canvas.isConnected&&src instanceof Image&&src.naturalWidth)p.painted=true}
}
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
async function tap(page,text){
 await page.waitForFunction(t=>r9Probe.labels.has(t),text)
 const point=await page.evaluate(t=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),p=r9Probe.labels.get(t),x=r.x+p[0]*r.width/cv.width,y=r.y+p[1]*r.height/cv.height;if(document.elementFromPoint(x,y)!==cv)throw Error('Control outside canvas: '+t);return{x,y}},text)
 await page.touchscreen.tap(point.x,point.y)
}
async function matching(page,prefix){
 await page.waitForFunction(p=>[...r9Probe.labels.keys()].some(t=>t.startsWith(p)),prefix)
 return page.evaluate(p=>[...r9Probe.labels.keys()].find(t=>t.startsWith(p)),prefix)
}
async function shot(page,tag){
 if(!process.env.R9_EVIDENCE_DIR)return
 await page.waitForTimeout(160); fs.writeFileSync(path.join(process.env.R9_EVIDENCE_DIR,tag+'.json'),JSON.stringify(await page.evaluate(()=>({title:document.title,labels:[...r9Probe.labels.keys()],rows:r9Probe.logicalRows,state:JSON.parse(localStorage.getItem(document.title+'@1'))})),null,2))
 fs.mkdirSync(process.env.R9_EVIDENCE_DIR,{recursive:true})
 await page.screenshot({path:path.join(process.env.R9_EVIDENCE_DIR,tag+'.png')})
}
async function reload(page,ready){
 await page.reload();await page.waitForFunction(t=>r9Probe.labels.has(t),ready)
 return saved(page)
}
async function logicalTap(page,x,y){
 const p=await page.evaluate(([x,y])=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),p=cv.getContext('2d').getTransform().transformPoint({x,y});return{x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}},[x,y])
 await page.touchscreen.tap(p.x,p.y)
}
const server=http.createServer((q,r)=>{let file;try{file=path.resolve(ROOT,'.'+decodeURIComponent(q.url.split('?')[0]));}catch{r.writeHead(400).end();return;}if(!file.startsWith(ROOT+'/')){r.writeHead(403).end();return;}if(q.url==='/favicon.ico'){r.writeHead(204).end();return;}fs.readFile(file,(e,b)=>{if(e){r.writeHead(404).end();return;}r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'})[path.extname(file)]||'application/octet-stream');r.end(b);});});
let origin;
const labs=p=>p.evaluate(()=>[...r9Probe.labels.keys()]);
const pause=p=>p.waitForTimeout(100);
async function open(b,w,title,seed=124887,entry='index.html'){
 const c=await b.newContext({viewport:{width:w,height:w===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.addInitScript(observe);await p.addInitScript(n=>{Math.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)},seed);
 await p.goto(origin+'/'+entry);await p.getByRole('link').filter({hasText:title}).tap();await p.waitForFunction(a=>r9Probe.labels.has(a),actions[title]);return{p,c,errs};
}
async function choose(p,k=0){await logicalTap(p,180,412+55*k);await pause(p);}
async function diaryAudit(b,w,entry){
 const{p,c,errs}=await open(b,w,'如果那天',124887,entry);const tag=entry.replace('.html','')+'-diary-'+w;
 try{
 await tap(p,actions['如果那天']);await pause(p);await shot(p,tag+'-first');
 await choose(p);await choose(p);await tap(p,await matching(p,'旧物来信 ·'));
 const offered=await saved(p);await shot(p,tag+'-offer');
 await tap(p,'收好来信 · 返回日记');await pause(p);assert.deepEqual((await saved(p)).a,offered.a);
 await tap(p,await matching(p,'旧物来信 ·'));await tap(p,await matching(p,'修好留下 ·'));await pause(p);
 const repaired=await saved(p);assert.equal(repaired.promise.stage,'waiting');
 await choose(p);
 await shot(p,tag+'-letter-entry');
 await album(p,tag+'-album3');
 const letter=(await labs(p)).find(t=>t.startsWith('寄给另一页 · 寄出'));
 if(letter){await tap(p,letter);await pause(p);await tap(p,await matching(p,'已夹入日记 · 撤回'));await pause(p);assert(!(await saved(p)).post);await tap(p,letter);}
 while((await saved(p)).i<5)await choose(p);
 const preswap=await saved(p);await tap(p,'交换人生');await pause(p);const swapped=await saved(p);
 assert.deepEqual(swapped.a,preswap.b);assert.deepEqual(swapped.b,preswap.a);assert.equal(swapped.promise.owner,preswap.promise.owner);
 await shot(p,tag+'-swap6');
 const reread=await reload(p,'菜单');assert.deepEqual(reread.a,swapped.a);assert.deepEqual(reread.b,swapped.b);assert.deepEqual(reread.promise,swapped.promise);
 await tap(p,await matching(p,'已修好 ·'));await shot(p,tag+'-owner-after-swap');
 
 await tap(p,'收好来信 · 返回日记');await pause(p);
 while((await saved(p)).i<7)await choose(p);
 await tap(p,await matching(p,'旧约待兑现 ·'));await shot(p,tag+'-ready');
 await tap(p,'留给大家共用 · 兑现旧约');await pause(p);const share=await saved(p);assert.equal(share.promise.stage,'shared');
 await choose(p);await shot(p,tag+'-actual-use-offer');
 const useRows=await p.evaluate(()=>r9Probe.logicalRows.filter(x=>x.t==='旧约'));
 const usek=useRows[0]?.y>440?1:0;await choose(p,usek);await shot(p,tag+'-actual-use-receipt');const used=await saved(p);
 assert(used.promise.receipts?.['8']);await album(p,tag+'-album9');
 const useReload=await reload(p,'菜单');assert.deepEqual(useReload.promise,used.promise);assert.deepEqual(useReload.a,used.a);assert.deepEqual(useReload.b,used.b);
 if((await labs(p)).some(t=>t.startsWith('拆开回信'))){await tap(p,await matching(p,'拆开回信'));await pause(p);await shot(p,tag+'-opened-reply');await tap(p,'合上回信 · 回到原题');await pause(p);assert.equal((await saved(p)).letter.open,false);await tap(p,await matching(p,'拆开回信'));await pause(p);}
 await tap(p,'交换人生');await pause(p);await shot(p,tag+'-swap10');
 while(!(await saved(p)).end)await choose(p);
 const end=await saved(p);await shot(p,tag+'-end');assert.equal(end.i,12);
 const endReload=await reload(p,'查看本局记录');assert.deepEqual(endReload.end,end.end);
 await tap(p,'再来一局');await tap(p,'改写第十站');await pause(p);const redo10=await saved(p);assert.equal(redo10.i,9);assert.deepEqual(redo10.a,end.stops[9].a);assert.deepEqual(redo10.promise,end.stops[9].promise);await shot(p,tag+'-rewrite10');
 while(!(await saved(p)).end)await choose(p,1);
 const revised=await saved(p);await shot(p,tag+'-changed-end');
 await tap(p,'再来一局');await tap(p,'改写第六站');await pause(p);const redo6=await saved(p);assert.equal(redo6.i,5);assert.equal(redo6.promise.stage,'waiting');assert(!redo6.promise.receipts?.['8']);await shot(p,tag+'-rewrite6');
 await tap(p,'菜单');await tap(p,'重新开始');await tap(p,'保留进度');await pause(p);assert.equal((await saved(p)).i,5);
 await tap(p,'菜单');await tap(p,'重新开始');await tap(p,'确定重开');await pause(p);const resetState=await saved(p);assert.equal(resetState.i,0);assert(!resetState.promise);assert(!resetState.end);assert(resetState.album.includes(end.end[0]));await shot(p,tag+'-restart');
 console.log('DIARY_PASS',tag,JSON.stringify({firstEnd:end.end[0],changedEnd:revised.end[0],receipt:used.promise.receipts,swap6:swapped.swap,errors:errs}));assert.deepEqual(errs,[]);
 }catch(e){console.log('DIARY_FAIL',w,e.stack,JSON.stringify(await labs(p)));await shot(p,tag+'-failure');throw e}finally{await c.close()}
}

async function album(p,tag){
 const before=await saved(p);await tap(p,'逐站图册 ›');await matching(p,'两个人，同一岁');await shot(p,tag)
 await tap(p,'上一站');await tap(p,'下一站');await tap(p,'合上图册');await pause(p)
 assert.deepEqual(await saved(p),before,'reading two lives neither settles nor rewrites a choice')
}
async function contrasting(b,w,entry,first){
 const {p,c,errs}=await open(b,w,'如果那天',124887,entry),tag=entry.replace('.html','')+'-'+w+'-cause'+first
 try{
  await tap(p,actions['如果那天']);await choose(p,first);await choose(p,0);await choose(p,0);await choose(p,0)
  const state=await saved(p);assert.equal(state.i,4)
  await tap(p,'逐站图册 ›');await matching(p,'两个人，同一岁');await shot(p,tag)
  const labels=await labs(p),actual=first?'替他拍下重逢':'陪妈妈重走那段路'
  assert(labels.some(t=>t===actual));await tap(p,'回看第1站的选择 ›');await pause(p);assert((await labs(p)).some(t=>t==='第1站 · 17岁'));await shot(p,tag+'-source');assert(!state.promise,'ordinary photo illustration must never become an owned old camera')
  await tap(p,'合上图册');await tap(p,await matching(p,'旧物来信'));await tap(p,await matching(p,'现在转让'))
  assert.equal((await saved(p)).promise.stage,'sold');await tap(p,await matching(p,'已转让'));await shot(p,tag+'-sold')
  assert((await labs(p)).some(t=>t.includes('已经转让')));await tap(p,'收好来信 · 返回日记')
  while(!(await saved(p)).end)await choose(p,0)
  assert((await labs(p)).some(t=>t.includes('相机 · 已转让')));assert(!(await labs(p)).some(t=>t.includes('相机 · 共用中')))
  await shot(p,tag+'-sold-end');assert.deepEqual(errs,[]);console.log('DIARY_CAUSE_SOLD_PASS',tag)
 }finally{await c.close()}
}
async function islandAudit(b,w,entry){
 const {p,c,errs}=await open(b,w,'如果那天',124887,entry),tag=entry.replace('.html','')+'-'+w+'-island'
 try{
  await tap(p,await matching(p,'另一段人生'));await choose(p);await choose(p)
  await tap(p,await matching(p,'旧物来信'));await shot(p,tag+'-boat-offer');await tap(p,await matching(p,'修好留下'))
  while((await saved(p)).i<5)await choose(p)
  await tap(p,'交换人生');while((await saved(p)).i<7)await choose(p)
  await tap(p,await matching(p,'旧约待兑现'));await tap(p,'留给大家共用 · 兑现旧约');await choose(p)
  const rows=await p.evaluate(()=>r9Probe.logicalRows.filter(x=>x.t==='旧约'));assert.equal(rows.length,1)
  await choose(p,rows[0].y>440?1:0)
  const used=await saved(p);assert(used.promise.receipts[8]);await album(p,tag+'-use')
  const restored=await reload(p,'菜单');assert.deepEqual(restored.promise,used.promise)
  while(!(await saved(p)).end)await choose(p)
  await shot(p,tag+'-end');assert((await labs(p)).some(t=>t.includes('小渡船 · 共用中')));assert.deepEqual(errs,[])
  console.log('DIARY_ISLAND_PASS',tag,used.promise.receipts[8].action)
 }finally{await c.close()}
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin=`http://127.0.0.1:${server.address().port}`
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{console.log('Chromium',b.version());for(const entry of ['index.html','试玩.html'].filter(e=>!process.env.R14_ENTRY||e===process.env.R14_ENTRY))for(const w of[320,390].filter(w=>!process.env.R14_WIDTH||w===+process.env.R14_WIDTH)){
   await diaryAudit(b,w,entry);for(const first of [0,1])await contrasting(b,w,entry,first);await islandAudit(b,w,entry)
 }}finally{await b.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
