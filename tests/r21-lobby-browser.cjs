// Actual Chrome input and loopback HTTP. The test does not alter game rules or publish anything.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(process.env.R21_REPO || path.join(__dirname, '..'));
const out = process.env.R21_OUT || '/tmp/r21-lobby';
fs.mkdirSync(out, {recursive:true});

async function tabTo(page, selector) {
  for (let n=0; n<50; n++) {
    if (await page.locator(selector).evaluate(el=>el===document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail('Tab could not reach '+selector);
}
async function touchGame(page, name) {
  const point = await page.evaluate(name=>{
    const b=buttons.find(b=>b.name===name), r=cv.getBoundingClientRect();
    if(!b)throw Error('Missing canvas action: '+name);
    return {x:r.left+(ox+(b.x+b.w/2)*scale)*r.width/W,
      y:r.top+(oy+(b.y+b.h/2)*scale)*r.height/H};
  },name);
  await page.touchscreen.tap(point.x,point.y);
}

(async()=>{
  const server=http.createServer((req,res)=>{
    try {
      const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
      assert(file.startsWith(root+path.sep));
      res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':'image/jpeg');
      res.end(fs.readFileSync(file));
    }catch {res.writeHead(404).end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']});
  const results=[];
  try {
    for(const entry of ['index.html','试玩.html'])for(const width of [320,390]) {
      const context=await browser.newContext({viewport:{width,height:width===320?568:844},hasTouch:true});
      const p=await context.newPage(),errors=[];
      p.setDefaultTimeout(5000);
      p.on('pageerror',e=>errors.push(e.message));
      const url='http://127.0.0.1:'+server.address().port+'/'+encodeURI(entry);
      const cards=p.locator('main a:not([hidden])');
      const open=async()=>{await p.goto(url);await cards.first().waitFor();};
      await open();
      assert.equal(await cards.count(),10);
      assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY','fresh visit has no forced focus');
      assert.equal(await p.locator('nav button').count(),3,'no new controls or onboarding burden');
      // Begin at the top. Every launch/back key is reached through the ordinary Tab order.
      await tabTo(p,'main a:last-child');
      const beforeY=await p.evaluate(()=>scrollY);
      await p.keyboard.press('Enter');await p.waitForSelector('canvas');
      await tabTo(p,'#back');await p.keyboard.press('Enter');await cards.first().waitFor();
      await p.waitForFunction(()=>document.activeElement.id==='game-card-10');
      const afterY=await p.evaluate(()=>scrollY);
      assert(Math.abs(afterY-beforeY)<=2,'keyboard return preserves scroll');
      await p.keyboard.press('Shift+Tab');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'game-card-9','next key stays among cards instead of jumping to top');
      await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.waitForSelector('canvas');
      await p.goBack();await cards.first().waitFor();
      await p.waitForFunction(()=>document.activeElement.id==='game-card-10');
      assert.equal(new URL(p.url()).hash,'');
      await p.screenshot({path:path.join(out,(entry==='index.html'?'directory':'single')+'-'+width+'-return.png')});
      // Touch returns keep existing scroll without selecting a keyboard/reader target.
      await cards.last().tap();await p.waitForSelector('canvas');
      await p.locator('#back').tap();await cards.first().waitFor();
      assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY','touch return has no forced focus');
      assert(Math.abs(await p.evaluate(()=>scrollY)-afterY)<=2,'touch return preserves scroll');
      assert.match(await p.locator('#game-card-3 small').innerText(),/3–8 人/);
      assert.match(await p.locator('#game-card-5 small').innerText(),/单人 \/ 2–5 人同机/);
      // Real ordinary auction journey, not a synthesized active save.
      await p.locator('#game-card-7').tap();await p.waitForSelector('canvas');
      await touchGame(p,'查看第一件拍品');await touchGame(p,'放弃这件');
      assert.equal(await p.evaluate(()=>S.i),1);
      const saved=await p.evaluate(()=>localStorage.getItem(document.title+'@1'));
      await p.locator('#back').tap();await cards.first().waitFor();
      await p.locator('#playing').tap();
      assert.equal(await cards.count(),1);assert.match(await cards.innerText(),/^万物有价/);
      await tabTo(p,'#game-card-7');await p.keyboard.press('Enter');await p.waitForSelector('canvas');
      assert.equal(await p.evaluate(()=>localStorage.getItem(document.title+'@1')),saved);
      assert.equal(await p.evaluate(()=>S.i),1);
      await tabTo(p,'#back');await p.keyboard.press('Enter');await cards.first().waitFor();
      await p.waitForFunction(()=>document.activeElement.id==='game-card-7');
      assert.equal(await p.locator('#playing').getAttribute('aria-pressed'),'true');
      // Reload remains ordinary; the one-use restoration record does not steal focus again.
      await p.reload();await cards.first().waitFor();
      assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
      // Compatibility with old return records (filter/scroll only) and corrupted JSON.
      await p.evaluate(()=>sessionStorage.setItem('worlds:return:'+location.pathname,JSON.stringify({filter:'all',y:400})));
      await p.reload();await p.waitForFunction(()=>scrollY===400);
      assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
      await p.evaluate(()=>sessionStorage.setItem('worlds:return:'+location.pathname,'{broken'));
      await p.reload();await cards.first().waitFor();assert.equal(await cards.count(),10);
      // Completed waiting card: use normal gameplay until completion, return to usable All.
      await p.locator('#playing').tap();await tabTo(p,'#game-card-7');await p.keyboard.press('Enter');await p.waitForSelector('canvas');
      await p.getByRole('button',{name:'文字操作',exact:true}).click();
      for(let n=1;n<10;n++)await p.getByRole('button',{name:'放弃这件',exact:true}).click();
      assert(await p.evaluate(()=>Boolean(S.end)));
      await tabTo(p,'#back');await p.keyboard.press('Enter');await cards.first().waitFor();
      await p.waitForFunction(()=>document.activeElement.id==='all');
      assert.equal(await p.locator('#playing').getAttribute('disabled'),'');
      assert.equal(await cards.count(),10);
      // Discovery remains read-only at actual storage exhaustion; private save content is not rendered.
      const quota=await p.evaluate(()=>{
        localStorage.setItem('__r21-private','PRIVATE_SENTINEL');
        try {for(let n=0;n<40;n++)localStorage.setItem('__r21-fill-'+n,'x'.repeat(512*1024));}
        catch(e){return e.name==='QuotaExceededError';}return false;
      });assert(quota);
      await open();const fullSnapshot=await p.evaluate(()=>JSON.stringify(localStorage));
      await p.locator('#daily').tap();assert.equal(await cards.count(),3);
      await p.locator('#all').tap();
      assert.equal(await p.locator('main').innerText().then(t=>t.includes('PRIVATE_SENTINEL')),false);
      assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),fullSnapshot);
      await cards.last().tap();await p.waitForSelector('canvas');await p.locator('#back').tap();await cards.first().waitFor();
      assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
      await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('__r21-')).forEach(k=>localStorage.removeItem(k)));
      // sessionStorage inaccessible: ordinary navigation still works, restoration is best-effort.
      await p.addInitScript(()=>{
        const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
        Storage.prototype.getItem=function(k){if(this===sessionStorage)throw new DOMException('blocked','SecurityError');return get.call(this,k);};
        Storage.prototype.setItem=function(k,v){if(this===sessionStorage)throw new DOMException('blocked','SecurityError');return set.call(this,k,v);};
      });
      await open();await cards.last().tap();await p.waitForSelector('canvas');await p.locator('#back').tap();await cards.first().waitFor();
      assert.equal(await cards.count(),10);
      assert.deepEqual(errors,[]);
      results.push({entry,width,beforeY,afterY,keyboardBack:true,browserBack:true,touchNoFocus:true,firstVisitNoFocus:true,realResumeAndFinish:true,storageQuota:true,blockedSession:true});
      fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
      console.log('PASS',JSON.stringify(results.at(-1)));await context.close();
    }
  }finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
