// R12：以真正 Canvas 触控走画稿→竞速→事实回执。可控时钟保留每个 RAF，避免测试机争用错过提示。
// PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/tmp/chromium node tests/browser/r12-draw.cjs
// R12_ROOT 指向集成工作树；R12_BASELINE_DIR 可选，附加同画同赛道的旧版对照；R12_WIDTHS 默认 320,390。
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path'), os = require('node:os')
const {pathToFileURL} = require('node:url')
const root = path.resolve(process.env.R12_ROOT || path.join(__dirname, '../..'))
const out = process.env.R12_EVIDENCE_DIR || fs.mkdtempSync(path.join(os.tmpdir(), 'r12-draw-'))
fs.mkdirSync(out, {recursive:true})
function observe() {
    window.r12 = {labels:new Map()}
    const original = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function(text,x,y,...args) {
        original.call(this,text,x,y,...args)
        if(!this.canvas.isConnected)return
        if(text===document.title)r12.labels.clear()
        const pt=this.getTransform().transformPoint({x,y})
        r12.labels.set(String(text),[pt.x,pt.y])
    }
}
async function has(page,text){return page.evaluate(t=>r12.labels.has(t),text)}
async function tap(page,text) {
    for(let i=0;i<50 && !(await has(page,text));i++)await page.clock.runFor(20)
    assert(await has(page,text),'可见入口：'+text)
    const xy=await page.evaluate(t=>{
        const canvas=document.querySelector('canvas'),rect=canvas.getBoundingClientRect(),p=r12.labels.get(t)
        const x=rect.x+p[0]*rect.width/canvas.width,y=rect.y+p[1]*rect.height/canvas.height
        if(document.elementFromPoint(x,y)!==canvas)throw Error('入口被挡或出屏：'+t)
        return{x,y}
    },text)
    await page.touchscreen.tap(xy.x,xy.y)
    await page.clock.runFor(20)
}
async function draw(page) {
    const points=Array.from({length:45},(_,i)=>[180-88*Math.cos(i*Math.PI/22),250+85*Math.sin(i*Math.PI/22)])
    const xy=await page.evaluate(points=>{
        const canvas=document.querySelector('canvas'),rect=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform()
        return points.map(([x,y])=>{const p=m.transformPoint({x,y});return{x:rect.x+p.x*rect.width/canvas.width,y:rect.y+p.y*rect.height/canvas.height}})
    },points)
    const cdp=await page.context().newCDPSession(page)
    try {
        for(const[i,point]of xy.entries()) {
            await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point]})
            // Chromium 会在 RAF 合并 pointermove；暂停时钟时也必须逐笔推进帧。
            await page.clock.runFor(20)
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    } finally {await cdp.detach()}
    await page.clock.runFor(40)
}
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem(document.title+'@1')))
const shot=(page,name)=>page.screenshot({path:path.join(out,name+'.png')})
async function run(browser,width,version,dir) {
    const context=await browser.newContext({viewport:{width,height:width<=320?568:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})
    try {
        const page=await context.newPage(),errors=[],tag=version+'-'+width
        page.on('pageerror',error=>errors.push(error.message))
        await page.addInitScript(observe)
        await page.clock.install({time:new Date('2026-12-18T15:00:00Z')})
        await page.clock.pauseAt(new Date('2026-12-18T15:00:01Z'))
        await page.goto(pathToFileURL(path.join(dir,'index.html')).href+'#10')
        await page.clock.runFor(100)
        await shot(page,tag+'-home')
        await tap(page,'画出你的选手');await shot(page,tag+'-board')
        await draw(page);await shot(page,tag+'-sketch')
        const points=(await saved(page)).pts
        assert(points.length>30,'真正触控画出完整轮廓')
        await tap(page,'起跑！');assert((await saved(page)).race,'从可见按钮起跑')
        await page.clock.runFor(1400);await shot(page,tag+'-race')
        for(let i=0;i<50 && !(await has(page,'查看上段回执 ›'));i++)await page.clock.runFor(400)
        assert(await has(page,'查看上段回执 ›'),'真实帧结束赛段')
        const collision=(await saved(page)).lastRace
        assert(collision.collisions>0)
        await tap(page,'查看上段回执 ›');await shot(page,tag+'-receipt')
        if(version==='baseline')return{width,version,collision,errors}
        assert.deepEqual(collision.sketch,points)
        assert(await has(page,'碰撞瞬间'))
        await tap(page,'回到画板');await tap(page,'再战一次')
        for(let i=0;i<350;i++) {
            const labels=await page.evaluate(()=>[...r12.labels.keys()])
            if(labels.includes('查看上段回执 ›'))break
            if(labels.some(t=>t.includes('现在跳')))await tap(page,'跳 跃')
            await page.clock.runFor(80)
        }
        assert(await has(page,'查看上段回执 ›'),'按画面提示完成无撞赛段')
        const clean=(await saved(page)).lastRace
        assert.equal(clean.collisions,0)
        assert.deepEqual(clean.sketch,points)
        await tap(page,'查看上段回执 ›');await shot(page,tag+'-clean')
        assert(await has(page,'这一段，没有撞栏'))
        await tap(page,'回到画板')
        // 明示为旧档迁移夹具。必须在游戏初始化前装载，避免旧页 pagehide 用当前档覆盖它。
        const legacy=await saved(page)
        for(const key of ['sketch','time','gates','evidence'])delete legacy.lastRace[key]
        await page.addInitScript(value=>localStorage.setItem('你画的它活了@1',JSON.stringify(value)),legacy)
        await page.reload();await page.clock.runFor(100)
        await tap(page,'查看上段回执 ›');await shot(page,tag+'-legacy-fixture')
        assert(await has(page,'旧回执未记录画稿'))
        assert(await has(page,'本次未记录首撞详情'))
        await tap(page,'回到画板')
        assert.deepEqual((await saved(page)).pts,points,'回执与旧档加载不改画稿')
        assert.deepEqual(errors,[],'无浏览器运行错误')
        return{width,version,collision,clean,legacyFixture:true,errors}
    } finally {await context.close()}
}
;(async()=>{
    const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--allow-file-access-from-files']})
    const records=[]
    try {
        for(const width of (process.env.R12_WIDTHS||'320,390').split(',').map(Number)) {
            const dirs=[['candidate',root]]
            if(process.env.R12_BASELINE_DIR)dirs.push(['baseline',path.resolve(process.env.R12_BASELINE_DIR)])
            for(const[version,dir]of dirs) {
                records.push(await run(browser,width,version,dir))
                fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(records,null,2))
                console.log(version,width,'真实触控与回执通过')
            }
        }
    } finally {await browser.close()}
    console.log(out)
})().catch(error=>{console.error(error);process.exitCode=1})
