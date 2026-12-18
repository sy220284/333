// R12 巡馆：同种子真实点按，首站误判后对照原图，再走完 12 站。
// 可选 CHROMIUM_PATH、R12_FLOOR_EVIDENCE_DIR；默认不写证据文件。
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const out = process.env.R12_FLOOR_EVIDENCE_DIR
if (out) fs.mkdirSync(out, { recursive: true })
const entry = pathToFileURL(path.resolve(__dirname, '../../index.html')).href + '#6'
const coords = [[61,140],[55,342],[184,202],[182,113],[289,250],[272,369],[162,449],[286,140]]

function observe() {
    let seed = 92154
    Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
    }
    const labels = window.r12FloorLabels = new Map()
    const original = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
        original.call(this, text, x, y, ...rest)
        if (!this.canvas.isConnected) return
        if (text === document.title) labels.clear()
        const point = this.getTransform().transformPoint({ x, y })
        labels.set(String(text), [point.x, point.y])
    }
}
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem(document.title + '@1')))
const shot = (page, name) => out && page.screenshot({ path: path.join(out, name + '.png') })
async function prefix(page, text) {
    await page.waitForFunction(t => [...r12FloorLabels.keys()].some(x => x.startsWith(t)), text)
    return page.evaluate(t => [...r12FloorLabels.keys()].find(x => x.startsWith(t)), text)
}
async function tap(page, target) {
    if (typeof target === 'string') await page.waitForFunction(t => r12FloorLabels.has(t), target)
    const point = await page.evaluate(t => {
        const canvas = document.querySelector('canvas'), r = canvas.getBoundingClientRect()
        const coords = typeof t === 'string' ? r12FloorLabels.get(t) : null
        const v = coords ? { x: coords[0], y: coords[1] } : canvas.getContext('2d').getTransform().transformPoint({ x: t[0], y: t[1] })
        const x = r.x + v.x * r.width / canvas.width, y = r.y + v.y * r.height / canvas.height
        if (document.elementFromPoint(x, y) !== canvas) throw Error('入口被挡或出屏：' + t)
        return { x, y }
    }, target)
    await page.touchscreen.tap(point.x, point.y)
}
async function run(browser, width) {
    const viewport = { width, height: width === 320 ? 568 : 844 }
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2, offline: true })
    try {
        const page = await context.newPage(), errors = []
        page.setDefaultTimeout(12000)
        page.on('pageerror', e => errors.push(String(e)))
        page.on('crash', () => errors.push('Chromium 页面崩溃'))
        await page.addInitScript(observe)
        await page.clock.install()
        await page.goto(entry)
        await prefix(page, '先记住这间展厅'); await page.waitForTimeout(200); await shot(page, `${width}-home`)
        await tap(page, '先记住这间展厅'); await prefix(page, '记住了'); await shot(page, `${width}-baseline`)
        await tap(page, await prefix(page, '记住了')); await page.clock.fastForward(1300); await page.waitForTimeout(40)
        await prefix(page, '一切如常')
        const first = await saved(page)
        assert(first.bad >= 0 && first.bad < coords.length, '首站种子必须有实际可误判的证物')
        await shot(page, `${width}-first`)
        await tap(page, coords[(first.bad + 2) % coords.length]); await prefix(page, '对照原图')
        await shot(page, `${width}-review-scene`); await tap(page, '对照原图'); await prefix(page, '切到现场')
        await shot(page, `${width}-review-baseline`); await tap(page, '进入下一站')
        for (let tries = 0; tries < 30; tries++) {
            let state = await saved(page)
            if (state.end) break
            if (state.view) {
                await tap(page, await prefix(page, '记住了')); await page.clock.fastForward(1250); await page.waitForTimeout(40)
                state = await saved(page)
            }
            if (state.bad === -2) { await page.clock.fastForward(1250); await page.waitForTimeout(40); continue }
            if (state.review) { await tap(page, state.hp && state.i < 12 ? '进入下一站' : '查看结局'); continue }
            await page.clock.fastForward(1100); await page.waitForTimeout(40); state = await saved(page)
            if (state.end) break
            if (state.view || state.bad === -2) continue
            await prefix(page, '一切如常')
            await tap(page, state.bad < 0 ? '一切如常' : coords[state.bad])
            await page.clock.fastForward(1250); await page.waitForTimeout(40)
        }
        const end = await saved(page)
        assert(end.end, '12 站巡馆正常结算')
        assert.equal(end.i, 12); assert.equal(end.correct, 11); assert(end.score >= 1000)
        await page.waitForTimeout(300); await shot(page, `${width}-ending`)
        assert(await page.evaluate(score => r12FloorLabels.has(String(score)), end.score), '完整评分一次显示')
        assert.deepEqual(errors, [])
        return { width, first: first.bad, score: end.score, correct: end.correct, hp: end.hp, history: end.history }
    } finally { await context.close() }
}
;(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
    const records = []
    try {
        for (const width of [320, 390]) {
            const result = await run(browser, width)
            records.push(result)
            console.log(`R12 巡馆 ${width}：真实触控误判→对照→12站，11正确/${result.score}分`)
        }
        if (out) fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(records, null, 2))
    } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
