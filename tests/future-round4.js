// node tests/future-round4.js · 模拟 320px 微信入口，解析画布上给玩家看的结果，再点按核对。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const copy = x => JSON.parse(JSON.stringify(x))

function launch(name, seed = 123) {
    const source = new vm.Script(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const storage = {}, events = {}, rows = []
    const ctx = new Proxy({
        measureText: s => ({width: String(s).length * 12}),
        fillText: (s,x,y) => rows.push({s:String(s),x,y}),
        createLinearGradient: () => ({addColorStop() {}}),
        createRadialGradient: () => ({addColorStop() {}})
    }, {get:(o,k) => o[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth:320,windowHeight:568,pixelRatio:2}),
        createCanvas: () => ({getContext: () => ctx}),
        getStorageSync: k => storage[k],
        setStorageSync: (k,v) => { storage[k] = v }
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on'+e] = cb => { events[e]=cb }
    const random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    let game,frame,now = 20001*86400000
    const read = code => vm.runInContext(code,game)
    function boot() {
        rows.length = 0
        game = vm.createContext({wx, requestAnimationFrame:f=>{frame=f}, Date: class extends Date {static now(){return now}},
            Math:Object.assign(Object.create(Math),{random})})
        source.runInContext(game)
    }
    boot()
    return {
        get s(){return read('S')},
        get seed(){return seed},
        line: (part,y) => rows.find(r=>r.s.includes(part) && (y==null || Math.abs(r.y-y)<=22))?.s,
        redraw(){rows.length=0; now+=2200; frame()},
        resume(){events.Hide();boot();events.Show({});this.redraw()},
        tap(y,x=180){
            rows.length=0
            const [ox,oy,scale] = read('[ox,oy,scale]')
            events.TouchStart({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]})
            events.TouchEnd({})
        }
    }
}

for (const start of [[439,180],[555,80],[555,267]]) {
    const g=launch('未来的我正在求救')
    g.tap(...start)
    const hp=g.s.hp, seen=g.s.seen
    assert.equal(seen,1)
    assert(g.line('未读'))
    g.tap(287,292)
    assert.equal(g.s.k,2,'点击灰线的摘要卡即可选中')
    assert.equal(g.s.seen,5)
    assert(g.line('灰线 · 正读'))
    g.resume()
    assert.equal(g.s.k,2)
    assert(g.line('灰线 · 正读'),'重进仍保留正读证词')
    g.tap(304,182)
    assert.equal(g.s.k,1,'整张证词卡与顶部标签使用同一切线状态')
    assert.equal(g.s.seen,7)
    assert(g.line('灰线 · 已读'))
    g.tap(287,292)
    g.tap(356,291)
    assert(g.s.lab.open)
    assert(g.line('推演台'))
    assert.equal(g.s.hp,hp)
    assert.equal(g.s.i,0)
}
const old=launch('未来的我正在求救')
old.tap(439)
old.tap(445) // 标准局允许未接齐直接尝试，保留既有契约
assert(old.s.i===1 || old.s.hp===3)
console.log('未来我 · 三模式摘要卡可点击、已读与选中可续档、推演与原作答契约保持')
