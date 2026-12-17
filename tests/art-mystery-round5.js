// 运行：node tests/art-mystery-round5.js。仅加载各自 client，320px 触摸，带可重复的画笔与时钟。
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
function client(name) {
    let now = 1800000000000, seed = 1217, frame, trace
    const events = {}, text = [], store = {}
    const grad = () => ({addColorStop() {}})
    const ctx = new Proxy({
        createLinearGradient:grad, createRadialGradient:grad,
        measureText: s => ({width:String(s).length * 13}),
        fillText: s => {text.push(String(s)); trace?.push(['label', String(s)])}
    }, {get:(a,k) => a[k] || ((...args) => trace?.push([k,...args]))})
    const wx = {
        getWindowInfo: () => ({windowWidth:320,windowHeight:568,pixelRatio:2}),
        createCanvas: () => ({getContext:()=>ctx}),
        getStorageSync:k=>store[k], setStorageSync:(k,v)=>{store[k]=v}
    }
    for (const k of ['TouchStart','TouchEnd','TouchMove','Show','Hide']) wx['on'+k]=f=>{events[k]=f}
    const g = vm.createContext({wx, requestAnimationFrame: f=>{frame=f},
        Date:class extends Date {static now(){return now}},
        Math:Object.assign(Object.create(Math),{random:()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})})
    const read = expr => vm.runInContext(expr,g)
    read(fs.readFileSync(name+'/client/game.js','utf8'))
    const [ox,oy,scale]=read('[ox,oy,scale]')
    return {
        read, get s() {return read('S')},
        has: str=>text.some(s=>s.includes(str)),
        trace(expr) {
            const state=JSON.stringify(read('S')), last=seed
            trace=[]
            read(expr)
            assert.equal(seed,last,'绘制消耗了玩法随机数')
            assert.equal(JSON.stringify(read('S')),state,'绘制改写游戏状态')
            const result=JSON.stringify(trace)
            trace=null
            return result
        },
        tick(dt) {text.length=0;now+=dt;frame()},
        tap(x,y) {
            text.length=0
            events.TouchStart({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]})
            events.TouchEnd({})
        }
    }
}

{
    const g=client('消失的第13层')
    g.tap(180,436)
    assert(g.has('底片') && g.has('原始房间'))
    g.tap(180,551)
    const stamp=g.trace('liftOverlay()')
    g.tap(61,140)
    assert.equal(g.s.i,0)
    g.s.bad=7
    assert.equal(g.trace('liftOverlay()'),stamp,'门板不能提示答案')
    g.tick(1040)
    assert(g.has('现场'))
    for (let gallery=0;gallery<3;gallery++) {
        g.s.gallery=gallery
        g.s.baseMasks=[0,0,0]
        const plate=g.trace('room(-1,-1,true)')
        for (let id=0;id<8;id++) {
            const expr='room('+id+',-1,true)', changed=g.trace(expr)
            assert.notEqual(changed,plate)
            g.tick(103)
            assert.equal(g.trace(expr),changed)
            g.s.baseMasks[gallery]=1<<id
            assert.equal(g.trace(expr),plate)
            assert.equal(g.trace('room(-1,-1,true)'),changed)
            g.s.baseMasks[gallery]=0
        }
    }
    assert.equal(g.read('clueText(2,7)'),'行星环 · 右上倾 → 右下倾')
    g.tap(61,140)
    assert(g.s.review && g.has('证据'))
    g.tap(74,591)
    assert(g.s.review.baseline && g.has('原图'))
}

for(const mode of ['city','train','photo']) {
    const g=client('未来的我正在求救')
    const city=mode==='city', train=mode==='train'
    g.tap(city?266:train?80:180,city||train?555:438)
    assert(g.has(city||train?'信号 3/3':'信号 4/4'))
    const paths=[0,1,2].map(k=>g.trace('channelTrace('+k+',20,110,90,5,0)'))
    assert.equal(new Set(paths).size,3,'三线在去色后仍可分辨')
    if(city) {
        g.tap(180,442)
        assert.equal(g.s.i,0)
        assert.equal(g.s.hp,3)
    }
    for(let i=0;i<6;i++) {
        g.tap(188,283);g.tap(277,297)
        assert.equal(g.s.seen,7)
        const answer=g.read('(S.city || (S.train?station:chapters))[S.i][5]')
        if(i===5&&train){
            g.tap(295,356)
            g.tap(70+110*g.s.order[i].indexOf(2),160)
            assert(g.has('只传过声音'))
            g.tap(70+110*g.s.order[i].indexOf(0),160)
            assert(!g.has('只传过声音'))
            g.tap(180,582)
        }
        g.tap(180,436+55*g.s.order[i].indexOf(answer))
        assert.equal(g.s.i,i+1)
    }
    g.tick(2400)
    assert(g.has(city?'渡口':train?'站台':'合影'))
    g.tap(180,506)
    assert.equal(g.s.end[0],city?'永不靠岸':train?'无人月台':'空椅子')
    g.trace("paintGameArt('result',{x:0,y:57,w:360,h:190})")
}
