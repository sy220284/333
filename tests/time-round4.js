// node tests/time-round4.js：窄屏微信触摸、听证、存取档和跨日账目。
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const copy = a => JSON.parse(JSON.stringify(a))
function launch(name, seed = 0) {
    const source = fs.readFileSync(name + '/client/game.js', 'utf8')
    const event = {}, disk = {}, text = [], draw = []
    let frame, now = 1800000000000, context, tracing = false
    const math = Object.assign(Object.create(Math), {
        random: () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    const grad = () => ({addColorStop() {}})
    const canvas = new Proxy({
        measureText: s => ({width: String(s).length * 14}),
        fillText(s, x, y) { text.push(String(s)); if (tracing) draw.push([s,x,y]) },
        arc(...args) {
            assert(Number.isFinite(args[2]) && args[2] >= 0, '圆弧半径异常')
            if (tracing) draw.push(['arc', ...args])
        },
        createRadialGradient: grad, createLinearGradient: grad
    }, {get: (obj, k) => obj[k] || ((...args) => { if (tracing) draw.push([k, ...args]) })})
    const wx = {
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 568, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => canvas}),
        getStorageSync: key => disk[key], setStorageSync: (key, value) => { disk[key] = value }
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on' + e] = f => {event[e] = f}
    function boot() {
        context = vm.createContext({wx, Math: math, Date: class extends Date { static now(){return now} },
            requestAnimationFrame: f => {frame = f}})
        vm.runInContext(source, context)
    }
    const read = expr => vm.runInContext(expr, context)
    boot()
    return {
        read, get s() {return read('S')}, text, has: str => text.some(line => line.includes(str)),
        trace(expr) {
            draw.length = 0; tracing = true
            try { read(expr); return JSON.stringify(draw) } finally { tracing = false }
        },
        advance(dt) { text.length = 0; now += dt; frame() },
        resume(dt = 0) { event.Hide(); now += dt; boot(); event.Show({}); this.advance(120) },
        tap(x,y) {
            text.length = 0
            const {ox,oy,scale} = read('({ox,oy,scale})')
            event.TouchStart({touches:[{clientX:ox+x*scale, clientY:oy+y*scale}]})
        }
    }
}

for (const winter of [false,true]) for (let culprit=0;culprit<3;culprit++) {
    const game=launch('谁偷了我的时间')
    game.tap(180,winter?555:436)
    // 固定三个合法嫌疑人覆盖三个指认按钮；从首页真实推进三次失窃。
    game.s.culprit=culprit
    for (let i=0;i<3;i++) {game.advance(240000);game.tap(76,562)}
    assert(game.s.caseOpen && game.s.clue===3)
    const keyBefore=game.s.g,buildBefore=copy(game.s.b)
    const wrong=(culprit+1)%3, food=game.s.food
    game.tap(180,400+wrong*55)
    assert.equal(game.s.food,Math.max(0,food-2))
    game.tap(180,400+wrong*55)
    assert.equal(game.s.food,Math.max(0,food-2),'重复点错人只扣一次')
    const previous=game.s.food
    game.tap(180,400+culprit*55)
    assert(game.s.caseReceipt && !game.s.caseOpen)
    assert(game.has('结案') && game.has('归还 6 粮'))
    for (let i=0;i<3;i++) game.tap(180,400+i*55)
    assert.equal(game.s.g,keyBefore)
    assert.deepEqual(copy(game.s.b),buildBefore)
    assert.equal(game.s.food,previous+6)
    assert.equal(game.s.history.filter(s=>s.includes('归还 6 粮')).length,1)
    game.resume(86400000)
    assert(game.s.caseReceipt && game.has('结案'))
    assert.equal(game.s.q,12)
    game.tap(180,312)
    game.tap(180,312)
    assert(!game.s.caseReceipt && !game.s.caseOpen)
    assert.equal(game.s.q,12)
    assert.equal(game.s.food,previous+6)
    game.advance(60000)
    assert.equal(game.s.q,13,'离开回执后计时恢复')
}
console.log('通过：三名嫌疑人 × 双季型，误判、复点、结案续档与定时恢复')
