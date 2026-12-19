// Actual keyboard and accessibility-tree pilot. Fixture state is read-only except legacy reload tests.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright'),root=path.resolve(__dirname,'../..')
const server=http.createServer((q,r)=>{try{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));assert(f.startsWith(root+path.sep));r.setHeader('Content-Type',f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'image/jpeg');r.end(fs.readFileSync(f))}catch{r.writeHead(404).end()}})
async function press(p,name,key='Enter'){
 const b=p.getByRole('button',{name,exact:true});await b.waitFor();
 // Reach every control through the normal Tab order, never locator.focus()/dispatchEvent().
 let found=false;for(let i=0;i<65;i++){if(await b.evaluate(el=>el===document.activeElement)){found=true;break}await p.keyboard.press('Tab')}
 assert(found,'Tab cannot reach '+name);await p.keyboard.press(key)
}
;(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium'}),base='http://127.0.0.1:'+server.address().port;try{
 for(const html of process.env.R15_RED?['index.html']:['index.html','试玩.html'])for(const [width,height]of process.env.R15_RED?[[320,568]]:[[320,568],[390,844]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:true});await context.addInitScript(()=>{let seed=20;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)});const p=await context.newPage();p.setDefaultTimeout(5000);const errors=[];p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(base+'/'+encodeURI(html)+'#7');await p.waitForFunction(()=>typeof S!=='undefined')
 assert.equal(await p.getByRole('button',{name:'文字操作',exact:true}).count(),1,'auction must expose a native keyboard entry')
 await press(p,'文字操作');await press(p,'查看第一件拍品','Space')
 assert.equal(await p.evaluate(()=>S.active),true)

 const read=()=>p.locator('#game-reading').innerText(),actions=()=>p.locator('#game-actions button').allTextContents()
 const ax=await context.newCDPSession(p)
 const snapshot=async()=>{const tree=await ax.send('Accessibility.getFullAXTree');return tree.nodes.filter(n=>!n.ignored).map(n=>({role:n.role?.value,name:n.name?.value}))}
 assert.equal(await p.locator('canvas').evaluate(e=>getComputedStyle(e).visibility),'hidden')
 assert((await snapshot()).some(n=>n.role==='button'&&n.name==='落槌！'))
 assert(!(await read()).includes('本件底价 '),'unopened price cannot be exposed')
 assert(!(await actions()).some(n=>n.includes('填入已探底价')))
 assert.equal(await p.evaluate(()=>buttons.filter(b=>!b.name).length),0,'every currently visible auction hit target is named')
 const initial=await p.evaluate(()=>JSON.stringify(S))
 await press(p,'+1','Space');assert.equal(await p.evaluate(()=>S.bid),JSON.parse(initial).bid+1,'Space activates once')
 // Holding Enter must not repeat bids or purchases.
 const plus=p.getByRole('button',{name:'+1',exact:true});await press(p,'+1');const beforeRepeat=await p.evaluate(()=>S.bid)
 await p.keyboard.down('Enter');const once=await p.evaluate(()=>S.bid);await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');assert.equal(await p.evaluate(()=>S.bid),once);assert.equal(once,beforeRepeat+1)
 await press(p,'菜单');assert.deepEqual(await actions(),['继续游戏','玩法说明','本局记录','分享给好友','返回首页','重新开始'])
 assert(!(await read()).includes('余寿 '),'covered gameplay is not in modal DOM')
 assert(!(await snapshot()).some(n=>n.name==='落槌！'),'covered controls not in AX')
 await press(p,'玩法说明');await press(p,'下一页','Space');await press(p,'上一页');await press(p,'返回')
 assert.equal(await p.evaluate(()=>document.activeElement.textContent),'菜单','return restores prior action focus')
 await press(p,'探价 × 2');const floor=await p.evaluate(()=>S.price+1),looks=await p.evaluate(()=>S.looks)
 assert((await read()).includes('本件底价 '+floor+' 年'));await press(p,'填入已探底价 '+floor+' 年','Space')
 assert.equal(await p.evaluate(()=>S.i),0,'setting price is not placing a bid');assert.equal(await p.evaluate(()=>S.looks),looks)
 await press(p,'落槌！');assert.equal(await p.evaluate(()=>S.i),1,'one activation advances one lot');assert.equal(await p.evaluate(()=>S.wins.length),1)
 await press(p,'打开上一槌账单');assert((await read()).includes('成交款'));await press(p,'回到拍台');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'打开上一槌账单')
 await press(p,'打开珍藏');assert((await read()).includes('成交款 '+floor+' 年'));await press(p,'回到拍台')
 await press(p,'打开待拍册');await press(p,'查看后续拍品');await press(p,'查看前五件');await press(p,'人生换探价')
 const attrName=(await actions()).find(t=>/^选择.+交换$/.test(t));assert(attrName,'first purchased item enables an actual exchange')
 await press(p,attrName);const confirm=(await actions()).find(t=>t.startsWith('确认交换'));const beforeExchange=await p.evaluate(()=>({a:S.a.slice(),looks:S.looks}));await press(p,confirm,'Space')
 assert.equal(await p.evaluate(()=>S.exchangeUsed),true);assert.equal(await p.evaluate(()=>S.a.reduce((a,b)=>a+b,0)),beforeExchange.a.reduce((a,b)=>a+b,0)-4);assert.equal(await p.evaluate(()=>S.looks),beforeExchange.looks-1)
 const detail=(await actions()).find(t=>t.startsWith('查看第 2 件'));await press(p,detail);const sign=(await actions()).find(t=>t.startsWith('用 1 次探价签约'));assert(sign);await press(p,sign)
 assert.equal(await p.evaluate(()=>S.pledge),1);await p.getByRole('button',{name:'放弃这件',exact:true}).waitFor()
 // No DOM or live-status mutation at rest; native nodes stay identical through render frames.
 await p.waitForTimeout(2400);await p.evaluate(()=>{window.mutations=0;window.restNode=document.querySelector('#game-actions button');new MutationObserver(x=>mutations+=x.length).observe(document.querySelector('#game-text'),{subtree:true,childList:true,characterData:true,attributes:true})})
 await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>mutations),0,'idle RAF must not churn DOM/readers');assert(await p.evaluate(()=>restNode===document.querySelector('#game-actions button')))
 // Native controls do not block ordinary touch mode. Both paths use the same state transition.
 await press(p,'回到画面');assert.equal(await p.locator('#game-text').isVisible(),false);assert(!(await snapshot()).some(n=>n.role==='button'&&n.name==='落槌！'))
 const oldLot=await p.evaluate(()=>S.i);const touch=await p.evaluate(()=>{const b=buttons.find(b=>b.name==='放弃这件'),r=cv.getBoundingClientRect();return{x:r.left+(ox+(b.x+b.w/2)*scale)*r.width/W,y:r.top+(oy+(b.y+b.h/2)*scale)*r.height/H}})
 await p.touchscreen.tap(touch.x,touch.y);assert.equal(await p.evaluate(()=>S.i),oldLot+1)
 await press(p,'文字操作');for(let n=await p.evaluate(()=>S.i);n<10;n++)await press(p,'放弃这件',n%2?'Space':'Enter')
 assert.equal(await p.evaluate(()=>S.i),10);assert(await p.evaluate(()=>!!S.end));assert((await actions()).includes('查看本局记录'))
 await press(p,'查看本局记录');await press(p,'返回');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'查看本局记录')
 // Exact old JSON survives reload. Existing archives without ledger do not fabricate transaction prices.
 const completed=await p.evaluate(()=>localStorage.getItem(document.title+'@1'));await p.reload();await p.waitForFunction(()=>typeof S!=='undefined');assert.equal(await p.evaluate(()=>JSON.stringify(S)),completed)
 await press(p,'文字操作');await press(p,'再来一局');await press(p,'午夜拍场 · 68年 / 探价3次');assert.equal(await p.evaluate(()=>S.life),68)
 for(let n=0;n<10;n++)await press(p,'放弃这件',n%2?'Space':'Enter')
 assert(await p.evaluate(()=>!!S.end));assert.equal(await p.evaluate(()=>S.life),73,'midnight paired-pass returns remain exact')
 await press(p,'再来一局');await press(p,'查看第一件拍品');await press(p,'探价 × 2');const againFloor=await p.evaluate(()=>S.price+1);await press(p,'填入已探底价 '+againFloor+' 年');await press(p,'落槌！')
 const legacy=await p.evaluate(()=>{const old=JSON.parse(localStorage.getItem(document.title+'@1'));delete old.ledger;return JSON.stringify(old)});await p.addInitScript(old=>localStorage.setItem('万物有价@1',old),legacy);await p.reload();await p.waitForFunction(()=>typeof S!=='undefined');await press(p,'文字操作');await press(p,'打开珍藏');assert((await read()).includes('旧局未留成交款'));await press(p,'回到拍台')
 if(process.env.R15_ARTIFACTS){fs.mkdirSync(process.env.R15_ARTIFACTS,{recursive:true});await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(process.env.R15_ARTIFACTS,(html==='index.html'?'index':'single')+'-'+width+'.png')});fs.writeFileSync(path.join(process.env.R15_ARTIFACTS,(html==='index.html'?'index':'single')+'-'+width+'-ax.json'),JSON.stringify(await snapshot(),null,2))}
 assert.deepEqual(errors,[]);console.log(JSON.stringify({html,width,keyboard:'day10+night10 complete',controls:'probe,bid,pass,ledger,collection,catalog,contract,exchange,help,popup,restart',focus:true,secretPrice:true,idleMutation:0,touch:true,legacy:true}))
 await context.close()
 }
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
