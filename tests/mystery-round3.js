// 仓库根目录：node tests/mystery-round3.js。走客户端真实触摸、存取档与帧回调。
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const copy = a => JSON.parse(JSON.stringify(a))
function launch(name, seed = 1217) {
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
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 640, pixelRatio: 2}),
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

function elevator() {
    const name = '消失的第13层'
    const daily = launch(name), other = launch(name, 300)
    daily.tap(265,555); other.tap(265,555)
    assert(daily.s.baseMasks, '每天三幅底片，按日期固定')
    assert.deepEqual(copy(daily.s.baseMasks), copy(other.s.baseMasks))
    assert.deepEqual(copy(daily.s.seq), copy(other.s.seq))
    const g = launch(name)
    g.tap(88,554)
    const masks = copy(g.s.baseMasks)
    assert.deepEqual(masks.map(m => m.toString(2).split('1').length-1), [2,3,4])
    const pick = id => g.tap(...g.read('places[' + id + ']').slice(0,2))
    let prev
    for (let i=0; i<12; i++) {
        if (i%4 === 0) {
            assert(g.s.view)
            g.tap(180,550)
            prev = []
        }
        g.advance(1100)
        const ids = [g.s.bad, g.s.second], room = Math.floor(i/4)
        assert.notEqual(ids[0], ids[1])
        assert(!ids.some(id => prev.includes(id)), '不连续盯同一件陈设')
        assert.equal(ids.filter(id => g.read('boldTargets')[room].includes(id)).length, [2,1,1,0][i%4])
        prev = ids
        pick(ids[1]); pick(ids[1]); assert.equal(g.s.i, i)
        g.resume()
        assert.deepEqual(copy(g.s.baseMasks), masks)
        pick(ids[0])
        assert(g.s.review.ok)
        assert(g.s.review.clues.every(s => s.includes('→')))
        g.tap(84,591); assert(g.s.review.baseline)
        g.tap(266,591)
    }
    assert.equal(g.s.end[0],'双重真相')
    // 屏蔽色差，只比较同一帧的几何/文字命令。每件陈设都有非颜色线索；
    // 逆底片的原图等价于标准底片出题，现场则相反。
    const h = launch(name)
    h.tap(180,436)
    delete h.s.baseMasks
    h.resume()
    for (let r=0;r<3;r++) {
        h.s.gallery = r
        h.s.baseMasks = [0,0,0]
        const base = h.trace('room(-1,-1)')
        for (let id=0;id<8;id++) {
            const expr = 'room('+id+',-1)', changed = h.trace(expr)
            assert.notEqual(changed,base,'线索不可只靠色觉：'+r+'/'+id)
            h.s.baseMasks[r] = 1 << id
            assert.equal(h.trace('room(-1,-1)'),changed)
            assert.equal(h.trace(expr),base)
            h.s.baseMasks[r] = 0
        }
    }
    console.log('第13层：每日底片、12 站双异常、存档和 24 处双向非色彩线索通过')
}
elevator()

function future() {
    const name = '未来的我正在求救'
    const g = launch(name)
    g.tap(265,555)
    // 对旧存档从原案卷恢复，不允许重排证词。
    const original = copy(g.s.city.map(q => q.slice(0,9)))
    g.s.city.forEach(q => {q.length = 9})
    g.resume()
    for (let i=0;i<6;i++) {
        const q = g.s.city[i]
        g.tap(291,356); g.tap(291,356)
        assert.equal(g.s.seen, 7)
        g.tap(291,356)
        assert(g.has('推演台'))
        let found = []
        for (let pos=0;pos<3;pos++) {
            g.tap(70+pos*110,165)
            if (pos === 0) {g.resume(); assert(g.has('推演台'))}
            const ways = [1,2,2,1,2,2][i]
            for (let k=0;k<ways;k++) {
                if (k) g.tap(287,238)
                const lines = g.text.filter(s => s.includes(' · 符合') || s.includes(' · 冲突'))
                assert.equal(lines.length, 3)
                if (lines.filter(s => s.includes(' · 冲突')).length === 1) found.push(pos)
            }
        }
        assert.equal(g.s.hp, 3); assert.equal(g.s.hintsUsed, 0)
        assert.equal(found.length,1)
        g.tap(180,587)
        g.tap(180,436 + found[0] * 55)
        assert.equal(g.s.i,i+1)
        assert.equal(g.s.hp,3)
        g.tap(282,597)
        assert.equal(g.text.filter(s => s.includes('假话')).length,1)
        g.tap(180,597)
        assert.deepEqual(copy(q.slice(0,9)), original[i])
    }
    g.tap(180,455); assert.equal(g.s.end[0], '午夜渡口')

    for (const train of [false,true]) {
        const h = launch(name)
        h.tap(train ? 80 : 180, train ? 555 : 436)
        for (let i=0;i<6;i++) {
            h.tap(180,135); h.tap(292,135)
            assert(!h.text.includes('≠'))
            h.tap(291,356)
            assert(h.has('推演台'))
            const values = new Set()
            for (const x of [68,180,290]) {
                h.tap(x,165)
                values.add(h.text.find(s=>s.includes('试算')))
                assert.equal(h.s.i,i)
            }
            assert.equal(values.size,3,'三个假设都应提供对应的核对依据')
            h.tap(180,587)
            const answer = h.read((train?'station':'chapters')+'[S.i][5]')
            h.tap(180,436+h.s.order[i].indexOf(answer)*55)
            assert.equal(h.s.hp,train?3:4)
        }
        assert.equal(h.s.i,6)
    }
    // 每个候选的两种排法都能触达，且任何一轮都只有一个世界满足两真一假。
    const cases = copy(g.read('Array.from({length:256}, (_,i) => lostCity(i))'))
    for (const rounds of cases) rounds.forEach((q,i) => {
        const worlds = q[9]
        assert.equal(new Set(worlds.map(t => t.scene)).size,worlds.length)
        for (let id=0;id<3;id++) {
            assert.equal(worlds.filter(t => t.choice === id).length,[1,2,2,1,2,2][i])
        }
        const valid = worlds.filter(t => t.matches.filter(Boolean).length === 2)
        assert.equal(valid.length,1)
        assert.equal(valid[0].choice,q[5])
    })
    console.log('未来我：旧档六案 30 种假设，按证词推演无损通关；两卷十二题假设核对通过')
}
future()

