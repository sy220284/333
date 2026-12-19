// 真实 Chromium，直接打开随仓库交付的两个本地 HTML；不启动服务，不访问云环境。
// Node 24：cd tests/browser && npm ci --ignore-scripts && npx playwright install --with-deps --only-shell chromium && npm test
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const { widths } = require('./matrix-widths.cjs')

const homeActions = require('../home-actions')
const titles = ['如果那天', '谁偷了我的时间', '全群只有一个正常人', '我死后成了祖宗', '借我一分钟',
    '消失的第13层', '万物有价', '今天轮到你当神', '未来的我正在求救', '你画的它活了']
const small = { width: 320, height: 568 }
const phone = { width: 390, height: 844 }

// 仅旁听原生绘制。标题标记当前帧，按实际绘出的文字找按钮，不调用游戏回调，不改存档。
function observeCanvas() {
    const probe = window.probe = { labels: new Map(), painted: false, privateTask: false }
    const proto = CanvasRenderingContext2D.prototype
    const { fillText, drawImage } = proto
    proto.fillText = function (text, x, y, ...rest) {
        fillText.call(this, text, x, y, ...rest)
        if (!this.canvas.isConnected) return
        if (text === document.title) probe.labels.clear()
        if (String(text).startsWith('秘密任务 · ')) probe.privateTask = true
        const point = this.getTransform().transformPoint({ x, y })
        probe.labels.set(text, [point.x, point.y])
    }
    proto.drawImage = function (source, ...rest) {
        drawImage.call(this, source, ...rest)
        if (this.canvas.isConnected && source instanceof Image && source.naturalWidth && source.naturalHeight &&
            source.src === new URL(window.wx.sceneURL, location.href).href) probe.painted = true
    }
}

async function tap(page, text) {
    for(let attempt=0;attempt<8;attempt++){
        const hit = await page.evaluate(label => {
            const canvas = document.querySelector('canvas'),box=canvas.getBoundingClientRect(),point=probe.labels.get(label)
            if(!point)throw Error('找不到按钮：'+label+'；当前：'+[...probe.labels.keys()].join(' / '))
            const x=box.left+point[0]*box.width/canvas.width,y=box.top+point[1]*box.height/canvas.height
            return {x,y,visible:document.elementFromPoint(x,y)===canvas,landscape:document.body.classList.contains('landscape-play')}
        },text)
        if(hit.visible){await page.touchscreen.tap(hit.x,hit.y);return}
        assert(hit.landscape,'按钮出屏或被遮挡：'+text)
        await page.locator(hit.y<0?'#view-up':'#view-down').tap()
    }
    throw Error('横屏浏览后按钮仍不可达：'+text)
}

async function saved(page) {
    return page.evaluate(() => JSON.parse(localStorage.getItem(document.title + '@1')))
}

async function rotate(page, viewport) {
    const origin = await page.evaluate(() => performance.timeOrigin)
    const landscape = { width: viewport.height, height: viewport.width }
    for (const [size, landscapeMode] of [[landscape, true], [viewport, false]]) {
        await page.setViewportSize(size)
        await page.waitForFunction(({ width, height }) => {
            const canvas=document.querySelector('canvas'),landscape=width>height&&height<=480&&width>=480
            const w=landscape?Math.min(480,width-148):Math.min(width,480),h=landscape?Math.ceil(w*640/360)+8:height
            return canvas.width===w*devicePixelRatio&&canvas.height===h*devicePixelRatio&&probe.labels.has('继续游戏')
        },size)
        assert.equal(await page.evaluate(()=>performance.timeOrigin),origin,'转屏触发重载')
        assert.equal(await page.locator('#landscape-nav').isVisible(),landscapeMode,'横屏才显示独立浏览条')
        if(landscapeMode){
            const metrics=await page.evaluate(()=>{const canvas=document.querySelector('canvas'),box=canvas.getBoundingClientRect(),nav=document.querySelector('#landscape-nav').getBoundingClientRect();return{scale:canvas.getContext('2d').getTransform().a*box.width/canvas.width,right:box.right,left:nav.left,scrollWidth:document.documentElement.scrollWidth,width:innerWidth}})
            assert(metrics.scale>=1,'横屏不再压缩到不可读小画幅')
            assert(metrics.right<=metrics.left,'浏览条不能覆盖画布命中区')
            assert.equal(metrics.scrollWidth,metrics.width,'横屏不能产生横向滚动')
        }
        await tap(page, '继续游戏')
        await tap(page, '菜单')
    }
}

