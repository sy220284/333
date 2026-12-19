// R14 real-touch HTTP town journeys; no state injection or direct gameplay calls.
// Fixed date and PRNG make real openings reproducible; clock fast-forward replaces waiting, not gameplay.
// Optional R14_TOWN_ENTRY/WIDTH/SEED; R14_TOWN_EVIDENCE_DIR retains local-only screenshots.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const actions=require('../home-actions');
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
 if(!process.env.R14_TOWN_EVIDENCE_DIR)return
 fs.mkdirSync(process.env.R14_TOWN_EVIDENCE_DIR,{recursive:true})
 await page.waitForTimeout(160); fs.writeFileSync(path.join(process.env.R14_TOWN_EVIDENCE_DIR,tag+'.json'),JSON.stringify(await page.evaluate(()=>({title:document.title,labels:[...r9Probe.labels.keys()],rows:r9Probe.logicalRows,state:JSON.parse(localStorage.getItem(document.title+'@1'))})),null,2))
 await page.screenshot({path:path.join(process.env.R14_TOWN_EVIDENCE_DIR,tag+'.png')})
}
async function reload(page,ready){
 await page.reload();await page.waitForFunction(t=>r9Probe.labels.has(t),ready)
 return saved(page)
}
async function logicalTap(page,x,y){
 const p=await page.evaluate(([x,y])=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),p=cv.getContext('2d').getTransform().transformPoint({x,y});return{x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height}},[x,y])
 await page.touchscreen.tap(p.x,p.y)
}
async function readLedger(page){
 await page.waitForFunction(()=>r9Probe.labels.has('钟楼卷三 · 冬粮复核'))
 return page.evaluate(()=>{
  const {labels,ledgerNumbers}=r9Probe
  const buttons=[...labels.keys()].filter(t=>t.endsWith('运单'))
  if(buttons.length!==3||ledgerNumbers.size!==3)throw Error(`Expected three visible winter ledger rows, got ${buttons.length} buttons and ${ledgerNumbers.size} numeric lines`)
  return buttons.map(button=>{
   const rowY=labels.get(button.slice(0,-2))?.[1]
   const text=ledgerNumbers.get(rowY)
   const values=text?.match(/^发出 (\d+) · 路损 (\d+) · 实收 (\d+)$/)?.slice(1).map(Number)
   if(!values)throw Error('Cannot match visible ledger numbers to '+button+' at y='+rowY)
   return {button,values}
  })
 })
}
const http=require('node:http');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'../..');let entry='index.html';
const server=http.createServer((q,r)=>{let file;try{file=path.resolve(ROOT,'.'+decodeURIComponent(q.url.split('?')[0]));}catch{r.writeHead(400).end();return;}if(!file.startsWith(ROOT+'/')){r.writeHead(403).end();return;}if(q.url==='/favicon.ico'){r.writeHead(204).end();return;}fs.readFile(file,(e,b)=>{if(e){r.writeHead(404).end();return;}r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'})[path.extname(file)]||'application/octet-stream');r.end(b);});});
let origin;
const labs=p=>p.evaluate(()=>[...r9Probe.labels.keys()]);
const pause=p=>p.waitForTimeout(100);
async function open(b,w,title,seed=124887){
 const c=await b.newContext({viewport:{width:w,height:w===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.clock.install({time:new Date('2026-12-19T02:00:00Z')});await p.addInitScript(observe);await p.addInitScript(n=>{Math.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)},seed);
 await p.goto(origin+'/'+entry);await p.getByRole('link').filter({hasText:title}).tap();await p.waitForFunction(a=>r9Probe.labels.has(a),actions[title]);return{p,c,errs};
}
async function choose(p,k=0){await logicalTap(p,180,412+55*k);await pause(p);}
async function advance(p,n){const target=(await saved(p)).q+n;while((await saved(p)).q<target){let s=await saved(p);if(s.end)throw Error('Unexpected ending before advance');if(!s.pins){await p.clock.fastForward(20050);await pause(p);const timed=await saved(p);if(timed.q>s.q){assert(timed.q<=target);continue}}s=await saved(p);await logicalTap(p,180,140);await pause(p);const a=await saved(p);assert.equal(a.q,s.q+1);}}
async function replenish(p,n){const missing=Math.max(0,n-(await saved(p)).pins);if(missing)await p.clock.fastForward(20050*missing);await pause(p)}
async function getFacts(p){return p.evaluate(()=>[...r9Probe.labels.keys()].filter(t=>/钥匙|锁孔/.test(t)))}
function solveFacts(rows){const names=['阿穗','阿澈','老温'];const lock=rows.find(t=>t.startsWith('锁孔里留下了'))?.match(/([铜银铁])屑/)[1];assert(lock,'No public lock evidence');const copper=rows.find(t=>t.endsWith('保管铜钥匙'))?.replace('保管铜钥匙','');const silver=rows.find(t=>t.endsWith('拿的是银钥匙'))?.replace('拿的是银钥匙','');return lock==='铜'?copper:lock==='银'?silver:copper&&silver?names.find(n=>n!==copper&&n!==silver):null;}
async function trialWrongThenCorrect(p,tag){
 const facts=await getFacts(p),answer=solveFacts(facts);assert(answer,'The public evidence must identify the culprit');const wrong=['阿穗','阿澈','老温'].find(x=>x!==answer);const before=await saved(p);await tap(p,await matching(p,wrong+' · '));await pause(p);assert.equal((await saved(p)).food,Math.max(0,before.food-2));await tap(p,wrong+' · 已排除');await pause(p);assert.equal((await saved(p)).food,Math.max(0,before.food-2));await shot(p,tag+'-wrong-accusation');const excluded=await saved(p);await reload(p,'菜单');assert.deepEqual((await saved(p)).excluded,excluded.excluded);assert.equal((await saved(p)).food,excluded.food);await tap(p,await matching(p,answer+' · '));await pause(p);return answer;
}
async function townAudit(b,w,seed=124887){const{p,c,errs}=await open(b,w,'谁偷了我的时间',seed);const tag=entry+'-town-'+w+'-'+seed;try{
 await shot(p,tag+'-home');await tap(p,actions['谁偷了我的时间']);await pause(p);
 const initial=await saved(p);await logicalTap(p,53,179);await pause(p);assert((await labs(p)).includes('麦田 · 生产地块'));for(const k of['q','p','food','g','b','clue','factIds','pins','back'])assert.deepEqual((await saved(p))[k],initial[k],k+' changed during inspection');await shot(p,tag+'-field');
 await tap(p,'扩建麦田 · 4 齿轮');await pause(p);assert.equal((await saved(p)).b[0],2);assert.equal((await saved(p)).g,initial.g-4);await shot(p,tag+'-built');await tap(p,'回到全镇');await pause(p);
 await logicalTap(p,286,216);await pause(p);assert((await labs(p)).includes('粮仓 · 公开卷宗'));assert((await labs(p)).includes('证物 1 · 未取得'));await shot(p,tag+'-warehouse');await tap(p,'翻开线索簿');await pause(p);assert((await labs(p)).some(t=>t.startsWith('钟楼线索簿')));await tap(p,'返回小镇');await pause(p);
 await advance(p,3);
 await logicalTap(p,180,140);await pause(p);assert.equal((await saved(p)).winding,true);await shot(p,tag+'-winding');const wind=await saved(p);await tap(p,'带着已拿到的拨针回镇');await pause(p);assert.equal((await saved(p)).q,wind.q);assert.equal((await saved(p)).pins,wind.pins);
 await advance(p,1);const theft=await saved(p);assert.equal(theft.q,4);assert.equal(theft.thefts,1);await p.clock.fastForward(180050);await pause(p);assert.equal((await saved(p)).q,4);await shot(p,tag+'-first-theft-pause');
 await tap(p,'追查·2齿轮');await pause(p);assert.equal((await saved(p)).clue,1);await tap(p,'书院 × 0');await advance(p,4);await replenish(p,2);await tap(p,'截查·2拨针');await pause(p);let s=await saved(p);assert.equal(s.clue,2);
 const beforeBook=await saved(p);await tap(p,'推理奖针');await pause(p);const facts=await getFacts(p);await shot(p,tag+'-two-facts');const owner=solveFacts(facts),known=facts.find(t=>t.endsWith('保管铜钥匙')).replace('保管铜钥匙','');
 const valid=owner?['阿穗','阿澈','老温'].find(n=>n!==owner):known;
 // Deliberately choose a non-proven exclusion. The UI promises one attempt only.
 const invalid=owner||['阿穗','阿澈','老温'].find(n=>n!==known);await tap(p,'排除 '+invalid);await pause(p);assert.equal((await saved(p)).verified.ok,false);await shot(p,tag+'-wrong-inference');await tap(p,'返回小镇');await pause(p);
 const early=(await labs(p)).includes('提前听证 ›');assert.equal(early,!!owner);console.log('TOWN_GATE',tag,JSON.stringify({facts,owner,early,valid,invalid}));
 if(early){await tap(p,'提前听证 ›');await pause(p);const beforeCancel=await saved(p);await tap(p,'暂缓听证 · 返回小镇');await pause(p);assert.equal((await saved(p)).q,8);assert.equal((await saved(p)).food,beforeCancel.food);await tap(p,'提前听证 ›');await pause(p);await trialWrongThenCorrect(p,tag+'-early');const due=await saved(p);assert.equal(due.caseDue,12);assert.equal(due.clue,2);await shot(p,tag+'-deferred');await reload(p,'菜单');assert.equal((await saved(p)).caseDue,12);}
 await tap(p,'麦田 × 2');await advance(p,3);const pre12=await saved(p);await advance(p,1);await pause(p);
 if(!early){await tap(p,'追查·2齿轮');await pause(p);await trialWrongThenCorrect(p,tag+'-normal');}
 const receipt=await saved(p);assert.equal(receipt.caseReceipt,true);assert.equal(receipt.q,12);await shot(p,tag+'-case-receipt');await reload(p,'确认结案 · 返回小镇');assert.equal((await saved(p)).food,receipt.food);await tap(p,'确认结案 · 返回小镇');await pause(p);
 await tap(p,await matching(p,'回拨 ×'));await pause(p);const back=await saved(p);assert.equal(back.q,11);for(const k of['p','food','g','clue','thefts'])assert.equal(back[k],pre12[k],k+' must restore');assert.equal(back.back,pre12.back-1);assert(!back.caseReceipt);await shot(p,tag+'-rewind11');await reload(p,'菜单');assert.equal((await saved(p)).q,11);await advance(p,1);
 if(!early){await tap(p,'追查·2齿轮');await pause(p);const answer=solveFacts(await getFacts(p));await tap(p,await matching(p,answer+' · '));await pause(p)}
 assert((await saved(p)).caseReceipt);await tap(p,'确认结案 · 返回小镇');await pause(p);await tap(p,'冬粮复核');await pause(p);const rows=await readLedger(p);const good=rows.find(({values:[a,l,r]})=>a-l===r),bad=rows.find(({values:[a,l,r]})=>a-l!==r);const g0=(await saved(p)).g;await tap(p,good.button);await pause(p);assert.equal((await saved(p)).g,g0-1);await tap(p,good.button.replace('运单',' · 账目相符'));await pause(p);assert.equal((await saved(p)).g,g0-1);await shot(p,tag+'-wrong-ledger');await tap(p,bad.button);await pause(p);const right=await saved(p);await tap(p,'暂回小镇');await pause(p);assert.equal((await saved(p)).supplyRight,true);assert.equal((await saved(p)).g,right.g);await tap(p,'冬粮复核');await pause(p);await tap(p,'修好仓秤 · 付2齿轮，每季+1粮');await pause(p);const settled=await saved(p);await shot(p,tag+'-scale');await reload(p,'收好冬粮回执');assert.equal((await saved(p)).supplyResult,'scale');assert.equal((await saved(p)).g,settled.g);await tap(p,'收好冬粮回执');await pause(p);await advance(p,1);const after=await saved(p);assert.equal(after.food,settled.food+2*settled.b[0]-Math.ceil(settled.p/3)+1);
 await advance(p,3);await tap(p,'支钟停摆');await pause(p);await shot(p,tag+'-relay');const labels=await labs(p);console.log('RELAY_LABELS',tag,JSON.stringify(labels));
 const times=(await p.evaluate(()=>r9Probe.logicalRows.filter(x=>/^06:\d+$/.test(x.t)).map(x=>Number(x.t.slice(3)))));assert.equal(times.length,4);const fault=times.slice(1).findIndex((x,i)=>x-times[i]!==4),normal=times.slice(1).findIndex((x,i)=>x-times[i]===4);
 const options=['中央钟 → 水车','水车 → 磨坊','磨坊 → 城门'];const g1=(await saved(p)).g;await tap(p,options[normal]);await pause(p);assert.equal((await saved(p)).g,g1-1);await tap(p,options[normal]+' · 已排除');await pause(p);assert.equal((await saved(p)).g,g1-1);await tap(p,options[fault]);await pause(p);await shot(p,tag+'-relay-right');
 const choice=(await labs(p)).find(x=>x.startsWith('拨给灌渠'));assert(choice);await tap(p,choice);await pause(p);const repair=await saved(p);await reload(p,'收好修复回执');assert.equal((await saved(p)).relayResult,'food');await tap(p,'收好修复回执');await pause(p);await advance(p,1);assert.equal((await saved(p)).food,repair.food+2*repair.b[0]-Math.ceil(repair.p/3)+1+2);
 while(!(await saved(p)).end)await advance(p,1);const end=await saved(p);await shot(p,tag+'-end');assert.notEqual(end.end[0],'空荡的钟楼');await reload(p,'查看本局记录');assert.deepEqual((await saved(p)).end,end.end);console.log('TOWN_PASS',tag,JSON.stringify({facts,early,end:end.end,q:end.q,p:end.p,clue:end.clue,errors:errs}));assert.deepEqual(errs,[]);
 }catch(e){console.log('TOWN_FAIL',tag,e.stack,JSON.stringify(await labs(p)));await shot(p,tag+'-failure');throw e}finally{await c.close()}}
async function failTown(b,w){const{p,c,errs}=await open(b,w,'谁偷了我的时间',9),tag=entry+'-town-fail-'+w;try{await tap(p,actions['谁偷了我的时间']);await pause(p);while(!(await saved(p)).end)await advance(p,1);const end=await saved(p);assert.equal(end.end[0],'空荡的钟楼');await shot(p,tag+'-end');await reload(p,'查看本局记录');assert.deepEqual((await saved(p)).end,end.end);await tap(p,'再来一局');await pause(p);assert.equal((await saved(p)).q,0);assert.equal((await saved(p)).best,end.best);assert(!(await saved(p)).end);assert(!(await saved(p)).caseDue);assert.equal((await saved(p)).clue,0);await shot(p,tag+'-restart');console.log('TOWN_FAILURE_PATH_PASS',w,JSON.stringify(end.end));assert.deepEqual(errs,[])}finally{await c.close()}}
async function main(){await new Promise(r=>server.listen(0,'127.0.0.1',r));origin=`http://127.0.0.1:${server.address().port}`;const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{for(const e of(process.env.R14_TOWN_ENTRY?[process.env.R14_TOWN_ENTRY]:['index.html','试玩.html'])){entry=e;for(const w of(process.env.R14_TOWN_WIDTH?[+process.env.R14_TOWN_WIDTH]:[320,390])){await townAudit(b,w,process.env.R14_TOWN_SEED===undefined?124887:+process.env.R14_TOWN_SEED);await failTown(b,w)}}}finally{await b.close();server.close()}}
main().catch(e=>{console.error(e);process.exitCode=1});
