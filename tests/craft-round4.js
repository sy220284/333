// 回归第四轮两条可选决策。直接加载实际客户端，按 320 宽的触点和帧时钟运行。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, old) {
    let now = 1800000000000, frame
    const events = {}, labels = [], data = new Map()
    if (old) data.set(name + '@1', JSON.stringify(old))
    const gradient = () => ({addColorStop(){}})
    const ctx = new Proxy({
        createLinearGradient: gradient, createRadialGradient: gradient,
        measureText: s => ({width: String(s).length * 12}), fillText: s => labels.push(String(s))
    }, {get: (obj, k) => obj[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 640, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => ctx}), createImage: () => ({}),
        getStorageSync: k => data.get(k), setStorageSync: (k, v) => data.set(k, v)
    }
    for (const k of ['TouchStart', 'TouchMove', 'TouchEnd', 'Hide', 'Show']) wx['on' + k] = fn => events[k] = fn
    const context = vm.createContext({wx, Date: class extends Date {static now(){return now}}, requestAnimationFrame: f => frame = f})
    const read = s => vm.runInContext(s, context)
    read(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const [ox, oy, scale] = read('[ox,oy,scale]')
    return {
        read,
        get s() { return read('S') },
        has: str => labels.some(v => v.includes(str)),
        tap(x, y, type = 'TouchStart') {
            labels.length = 0
            events[type]({touches: [{clientX: ox + scale*x, clientY: oy + scale*y}]})
        },
        tick(ms = 20) { labels.length = 0; now += ms; frame() },
        end: events.TouchEnd,
        save() { events.Hide(); return JSON.parse(data.get(name + '@1')) }
    }
}

const race = '你画的它活了', auction = '万物有价'
function runner() {
    const g = launch(race)
    g.tap(180, 553)
    for (let i = 0; i <= 44; i++) {
        const t = i * Math.PI / 22
        g.tap(180 - 88*Math.cos(t), 250 + 85*Math.sin(t), i ? 'TouchMove' : 'TouchStart')
    }
    g.end()
    g.tap(85, 520)
    assert(g.s.race && g.s.rally)
    return g
}
function clearGates(g, n, ms = 20) {
    for (let i = 0; i < 800 && g.s.race && g.s.passed < n; i++) {
        if (!g.s.h && g.read('hurdle(S.passed) - S.x') < 38) g.tap(179, 530)
        g.tick(ms)
    }
    assert.equal(g.s.passed, n)
}

function wind() {
    const g = runner()
    clearGates(g, 2)
    assert(g.has('借风冲刺'), '过第二栏后出现独立决策')
    assert.equal(g.s.stars, 2)
    const atGate = g.save()
    const boost = launch(race, atGate), hold = launch(race, atGate)
    boost.tap(275, 530)
    boost.tap(275, 530)
    assert.equal(boost.s.double, 2, '冲刺区连点不误触二段跳')
    for (const game of [boost, hold]) for (let j=0;j<48;j++) game.tick()
    assert(boost.s.x > hold.s.x + 15)
    assert.equal(hold.s.windGuard, true)
    assert(!boost.s.windGuard)
    const guarded = launch(race, hold.save())
    for (const game of [guarded, boost]) {
        for (let j=0;j<100 && game.s.passed<3;j++) game.tick()
        assert.equal(game.s.collisions, 1)
        assert.equal(game.s.stars, 2, '受保护也不白拿星')
        assert(!game.s.windGuard)
    }
    assert(guarded.s.x > boost.s.x + 25, '护盾挡下倒退')
    assert(guarded.s.slow < boost.s.slow)
    clearGates(guarded, 4)
    assert(guarded.has('借风冲刺'))
    const old = runner().save()
    for (const key of ['windGuard','windWindow','windDash']) delete old[key]
    const misses = launch(race, old)
    for (let j=0;j<600 && misses.s.passed<2;j++) misses.tick()
    assert.equal(misses.s.collisions, 2)
    assert(!misses.s.windWindow && !misses.s.windGuard)
    const pos = [16, 20, 40, 80].map(ms => {
        const test = launch(race, old)
        test.tap(180, 530)
        for (let j=0;j<320/ms;j++) test.tick(ms)
        return test.s.h
    })
    assert(Math.max(...pos)-Math.min(...pos) < .01, '起跳高度不随刷新率漂移')
    console.log('竞速：顺风抢秒与留盾、连触、失误、读档、帧率一致性通过')
}

