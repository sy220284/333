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
        game = vm.createContext({wx, requestAnimationFrame() {}, Date: class extends Date { static now() { return 20001 * 86400000 } }, Math: Object.assign(Object.create(Math), {random})})
        source.runInContext(game)
    }
    start()
    return {
        get s() { return vm.runInContext('S', game) },
        line: v => text.find(t => t.includes(v)),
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

function family() {
    function divert(seed, vocation = 1) {
        const g = boot('我死后成了祖宗', seed)
        g.tap(438)
        g.s.f = 7; g.s.g = 50; g.s.w = 0
        g.s.kids[0].t = vocation
        const name = g.s.kids[0].name
        g.tap(402); g.tap(405)
        return {g,name}
    }
    const refused = divert(1).g
    assert.equal(refused.s.trade,1)
    assert(!refused.s.wishes?.length)
    for (const fulfil of [true,false]) {
        const {g,name} = divert(0)
        assert.equal(g.s.trade,0)
        assert(g.has(name + '盼求学'))
        assert.deepEqual(copy(g.s.wishes), [{name,job:1,due:2}])
        g.resume()
        assert(!g.s.kids.some(k => k.t === 1))
        g.tap(402); g.tap(568); g.tap(535) // 第二代守业、出租
        assert.equal(g.s.i,2)
        const child = g.s.kids.findIndex(k => (k.t === 1) === fulfil)
        assert(child >= 0)
        g.tap(402 + child * 55)
        if (fulfil) assert(g.has('立义塾'))
        g.tap(568); g.resume()
        assert.equal(g.s.wishes.length,0)
        if (fulfil) {
            assert.equal(g.s.halls[1],name)
            assert(g.s.history.some(v => v.includes(name) && v.includes('义塾')))
        } else {
            assert(!g.s.halls?.[1])
            assert(g.s.history.some(v => v.includes(name) && v.includes('未竟')))
        }
    }
    // 托梦改行、听劝、后人顺志；产业之助须在对应行业/灾年触发，结亲可放大。
    for (const id of [0,1,2]) for (const ally of [-1,id]) {
        const {g,name} = divert(2,id)
        assert.notEqual(g.s.trade,id)
        g.s.kids[0].t = id; g.s.w = 0
        g.tap(402); g.tap(568); g.tap(535)
        assert.equal(g.s.halls[id],name)
        g.resume()
        const k = g.s.kids[0]
        k.t = [1,2,0][id]; k.skill = null
        g.s.ally = ally
        g.s.w = id === 2 ? 1 : 2
        const {g:money,r,p} = g.s
        g.tap(402); g.tap(568)
        if (id === 0) assert.equal(g.s.g, money - 3 - Math.ceil(p / 4) + (ally === id ? 6 : 4))
        if (id === 1) assert.equal(g.s.r, r + 2 + (ally === id ? 5 : 3))
        if (id === 2) assert.equal(g.s.p, p + 1 - 3 + (ally === id ? 3 : 2))
    }
}
// 公开入口跑满十二代，无直接改数值：优先圆愿，其余代尝试改行。
function fullLineage(seed) {
    const g = boot('我死后成了祖宗',seed)
    g.tap(438)
    for (let i=0; i<12 && !g.s.end; i++) {
        if (g.s.offer) g.tap(535)
        if (g.s.decree) { g.tap(402); g.tap(402) }
        const s = g.s
        let child = s.kids.findIndex(k => s.wishes?.some(w => w.job === k.t))
        const divert = child < 0 && s.f >= 2 && s.kids.some(k => !s.halls?.[k.t])
        if (divert) child = s.kids.findIndex(k => !s.halls?.[k.t])
        if (child < 0) child = s.kids.findIndex(k => k.t === 0)
        child = Math.max(0,child)
        g.tap(402 + child * 55)
        g.tap(divert ? (s.kids[child].t === 0 ? 457 : 402) : 568)
    }
    return g.s.end?.[0]
}
family()
assert.equal(fullLineage(0),'三堂同春')
console.log('祖宗 · 听劝与拒绝、圆愿或过期、三业和姻亲联动通过')

function ageOfGods() {
    function launch() {
        const g = boot('今天轮到你当神')
        g.tap(439)
        return g
    }
    for (const seed of [20007,20013,20019]) {
        const g = launch()
        g.s.seed = seed; g.s.i = 2
        g.s.tribes = [[99,15,10,4],[45,1,10,4]]
        g.tap(462)
        assert(g.s.tribes.every(t => t[0] <= 99 && t[1] >= 0 && t[1] <= 15))
    }
    const g = launch()
    g.tap(615); assert(!g.s.pledge)
    g.s.i = 3; g.s.promised = 2
    g.tap(460)
    assert.equal(g.s.seals,1)
    g.tap(615); assert(g.has('取消联祷'))
    g.tap(615); assert(!g.s.pledge); assert.equal(g.s.seals,1)
    g.tap(615); g.resume(); assert(g.has('取消联祷'))
    g.tap(515); assert.equal(g.s.seals,0)
    assert(g.s.council)
    g.tap(520); assert.equal(g.s.seals,1) // 渡口启用另得一印
    g.tap(615); assert(!g.s.pledge)
    g.resume(); g.tap(460)
    assert.equal(g.s.seals,1)
    assert.deepEqual(copy(g.s.rites),[1])
    for (const action of [0,1,2]) {
        const ritual = launch(), ordinary = launch()
        for (const game of [ritual,ordinary]) {
            game.s.i = 6; game.s.seed = 20001; game.s.seals = 2
            const woods = [4,9,6][action]
            game.s.tribes = [[21,woods,10,5],[21,woods,10,5]]
            game.s.promised = 2
            game.tap(144,80)
            if (game === ritual) game.tap(615)
            game.tap(460 + action * 55)
            game.resume()
            game.tap(144,260); game.tap(570)
        }
        assert.equal(ritual.s.seals,2) // 用掉一印，守约回一印
        assert.equal(ordinary.s.seals,2)
        const delta = [[4,0,-2],[-2,4,0],[0,-2,4]][action]
        for (const side of [0,1]) {
            const a = ritual.s.tribes[side], b = ordinary.s.tribes[side]
            assert.deepEqual(copy(a.slice(1).map((v,i) => v - b[i+1])),delta)
        }
        assert.deepEqual(copy(ritual.s.rites),[action])
        assert(!ritual.s.ritual && !ritual.s.pledge)
    }
    const old = launch()
    Object.assign(old.s,{i:19, kept:3, seals:2, tribes:[[16,7,14,0],[16,7,4,0]]})
    old.tap(615); assert(!old.s.pledge)
    old.tap(460); assert.equal(old.s.end[0],'双星文明')
}
ageOfGods()
console.log('当神 · 灾后上限、盟印与渡口、跨世纪联祷和旧档通关通过')

// 只读界面上的两步祈愿；三种联祷均完成且守住林地。
function greenRoute() {
    const g = boot('今天轮到你当神')
    g.tap(439)
    for (let turn=0; turn<20; turn++) {
        if (g.s.council) g.tap(turn === 10 ? 516 : 460)
        const prayer = g.line('祈愿剩')
        const next = [...prayer.matchAll(/(✓?)([东西])岸([雨火鸭])/g)].find(v => !v[1])
        const side = next ? Number(next[2] === '东') : turn%2
        const missing = [1,2,0].find(j => !g.s.rites?.includes(j))
        const action = next ? '雨火鸭'.indexOf(next[3]) :
            g.s.seals && !g.s.ritual && missing != null ? missing : turn < 13 ? 1 : 0
        g.tap(143,side ? 260 : 80)
        if (g.has('联祷 · 用 1 印') && !g.s.rites?.includes(action)) g.tap(615)
        g.tap(460 + 55 * action)
    }
    assert.equal(g.s.kept,5)
    assert.equal(g.s.end[0],'两岸长青')
}
greenRoute()
console.log('当神 · 按屏幕祈愿完成二十世纪，达成两岸长青')
