const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const party = require('../全群只有一个正常人/client/rules')
const relay = require('../借我一分钟/client/rules')
const now = 1800000000000
const clone = value => JSON.parse(JSON.stringify(value))

function table(id, seed=14) {
    const r=party.create(0)
    ;[1,2].forEach(i=>party.act(r,i,{op:'join'},now))
    party.openLocal(r,id,seed)
    party.act(r,0,{op:'start'},now)
    return r
}
function vote(r, choices) {
    for(const [i,v] of choices.entries()) party.act(r,i,{op:'vote',round:r.round,v},now)
}
function advance(r) {party.act(r,0,{op:'next',round:r.round},now)}
function majority(r,axis) {vote(r,Array(3).fill(r.story.order.indexOf(axis)))}
function q(r) {return party.view(r,0).q}
function partyStory() {
    for(const [id,neutral,actions] of [
        ['island',/潮水还在退|海风|潮声/,['补给棚','集合点','海岸']],
        ['market',/摊位未定|夜市/,['热汤面','茶摊','画像']]
    ]) {
        for(const empty of [true,false]) {
            const r=table(id)
            if(empty)party.act(r,0,{op:'timeout',round:r.round},now+180000)
            else vote(r,[0,1,2])
            const old=clone(r)
            assert.match(party.view(old,0).scene.previous,/处境不变/)
            advance(old)
            assert.match(q(old)[0],neutral,'没有多数票不能写已发生的独占剧情')
            assert.doesNotMatch(q(old)[0],/搭好了|排起队/)
            assert(!('recap' in party.view(old,1)) && !('votes' in party.view(old,1)))
        }
        for(const axis of [0,1,2]) {
            const r=table(id)
            majority(r,axis)
            advance(r)
            assert(q(r)[0].includes(actions[axis]),'首个明确选择应导向自己的情境')
            const current=clone(q(r))
            const saved=clone(r)
            assert.deepEqual(q(saved),current,'续玩不改正在投的题和位置')
            vote(saved,[0,1,2])
            advance(saved)
            assert.match(party.view(saved,0).scene.previous,/处境不变/)
            assert.doesNotMatch(q(saved)[0],/堆满|聚齐|发现了|上涨|愿意帮忙|出了圈/,'后续资源偏科不是事件已经发生的证据')
        }
    }
    for(const [id,expected] of [['island',/该歇一会儿/],['market',/想让熟客/]]) {
        const r=table(id)
        for(const axis of [0,0,1]) {majority(r,axis);advance(r)}
        assert.deepEqual(party.view(r,0).scene.a,[7,3,2])
        assert.match(q(r)[0],expected,'上轮多数决议优先于累计最高资源')
    }
    console.log('R11 圆桌：两情境首轮平票/缺席与三条多数承接，后续不虚构事件、当前题续玩与隐私保持')
}

function bootRelay() {
    const name='借我一分钟', disk={}, ev={}, labels=[]
    let app, frame, clock=now
    const canvas=new Proxy({
        fillText:s=>labels.push(String(s)),measureText:s=>({width:[...String(s)].length*12}),
        createLinearGradient:()=>({addColorStop(){}})
    },{get:(o,k)=>o[k]??(()=>{})})
    const wx={
        getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),
        createCanvas:()=>({getContext:()=>canvas}),
        getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v
    }
    for(const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+e]=f=>ev[e]=f
    const read=s=>vm.runInContext(s,app)
    const launch=()=>{
        labels.length=0
        app=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return clock}},require:()=>relay})
        read(fs.readFileSync(name+'/client/game.js','utf8'))
    }
    launch()
    return {
        get s(){return read('S')},has:regex=>labels.some(t=>regex.test(t)),
        tap(y,x=180){labels.length=0;const[a,c,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+x*z,clientY:c+y*z}]});ev.TouchEnd()},
        step(dt){labels.length=0;clock+=dt;frame()},
        reload(){ev.Hide();launch();ev.Show({});this.step(50)}
    }
}
function letterDraft() {
    const g=bootRelay()
    g.tap(437);g.tap(455)
    for(let i=0;i<4;i++)g.tap(425)
    assert(g.s.letter)
    return g
}
function relayLayer() {
    const g=letterDraft()
    const before=clone(g.s.state.a)
    const deadline=g.s.state.deadline
    assert(g.has(/稳妥直交.*积蓄 \+1/),'默认只需一步即可交棒')
    assert(g.has(/更多交棒选项/) && !g.has(/^封存预测 ·/) && !g.has(/^托付 2/),'默认不展开高级操作')
    g.tap(594)
    assert(g.has(/^封存预测 ·/) && g.has(/^托付 2/))
    g.tap(206)
    assert(g.s.letter.fund && !g.s.cover)
    assert.deepEqual(clone(g.s.state.a),before)
    assert.equal(g.s.state.deadline,deadline)
    g.reload()
    assert(g.s.cover && !g.has(/^封存预测 ·/) && !g.has(/已选托付/))
    g.tap(304)
    assert(g.has(/^封存预测 ·/) && g.has(/已选托付/))
    assert.equal(g.s.state.deadline,deadline)
    g.tap(425)
    assert(g.s.cover && !g.has(/^封存预测 ·/) && g.s.state.step===3)
    assert(g.s.local.fund && g.s.local.sealed)
    const quick=letterDraft()
    quick.tap(594);quick.tap(206);quick.tap(592,60)
    assert(quick.has(/稳妥直交/) && !quick.has(/^封存预测 ·/))
    quick.tap(545)
    assert(quick.s.cover && !quick.s.local.fund && !quick.s.local.sealed)
    const timeout=letterDraft()
    timeout.tap(594);timeout.tap(206);timeout.step(61000)
    assert(timeout.s.cover && !timeout.s.letter)
    assert.equal(timeout.s.state.step,2,'用完计时只移交，暂选不结算')
    assert(!timeout.s.local.fund && !timeout.s.local.sealed)
    console.log('R11 接力：直交与高级分层，托付/预测真实入账，同席恢复保密，期限不延长且超时不扣款')
}
if(process.argv[2]!=='relay')partyStory()
if(process.argv[2]!=='party')relayLayer()
