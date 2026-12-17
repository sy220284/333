// 320 宽 touch：原图记忆标签、静态复盘、不泄露异常。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, old) {
    let now = 1800000000000, frame
    const events = {}, labels = [], data = new Map(), strokes = []
    if (old) data.set(name + '@1', JSON.stringify(old))
    const gradient = () => ({addColorStop(){}})
    const ctx = new Proxy({
        createLinearGradient: gradient, createRadialGradient: gradient,
        measureText: s => ({width: String(s).length * 12}), fillText: s => labels.push(String(s))
    }, {get: (obj, k) => obj[k] || ((...args) => strokes.push([k, ...args]))})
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
        roomTrace: () => strokes.slice(strokes.findIndex(v => v[0] === 'roomStart') + 1, strokes.findIndex(v => v[0] === 'roomEnd')),
        get s() { return read('S') },
        has: str => labels.some(v => v.includes(str)),
        tap(x, y, type = 'TouchStart') {
            labels.length = 0
            events[type]({touches: [{clientX: ox + scale*x, clientY: oy + scale*y}]})
        },
        tick(ms = 20) { labels.length = 0; strokes.length = 0; now += ms; frame() },
        end: events.TouchEnd,
        save() { events.Hide(); return JSON.parse(data.get(name + '@1')) }
    }
}

const name = '消失的第13层'
const g = launch(name)
g.tap(180, 438)
assert(g.s.view && !g.s.started)
g.tap(61, 199)
assert(g.has('记住：挂钟横针'), '点表盘或摆锤都可查看该物件的观察重点')
assert(g.s.view && !g.s.started && !g.s.peekUsed, '原图只提示观察重点，不耗回看或开始答题')
g.tap(180, 554)
assert(g.s.started && !g.s.view)
g.tick(1060)
const target = g.s.bad === 0 ? 1 : 0
const [x, y] = g.read('places[' + target + ']')
g.tap(x, y)
assert(g.s.review && !g.s.review.ok)
g.read("const drawRoom = room; room = (...args) => { c.roomStart(); drawRoom(...args); c.roomEnd() }")
g.tap(85, 590)
assert(g.s.review.baseline)
g.tick(80)
assert(g.roomTrace().length > 100)
const before = JSON.stringify(g.roomTrace())
g.tick(633)
assert.equal(JSON.stringify(g.roomTrace()), before, '原图复盘定帧，尘埃、光线和时钟不再动')
g.tap(85, 590)
assert(!g.s.review.baseline)
g.tick(157)
const after = JSON.stringify(g.roomTrace())
g.tick(234)
assert.equal(JSON.stringify(g.roomTrace()), after, '现场复盘也应使用稳定的对照画面')
assert.equal(g.s.i,1)
assert.equal(g.s.hp,2)
console.log('第13层：原图陈设触控提示、两面静帧对照、轻触不扣灯油通过')
