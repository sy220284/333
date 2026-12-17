// 两款社交玩法：从微信触摸入口走到结算，并检查推演和托付的边界。
// 仓库根目录 node tests/social-round3.js。测试不访问真实云环境。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const party = '全群只有一个正常人', relay = '借我一分钟'
const vote = require('../全群只有一个正常人/client/rules')
const baton = require('../借我一分钟/client/rules')
const clone = val => JSON.parse(JSON.stringify(val))
const now = 1800000000000

function boot(name, saved) {
    const data = {}, ev = {}, labels = []
    if (saved) data[name+'@1'] = JSON.stringify({active:true,history:[],...saved})
    let clock = now, frame, app
    const canvas = new Proxy({
        fillText:(s,x,y) => labels.push(String(s)),
        measureText:s => ({width:String(s).length * 13}),
        createLinearGradient:() => ({addColorStop(){}}),
        createRadialGradient:() => ({addColorStop(){}})
    }, {get:(obj,key) => obj[key] ?? (() => {})})
    const wx = {
        getWindowInfo:() => ({windowWidth:320,windowHeight:640,pixelRatio:2}),
        createCanvas:() => ({getContext:() => canvas}),
        getStorageSync:k => data[k], setStorageSync:(k,v) => {data[k]=v}
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on'+e] = cb => {ev[e]=cb}
    function launch() {
        labels.length = 0
        app = vm.createContext({
            wx, requestAnimationFrame:cb => {frame=cb},
            Date:class extends Date {static now() {return clock}},
            require:() => name===party ? vote : baton
        })
        vm.runInContext(fs.readFileSync(name+'/client/game.js','utf8'), app)
    }
    launch()
    return {
        labels,
        get s() {return vm.runInContext('S',app)},
        tap(y,x=180) {
            labels.length = 0
            const {ox,oy,scale} = vm.runInContext('({ox,oy,scale})',app)
            ev.TouchStart({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]})
        },
        step(ms=1000) {labels.length=0;clock+=ms;frame()},
        reload() {ev.Hide();launch();ev.Show({});this.step()}
    }
}

function partyUI() {
    const g = boot(party)
    g.tap(437);g.tap(400);g.tap(446)
    assert(g.s.cover)
    for (let i=0;i<4;i++) {
        g.tap(405);g.step()
        assert(g.labels.some(t=>t.includes('首轮')))
        g.tap(363 + [0,0,1,2][i]*55)
    }
    assert.equal(g.s.state.phase,'reveal')
    const before = clone(g.s.local)
    g.tap(510,96)
    assert(g.labels.includes('换票试算'))
    assert(g.labels.some(t=>t.startsWith('原票')))
    g.tap(144,300)
    assert(g.labels.some(t=>t.includes('玩家2')))
    g.tap(510)
    assert(g.labels.includes('本轮揭晓'))
    assert.deepEqual(clone(g.s.local),before,'试算不可修改真实房间')
    g.tap(450);g.tap(405);g.step()
    assert(!g.s.state.recap)
    assert(g.labels.some(t=>t.includes('旧票')))
    assert(g.labels.every(t=>!t.includes('首轮')))
    g.reload()
    assert(g.labels.some(t=>t.includes('旧票')))
    g.tap(363)
    assert(g.s.cover && g.labels.every(t=>!t.includes('旧票')))
}

function partyRules() {
    const tests = [
        ['孤胆派',[0,0,1],2,true], ['随大流',[0,0,1,1],0,false],
        ['默契派',[0,1,0],2,true], ['双生派',[0,1,1],1,true],
        ['逆流派',[2,2,1],2,true], ['镜像派',[2,2,-1],0,false],
        ['冷门派',[0,0,0,1,1,1,1,1,1],1,true],
        ['均衡派',[0,0,0,1,1,1,1,1,1],3,false]
    ]
    for (const [task,votes,i,ok] of tests) {
        const got = vote.judge(task,i,votes)
        assert.equal(got.scored,ok,task)
        assert(got.reason)
        assert(!vote.judge(task,0,[-1,0,1]).scored)
    }
    // 公共牌风只取目标席的已揭晓旧票，缺席不计，当前票不能影响线索。
    const r = vote.create(0)
    for(let i=1;i<4;i++) vote.act(r,i,{op:'join'},now)
    vote.act(r,0,{op:'start'},now)
    for(let i=0;i<3;i++) vote.act(r,i,{op:'vote',round:0,v:i},now)
    vote.act(r,3,{op:'timeout',round:0},now+180000)
    vote.act(r,0,{op:'next',round:0},now+180010)
    r.roles=[2,1,5,2]
    const clues = i=>vote.clues(vote.view(r,i))
    assert.deepEqual(clues(0).counts,[0,1,0])
    assert.deepEqual(clues(1).counts,[1,0,1])
    assert.deepEqual(clues(2).counts,[0,1,0])
    assert.deepEqual(clues(3).counts,[1,0,0])
    const before = clues(0)
    vote.act(r,1,{op:'vote',round:1,v:2},now+180020)
    assert.deepEqual(clues(0),before)
    // 1号换投 B，原本能跟上的4号失去默契，2号转为双生。
    const v = vote.create(0)
    for(let i=1;i<4;i++) vote.act(v,i,{op:'join'},now)
    vote.act(v,0,{op:'start'},now)
    v.roles=[0,3,5,2]
    ;[0,0,1,0].forEach((n,j)=>vote.act(v,j,{op:'vote',round:0,v:n},now))
    const state = vote.view(v,0), g = boot(party,{state})
    g.tap(510,96)
    assert(g.labels.some(t=>t.includes('2号改得分')&&t.includes('4号不再得分')))
    delete state.recap
    const legacy = boot(party,{state})
    legacy.tap(510,96)
    assert.deepEqual(legacy.labels,g.labels,'仅有文本记录的旧档也能还原原票')
}

partyUI()
partyRules()
console.log('通过：派对旧票线索、换票试算与八种任务')
