// 运行：node tests/gameplay-mystery-round6.js
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
function client(name, store = {}) {
    let now = 1800000000000, seed = 1217, frame, trace
    const events = {}, text = []
    const grad = () => ({addColorStop() {}})
    const ctx = new Proxy({
        createLinearGradient:grad, createRadialGradient:grad,
        measureText: s => ({width:String(s).length * 13}),
        fillText: (s,x,y) => {text.push(String(s)); trace?.push(['label', String(s),x,y])}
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

{
    const g=client('消失的第13层')
    const legacy=JSON.parse(g.read('JSON.stringify(places)'))
    g.tap(93,392)
    assert(g.s.arrangement===1 && g.has('错位'), '错位展厅为真正不同布局，有独立入口')
    for(let gallery=0;gallery<3;gallery++){
        g.s.gallery=gallery;g.s.baseMasks=[0,0,0]
        g.tick(100)
        const places=JSON.parse(g.read('JSON.stringify(places)'))
        assert(places.filter(([x,y],i)=>Math.hypot(x-legacy[i][0],y-legacy[i][1])>55).length>=5)
        const plate=g.trace('room(-1,-1,true)')
        for(let i=0;i<8;i++){
            const changed=g.trace('room('+i+',-1,true)')
            assert.notEqual(changed,plate)
            g.s.baseMasks[gallery]=1<<i
            assert.equal(g.trace('room('+i+',-1,true)'),plate)
            assert.equal(g.trace('room(-1,-1,true)'),changed)
            g.s.baseMasks[gallery]=0
            const [x,y]=places[i]
            g.tap(x,y)
            assert.equal(g.read('fx.studyIndex'),i)
        }
    }
    const a=client('消失的第13层'), b=client('消失的第13层')
    a.tick(86400000);b.tick(86400000)
    a.tap(264,554);b.tap(264,554)
    assert.equal(a.s.arrangement,b.s.arrangement)
    assert.equal(a.s.arrangement,1)
    assert.equal(JSON.stringify(a.s.seq),JSON.stringify(b.s.seq))
    assert.equal(JSON.stringify(a.s.baseMasks),JSON.stringify(b.s.baseMasks))
}
console.log('三馆第二套布局：24 处双向定帧与触区、每日地图通过')

// 第七轮：用实际画出来的题面找答案，不能只按内部正确下标通关。
const test = require('node:test')
test('旁路题面、证词、选项、提示、推演、判分和卷宗使用同一题库', () => {
    for (const path of [0,1,2]) {
        const g=client('未来的我正在求救')
        g.tap(180,392); g.tap(180,317+55*path)
        const hp=g.s.hp
        for (let i=0; i<6; i++) {
            const q=g.read('activeCases()[S.i]')
            assert(g.has(q[0]), '作答页没有显示「'+q[0]+'」')
            for (const x of [68,180,292]) {
                g.tap(x,133)
                assert(g.has(q[g.s.k+1].slice(0,8)), '展开的证词不是本题内容')
            }
            const answers=Array.from(q[4])
            const buttons=JSON.parse(g.trace('render()')).filter(([type,t,,y])=>type==='label' && y>=415 && y<571 && answers.includes(t))
            assert.deepEqual(buttons.map(b=>b[1]), Array.from(g.s.order[i],j=>answers[j]))
            if (i===2 || i===3) {
                g.tap(80,598)
                assert(g.has(q[7]))
                g.tap(292,355)
                assert(g.has(q[0]) && answers.every(a=>g.has(a)))
                g.tap(180,587)
            }
            const answer=buttons.findIndex(b=>b[1]===answers[q[5]])
            g.tap(180,435+55*answer)
            assert.equal(g.s.i,i+1)
            assert.equal(g.s.hp,hp)
            g.tap(i===5?180:278,i===5?576:595)
            assert(g.has(q[0]) && g.has('已确认 · '+answers[q[5]]))
            g.tap(180,595)
        }
    }
})
test('前两卷旁路旧档沿用已购等级、信号、排除和历史，只替换提示内容', () => {
    const name='未来的我正在求救'
    for (const train of [false,true]) for (const i of [2,3]) for (const lv of [1,2]) {
        const g=client(name)
        g.tap(180,392); g.tap(180,317+55*Number(train))
        const storedOrder=JSON.parse(JSON.stringify(g.s.order))
        const source=train?'station':'chapters'
        const oldHint=g.read(lv===2?"'强信号：'+"+source+"["+i+"][6]":"weak["+Number(train)+"]["+i+"]")
        const q=g.read((train?'alternateStation':'alternateChapters')+'['+i+']')
        const wrong=(q[5]+1)%3
        const old={...JSON.parse(JSON.stringify(g.s)),i,hp:3-lv,hint:oldHint,hintLv:lv,hintsUsed:lv,
            rejected:[wrong],seen:7,k:2,order:storedOrder,history:['已记录的答题历史']}
        const store={[name+'@1']:JSON.stringify(old)}
        const restored=client(name,store)
        restored.tick(100)
        assert(restored.has(q[0]))
        assert(restored.has(lv===2?'强信号：'+q[6]:q[7]),'续玩仍显示旧题提示：'+oldHint)
        assert(!restored.has(oldHint))
        assert(restored.has(q[4][wrong]+' · 已排除'))
        const snapshot=()=>JSON.parse(JSON.stringify(restored.s))
        assert.deepEqual(snapshot(),old,'提示刷新不得变更读档内容')
        if(lv===2){
            restored.tap(80,598)
            assert.deepEqual(snapshot(),old,'禁止重复消耗强提示')
        }
        restored.tap(180,435+55*storedOrder[i].indexOf(q[5]))
        assert.equal(restored.s.i,i+1)
        assert.equal(restored.s.hp,old.hp)
        assert.equal(restored.s.hintsUsed,old.hintsUsed)
    }
})
test('钟楼：支钟、线索簿、集市返回时连点不误回拨、消耗或扩建', () => {
    const g=client('谁偷了我的时间')
    g.tap(180,436); g.tick(240000)
    g.tap(65,120)
    g.tap(74,568); g.tap(74,568)
    assert.equal(g.s.clue,0,'返回线索簿连点误追查')
    g.tick(500); g.tap(74,568)
    assert.equal(g.s.clue,1,'稍后仍可正常追查')
    g.tap(286,120)
    const buildings=JSON.stringify(g.s.b)
    g.tap(180,513); g.tap(180,513)
    assert.equal(JSON.stringify(g.s.b),buildings,'离开集市误扩建')
    for(let n=0;n<2;n++){g.tick(240000);g.tap(74,568)}
    g.tap(180,400+g.s.culprit*55); g.tap(180,315)
    g.tick(240000)
    assert.equal(g.s.q,16)
    g.tap(60,120)
    assert(g.has('支钟停摆'))
    g.tap(285,565); g.tap(285,565)
    assert.equal(g.s.q,16,'收起支钟卷宗时触发回拨')
    assert.equal(g.s.back,2)
    g.tick(500); g.tap(285,565)
    assert.equal(g.s.q,15)
    assert.equal(g.s.back,1)
})
test('双异常：复盘标清找对和漏看的物件，不依赖发现顺序；切图保留', () => {
    for(const alt of [false,true]){
        const g=client('消失的第13层')
        g.tap(85,alt?392:555);g.tap(180,550);g.tick(1100)
        const tapId=id=>g.tap(...g.read('places['+id+']').slice(0,2))
        const {bad,second}=g.s
        tapId(second)
        assert(g.has('还差一处'))
        tapId([0,1,2].find(id=>id!==bad && id!==second))
        for(const baseline of [false,true]) {
            assert.equal(g.s.review.baseline,baseline)
            assert(!g.has('还差一处'),'错误复盘不能继续催促作答')
            assert.equal(g.read('bursts.length'),0,'复盘第一帧就要看清实物')
            assert(g.has('已找到 · '+g.s.review.clues[1]))
            assert(g.has('漏看 · '+g.s.review.clues[0]))
            assert.equal(g.s.hp,2)
            g.tap(82,590)
        }
    }
})
test('底片：奇数站不提前泄露下站的传说碎片', () => {
    const g=client('消失的第13层')
    g.tap(180,436); g.tap(180,550)
    for (let n=1;n<=2;n++) {
        g.tick(1100)
        if (g.s.bad===-1)g.tap(80,550)
        else g.tap(...g.read('places[S.bad]').slice(0,2))
        assert.equal(g.has('传说碎片 1/6：'),n===2)
        assert.equal(g.read('loreCount()'),Math.floor(n/2))
        g.tick(1200)
    }
})
