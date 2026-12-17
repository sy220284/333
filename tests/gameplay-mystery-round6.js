// 运行：node tests/gameplay-mystery-round6.js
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

for (const culprit of [0,1,2]) {
    const g=client('谁偷了我的时间')
    g.tap(180,436)
    g.read('Object.assign(S,{q:16,clue:3,factIds:[0,1,2],culprit:'+culprit+',food:20,g:10,b:[2,1,1]})')
    g.tick(100)
    assert(g.has('支钟停摆'), '初案结案后应出现独立的晚季案')
    g.tap(66,124)
    assert(g.has('传递用时') && g.has('延误'), '展示时间链，不直接泄露故障段')
    const offsets=Array.from(g.read('relayTimes()'))
    const deltas=offsets.slice(1).map((value,i)=>value-offsets[i])
    const diagnostic=deltas.findIndex(n=>n>4)
    assert.equal(deltas.filter(n=>n>4).length,1)
    const {g:gears,food,q}=g.s
    const wrong=(diagnostic+1)%3
    g.tap(180,379+55*wrong)
    assert.equal(g.s.g,gears-1)
    g.tap(180,379+55*wrong)
    assert.equal(g.s.g,gears-1,'重复误判不再扣款')
    g.tick(240000)
    assert.equal(g.s.q,q,'读卷时不应被强制推进季数')
    g.tap(180,379+55*diagnostic)
    assert(g.has('每季 +2 粮') && g.has('每季 +1 齿轮'))
    g.tap(180,241+55*(culprit%2))
    assert.equal(g.s.relayResult,culprit%2?'gear':'food')
    assert.equal(g.s.q,q)
    assert.equal(g.s.food,food-(culprit%2?6:0))
    assert.equal(g.s.g,gears-1-(culprit%2?0:3))
    g.tap(180,565)
    const stocked={food:g.s.food,gears:g.s.g}
    g.tick(60000)
    assert.equal(g.s.q,q+1)
    assert.equal(g.s.food,stocked.food+2+(culprit%2?0:2))
    assert.equal(g.s.g,stocked.gears+2+(culprit%2?1:0))
    g.tap(285,568)
    assert.equal(g.s.q,q)
    assert.equal(g.s.relayResult,culprit%2?'gear':'food','回拨不得复制修复，并保留当季既有决策')
}
{
    const g=client('谁偷了我的时间')
    g.tap(180,436)
    g.read('Object.assign(S,{q:16,clue:3,factIds:[0,1,2],food:20});delete S.relayVersion')
    g.tick(100)
    assert(!g.has('支钟停摆'),'旧档不插入未引导的新案')
}
console.log('支钟晚季案：单一延误、错误去重、两种资源流、回拨与旧档通过')

for (const path of [0,1,2]) {
    const g=client('未来的我正在求救')
    g.tap(180,392)
    assert(g.has('旁路录音'), '三卷备选案有独立入口')
    g.tap(180,317+55*path)
    assert.equal(g.s.edition,1)
    const expected=['原底片','换乘单','通行牌'][path]
    for(let i=0;i<6;i++){
        g.tap(180,128);g.tap(292,128)
        const q=g.read('activeCases()[S.i]')
        if(i===2){
            assert(q[0].includes(expected))
            const proof=Array.from(q[9])
            assert.equal(proof.filter(t=>t.matches.filter(Boolean).length===(path===2?2:3)).length,1)
            g.tap(292,355)
            assert(g.has('推演台'))
            g.tap(180,167)
            assert(g.has('假设'))
            g.tap(180,587)
        }
        g.tap(180,435+55*g.s.order[i].indexOf(q[5]))
        assert.equal(g.s.i,i+1)
        if(i===2){
            g.tap(279,595)
            assert(g.has('已解卷宗') && g.has(expected) && g.has('已确认'))
            g.tap(180,590)
        }
    }
    assert.equal(g.s.hp,path===0?4:3)
    g.tap(180,455)
    assert(g.s.end)
}
console.log('三卷旁路：新因果链、唯一可解、推演与卷宗回看通过')
{
    const g=client('未来的我正在求救')
    // 以玩家收到的文字和通行牌排列重算，不使用生产试算表的真假列。
    const cases=g.read('Array.from({length:512},(_,i)=>lostCity(i,1))')
    for(const rounds of cases){
        const badge=rounds[2], silver=rounds[3], people=Array.from(badge[4]), all=[]
        for(const copper of people)for(const ag of people)for(const wood of people){
            if(new Set([copper,ag,wood]).size!==3)continue
            const fact=badge.slice(1,4).map(sentence=>{
                if(sentence.includes('不拿铜牌'))return !sentence.startsWith(copper)
                if(sentence.includes('拿铜牌'))return sentence.startsWith(copper)
                return sentence.startsWith(wood)
            })
            if(fact.filter(Boolean).length===2)all.push(ag)
        }
        assert.deepEqual(all,[badge[4][badge[5]]])
        const stash=Array.from(silver[4]).filter(item=>silver.slice(1,4).filter(sentence=>
            sentence.includes('打开了')?sentence.startsWith(all[0]):
            sentence.includes('不在')?!sentence.startsWith(item):sentence.startsWith(item)
        ).length===2)
        assert.deepEqual(stash,[silver[4][silver[5]]])
        assert(rounds.every(q=>q[9].filter(t=>t.matches.filter(Boolean).length===2).length===1))
    }
}
