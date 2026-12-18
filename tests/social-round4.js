// node tests/social-round4.js：微信触摸、后台、过夜、房间丢包。只用内存和本地规则。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const party = '全群只有一个正常人', relay = '借我一分钟'
const baseTime = Date.UTC(2026,11,31,23,59,57)
const room = 'b'.repeat(32)
const copy = v => JSON.parse(JSON.stringify(v))
function boot(name, saved, cloud) {
    const disk = {}, ev = {}, texts = []
    if (saved) disk[name+'@1'] = JSON.stringify({active:true,history:[],...saved})
    let clock = baseTime, frame, app
    const gradient = () => ({addColorStop(){}})
    const canvas = new Proxy({
        arc(x,y,r) {assert(Number.isFinite(r) && r>=0)},
        fillText:s=>texts.push(String(s)),
        measureText:s=>({width:String(s).length*13}),
        createLinearGradient:gradient, createRadialGradient:gradient
    }, {get:(obj,k)=>obj[k] ?? (()=>{})})
    const wx = {
        cloud,
        getWindowInfo:()=>({windowWidth:320,windowHeight:640,pixelRatio:2}),
        createCanvas:()=>({getContext:()=>canvas}),
        getStorageSync:k=>disk[k], setStorageSync:(k,v)=>{disk[k]=v}
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on'+e]=cb=>{ev[e]=cb}
    const read = s => vm.runInContext(s,app)
    function launch() {
        texts.length=0
        app=vm.createContext({
            wx,requestAnimationFrame:f=>{frame=f},
            Date:class extends Date {static now(){return clock}},
            require:()=>require('../'+name+'/client/rules')
        })
        read(fs.readFileSync(name+'/client/game.js','utf8'))
    }
    launch()
    return {
        get s(){return read('S')}, texts,
        has:s=>texts.some(t=>t.includes(s)),
        tap(y,x=180) {
            texts.length=0
            const [a,b,z]=read('[ox,oy,scale]')
            ev.TouchStart({touches:[{clientX:a+x*z,clientY:b+y*z}]})
            ev.TouchEnd()
        },
        step(ms=100) {texts.length=0; clock+=ms;frame()},
        resume(ms=1000, cold=false) {
            ev.Hide();clock+=ms
            if(cold)launch()
            ev.Show({});this.step()
        },
        restart(){launch()},
        async settle(){await new Promise(resolve=>setImmediate(resolve));this.step()}
    }
}
function curtains() {
    const p=boot(party)
    p.tap(437);p.tap(400);p.tap(446)
    p.tap(366)
    assert(p.s.cover)
    p.tap(304);p.tap(304);p.step(500)
    assert(p.has('秘密任务')&&!p.s.cover)
    p.tap(369);p.tap(369);p.step(500)
    assert(p.s.cover&&!p.has('秘密任务')&&p.s.state.total===1)
    p.tap(304);p.step(500)
    const role=p.s.state.role
    p.resume(5000)
    assert(p.s.cover&&!p.has('秘密任务'),'跨天返回仍需本人接手')
    p.tap(304);p.step(500)
    assert.equal(p.s.state.role,role)
    p.restart();p.step(600)
    assert(p.s.cover&&!p.has('秘密任务'),'未收到 hide 的冷启动也先落幕')
    p.tap(304);p.tap(25,305);p.tap(142)
    assert(p.s.cover&&!p.has('秘密任务'),'菜单返回不展示私人任务')
    p.resume(180000,true)
    p.tap(304)
    assert.equal(p.s.state.phase,'reveal','幕布上可直接结算过期投票')
    assert.equal(p.s.state.recap.filter(x=>x.value<0).length,3)

    const r=boot(relay)
    r.tap(437);r.tap(455);r.tap(425)
    for(let i=0;i<3;i++)r.tap(425)
    r.tap(594);r.tap(206)
    const draft=copy(r.s.letter)
    r.resume(5000,true)
    assert(r.s.cover&&!r.has('封存预测'))
    r.tap(304)
    assert.deepEqual(copy(r.s.letter),draft)
    r.tap(410);r.tap(410)
    assert(r.s.cover&&r.s.state.waiting&&!r.has('封存预测'))
    assert(!r.has('会「')&&!r.has('回传'))
    r.tap(304);r.tap(304)
    assert.equal(r.s.state.owner,-1,'接过手机不会直接开始计时')
    r.tap(425);r.resume(61000)
    assert.equal(r.s.state.owner,-1)
    assert.equal(r.s.user,2)
    assert(r.s.cover&&r.s.state.waiting)
    assert(!r.s.letter)
    r.tap(304);r.tap(425);r.tap(425)
    assert.equal(r.s.state.opened,1)
    assert.equal(r.s.state.followed,1)
    console.log('通过：交接连点、退后台/冷启动/菜单封存与跨日超时')
}
curtains()

function localSeats() {
    for(let n=3;n<=8;n++) {
        const g=boot(party)
        g.tap(437);g.tap(400);g.tap(354,42+(n-3)*55);g.tap(446)
        assert.equal(g.s.state.scores.length,n)
        for(let i=0;i<n;i++) {
            assert.equal(g.s.user,i)
            g.tap(304);g.tap(365)
        }
        assert.equal(g.s.state.recap.length,n)
    }
    for(let n=2;n<=5;n++) {
        const g=boot(relay)
        g.tap(437)
        if(n===2)g.tap(329,48)
        else for(let i=3;i<n;i++)g.tap(329,312)
        g.tap(455)
        assert.equal(g.s.state.count,n)
        for(let k=0;k<4;k++)g.tap(425)
        g.tap(545)
        assert(g.s.cover)
        g.tap(304,309)
        assert.equal(g.s.user,n===2?1:2)
        for(let i=0;i<n;i++) {
            g.tap(304,47)
            assert.notEqual(g.s.user,0,'上一位不能选自己')
        }
        const user=g.s.user
        g.tap(304);g.tap(425)
        assert.equal(g.s.state.owner,user)
    }
    const cap=boot(relay)
    cap.tap(437)
    for(let i=0;i<2;i++)cap.tap(329,312)
    assert(cap.has('同机人数   5 人'))
    cap.tap(329,312);cap.tap(455)
    assert.equal(cap.s.state.count,2,'新桌上限5人，继续增加应循环至2人')
    console.log('通过：同机 3～8 人投票、2～5 人接力与改选下一棒')
}
localSeats()

async function lostResponses() {
    for (const name of [party,relay]) {
        const rules=require('../'+name+'/client/rules')
        const local=rules.create(0)
        for (const i of [1,2])rules.act(local,i,{op:'join'},baseTime)
        const vote=name===party
        rules.act(local,0,{op:vote?'start':'claim',round:0},baseTime)
        let readFail=true, hung=false
        const sent=[]
        const cloud={init(){}, async callFunction({data}) {
            sent.push(data.op)
            if(data.op==='read' && readFail){readFail=false;throw Error('off')}
            if(hung && data.op!=='read')return new Promise(()=>{})
            rules.act(local,0,data,baseTime)
            if(data.op!=='read')throw Error('lost response')
            return {result:{now:baseTime,room,state:copy(rules.view(local,0))}}
        }}
        const g=boot(name,{room,state:rules.view(local,0)},cloud)
        const move=vote?'vote':'move'
        g.tap(vote?365:425)
        await g.settle()
        assert.deepEqual(sent,[move,'read'],'提交丢包只读回一次')
        assert(g.has('核对')&&g.s.syncDue)
        g.restart();g.step(100);await g.settle()
        assert.deepEqual(sent,[move,'read','read'],'重开保留核对要求')
        assert(!g.s.syncDue)
        assert(vote?g.s.state.voted:g.s.state.step===1)
        const b=boot(name,{room,state:rules.view(local,1)},cloud)
        const h=vote?b:g
        hung=true
        const count=sent.length
        h.tap(vote?365:425)
        h.step(20000);await h.settle()
        assert.deepEqual(sent.slice(count),[move,'read'],'悬挂请求超时后同步，但不重放动作')
        assert(!h.s.syncDue)
        assert.equal(vote?local.votes.filter(v=>v>=0).length:local.step,1)
    }
    console.log('通过：投票与接力丢包、读回失败重启、请求悬挂不重复提交')
}
lostResponses().catch(e=>{console.error(e);process.exitCode=1})

async function expiredRoom() {
    for (const name of [party,relay]) {
        const rules=require('../'+name+'/client/rules'), roomState=rules.create(0)
        const state=rules.view(roomState,0)
        let calls=0
        const cloud={init(){},async callFunction() {
            calls++;return {result:{error:'房间已过期'}}
        }}
        const g=boot(name,{room,state},cloud)
        g.step(86400000);await g.settle()
        assert(g.has('房间已过期'))
        g.step(60000)
        assert.equal(calls,1,'过期后停止轮询')
        g.tap(440)
        assert(!g.s.room&&!g.s.roomExpired)
    }
}
expiredRoom().catch(e=>{console.error(e);process.exitCode=1})

async function leaveRecovery() {
    const rules=require('../'+relay+'/client/rules'), r=rules.create(0)
    rules.act(r,1,{op:'join'},baseTime)
    const sent=[]
    const cloud={init(){},async callFunction({data}) {
        sent.push(data.op)
        rules.act(r,0,data,baseTime)
        if (data.op==='leave')throw Error('reply lost')
        return {result:{state:rules.view(r,0),room,now:baseTime}}
    }}
    const g=boot(relay,{room,state:rules.view(r,0)},cloud)
    g.tap(580,286);g.tap(420,270)
    await g.settle()
    g.step(5000);await g.settle()
    assert.deepEqual(sent,['leave','read'])
    assert.equal(rules.view(r,1).active,1)
    assert(!rules.view(r,1).departed&&!g.s.room)
    console.log('通过：离房回执丢失按本人席位核对，其他人照常接力')
}
leaveRecovery().catch(e=>{console.error(e);process.exitCode=1})

function rolledBackClock() {
    for(const name of [party,relay]) {
        const rules=require('../'+name+'/client/rules')
        const local=rules.create(0)
        for(const i of [1,2]) rules.act(local,i,{op:'join'},baseTime)
        const vote=name===party, limit=vote?180000:60000
        rules.act(local,0,{op:vote?'start':'claim',round:0},baseTime+90000000)
        const oldDeadline=local.deadline
        const g=boot(name,{local,user:0,state:rules.view(local,0)})
        assert.equal(g.s.local.deadline,baseTime+limit)
        assert.equal(g.s.state.deadline,g.s.local.deadline)
        const cloud=boot(name,{room,state:rules.view(local,0)})
        assert.equal(cloud.s.state.deadline,oldDeadline,'联网只能用服务器时间判定期限')
        g.resume(12000)
        assert.equal(g.s.local.deadline,baseTime+limit,'再次唤醒不补时间')
    }
    console.log('通过：本机回拨时钟、再次唤醒和联网截止时间')
}
rolledBackClock()

function leaderboard() {
    const rules=require('../'+party+'/client/rules'), r=rules.create(0)
    for(let i=1;i<20;i++)rules.act(r,i,{op:'join'},baseTime)
    rules.act(r,0,{op:'start'},baseTime)
    for(let round=0;round<6;round++){
        r.roles=r.ids.map(i=>round===5&&i===19?1:4)
        for(let i=0;i<20;i++)rules.act(r,i,{op:'vote',round,v:0},baseTime)
        const state=copy(rules.view(r,0))
        const g=boot(party,{state,history:state.history,room})
        g.tap(510)
        assert(g.has('积分走势'))
        if (round===4) assert(g.has('加赛'))
        if (round===5) assert(g.has('20号')&&g.has('领先'))
        g.tap(462,286)
        assert(g.has('6–10'))
        g.tap(521)
        assert.deepEqual(copy(g.s.state),state)
        if(round<5)rules.act(r,0,{op:'next',round},baseTime)
    }
    const h=boot(party)
    h.tap(437);h.tap(400);h.tap(354,42);h.tap(446)
    for(let i=0;i<30&&h.s.state.phase!=='end';i++){
        if(h.s.state.phase==='reveal')h.tap(452)
        else {h.tap(304);h.tap(365)}
    }
    const used=h.s.local.deck.slice(0,h.s.state.round+1)
    h.tap(570)
    assert.equal(h.s.clears,1)
    assert(h.s.record.length>5&&h.s.state.phase==='lobby')
    assert.equal(h.s.state.scores.length,3)
    assert(!h.s.local.deck.slice(0,6).some(id=>used.includes(id)))
    console.log('通过：20 席积分走势/决胜、同桌再战保留战绩且避开旧题')
}
leaderboard()

function relayChoices() {
    for(const v of [0,1]) {
        const g=boot(relay)
        g.tap(437);g.tap(404)
        g.tap(425)
        for(let i=0;i<3;i++)g.tap(425)
        g.tap(594)
        assert(g.has('追梦派'))
        g.tap(351,300)
        g.tap(546)
        g.tap(510)
        assert.equal(g.s.state.step,6)
        assert.equal(g.s.state.last,2,'首棒可以指定追梦派')
        g.tap(425);g.tap(425);g.tap(425)
        assert(g.has('兑现')||g.has('还差'))
        g.tap(425);g.tap(545);g.tap(510)
        assert.equal(g.s.state.last,1,'不指定时轮换')
        g.tap(425);g.tap(425);g.tap(425);g.tap(425+55*v)
        assert(g.s.end)
        assert(g.s.end[1].includes(v?'写给世界':'写给家人'))
        assert(!g.s.end[1].includes(v?'写给家人':'写给世界'))
        assert(g.s.end[1].includes('下次'))
    }
    console.log('通过：单人指定队友、自动轮替、约定提示及真实结尾收件人')
}
relayChoices()
