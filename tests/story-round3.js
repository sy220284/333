// 运行：node tests/story-round3.js。加载实际客户端，点击走公开触摸入口，读档重建虚拟机。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const copy = value => JSON.parse(JSON.stringify(value))

function boot(name, seed = 20261217) {
    const source = new vm.Script(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const storage = {}, events = {}, text = []
    const context = new Proxy({
        measureText: s => ({width: String(s).length * 13}),
        fillText: s => text.push(String(s)),
        createLinearGradient: () => ({addColorStop() {}}),
        createRadialGradient: () => ({addColorStop() {}})
    }, {get: (obj, k) => obj[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 640, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => context}),
        getStorageSync: k => storage[k],
        setStorageSync: (k, v) => { storage[k] = v }
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on' + e] = cb => { events[e] = cb }
    let game
    function start() {
        text.length = 0
        const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        game = vm.createContext({wx, requestAnimationFrame() {}, Math: Object.assign(Object.create(Math), {random})})
        source.runInContext(game)
    }
    start()
    return {
        get s() { return vm.runInContext('S', game) },
        has: v => text.some(t => t.includes(v)),
        resume() { events.Hide(); start(); events.Show({}) },
        tap(y, x = 180) {
            text.length = 0
            const [ox, oy, scale] = vm.runInContext('[ox,oy,scale]', game)
            events.TouchStart({touches: [{clientX: ox + x * scale, clientY: oy + y * scale}]})
            events.TouchEnd({})
        }
    }
}

function diary() {
    for (const island of [false,true]) {
        const g = boot('如果那天')
        g.tap(island ? 555 : 439)
        for (let i=0; i<12; i++) {
            if (i === 3) g.tap(535)
            if (i === 9) g.tap(580)
            g.tap(409)
        }
        assert.equal(g.s.end[0], island ? '海峡两封信' : '合订的日记')
        assert(g.s.history.some(v => v.includes('两页赴约')))
    }
    // 每段人生有两次机会，每次的信物由更早的具体选择决定。
    for (const island of [false,true]) for (const send of [3,6]) for (const choice of [0,1]) {
        const g = boot('如果那天')
        g.tap(island ? 555 : 439)
        const source = send === 3 ? 0 : island ? 2 : 1
        const gift = (island ? (send === 3 ? ['旧信封','暗格钥匙'] : ['海图','展签']) :
            (send === 3 ? ['校报小说','寻人启事'] : ['校徽','菜谱']))[choice]
        while (g.s.i < send) g.tap(g.s.i === source && choice ? 465 : 409)
        assert(g.has('寄出' + gift), gift)
        const before = copy(g.s.a)
        g.tap(535); g.resume()
        assert(g.has('撤回' + gift))
        g.tap(535)
        assert.deepEqual(copy(g.s.a), before)
        g.s.a[2] = 1
        g.tap(535)
        assert(!g.s.post && !g.s.letter)
        g.s.a[0] = g.s.a[1] = 12
        g.s.a[2] = 5
        g.tap(535); g.tap(409)
        assert.equal(g.s.letter.source, source)
        assert.equal(g.s.letter.choice, choice)
        assert.equal(g.s.a[2], 3 + (island ? (send === 3 ? [1,5] : [5,1]) : (send === 3 ? [1,1] : [4,0]))[choice])
        while (g.s.i < 9) { if (g.s.i === 5) g.tap(523); g.tap(409) }
        assert(g.has('拆开回信'))
        g.tap(580)
        assert(g.has((send === 3 ? '收信人' : '寄信人') + ' · ' + gift))
        g.tap(580); assert(g.has('拆开回信'))
        g.tap(580); g.tap(523); g.resume()
        assert(g.has((send === 3 ? '寄信人' : '收信人') + ' · ' + gift))
        g.tap(send === 3 ? 409 : 465)
        assert.equal(g.s.letter.joined,true)
        g.tap(409); g.tap(409)
        assert(g.s.end)
        g.tap(545,266); g.tap(558,290)
        assert.equal(g.s.i,9); assert(g.has('拆开回信'))
        assert(!g.s.letter.open && !g.s.letter.joined)
        g.tap(580); g.tap(send === 3 ? 409 : 465)
        assert.equal(g.s.letter.joined,false)
        g.tap(409); g.tap(409)
        g.tap(545,266); g.tap(558,180)
        assert.equal(g.s.i,5)
        assert.equal(!!g.s.letter,send === 3)
    }
}
diary()
console.log('跨页寄物 · 八件信物、交换身份、读档与两处改写通过')
