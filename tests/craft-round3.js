// 仓库根目录运行 node tests/craft-round3.js。模拟微信入口、触摸、帧时钟和冷启动。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, saved) {
    const disk = new Map(), events = {}, labels = []
    if (saved) disk.set(name + '@1', JSON.stringify(saved))
    let now = 1800000000000, frame
    const gradient = () => ({addColorStop(){}})
    const ctx = new Proxy({
        createLinearGradient: gradient, createRadialGradient: gradient,
        measureText: s => ({width: String(s).length * 12}), fillText: s => labels.push(String(s))
    }, {get: (obj, k) => obj[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 640, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => ctx}), createImage: () => ({}),
        getStorageSync: k => disk.get(k), setStorageSync: (k, v) => disk.set(k, v)
    }
    for (const key of ['TouchStart', 'TouchMove', 'TouchEnd', 'Hide', 'Show']) wx['on' + key] = fn => events[key] = fn
    const context = vm.createContext({wx, Date: class extends Date {static now(){return now}}, requestAnimationFrame: f => frame = f})
    const run = s => vm.runInContext(s, context)
    run(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const [ox, oy, scale] = run('[ox,oy,scale]')
    return {
        run,
        get state(){return run('S')},
        has: s => labels.some(v => v.includes(s)),
        tap(x, y, event = 'TouchStart') {
            labels.length = 0
            events[event]({touches: [{clientX: ox + x * scale, clientY: oy + y * scale}]})
        },
        tick(ms = 20) {labels.length = 0; now += ms; frame()},
        end: () => events.TouchEnd(),
        saved() {events.Hide(); return JSON.parse(disk.get(name + '@1'))}
    }
}

// 同一笔来回两种画法：改变收笔方向，不改变宽高、配速和触地。
const sketch = [[65,300],[65,265],[130,244],[230,244],[285,265],[285,300],[65,300],[65,255]]
function runner(dive, rally = false) {
    const game = launch('你画的它活了')
    game.tap(180, rally ? 554 : 436)
    const stroke = dive ? sketch.slice().reverse() : sketch
    stroke.forEach(([x,y], i) => game.tap(x, y, i ? 'TouchMove' : 'TouchStart'))
    game.end()
    game.tick(50)
    assert(game.has(dive ? '俯冲' : '滑翔'), '画稿上可见尾招')
    game.tap(85, 520)
    assert(game.state.race)
    return game
}
{
    const game = launch('你画的它活了')
    const sparse = game.run('shape(' + JSON.stringify(sketch) + ')')
    const dense = game.run('shape(' + JSON.stringify([...sketch.slice(0,6), [235,300],[180,300],[115,300], ...sketch.slice(6)]) + ')')
    assert.equal(sparse.feet, 5, '一根长底线也应踩满五格')
    assert.equal(dense.feet, sparse.feet)
    assert.equal(dense.speed, sparse.speed)
}
{
    // 宽扁身形普通跳拿不到第一星；滑翔可以救回早跳，俯冲必须等到过栏。
    const lift = runner(false, true), dive = runner(true, true)
    assert.equal(lift.state.m.speed, dive.state.m.speed)
    for (const g of [lift, dive]) {
        g.tap(180, 601)
        assert.equal(g.state.double, 2, '地面误触不扣空中次数')
        while (g.state.x < 90 && g.state.race) g.tick()
        g.tap(180, 530)
        for (let i = 0; i < 17; i++) g.tick()
        g.tap(180, 601)
        g.tap(180, 601)
        assert.equal(g.state.double, 1, '连点不重复消耗')
    }
    const reload = launch('你画的它活了', lift.saved())
    for (const g of [reload, dive]) for (let i = 0; i < 11; i++) g.tick()
    assert(dive.state.x > reload.state.x + 4 && dive.state.h === 0, '压尾抢距离但提前落地')
    assert(reload.state.h >= 35 && reload.state.rally)
    for (const g of [reload, dive]) for (let i = 0; i < 16; i++) g.tick()
    assert.equal(reload.state.passed, 1)
    assert.equal(reload.state.stars, 1)
    assert.equal(reload.state.collisions, 0)
    assert.equal(dive.state.collisions, 1, '栏前贸然俯冲撞栏')
    const old = reload.saved()
    delete old.m.tail
    delete old.glide
    delete old.dive
    const resumed = launch('你画的它活了', old)
    resumed.tick()
    assert(resumed.state.race && resumed.state.x > old.x)
    assert.equal(resumed.state.double, 1)
    assert.equal(resumed.state.stars, 1)
}
console.log('收笔动作：触地采样一致、滑翔救星、俯冲风险、次数与冷启动通过')

