// R11：从触屏、真实帧和可见账本验收两款结算回执。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, old, seed) {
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
    const math=Object.create(Math)
    if (seed != null) math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
    const context = vm.createContext({wx, Math:math, Date: class extends Date {static now(){return now}}, requestAnimationFrame: f => frame = f})
    const read = s => vm.runInContext(s, context)
    read(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const [ox, oy, scale] = read('[ox,oy,scale]')
    return {
        read,
        get s() { return read('S') },
        get labels() { return labels.slice() },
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
function draw(g) {
    for (let i=0;i<=44;i++) {
        const t=i*Math.PI/22
        g.tap(180-88*Math.cos(t),250+85*Math.sin(t),i?'TouchMove':'TouchStart')
    }
    g.end()
}
function settle(g) {
    for (let n=0;n<1000 && g.s.race;n++) g.tick(20)
    assert.equal(g.s.race, false, '由真实帧完成赛段')
}
function raceStart(guard=false) {
    const g=launch(race,null,42)
    g.tap(180,435); draw(g)
    if(guard){g.tap(281,79);g.tap(180,350);g.tap(180,603)}
    g.tap(85,520)
    assert(g.s.race)
    return g
}
function raceReceipt() {
    const g=raceStart(true)
    for(let n=0;n<200 && !g.s.collisions;n++)g.tick(20)
    assert.equal(g.s.collisions,1)
    assert(!g.s.windGuard)
    assert(g.s.x>=160 && g.s.slow<=.35)
    const resume=launch(race,g.save(),42)
    settle(resume)
    const receipt=resume.s.history[0]
    assert.match(receipt,/第\s*1\s*栏.*160\s*米.*少\s*23/)
    assert.match(receipt,/首撞.*护盾.*未后退/)
    assert.match(receipt,/护盾挡退\s*1\s*次/)
    assert.match(receipt,/同一张画.*起跳提示/)
    assert.doesNotMatch(receipt,/起跳太[早晚]|画错/)
    assert(resume.has('查看上段回执'))
    resume.tap(180,565)
    assert(resume.has('本局记录') && resume.has('160 米'))
    const classic=raceStart(false)
    settle(classic)
    assert.match(classic.s.history[0],/首撞.*后退\s*34\s*米/)
    assert.match(classic.s.history[0],/护盾挡退\s*0\s*次/)
    const legacy=raceStart(true).save()
    delete legacy.raceEvidence
    legacy.history=['保留旧记录']
    const old=launch(race,legacy,42)
    settle(old)
    assert(old.s.history.includes('保留旧记录'))
    assert.match(old.s.history[0],/未记录首撞/)
    assert.doesNotMatch(old.s.history[0],/第 1 栏/)
}
function auctionEnding() {
    const g=launch(auction,null,20)
    g.tap(180,435)
    g.tap(270,205)
    const first=g.read('cur()[0]'), cost=g.s.price+1
    g.tap(270,205)
    g.tap(95,506)
    assert.equal(g.s.wins.length,1)
    for(let i=1;i<10;i++) g.tap(265,506)
    assert.equal(g.s.wins.length,1)
    assert.equal(g.s.ledger.length,10)
    assert.match(g.s.end[1],new RegExp(first))
    assert.match(g.s.end[1],new RegExp('净用 '+(80-g.s.life)+' 年'))
    assert.match(g.s.end[1],/主动放弃\s*9\s*件/)
    assert(!g.s.end[1].includes(g.s.last),'末槌流水不盖住整局结局')
    assert.equal(g.s.ledger[0].paid,cost)
    assert(g.s.history[1].includes(g.s.last),'最后一槌仍在旧版逐槌记录')
    const restored=launch(auction,g.save(),20)
    assert.equal(restored.s.end[1],g.s.end[1])
    assert.equal(restored.s.ledger[9].title,g.s.ledger[9].title)
}
const caseName=process.argv[2]
if(!caseName || caseName==='race')raceReceipt()
if(!caseName || caseName==='auction')auctionEnding()
console.log('R11 craft：首撞、护盾、续档和旧记录；藏品、净寿命取舍与最后一槌账目通过')
