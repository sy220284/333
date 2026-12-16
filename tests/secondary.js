// 运行：在项目根目录 node tests/secondary.js。仅使用本地存储、触摸与时钟替身。
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const names = ['如果那天', '我死后成了祖宗', '今天轮到你当神', '谁偷了我的时间', '未来的我正在求救']
const copy = a => JSON.parse(JSON.stringify(a))

function launch(id, seed = 20261216) {
    const src = fs.readFileSync(names[id] + '/client/game.js', 'utf8')
    const events = {}, storage = {}, texts = []
    let frame, now = 1800000000000, vmState
    const math = Object.assign(Object.create(Math), {
        random: () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    const canvas = new Proxy({
        measureText: s => ({width: String(s).length * 13}),
        fillText: s => texts.push(String(s)),
        createRadialGradient: () => ({addColorStop() {}}),
        createLinearGradient: () => ({addColorStop() {}})
    }, {get: (obj, key) => obj[key] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth: 390, windowHeight: 844, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => canvas}),
        getStorageSync: key => storage[key],
        setStorageSync: (key, value) => { storage[key] = value }
    }
    for (const event of ['TouchStart', 'TouchMove', 'TouchEnd', 'Show', 'Hide']) {
        wx['on' + event] = cb => { events[event] = cb }
    }
    function boot() {
        texts.length = 0
        vmState = {
            wx, Math: math, Date: class extends Date { static now() { return now } },
            requestAnimationFrame: cb => { frame = cb }
        }
        vm.runInNewContext(src, vmState)
    }
    const read = expr => vm.runInContext(expr, vmState)
    boot()
    return {
        read, texts,
        get s() { return read('S') },
        advance(ms) { texts.length = 0; now += ms; frame() },
        resume(ms = 0) { events.Hide(); now += ms; boot(); events.Show({}); this.advance(120) },
        tap(y, x = 180) {
            texts.length = 0
            const {ox, oy, scale} = read('({ox,oy,scale})')
            events.TouchStart({touches: [{clientX: ox + x * scale, clientY: oy + y * scale}]})
        }
    }
}

function diary() {
    for (const island of [false, true]) {
        const g = launch(0)
        g.tap(island ? 555 : 439)
        assert(g.texts.some(s => s.includes('积蓄') && s.includes('亲密') && s.includes('自由')))
        const snapshot = () => copy([g.s.i, g.s.a, g.s.b, g.s.path, g.s.history, g.s.swap, !!g.s.island])
        const saved = {}
        for (let i = 0; i < 12; i++) {
            if (i === 5 || i === 9) { saved[i] = snapshot(); g.tap(521); assert.equal(g.s.swap, i) }
            g.tap(i % 3 ? 408 : 463)
        }
        const album = copy(g.s.album)
        assert(g.s.end)
        g.resume()
        g.tap(545,266)
        g.resume()
        assert(g.texts.some(s => s.includes('第十站')))
        g.tap(556,290)
        assert.deepEqual(snapshot(), saved[9])
        g.tap(521)
        assert.equal(g.s.swap, 9)
        for (let j = 0; j < 3; j++) g.tap(410)
        assert(g.s.end)
        assert(g.s.album.includes(album[0]))
        g.tap(545,266)
        g.tap(556,180)
        assert.deepEqual(snapshot(), saved[5])
        g.tap(463)
        assert.equal(g.s.i, 6)
        assert.notEqual(g.s.swap, 5)
    }
}

function ancestor() {
    for (let job = 0; job < 3; job++) {
        for (const incense of [0, 7]) {
            const g = launch(1)
            g.tap(439)
            g.s.kids[0].t = job
            g.s.f = incense
            g.tap(403)
            assert(g.texts.includes('顺其自然 · ' + ['经商','求学','务农'][job]))
            assert(g.texts.includes('免费'))
            assert.equal(g.texts.filter(s => s.includes('托梦 ·')).length, 2)
            g.tap(508)
            assert.equal(g.s.sel, -1); assert.equal(g.s.f, incense)
            g.tap(403)
            g.tap(568)
            assert.equal(g.s.trade, job)
            assert.equal(g.s.f, incense + 1 + Math.floor(g.s.r / 12))
        }
    }
    const g = launch(1)
    g.tap(439); g.tap(403)
    g.s.f = 0
    g.tap(405)
    assert.equal(g.s.i, 0)
    g.s.f = 6
    g.tap(405)
    assert.equal(g.s.i, 1)
    assert.equal(g.s.f, 5 + Math.floor(g.s.r / 12))
}

function god() {
    const g = launch(2)
    g.tap(439)
    assert(g.texts.some(s => s.includes('通关') && s.includes('守约') && s.includes('知识') && !s.includes('信仰')))
    assert(g.texts.some(s => s.includes('可选') && s.includes('信仰')))
    for (const [kept, know, faith, ending] of [[3,15,0,'双星文明'],[3,55,0,'群星航路'],[3,15,24,'白羽神国'],[3,55,24,'白羽神国'],[2,55,24,'海上遗迹'],[3,14,24,'海上遗迹']]) {
        const one = launch(2)
        one.tap(439)
        Object.assign(one.s,{i:19, promised:0, kept, tribes:[[16,8,know-1,faith],[18,8,0,0]]})
        one.tap(454)
        assert.equal(one.s.end[0],ending)
    }
}

function clock() {
    for (const winter of [false,true]) {
        const g = launch(3)
        g.tap(winter ? 557 : 439)
        g.resume(24 * 60000)
        assert.equal(g.s.q,4)
        assert.equal(g.s.thefts,1)
        assert(!g.s.end)
        g.resume(100 * 60000)
        assert.equal(g.s.q,4)
        g.tap(561,76)
        assert.equal(g.s.clue,1)
        g.advance(59000); assert.equal(g.s.q,4)
        g.advance(1100); assert.equal(g.s.q,5)
        g.resume(30 * 60000)
        assert(g.s.end)
    }
    const g = launch(3)
    g.tap(439)
    g.advance(4 * 60000)
    g.s.g = 0
    g.tap(561,76)
    assert.equal(g.s.clue,0)
    g.tap(135)
    assert.equal(g.s.q,5)
    g.tap(561,245)
    assert.equal(g.s.q,4)
    g.advance(60000)
    assert.equal(g.s.q,4)
    g.tap(135); g.advance(60000)
    assert.equal(g.s.q,6)
    const stale = launch(3)
    stale.tap(439)
    stale.s.time -= 24 * 60000
    stale.tap(135)
    assert.equal(stale.s.q, 4)
    assert.equal(stale.s.pins, 3)
}

// 独立从屏幕文字回解六轮，不能把题库内置的答案当作正确性证据。
function verifyCity(rounds) {
    const [streets, shops, people, items, gates, times] = rounds.map(q => q[4])
    const permutations = list => list.flatMap(a => list.filter(b => b !== a).map(b =>
        [a,b,list.find(c => c !== a && c !== b)]))
    function solve(i, worlds, evaluate, select) {
        const q = rounds[i]
        const valid = worlds.filter(w => q.slice(1,4).filter(line => evaluate(w,line)).length === 2)
        assert.equal(valid.length, 1)
        const answer = select(valid[0])
        assert.equal(answer, q[4][q[5]])
        assert(q[6].endsWith(answer))
        return answer
    }
    const street = solve(0,streets,(s,line) => line.includes(s) !== line.includes('不会'), s => s)
    assert(rounds[1][0].includes(street))
    const shop = solve(1,permutations(streets),(s,line) => {
        const index = shops.findIndex(n => line.startsWith(n))
        return line.includes(s[index]) !== line.includes('不在')
    }, s => shops[s.indexOf(street)])
    assert(rounds[2][8].includes(shop))
    const rank = '一二三'.indexOf(rounds[2][0][2])
    assert(rank >= 0)
    const guide = solve(2,permutations(people),(queue,line) => {
        if (line.includes('不是最早')) return !line.startsWith(queue[0])
        const [a,b] = line.slice(0,-2).split('比')
        return queue.indexOf(a) < queue.indexOf(b)
    }, queue => queue[rank])
    assert(rounds[3][8].includes(guide + '第' + '一二三'[rank]))
    const token = solve(3,items,(s,line) => line.includes('到店') ? line.startsWith(guide) : !line.includes(s), s => s)
    assert(rounds[4][0].includes(token))
    const cycle = rounds[4][8].split(' · ')[1].split('→')
    assert.equal(cycle[3],cycle[0])
    const gate = solve(4,permutations(items),(order,line) => {
        if (line.includes('下一门')) {
            const [a,b] = line.slice(0,-1).split('的下一门是')
            return order[(order.indexOf(a) + 1) % 3] === b
        }
        const [a,b] = line.slice(0,-1).split('不在')
        return order[cycle.indexOf(b)] !== a
    }, order => cycle[order.indexOf(token)])
    assert(rounds[5][0].includes(gate))
    solve(5,permutations(times),(schedule,line) => {
        const when = g => Number(schedule[gates.indexOf(g)].slice(3))
        if (line.includes('比')) {
            const [,a,b,mins] = line.match(/^(.+)比(.+)早(\d+)分。$/)
            return when(b) - when(a) === Number(mins)
        }
        const [,a,rel,m] = line.match(/^(.+)(早|晚)于23:(\d+)。$/)
        return rel === '早' ? when(a) < Number(m) : when(a) > Number(m)
    }, schedule => schedule[gates.indexOf(gate)])
}

function city() {
    const g = launch(4)
    g.tap(554,266)
    const initial = copy(g.s.city)
    const seeds = copy(g.read('Array.from({length:512}, (_,i) => lostCity(i))'))
    seeds.forEach(verifyCity)
    assert(new Set(seeds.map(rounds => rounds.map(q => q[4][q[5]]).join('/'))).size > 200)
    assert.deepEqual(copy(g.read('lostCity(S.citySeed)')),initial)
    assert(initial.every(q => q[7] && q[8]))
    assert(new Set(initial.map(q => q[7])).size >= 4)
    const clone = launch(4); clone.tap(554,266)
    assert.deepEqual(copy(clone.s.city), initial)
    g.tap(436)
    assert.equal(g.s.i,0); assert.equal(g.s.hp,3)
    for (let i = 0; i < 6; i++) {
        g.tap(135,180); g.tap(135,290)
        g.tap(593)
        assert.equal(g.s.hint, initial[i][7])
        g.resume()
        assert.deepEqual(copy(g.s.city),initial)
        g.tap(436 + 55 * g.s.order[i].indexOf(initial[i][5]))
        assert.equal(g.s.i,i+1)
    }
    g.tap(459)
    assert.equal(g.s.end[0],'午夜渡口')
    clone.tap(135,180); clone.tap(135,290)
    clone.tap(436 + 55 * clone.s.order[0].indexOf((initial[0][5] + 1) % 3))
    assert.equal(clone.s.hint, initial[0][7]); assert.equal(clone.s.hp, 2)
    clone.tap(599); assert.equal(clone.s.hp, 1)
    assert(clone.s.hint.endsWith(initial[0][6]))
}

const cases = [diary,ancestor,god,clock,city]
for (const [id, test] of cases.entries()) {
    if (process.argv[2] && !process.argv[2].includes(String(id))) continue
    try { test(); console.log(names[id], '通过') }
    catch (e) { console.error(names[id],e); process.exitCode = 1 }
}