async function checkReturn(page, filter) {
    const selected = page.locator('#' + filter + '[aria-pressed="true"]')
    await page.locator('#' + filter).tap()
    await selected.waitFor()
    const selection = await page.locator('main a:visible').allTextContents()
    const tile = page.locator('main a:visible').last()
    await tile.scrollIntoViewIfNeeded()
    const top = await page.evaluate(() => scrollY)
    await tile.tap()
    await page.waitForFunction(() => probe.labels.has(document.title))
    await page.locator('#back').tap()
    await selected.waitFor()
    assert.equal(await page.locator('nav [aria-pressed=true]').getAttribute('id'), filter, '回大厅时筛选被清空')
    assert.deepEqual(await page.locator('main a:visible').allTextContents(), selection)
    await page.waitForFunction(y => Math.abs(scrollY - y) < 2, top)
}

async function passPhone(page) {
    await tap(page, '同机传递 · 3 至 8 人')
    await tap(page, '8人')
    await tap(page, '开始五轮博弈')
    assert.equal((await saved(page)).state.scores.length, 8)
    await tap(page, '我是 1 号，查看任务')
    // R15 separates the role, task headline and wrapped explanation into a physical ticket.
    // Require the real private role and both task texts, not the retired decorative quote marks.
    await page.waitForFunction(() => {
        const role = (S.state.role || '').slice(0, 3)
        const flavor = taskFlavor[role] || ['大桌专属', (S.state.role || '').split(' · ').pop()]
        const painted = [...probe.labels.keys()].join('')
        return probe.labels.has('秘密任务 · ' + role) && probe.labels.has(flavor[0]) && painted.includes(flavor[1])
    })
    const option = (await saved(page)).state.q[1][0]
    await tap(page, option)
    const after = await saved(page)
    assert.equal(after.state.total, 1)
    assert.equal(after.user, 1)
    assert.equal(after.cover, true)
    await page.reload()
    await page.waitForFunction(() => probe.labels.has('请交给 2 号玩家'))
    assert.equal(await page.evaluate(() => probe.privateTask), false, '交接页泄露任务')
    await tap(page, '我是 2 号，查看任务')
    assert.equal((await saved(page)).state.total, 1, '重进重投或丢票')
    assert.equal((await saved(page)).cover, false)
    await page.waitForFunction(() => probe.privateTask)
}

async function auctionLedger(page) {
    // 只点正式界面，核对前后账项、翻页、跨次重载和回拍台。不注入存档。
    const old = await saved(page)
    for (let n=0;n<2;n++) await tap(page, '放弃这件')
    const before = await saved(page)
    assert.equal(before.i,old.i+2)
    assert.equal(before.ledger.length,2)
    assert.equal(before.ledger[0].before,old.life)
    const entry = await page.evaluate(() => [...probe.labels.keys()].find(t => t.startsWith('上一槌 ›')))
    assert(entry,'第二次落槌后没有账本入口')
    await tap(page,entry)
    await page.waitForFunction(() => probe.labels.has('逐槌账本') && probe.labels.has('上一槌'))
    await tap(page,'上一槌')
    await page.reload()
    await page.waitForFunction(() => probe.labels.has('逐槌账本') && probe.labels.has('下一槌'))
    assert.equal((await saved(page)).ledgerIndex,0)
    await tap(page,'下一槌')
    await tap(page,'回到拍台')
    const after = await saved(page)
    assert.equal(after.life,before.life)
    assert.equal(after.i,before.i)
    assert.deepEqual(after.ledger,before.ledger)
    assert.equal(Boolean(after.ledgerOpen),false)
}

