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
