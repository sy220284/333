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
assert(diary.line('翻开第一篇日记'))

const family = launch('我死后成了祖宗',0)
family.tap(438)
assert(family.line('翻开家传'))
family.tap(402)
const name=family.s.kids[family.s.sel].name
family.tap(568)
assert.equal(family.s.i,1)
assert.equal(family.s.lineage[0].name,name)
assert(family.line(name),'代际交接显示实际继承者')
const inherited=copy(family.s)
family.resume()
assert.deepEqual(copy(family.s),inherited)
assert(family.line(name),'读档保留实际前代')
assert(family.line('第2代 · 待选继承人'))
family.tap(223,296) // 新的可见家传入口
assert(family.line('第1代 · '+name))
assert(family.line('这一代的家计'))
assert(family.line('这一代留下什么'))
assert.deepEqual(copy(family.s),inherited,'翻阅真实记录不改家计')
family.tap(592) // 返回家议
family.tap(457) // 点第二位实际候选，仍可选择托梦或顺志
assert.equal(family.s.sel,1)
assert(family.line('传给 '+family.s.kids[1].name))
assert(family.line('托梦 ·'))
assert(family.line('顺其自然 ·'))

const god=launch('今天轮到你当神')
god.tap(438)
assert(god.line('芦汀湿地') && god.line('燧原台地'))
Object.assign(god.s,{i:5,council:true})
god.resume()
god.tap(460) // 梯田
assert(god.line('梯田落成'))
const prior=copy(god.s)
god.resume()
assert.deepEqual(copy(god.s),prior)
assert(god.line('梯田落成'))
god.tap(291,263)
assert.equal(god.s.k,1)
assert(god.line('施法东岸'))
Object.assign(god.s,{i:19,kept:3,rites:[0,1,2],tribes:[[18,10,10,1],[17,11,10,1]]})
god.resume(); god.tap(459)
assert.equal(god.s.end[0],'两岸长青')
const finish=copy(god.s)
god.paint('result')
assert(god.line('西岸林') && god.line('东岸林'),'结局图复用实际两岸资源')
assert.deepEqual(copy(god.s),finish)
console.log('叙事三款 · 舞台称谓、事件凭证、读档不写状态和旧结局通过')