function auction(highSeat, midnight = false) {
    const g = launch('万物有价')
    g.tap(180, midnight ? 554 : 436)
    const old = g.saved()
    old.deck = [0,9,6,2,5,1,3,4,7,8]
    old.rivals = highSeat === 0 ? [0,1] : [1,0]
    const live = launch('万物有价', old)
    live.run('Math.random = () => 0')
    return live
}
for (const seat of [0,1]) {
    const g = auction(seat)
    const reaction = seat === 0 ? '让价' : '追价'
    assert.equal(g.state.price, undefined)
    assert.equal(g.state.buyer, undefined, '未探价不能泄露对手')
    g.tap(270, 205)
    assert.equal(g.state.price, 10)
    assert(g.has((seat === 0 ? '顾长风' : '钱多多') + '下轮' + reaction), '探价后提示贴底后果')
    for (let i = 0; i < 4; i++) g.tap(225, 450)
    assert.equal(g.state.bid, 11)
    g.tap(85, 521)
    assert.equal(g.state.life, 71, '底价 11 年、回春返 3 年、入场耗 1 年')
    assert(g.has(reaction))
    const next = launch('万物有价', g.saved())
    next.run('Math.random = () => 0')
    assert.equal(next.run('String(bidRange(cur()))'), seat === 0 ? '7,14' : '13,20')
    assert.equal(next.state.looks, 1)
    next.tap(270, 205)
    assert.equal(next.state.price, seat === 0 ? 7 : 13, '下一拍真实报价随性格改变')
    next.tap(265, 520)
    assert.equal(next.state.cash[seat], 42, '顾余 49−7，钱余 55−13')
    assert.equal(next.state.counterBidder, undefined, '只影响下一槌')
    assert.equal(next.state.life, 70)
}
{
    const avoid = auction(1)
    avoid.tap(270, 205)
    avoid.tap(307, 450)
    assert.equal(avoid.state.bid, 12)
    avoid.tap(85, 521)
    assert.equal(avoid.state.life, 70)
    assert.equal(avoid.run('String(bidRange(cur()))'), '10,17', '多付一年避开追价')
    const tie = auction(1)
    for (let i = 0; i < 3; i++) tie.tap(225, 450)
    tie.tap(85, 521)
    assert.equal(tie.state.wins.length, 0)
    assert.equal(tie.state.counterBidder, undefined)
    assert.equal(tie.state.cash[1], 45)
    assert.equal(tie.state.cash[0], 49)
}
{
    const night = auction(1, true)
    night.tap(270, 205)
    assert.equal(night.state.price, 8)
    for (let i = 0; i < 2; i++) night.tap(225, 450)
    night.tap(85, 521)
    assert.equal(night.state.counterBidder, 1)
    assert.equal(night.state.life, 61)
    night.state.cash[1] = 3
    assert.equal(night.run('offer(cur(),1,7)'), 3, '追价不能透支')
    night.tap(265, 520)
    night.tap(265, 520)
    assert.equal(night.state.life, 62, '午夜两次放弃仍返三年')
}
console.log('贴底截拍：两种次轮报价、加价避追、同价易主、预算上限与午夜返寿通过')