async function draw(page, dive) {
    // 同一笔反向画，验证最终收笔、觉醒、落盘与竞速读取一致。
    const stroke = [[65, 300], [65, 265], [130, 244], [230, 244], [285, 265], [285, 300], [65, 300], [65, 255]]
    const points = await page.evaluate(path => {
        const canvas = document.querySelector('canvas')
        const rect = canvas.getBoundingClientRect()
        const matrix = canvas.getContext('2d').getTransform()
        return path.map(([x, y]) => {
            const p = matrix.transformPoint({ x, y })
            return { x: rect.left + p.x * rect.width / canvas.width, y: rect.top + p.y * rect.height / canvas.height }
        })
    }, dive ? stroke.reverse() : stroke)
    const touch = await page.context().newCDPSession(page)
    try {
        for (const [i, point] of points.entries()) {
            await touch.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [point] })
        }
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } finally {
        await touch.detach()
    }
    await page.waitForFunction(() => [...probe.labels.keys()].some(t => t.startsWith('它叫「')))
    assert(await page.evaluate(() => Number.isFinite(fx.awake)), '没有触发觉醒动画')
    const last = (await saved(page)).pts.at(-1)
    assert(Math.abs(last[1] - stroke.at(-1)[1]) < 3, '收笔坐标未存档')
    const board = await saved(page)
    await page.touchscreen.tap(points[2].x, points[2].y)
    assert.deepEqual((await saved(page)).pts, board.pts, '轻点画板覆盖了完成稿')
    await page.reload()
    await page.waitForFunction(() => probe.labels.has('试跑对照'))
    assert.deepEqual((await saved(page)).pts, board.pts, '误触后重载未恢复原稿')
    await tap(page, '试跑对照')
    assert.equal((await saved(page)).practiceOpen,true)
    await tap(page,'一起试跳')
    await page.waitForFunction(() => [...probe.labels.keys()].some(t=>t.startsWith('原稿 · ') && t.includes('滞空')) &&
        [...probe.labels.keys()].some(t=>t.startsWith('拉高版 · ') && t.includes('落点')))
    await tap(page,'比较拉宽版')
    await tap(page,'一起试跳')
    await page.waitForFunction(() => [...probe.labels.keys()].some(t=>t.startsWith('拉宽版 · ') && t.includes('滞空')))
    await tap(page,'回画板')
    assert.deepEqual(await saved(page),board,'试跑回画板改变了原稿、赛段或者已存成绩')
    await tap(page, '起跑！')
    const race = await saved(page)
    assert.equal(race.race, true)
    assert.equal(race.m.tail, dive ? 'dive' : 'glide')
}

// 从真实选卷入口走到两道旁路题。只按画面文字点击，避免渲染与判题引用不同题库仍通过。
async function sideCases(page, train) {
    await tap(page, '菜单')
    await tap(page, '重新开始')
    await tap(page, '确定重开')
    await tap(page, '旁路录音 · 三卷新案')
    await tap(page, train ? '末班车 · 换乘与接线' : '相片卷 · 底片与交接')
    const { hp } = await saved(page)
    await tap(page, train ? '白桥' : '拾光')
    await tap(page, train ? '454' : '15:30')
    const pair = train ?
        [['哪张换乘单能离站？', '东线 00:18'], ['怎样接通东线的录音机？', '闩→地→电']] :
        [['哪张是事故的原底片？', '乙 · 17'], ['应递出哪只原始信封？', '封号 71 · 完整']]
    for (const [n, [question, answer]] of pair.entries()) {
        assert(await page.evaluate(q => probe.labels.has(q), question), '错题面：' + question)
        await tap(page, '白线')
        await tap(page, '灰线')
        await tap(page, answer)
        const state = await saved(page)
        assert.equal(state.i, n + 3, '答案未推进：' + answer)
        assert.equal(state.hp, hp, '画面正确答案被扣信号：' + answer)
    }
}

