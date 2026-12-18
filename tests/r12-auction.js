// R12：记忆实物、珍藏触控、真实账目与绘制纯函数验收。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, old, seed) {
    let now = 1800000000000, frame
    const events = {}, labels = [], positions = [], data = new Map()
    if (old) data.set(name + '@1', JSON.stringify(old))
    const gradient = () => ({addColorStop(){}})
    const ctx = new Proxy({
        createLinearGradient: gradient, createRadialGradient: gradient,
        measureText: s => ({width: String(s).length * 12}), fillText: (s,x,y) => { labels.push(String(s)); positions.push({s:String(s),x,y}) }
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
        positions,
        get labels() { return labels.slice() },
        has: str => labels.some(v => v.includes(str)),
        tap(x, y, type = 'TouchStart') {
            labels.length = 0; positions.length = 0
            events[type]({touches: [{clientX: ox + scale*x, clientY: oy + scale*y}]})
        },
        tick(ms = 60) { labels.length = 0; positions.length = 0; now += ms; frame() },
        end: events.TouchEnd,
        save() { events.Hide(); return JSON.parse(data.get(name + '@1')) }
    }
}

const game='万物有价'
const app=launch(game,null,20)
app.tap(180,435)
assert(app.has('珍藏 0'), '拍台有独立的实际珍藏入口')
assert(app.read('buttons.find(b=>b.f===openCollection).h*scale>=44'),'320宽珍藏入口至少44 CSS像素高')
const valuesBefore=app.read('JSON.stringify([S.life,S.a,S.i,S.wins,S.rivals,S.cash,S.looks])')
function tapText(g,text){const p=[...g.positions].reverse().find(p=>p.s.includes(text));assert(p,'missing '+text);g.tap(p.x,p.y)}
tapText(app,'珍藏 0')
assert(app.has('尚未拍下记忆'), '空珍藏不伪造物件')
assert.equal(app.read('JSON.stringify([S.life,S.a,S.i,S.wins,S.rivals,S.cash,S.looks])'),valuesBefore)
tapText(app,'回到拍台')
app.tap(270,205);app.tap(270,205)
const title=app.read('cur()[0]'),cost=app.s.bid
app.tap(95,506)
tapText(app,'珍藏 1')
assert(app.has(title)&&app.has('成交款 '+cost+' 年'),'珍藏物件可查到真实成交代价')
const old=app.save();delete old.ledger
const legacy=launch(game,old,20);legacy.tick(60)
assert(legacy.has('旧局未留成交款'),'旧档无账单不能编造购买价')
assert(!legacy.has('成交款 0 年'),'零元和未知不能混用')
const state=legacy.read('JSON.stringify(S)')
legacy.read('let draws=0; Math.random=()=>{draws++;return .5}; for(let n=0;n<5;n++) render(); for(const q of [...pool,...midnight]) drawMemory(q[0],20,20,280,200)')
assert.equal(legacy.read('draws'),0,'新图形与翻阅不能消费随机数')
assert.equal(legacy.read('JSON.stringify(S)'),state,'绘制不能改变存档')
const specs=app.read('[...pool,...midnight].map(q=>memorySpec(q[0]))')
assert.equal(new Set(specs.map(s=>s.key)).size,50,'所有50件拍品有稳定独立视觉身份')
assert(specs.every(s=>s.kind&&Number.isInteger(s.prop)&&s.prop>=0&&s.accent),'没有空资产占位')
assert.notEqual(app.read("memorySpec('无名画室').key"),app.read("memorySpec('雨天的旧书屋').key"),'同属性拍品不是同一类别牌')
const malformed=JSON.parse(JSON.stringify(old));malformed.ledger=[{i:0,outcome:'成交'}]
const partial=launch(game,malformed,20)
assert(partial.has('旧局未留成交款'),'不完整旧账只显示实际已知信息')
console.log('R12 auction：珍藏实物、真实成交凭据、旧档与纯绘制通过')
