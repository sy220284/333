// R13: real touchscreen routes. State reads assert outcomes; no gameplay callback or saved-state injection.
// CHROMIUM_PATH overrides Playwright Chromium; R13_GOD_EVIDENCE_DIR optionally retains private screenshots/receipts.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),out=process.env.R13_GOD_EVIDENCE_DIR;if(out)fs.mkdirSync(out,{recursive:true});
function observe(){const p=window.godProbe={labels:new Map(),rows:[]};const proto=CanvasRenderingContext2D.prototype,base=proto.fillText;proto.fillText=function(text,x,y,...r){base.call(this,text,x,y,...r);if(!this.canvas.isConnected)return;if(text===document.title){p.labels.clear();p.rows=[]}const pt=this.getTransform().transformPoint({x,y});p.labels.set(String(text),[pt.x,pt.y]);p.rows.push({s:String(text),x,y})}}
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')));
async function tap(p,text){await p.waitForFunction(t=>godProbe.labels.has(t),text,{timeout:6000});const pos=await p.evaluate(t=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),q=godProbe.labels.get(t);const x=r.x+q[0]*r.width/cv.width,y=r.y+q[1]*r.height/cv.height;if(document.elementFromPoint(x,y)!==cv)throw Error('hidden hit '+t);return[x,y]},text);await p.touchscreen.tap(...pos)}
async function xy(p,x,y){const pos=await p.evaluate(([x,y])=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),m=cv.getContext('2d').getTransform().transformPoint({x,y});return[r.x+m.x*r.width/cv.width,r.y+m.y*r.height/cv.height]},[x,y]);await p.touchscreen.tap(...pos)}
async function labels(p){return p.evaluate(()=>[...godProbe.labels.keys()])}
async function match(p,part){await p.waitForFunction(t=>[...godProbe.labels.keys()].some(s=>s.startsWith(t)),part,{timeout:6000});return (await labels(p)).find(s=>s.startsWith(part))}
async function shot(p,tag){if(!out)return;await p.screenshot({path:out+'/'+tag+'.png'})}
async function run(entry,width,mode){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const ctx=await b.newContext({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 // Fix the normal daily world seed, not any game state; the scarred-success proof remains reproducible on later dates.
 await p.clock.install({time:new Date('2026-12-18T12:00:00Z')});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(observe);
 await p.goto('file://'+root+'/'+entry);await p.locator('a[href="#8"]').click();await p.waitForFunction(()=>document.title==='今天轮到你当神'&&document.querySelector('canvas'));await match(p,'照看两岸部族');await shot(p,`${entry}-${width}-${mode}-home`);await tap(p,'照看两岸部族');await match(p,'降下甘霖');await shot(p,`${entry}-${width}-${mode}-first`);
 const actions=['降下甘霖','赐予火种','放飞白鸭'],history=[];
 for(let n=0;n<24;n++){
  let s=await saved(p);if(s.end)break;
  if(s.council){await tap(p,await match(p,s.i===5?'梯田':s.i===10?'星图':mode==='scarred'?'神庙':'粮仓'));s=await saved(p)}
  let k=0,j=1;
  if(mode==='success'||mode==='scarred'){
   const rows=await labels(p),prayer=rows.find(t=>t.startsWith('祈愿剩')||t.includes('步步必应'))||'';
   const required=[...prayer.matchAll(/(✓?)([西东])岸([雨火鸭])/g)].filter(m=>!m[1]);
   if(mode==='scarred'&&s.i>=12){k=0;j=1}
   else if(required.length){k=required[0][2]==='东'?1:0;j='雨火鸭'.indexOf(required[0][3])}
   else{
    k=s.tribes[0][1]<s.tribes[1][1]?0:1;j=s.tribes[k][1]<10?0:1;
   }
  }else k=s.tribes[0][0]?0:1;
  await xy(p,70+168*k,280);assert.equal((await saved(p)).k,k);
  // Per-action preview is read from the actual displayed control, not by calling game callbacks.
  const before=await saved(p),preview=(await p.evaluate(()=>godProbe.rows)).find(r=>r.y===436+55*j+33)?.s;
  assert(preview&&preview.startsWith('→ 西'),'no readable predictive row');
  await tap(p,actions[j]);await p.waitForFunction(i=>JSON.parse(localStorage.getItem(document.title+'@1')).i===i,before.i+1);
  const after=await saved(p);history.push({i:after.i,k,j,preview,tribes:after.tribes});
  if(after.i===1)await shot(p,`${entry}-${width}-${mode}-spell`);
  if(after.i===6){await shot(p,`${entry}-${width}-${mode}-built`);await p.reload();await match(p,actions[0]);assert.deepEqual((await saved(p)).tribes,after.tribes);assert.deepEqual((await saved(p)).tech,after.tech)}
 }
 const final=await saved(p);if(mode==='scarred')assert.equal(final.tribes[0][1],0);assert(final.end,'no ending');assert.equal(final.end[0]==='海上遗迹',mode==='failure',JSON.stringify(final));await shot(p,`${entry}-${width}-${mode}-ending`);await p.reload();await match(p,'查看本局记录');assert.deepEqual((await saved(p)).tribes,final.tribes);assert.deepEqual((await saved(p)).end,final.end);assert(!errors.length,errors.join('\n'));
 if(out)fs.writeFileSync(out+`/${entry}-${width}-${mode}.json`,JSON.stringify({entry,width,mode,history,final},null,2));console.log(entry,width,mode,final.end[0],final.tribes);await b.close();
}
module.exports={run};
if(require.main===module)(async()=>{for(const entry of (process.env.R13_GOD_ENTRY?[process.env.R13_GOD_ENTRY]:['index.html','试玩.html']))for(const width of(process.env.R13_GOD_WIDTH?[+process.env.R13_GOD_WIDTH]:[320,390]))for(const mode of(process.env.R13_GOD_MODES?process.env.R13_GOD_MODES.split(','):['success','failure']))await run(entry,width,mode)})().catch(e=>{console.error(e);process.exit(1)});