function town() {
    const name = '谁偷了我的时间'
    for (const winter of [false,true]) {
        const g = launch(name)
        g.tap(180,winter ? 555 : 436)
        g.advance(240000)
        const {food, g:gears} = g.s
        assert(g.has('截查'))
        g.tap(180,562)
        assert.equal(g.s.clue,1); assert.deepEqual(copy(g.s.factIds),[2])
        assert.equal(g.s.pins,1); assert.equal(g.s.food,food)
        assert.equal(g.s.g,gears)
        g.resume()
        g.tap(180,562); assert.equal(g.s.clue,1)
        g.tap(65,117); assert(g.has('锁孔')); assert(!g.has('保管铜钥匙'))
        g.tap(180,578)
        g.advance(20100)
        assert.equal(g.s.pins,2)
        g.tap(180,135); assert.equal(g.s.q,5)
        g.tap(265,562); assert.equal(g.s.q,4)
        assert.equal(g.s.interceptAt,4)
        g.advance(240000)
        assert.equal(g.s.q,8)
        const before = g.s.g
        g.tap(76,562)
        assert.equal(g.s.g,before)
        assert.deepEqual(copy(g.s.factIds),[2,0])
        g.tap(65,117)
        const witness = ['阿穗','阿澈','老温'].findIndex(n => g.has(n+'保管铜钥匙'))
        assert(witness >= 0)
        const cleared = g.has('铜屑') ? (witness+1)%3 : witness
        g.tap(180,395+cleared*55)
        assert(g.has('推理成立'))
        assert.equal(g.s.g, before+1)
        g.resume()
        g.tap(180,395+cleared*55); assert.equal(g.s.g,before+1)
        g.tap(180,578)
        g.advance(240000)
        g.tap(180,562)
        assert(g.s.caseOpen)
        assert.equal(new Set(g.s.factIds).size,3)
        g.tap(180,400+g.s.culprit*55)
        assert(!g.s.caseOpen)
    }
    const t = launch(name)
    t.tap(180,436)
    t.advance(240000)
    t.tap(180,135)
    t.advance(180000)
    assert.equal(t.s.q,8)
    t.tap(180,562)
    t.advance(41000); t.tap(180,562)
    assert.equal(t.s.clue,1,'积压两案也只能截查新案一次')
    t.advance(19100); assert.equal(t.s.q,9)
    t.tap(180,562); assert.equal(t.s.clue,1,'跨季不能补截')
    t.tap(72,562); assert.equal(t.s.clue,2,'旧案仍可用齿轮追查')
    const h = launch(name)
    h.tap(180,436); h.advance(240000)
    h.s.pins=1; h.s.pinAt=h.read('Date.now()')
    h.tap(180,562); assert.equal(h.s.clue,0)
    h.tap(72,562)
    delete h.s.factIds
    h.resume(240000)
    h.tap(180,562)
    assert.deepEqual(copy(h.s.factIds),[0,2],'旧存档从铜钥匙续查')
    h.tap(65,117)
    h.tap(180,395+h.s.culprit*55)
    assert(h.has('推理未成立'))
    assert.equal(h.s.pins,1)
    h.tap(180,578)
    h.tap(265,562)
    assert.equal(h.s.q,7)
    assert(!h.s.verified && !h.s.interceptAt, '回拨回到旧档要撤销新增字段')
    // 对每种钥匙分配和指认，凭公开证物排除。第二条用针时，推理正确返一针。
    for (const reverse of [true,false]) for (let owner=0;owner<3;owner++) {
        for (let culprit=0;culprit<3;culprit++) for (let pick=0;pick<3;pick++) {
            const m = launch(name)
            m.tap(180,436)
            Object.assign(m.s,{culprit,keyOwner:owner,reverse})
            m.advance(240000); m.tap(76,562)
            m.advance(240000); m.tap(180,562)
            m.tap(65,117); m.tap(180,395+pick*55)
            const certain = owner === culprit ? pick !== owner : pick === owner
            assert.equal(m.s.verified.ok, certain)
            assert.equal(m.s.pins, certain ? 2 : 1)
        }
    }
    console.log('时间：双季型拨针截查、冷却、证物顺序、排除推理、延后与旧档回拨通过')
}
town()
