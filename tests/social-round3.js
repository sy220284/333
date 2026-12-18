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
        g.tap(304);g.step()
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
    g.tap(450);g.tap(304);g.step()
    assert(!g.s.state.recap)
    assert(g.labels.some(t=>t.includes('旧票')))
    assert(g.labels.every(t=>!t.includes('首轮')))
    g.reload()
    assert(g.s.cover)
    g.tap(304);g.step()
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

function relayUI() {
    for(const solo of [false,true]) {
        const g = boot(relay)
        g.tap(437);g.tap(solo?404:455);g.tap(425)
        g.tap(425);g.tap(425);g.tap(425)
        g.tap(594) // 展开可选的预测与托付
        assert(g.labels.some(t=>t.includes('托付 2 积蓄')))
        assert(!g.labels.some(t=>/^(积蓄|亲情|梦想) [+-]\d/.test(t)), '上一站的飘字不能挡住新托付卡')
        const cash = g.s.state.a[0]
        g.tap(206)
        assert(g.s.letter.fund)
        assert.equal(g.s.state.a[0],cash,'草稿不扣积蓄')
        g.reload()
        if (!solo) {assert(g.s.cover);g.tap(304)}
        assert(g.s.letter.fund)
        g.tap(593)
        assert(!g.s.letter)
        g.tap(425)
        assert(!g.s.letter.fund)
        g.tap(594);g.tap(206);g.tap(545)
        assert.equal(g.s.state.a[0],8,'新版跳过预测返还 1 积蓄，已托付金额不变')
        assert.equal(g.s.state.fund.choice,0)
        assert(!g.s.state.waiting)
        if (solo) {
            g.tap(510)
            assert.equal(g.s.state.step,6)
            assert.equal(g.s.state.followed,1)
            assert.equal(g.s.state.sent,2,'单人开启后，余额充足的 AI 也回赠')
            g.tap(425)
        } else {
            g.tap(304);g.tap(425)
        }
        assert(g.labels.some(t=>t.includes('托付')&&t.includes('+3')))
        assert(g.labels.some(t=>t.includes('退回1积蓄')))
        g.tap(480)
        assert(!g.s.state.fund)
        if (!solo) {
            assert.deepEqual(clone(g.s.state.a),[11,9,6])
            assert(g.labels.some(t=>t.includes('退回')))
        }
    }
}

function relayRules(){
    const make = (v=0) => {
        const r=baton.create(0)
        baton.act(r,1,{op:'join'},now)
        baton.act(r,0,{op:'claim',round:0},now)
        for(let step=0;step<2;step++) baton.act(r,0,{op:'move',step,round:0,v:step?v:0},now)
        return r
    }
    const send={op:'move',step:2,round:0,v:0,fund:true,guess:1}
    const low = make(1), snapshot = clone(low)
    assert.equal(baton.view(low,0).offers[0].cash,1)
    assert.throws(()=>baton.act(low,0,send,now))
    assert.deepEqual(low,snapshot,'余额不足不能扣款或推进')
    const r=make()
    assert(!baton.view(r,1).offers)
    assert.throws(()=>baton.act(r,0,{...send,fund:1},now))
    assert.throws(()=>baton.act(r,1,send,now))
    baton.act(r,0,send,now)
    const publicView=baton.view(r,1)
    assert.equal(publicView.fund.choice,0)
    assert(!('guess' in publicView.fund) && !('guess' in publicView))
    assert(publicView.waiting)
    assert.throws(()=>baton.act(r,0,send,now))
    assert.equal(r.a[0],7)
    baton.act(r,1,{op:'claim',round:1},now)
    baton.act(r,0,{op:'read'},r.deadline)
    assert(r.fund && r.sealed,'超时释放只换人，不吞托付或预测')
    baton.act(r,0,{op:'claim',round:2},now+60001)
    const take={op:'move',round:2,step:3,v:0}
    assert.throws(()=>baton.act(r,0,{...take,fund:true},now+60002))
    baton.act(r,0,take,now+60002)
    assert.throws(()=>baton.act(r,0,take,now+60002))
    assert.equal(r.opened,1)
    assert.equal(r.followed,1)
    assert(!r.fund && !r.sealed)
    assert.deepEqual(r.a,[4,11,13],'托付与预测分别且仅结算一次')
}

relayUI()
relayRules()
console.log('通过：接力托付、退还、预测独立结算、AI 回赠和超时续棒')

// 直接调用部署入口（本地内存事务）。两个相同提交读同一快照，
// 提交时若版本已变则重试，观察托付与预测是否被重复入账。
async function cloudTransfer() {
    const root = relay+'/cloud/room/'
    const script = new vm.Script(fs.readFileSync(root+'index.js','utf8'))
    const rules = require('../'+root+'rules')
    let doc, retries=0
    const db = {
        collection:()=>({add:async ({data})=>{doc=structuredClone(data)}}),
        command:{set:r=>({replace:r})},
        async runTransaction(run) {
            for (let n=0;n<4;n++) {
                const start=doc
                let patch
                const ref={
                    get:async()=>({data:structuredClone(start)}),
                    update:async({data})=>{patch=structuredClone(data.r.replace)}
                }
                const result=await run({collection:()=>({doc:()=>ref})})
                if (start!==doc) {retries++;continue}
                if (patch) doc={...start,r:patch}
                return result
            }
            throw Error('事务未能提交')
        }
    }
    function client(uid) {
        const api={}, cloud={init(){},database:()=>db,getWXContext:()=>({OPENID:uid})}
        script.runInNewContext({
            exports:api, console:{error(){}},
            require:name=>name==='wx-server-sdk'?cloud:name==='crypto'?require('node:crypto'):rules
        })
        return (op,fields={})=>api.main({room:doc?._id,op,round:0,...fields})
    }
    const host=client('owner'), guest=client('friend')
    await host('create');await guest('join');await host('claim')
    for(const step of [0,1]) await host('move',{step,v:0})
    const give=()=>host('move',{step:2,v:0,guess:1,fund:true})
    const sent=await Promise.all([give(),give()])
    assert.equal(sent.filter(x=>x.state).length,1)
    const r=(await guest('join')).state
    assert.deepEqual(r.a,[7,7,7])
    assert.equal(r.sent,1)
    assert(r.waiting && r.fund.choice===0)
    assert(!JSON.stringify(r).includes('"guess"'))
    await guest('claim',{round:1})
    const receive=()=>guest('move',{round:1,step:3,v:1})
    const opened=await Promise.all([receive(),receive()])
    assert.equal(opened.filter(x=>x.state).length,1)
    const state=(await host('read')).state
    assert(!state.fund && !state.waiting)
    assert.equal(state.matches,1)
    assert.equal(state.followed,0)
    assert.deepEqual(state.a,[10,11,6])
    assert.equal(state.history.filter(line=>line.includes('婉拒')).length,1)
    assert(retries>=2)
    console.log('通过：云函数入口并发交棒、领取、重进与预测隔离')
}
cloudTransfer().catch(error=>{console.error(error);process.exitCode=1})