function hall(midnight = false) {
    const first = launch(auction)
    first.tap(180, midnight ? 554 : 435)
    const old = first.save()
    old.deck = [0,1,3,2,4,5,6,7,8,9]
    old.rivals = [1,1]
    const g = launch(auction, old)
    g.read('Math.random = () => 0')
    return g
}
function pair() {
    const g = hall()
    g.tap(265, 610)
    assert(g.has('回响约'), '从真实入口查看可签组合')
    g.tap(85, 180)
    assert(g.has('永不熄灭的灵感') && g.has('双收返 6 年'))
    assert.equal(g.s.looks, undefined, '试算不耗探价')
    g.tap(180, 507)
    assert.equal(g.s.pledge, 0, '签第一和第四件')
    assert.equal(g.s.looks, 1)
    assert(!g.s.catalog)
    assert.equal(g.s.price, undefined)
    assert.equal(g.s.buyer, undefined)
    g.tap(180,507)
    g.tap(270,507)
    assert.equal(g.s.i, 0, '签约连触不穿透到底下的落槌或放弃')
    g.tick(350)
    g.tap(270,205)
    g.tap(270,205)
    assert.equal(g.s.bid, g.s.price + 1, '已探价才可一键调到底价')
    assert.equal(g.s.i, 0, '调价不替玩家落槌')
    assert(g.has('若成交余 78 年'))
    g.tap(80,520)
    assert.equal(g.s.life, 78)
    g.tap(265,520)
    g.tap(265,520)
    const next = launch(auction, g.save())
    assert.equal(next.s.pledge, 0)
    assert(next.has('双收返 6 年'))
    assert(next.has('至少加 4 年才有机会') && !next.has('若成交余'), '低于最低估价不展示无法兑现的收益')
    assert.equal(next.s.price, undefined, '估价差不能偷看实价')
    next.tap(265,610)
    next.tap(85,180)
    assert(next.has('第 1 和第 4 件') && next.has('一次久别重逢'), '从约定后件查看原本的搭档')
    next.tap(260,590)
    for (let k=0;k<3;k++) next.tap(307,450)
    assert(next.has('若成交余 59 年'))
    next.tap(80,520)
    assert.equal(next.s.life, 59, '76 - 22 - 1 + 6')
    assert.deepEqual(Array.from(next.s.a), [11,13,4], '补缺先补创造，回响三项各加二')
    assert(next.s.last.includes('回响约'))
    assert.equal(next.s.looks, 2)
    const miss = hall(true)
    miss.tap(265,610); miss.tap(85,180); miss.tap(180,507)
    assert.equal(miss.s.looks, 0, '午夜三次探价签后余二')
    miss.tick(350)
    miss.tap(265,520)
    assert(miss.has('失约'))
    miss.tap(265,610); miss.tap(85,280)
    assert(miss.has('前件失约') && !miss.has('双收返'), '失约后不再宣称奖励可拿')
    miss.tap(260,590)
    miss.tap(265,520)
    assert.equal(miss.s.life, 69, '午夜连放返寿不受签约影响')
    miss.tap(265,520)
    for (let k=0;k<3;k++) miss.tap(307,450)
    miss.tap(85,520)
    assert.equal(miss.s.life, 45, '前件失手不发约金')
    assert(!miss.s.last.includes('双收返'))
    console.log('竞拍：签约与试算、按底价填入、旧档、双收、失约与午夜返寿通过')
}
if (process.argv[2] !== 'auction') wind()
if (process.argv[2] !== 'race') pair()
