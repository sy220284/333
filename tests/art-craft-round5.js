// 两款视觉表达回归：真实 320px 触点，不改变力学或竞拍结算。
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

const auction = '万物有价', race = '你画的它活了'
function auctionStage() {
    const g = launch(auction)
    g.tap(180, 440)
    assert(g.has('本场出价') && g.has('对手估价'), '竞拍的报价和公开估值使用独立位置')
    g.tap(269, 203)
    assert(g.has('本件底价'), '探价实际显示，不靠吊牌抢镜')
    g.tap(269, 203)
    assert.equal(g.s.bid, g.s.price + 1, '一键填价仍不成交')
    g.read('let consumed = 0; Math.random = () => { consumed++; return .5 }')
    g.tap(84, 520)
    assert(g.has('上一槌'), '当前拍品不被上一槌成交印记覆盖')
    assert.equal(g.s.i, 1)
    assert.equal(g.read('consumed'), 52, '新结算画面不改变下一轮报价的随机抽样顺序')
}
function trackStage() {
    const g = launch(race)
    g.tap(180, 439)
    assert(g.has('选手手帐'), '纸本是手绘体验界面，保留原有画笔动作')
    for (let i = 0; i <= 40; i++) {
        let t=i*Math.PI/20
        g.tap(180 - 87*Math.cos(t), 252 + 83*Math.sin(t), i ? 'TouchMove' : 'TouchStart')
    }
    g.end()
    g.tap(85,520)
    g.tick(42)
    assert(g.has('你的怪兽') && g.has('对手'), '竞速刻度用文字与颜色双重区分真实双方')
    let prior = g.s.time
    g.tap(180,531)
    g.tick(140)
    assert(g.s.h > 10 && g.s.time > prior)
}
if(process.argv[2]!=='race') auctionStage()
if(process.argv[2]!=='auction') trackStage()
console.log('美术提示：竞拍报价/探价/回执、手帐/两条竞速刻度及实际操作通过')