async function run(browser, entry, viewport) {
    const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2, offline: true })
    const page = await context.newPage()
    const errors = []
    const tag = entry + ' ' + viewport.width + '×' + viewport.height
    page.setDefaultTimeout(8000)
    page.on('pageerror', e => errors.push(e.stack || e.message))
    page.on('crash', () => errors.push('Chromium 页面崩溃'))
    await page.addInitScript(observeCanvas)
    try {
        await page.goto(pathToFileURL(path.resolve(__dirname, '../..', entry)).href)
        const visible = page.locator('main a:visible')
        assert.equal(await visible.count(), 10)
        await page.setViewportSize({ width: viewport.height, height: viewport.width })
        assert.equal(await page.locator('#landscape-nav').isVisible(), false, '大厅不应显示游戏画面浏览条')
        await page.setViewportSize(viewport)
        assert(await page.locator('#playing').isDisabled(), '空档不应打开空列表')
        await page.locator('#daily').tap()
        assert.equal(await visible.count(), 3)
        await checkReturn(page, 'daily')
        await checkReturn(page, 'all')
        await page.locator('#all').tap()
        assert.equal(await visible.count(), 10)
        for (const [i, title] of titles.entries()) {
            const tile = page.locator('main a[href="#' + (i + 1) + '"]')
            assert((await tile.textContent()).includes(title), '卡片错位：' + title)
            await tile.tap()
            await page.waitForFunction(({name, action}) => document.title === name && probe.painted &&
                probe.labels.has(name) && probe.labels.has(action), {name: title, action: homeActions[title]})
            await tap(page, homeActions[title])
            assert.equal((await saved(page)).active, true, title + ' 未开局')
            await tap(page, '菜单')
            if (i === 0) await rotate(page, viewport)
            await tap(page, '继续游戏')
            if (title === '全群只有一个正常人') await passPhone(page)
            if (title === '万物有价') await auctionLedger(page)
            if (title === '未来的我正在求救') await sideCases(page, viewport.width === small.width)
            if (title === '你画的它活了') await draw(page, viewport.width === small.width)
            await page.reload()
            await page.waitForFunction(name => probe.labels.has(name) && probe.labels.has('菜单'), title)
            assert.equal((await saved(page)).active, true, title + ' 重进未续档')
            if (title === '全群只有一个正常人') {
                assert(await page.evaluate(() => probe.labels.has('请交给 2 号玩家') && !probe.privateTask),
                    '看过私人任务后重载应从首帧就遮屏')
            }
            await page.locator('#back').tap()
            await tile.waitFor()
            if (title === '全群只有一个正常人') {
                await page.locator('#playing').tap()
                assert.equal(await visible.count(), i + 1)
                assert(await tile.isVisible(), '投票续局未收录')
                await checkReturn(page, 'playing')
                await page.locator('#all').tap()
            }
            assert.deepEqual(errors, [])
        }
        console.log(tag + '：大厅筛选与返回、十款触摸开局、插画、菜单与续档；转屏、交棒、逐槌账本、旁路题面与判分、误触保稿、试跑、觉醒和收笔通过')
    } catch (error) {
        console.error(tag, decodeURI(page.url()), ...errors)
        throw error
    } finally {
        await context.close()
    }
}

async function main() {
    // 离线 file:// 验收按入口与尺寸隔离进程；保存、点击、断言和原超时都不变。
    for (const entry of ['index.html', '试玩.html']) {
        for (const viewport of [small, phone].filter(v=>widths().includes(v.width))) {
            const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
            try {
                console.log('Chromium', browser.version(), entry, viewport.width + '×' + viewport.height)
                await run(browser, entry, viewport)
            } finally {
                await browser.close()
            }
        }
    }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
