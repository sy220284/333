// node tests/story-round4.js · 模拟 320px 微信入口，解析画布上给玩家看的结果，再点按核对。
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

function diary() {
    for (const island of [false,true]) for (const side of [0,1]) for (const pick of [0,1]) {
        const g = launch('如果那天')
        g.tap(island?555:439)
        for (let i=0;i<12;i++) {
            const k = i === 0 ? side : pick
            if (i===3) {g.tap(533);g.resume()}
            if (i===5 || i===9) g.tap(524)
            if (i===9) g.tap(575)
            const y = k ? 468 : 413
            const preview = ['我：','另：'].map(key => g.line(key,y))
            const before = copy([g.s.a,g.s.b])
            assert(preview.every(Boolean),'两条路都应给出净变化')
            g.tap(y)
            for (const [idx,after] of [g.s.a,g.s.b].entries()) {
                const delta = ['蓄','亲','自'].map((n,d)=>{
                    const v = after[d]-before[idx][d]
                    return v ? n + (v>0?'+':'') + v : ''
                }).filter(Boolean).join(' ') || '不变'
                assert.equal(preview[idx].slice(2),delta)
            }
            if (i===3) {
                const phrase = island ? (side ? ['码头','暗格'] : ['笔迹','岛报']) : (side ? ['快门','简历'] : ['母亲','校样'])
                assert(g.line(phrase[pick]))
                g.resume()
                assert(g.line(phrase[pick]),'重建后应保留上一页具体后果')
            }
        }
        assert(g.s.end && g.s.history.some(s=>s.includes('另一页：')))
    }
    // 无临时文案的旧档：余额不足时，欠款和亲密不足都会扣自由。
    const old=launch('如果那天')
    old.tap(439)
    Object.assign(old.s,{i:1,a:[0,1,2],path:[0]})
    old.resume()
    assert(old.line('校报叠好'))
    assert.equal(old.line('我：',413),'我：自+1')
    old.tap(413)
    assert.deepEqual(copy(old.s.a),[0,1,3])
}
diary()
console.log('日记 · 双页净变化、两篇回响、寄信换页与旧档通过')

function lineage() {
    const result = (s) => '产'+s.g+' 丁'+s.p+' 望'+s.r+' 香'+s.f
    let yes = 0, no = 0
    for (let seed=0; seed<48; seed++) {
        const g = launch('我死后成了祖宗',seed)
        g.tap(439)
        const s = g.s, k = s.kids[0]
        k.skill = seed % 6
        k.t = seed % 3
        Object.assign(s,{i:6,w:seed%4,legacy:seed%3+1,ally:seed%3,trade:0,chain:3,
            g:17,p:6,r:8,f:4,work:{job:0,name:'河港商号'},books:seed%2?[Math.floor(k.skill/2)]:[],
            mentor:{name:'上一代',skill:k.skill^1},wishes:[{job:k.t,name:'旧愿',due:6}]})
        g.resume()
        const natural = g.line(' 丁',402)
        g.tap(402)
        const roll = g.seed, before = copy(g.s)
        g.redraw();g.redraw()
        assert.equal(g.seed,roll,'预览不可偷掷听劝骰')
        assert.deepEqual(copy(g.s),before,'预览不可先兑现投资、合著或心愿')
        const free = seed%4===0
        const y = free ? 568 : seed%2 ? 402 : 457
        const accepted = g.line(free?'顺志后':'听劝后',y)
        const refused = g.line('没听劝')
        assert(accepted && refused && natural,'选人、听劝与拒绝三处应有明账')
        g.tap(y)
        const followedOwnWish = g.s.trade === k.t
        if (free) {
            assert(natural.includes('产'+g.s.g+' 丁'+g.s.p))
            assert.equal(g.s.halls[k.t],'旧愿')
        } else if (followedOwnWish) no++
        else yes++
        const shown = !free && followedOwnWish ? refused : accepted
        assert(shown.includes(result(g.s)),shown+' 应匹配 '+result(g.s))
    }
    assert(yes && no)
    const g = launch('我死后成了祖宗')
    g.tap(439)
    Object.assign(g.s,{g:1,p:2,w:1,f:0,sel:0})
    g.s.kids[0]={name:'沈长川',t:1} // 旧档没有手艺
    g.resume()
    assert(g.line('失宅',568) && g.line('香火不足',402))
    g.tap(402)
    assert.equal(g.s.i,0)
    g.tap(568)
    assert.equal(g.s.end[0],'旧宅易主')
}
lineage()
console.log('祖宗 · 顺志、听劝和拒绝逐项对账，失宅预警、旧档与预览无副作用通过')

