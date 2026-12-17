// node tests/art-story-round5.js · 模拟 320px 微信入口，解析画布上给玩家看的结果，再点按核对。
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
        paint(part){ rows.length=0;read("paintGameArt('"+part+"',{x:0,y:57,w:360,h:190})") },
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

const diary = launch('如果那天')
diary.tap(439)
assert(diary.line('日记页'))
for (let i=0;i<12;i++) {
    if (i===3) {diary.tap(534); assert(diary.line('待寄',225))}
    if (i===5) {diary.tap(525); assert(diary.line('交换日记',226))}
    if (i===9) {diary.tap(579); assert(diary.line('拆封',224))}
    diary.tap(411)
}
assert(diary.s.end)
diary.paint("result")
assert(diary.line('卷末留存',220) || diary.line('两页合订',220))
const end = copy(diary.s.end)
diary.resume()
assert.deepEqual(copy(diary.s.end),end)
diary.paint("result")
assert(diary.line('卷末留存') || diary.line('两页合订'))
diary.tap(545,266)
assert(diary.line('开始游戏'))

const family = launch('我死后成了祖宗',0)
family.tap(438)
assert(family.line('沈氏 · 十二代名录'))
family.tap(402)
const name=family.s.kids[family.s.sel].name
family.tap(568)
assert.equal(family.s.i,1)
assert(family.line(name,121),'代际名录记录实际继承者')
family.resume()
assert(family.line(name,121),'复读后从旧格式履历恢复祖先名讳')
assert(family.line('上代 ·'))
family.tap(457)
assert(family.line('入梦 ·'))
