// node tests/gameplay-social-round6.js：检查视觉焦点、触区和画布层不会泄露未揭晓内容。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const party = '全群只有一个正常人', relay = '借我一分钟'
const baseTime = Date.UTC(2026,11,31,23,59,57)
const room = 'b'.repeat(32)
const copy = v => JSON.parse(JSON.stringify(v))
function boot(name, saved, cloud, query) {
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
        getLaunchOptionsSync:()=>({query}),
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


function partyScoring() {
    const rules=require('../'+party+'/client/rules'), r=rules.create(0)
    for (const i of [1,2,3]) rules.act(r,i,{op:'join'},baseTime)
    r.deck=[0,13,23,5,2,1] // 前两题同为假设时间变化，第三题是手机生活
    rules.act(r,0,{op:'start'},baseTime)
    r.roles=[0,1,4,3]
    rules.act(r,0,{op:'vote',round:0,v:1},baseTime)
    rules.act(r,1,{op:'vote',round:0,v:0},baseTime)
    rules.act(r,2,{op:'timeout',round:0},baseTime+180000)
    assert.equal(r.phase,'reveal')
    const view=rules.view(r,0)
    const show=boot(party,{room,state:view,history:view.history})
    assert(show.has('参与 2/4')&&show.has('缺席 2'))
    assert(show.has('并列热门')&&show.has('任务积分领先')&&show.has('1号'))
    assert(!show.has('本轮最像正常人'))
    show.tap(510,63)
    assert(show.has('换票试算'))
    assert.deepEqual(copy(show.s.state),copy(view))
    rules.act(r,0,{op:'next',round:0},baseTime)
    r.roles=[2,3,4,1]
    const before=boot(party,{room,state:rules.view(r,0)})
    assert(before.has('2号同类旧票：暂停时间'))
    rules.act(r,1,{op:'vote',round:1,v:2},baseTime)
    rules.act(r,2,{op:'redraw',round:1},baseTime)
    const after=boot(party,{room,state:rules.view(r,0)})
    assert(after.has('2号同类旧票：暂停时间'))
    assert(!after.has('查清原因 · 旧票')&&!after.has('3号本轮'))
    assert(!('recap' in after.s.state))
    rules.act(r,0,{op:'timeout',round:1},baseTime+180000)
    rules.act(r,0,{op:'next',round:1},baseTime)
    r.roles[0]=2
    const different=boot(party,{room,state:rules.view(r,0)})
    assert(different.has('无同类旧票')&&!different.has('暂停时间'))
    rules.act(r,0,{op:'timeout',round:2},baseTime+180000)
    const empty=boot(party,{room,state:rules.view(r,0)})
    assert(empty.has('参与 0/4')&&empty.has('没有热门'))
    const same=boot(party)
    same.tap(437);same.tap(400);same.tap(446)
    for(let i=0;i<4;i++){same.tap(304);same.tap(365)}
    assert(same.has('参与 4/4')&&same.has('热门选择'))
    assert(!same.has('秘密任务'))
    console.log('通过：四席同机、房间含缺席/全缺席、热门并列/任务榜分离、同题材旧票隔离')
}
partyScoring()

const relayRules=require('../'+relay+'/client/rules')
function sendLetter(mode,guess) {
    const r=relayRules.create(0)
    relayRules.act(r,1,{op:'join'},baseTime)
    relayRules.act(r,0,{op:'claim',round:0},baseTime)
    for(const step of [0,1])relayRules.act(r,0,{op:'move',round:0,step,v:0},baseTime)
    relayRules.act(r,0,{op:'move',round:0,step:2,v:0,letterMode:mode,guess,fund:true},baseTime)
    return r
}
function letterScoring() {
    assert.equal(relayRules.view(relayRules.create(0),0).letterMode,2)
    const direct=sendLetter(2,undefined), oldDirect=sendLetter(undefined,undefined)
    assert.equal(direct.a[0],oldDirect.a[0]+1)
    assert.equal(direct.direct,1)
    assert(!direct.sealed)
    assert.equal(direct.fund.choice,oldDirect.fund.choice)
    const correct=sendLetter(2,1), wrong=sendLetter(2,0), legacy=sendLetter(undefined,0)
    assert.deepEqual(copy(relayRules.view(correct,1)),copy(relayRules.view(wrong,1)), '选择与其奖惩版本在开封前不公开')
    assert(!('mode' in relayRules.view(correct,0)))
    for(const r of [correct,wrong,legacy]){
        relayRules.act(r,1,{op:'claim',round:1},baseTime)
        relayRules.act(r,1,{op:'move',round:1,step:3,v:1},baseTime)
    }
    assert.equal(correct.a[1],wrong.a[1]+2)
    assert.equal(wrong.a[2],legacy.a[2]-2)
    assert(wrong.reply.includes('未猜中')&&!wrong.reply.includes('梦想 +2'))
    assert(legacy.reply.includes('梦想 +2'))
    const modern=boot(relay)
    modern.tap(437);modern.tap(405)
    for(let i=0;i<4;i++) modern.tap(425)
    modern.tap(594)
    assert(modern.has('稳妥直交')&&modern.has('未猜中不加分'))
    modern.tap(545)
    assert.equal(modern.s.state.direct,1)
    const old=sendLetter(undefined,undefined)
    // 老云服务未广告能力：同一个客户端仍按旧结算呈现交棒选项。
    relayRules.act(old,1,{op:'claim',round:1},baseTime)
    for(const step of [3,4])relayRules.act(old,1,{op:'move',round:1,step,v:0},baseTime)
    const state=relayRules.view(old,1);delete state.letterMode
    const oldRoom=boot(relay,{state,room,letter:{round:1,step:5,seat:1,v:0}})
    assert(oldRoom.has('猜错梦想 +2')&&oldRoom.has('不猜，直接交棒'))
    console.log('通过：直交与猜测有明确收益差，旧云/旧封预测/新房同机兼容')
}
letterScoring()

function lifespan() {
    const names=['领回家','去学画画','留在老家','租带院的房子','和朋友合住','卖画还债','改成社区书屋','给他买相机','画一张速写','合作出版','修好屋顶','办家庭影展','社区教画','寻找画中人','写给家人']
    const game=boot(relay)
    game.tap(437);game.tap(455)
    for(const name of names){
        if(game.s.cover)game.tap(304)
        if(game.s.state.owner<0)game.tap(425)
        const index=game.s.state.q.indexOf(name)-1
        assert(index>=0,JSON.stringify(game.s.state.q))
        game.tap(425+55*index)
        if(game.s.letter)game.tap(545)
    }
    assert(game.s.end)
    assert(game.s.end[1].includes('6 组人生回响'))
    assert.deepEqual(game.s.history.filter(v=>v.includes('→')).length,6)
    assert(game.s.history.some(l=>l.includes('六岁「领回家」→二十岁')))
    assert(game.s.history.some(l=>l.includes('三十五岁「给他买相机」→五十五岁')))
    const save=copy(game.s)
    game.resume(1000,true)
    assert.deepEqual(copy(game.s.history),save.history)
    game.tap(490)
    assert(game.has('因果回看'))
    console.log('通过：15 站触屏通关、6 组真实起因→后果与结局存档')
}
lifespan()

async function roomCompatibility() {
    const rules=require('../'+relay+'/cloud/room/rules')
    const code=new vm.Script(fs.readFileSync(relay+'/cloud/room/index.js','utf8'))
    let row,retries=0,clock=baseTime
    const db={
        command:{set:r=>({replacement:r})},
        collection:()=>({add:async({data})=>{row=structuredClone(data)}}),
        async runTransaction(body) {
            for(let i=0;i<4;i++){
                const old=row;let state
                const ref={get:async()=>({data:structuredClone(old)}),
                    update:async({data})=>{state=structuredClone(data.r.replacement)}}
                const result=await body({collection:()=>({doc:()=>ref})})
                if(old!==row){retries++;continue}
                if(state)row={...old,r:state}
                return result
            }
            throw Error('重试用尽')
        }
    }
    const clients={}
    function api(uid) {
        const exports={}
        const cloud={init(){},getWXContext:()=>({OPENID:uid}),database:()=>db}
        code.runInNewContext({exports,console:{error(){}},Date:class extends Date{static now(){return clock}},
            require:s=>s==='wx-server-sdk'?cloud:s==='crypto'?require('node:crypto'):rules})
        return (op,fields={})=>exports.main({room:row?._id,op,...fields})
    }
    for (const uid of ['new','old','other-old'])clients[uid]=api(uid)
    const a=clients.new,b=clients.old,c=clients['other-old']
    const created=await a('create')
    assert(/^[a-f0-9]{32}$/.test(created.room) && created.state.letterMode===2)
    const oldJoined=await b('join')
    assert.equal(oldJoined.state.i,1)
    assert.equal((await c('join')).state.i,2)
    await a('claim',{round:0})
    for(let step=0;step<2;step++)await a('move',{round:0,step,v:0})
    // 第一棒采用新版预测；下一棒是旧客户端，仍按发送时的新封版本开封。
    const sealed={round:0,step:2,v:0,letterMode:2,guess:0,fund:true}
    const commit=await Promise.all([a('move',sealed),a('move',sealed)])
    assert.equal(commit.filter(v=>v.state).length,1)
    const pending=(await b('join')).state
    assert(pending.waiting&&pending.fund&&pending.letterMode===2)
    assert(!('guess' in pending)&&!('sealed' in pending))
    clock+=61000
    await b('claim',{round:1})
    clock+=61000
    const recovered=(await a('read')).state
    assert(recovered.waiting&&recovered.fund,'超时换人不丢封存')
    await c('claim',{round:2})
    // 只读回执不会偷偷提交；两个重放写入在模拟事务里只生效一次。
    const open=()=>c('move',{round:2,step:3,v:1})
    const results=await Promise.all([open(),open()])
    assert.equal(results.filter(v=>v.state).length,1)
    assert.equal((await a('read')).state.opened,1)
    assert((await b('join')).state.reply.includes('未猜中'))
    assert(retries>=2)
    // 接着给同一房间一个旧式（没有 mode）预测，之后由新版端解封时仍按旧奖。
    await c('move',{round:2,step:4,v:0})
    await c('move',{round:2,step:5,v:0,guess:1})
    await a('claim',{round:3})
    await a('move',{round:3,step:6,v:0})
    assert((await b('read')).state.reply.includes('梦想 +2'))
    await a('move',{round:3,step:7,v:0})
    const before=(await b('read')).state
    const hand={round:3,step:8,v:0,letterMode:2}
    const dup=await Promise.all([a('move',hand),a('move',hand)])
    assert.equal(dup.filter(v=>v.state).length,1)
    const got=(await a('read')).state
    assert.equal(got.step,before.step+1)
    assert.equal(got.direct,1)
    assert.equal(got.history.filter(s=>s.includes('稳妥交棒')).length,1)
    assert(!got.waiting)
    console.log('通过：房号、混版本封存和解封、超时读回及事务冲突不双记')
}
roomCompatibility().catch(e=>{console.error(e);process.exitCode=1})

async function coldInvite() {
    for(const supportsMode of [false,true]) {
        const r=relayRules.create(0)
        relayRules.act(r,1,{op:'join'},baseTime)
        relayRules.act(r,0,{op:'claim',round:0},baseTime)
        for(let i=0;i<2;i++) relayRules.act(r,0,{op:'move',round:0,step:i,v:0},baseTime)
        const sent=[]
        const cloud={init(){},async callFunction({data}){
            sent.push(copy(data))
            assert.equal(data.room,room)
            relayRules.act(r,0,data,baseTime)
            if(data.op==='move')throw Error('server committed, then response lost')
            const state=copy(relayRules.view(r,0))
            if(!supportsMode)delete state.letterMode
            return {result:{room,state,now:baseTime}}
        }}
        const game=boot(relay,undefined,cloud,{room})
        assert(game.has('接受邀请'))
        game.tap(404)
        await game.settle()
        assert(game.s.room===room&&!game.s.local)
        game.tap(425)
        assert(game.has(supportsMode?'稳妥直交':'不猜，直接交棒'))
        game.tap(545);game.tap(545)
        await game.settle()
        assert.deepEqual(sent.map(x=>x.op),['join','move','read'])
        assert.equal(sent[1].letterMode,supportsMode?2:undefined)
        assert.equal(game.s.state.step,3)
        assert.equal(game.s.state.direct,supportsMode?1:undefined)
        assert(!game.s.letter&&!game.s.syncDue)
    }
    console.log('通过：冷启动相同邀请链接、按服务能力降级、丢回执只读核对')
}
coldInvite().catch(e=>{console.error(e);process.exitCode=1})

// 公开揭晓：后排玩家默认看自己的四人页，点试算不应误算本页首席或 1 号。
// 过往只有记录文本、没有 recap 的房间也要遵循同一定位。
function seatAtReveal() {
    const rules=require('../'+party+'/client/rules'), r=rules.create(0)
    for(let i=1;i<20;i++) rules.act(r,i,{op:'join',name:'席位'+(i+1)},baseTime)
    r.deck[0]=0
    rules.act(r,0,{op:'start'},baseTime)
    for(let i=0;i<20;i++)rules.act(r,i,{op:'vote',round:0,v:i%3},baseTime)
    for(const legacy of [false,true]) {
        const state=copy(rules.view(r,19))
        if(legacy)delete state.recap
        const game=boot(party,{room,state,history:state.history})
        assert(game.has('席位 17–20 / 20')&&game.has('席位20')&&game.texts.includes('你'),'本人未定位到 20 号')
        assert(game.has('超能力大清仓，只能带走一种'),'揭晓缺少投票时的题目')
        game.tap(510,60)
        assert(game.has('席位20 · ')&&game.has('原票 · 读懂人心'))
        game.tap(510)
        game.tap(402,52)
        game.step()
        assert(game.has('席位 13–16 / 20')&&!game.texts.includes('你'))
        game.tap(510,60)
        assert(game.has('席位13 · ')&&game.has('原票 · 暂停时间'))
        game.tap(510)
        assert(game.has('席位 13–16 / 20'))
        assert.deepEqual(copy(game.s.state),state)
    }
    const table=boot(party)
    table.tap(437);table.tap(400);table.tap(355,317);table.tap(446)
    for(let i=0;i<8;i++){table.tap(304);table.tap(365)}
    assert(table.has('席位 1–4 / 8')&&table.has('公开记分')&&!table.texts.includes('你'))
    console.log('通过：20 席本人翻页与原票试算、旧房纯文本回放、同机公开计分')
}
seatAtReveal()

// 按屏幕上两种交棒方式的预告核对真实到账；草稿不落账，封存前后不泄露选项。
function handoffBalances() {
    for(const fund of [false,true]) for(const guess of [false,true]) {
        const g=boot(relay)
        g.tap(437);g.tap(455)
        for(let i=0;i<4;i++) g.tap(425)
        g.tap(594)
        const before=copy(g.s.state)
        assert.equal(before.a[0],11)
        assert(g.has('坐船去远方看看')&&g.has('封存预测 · 租带院子的房子'),'交棒页应沿用两位玩家看到的选择原文')
        if(fund)g.tap(206)
        const left=fund?7:9
        assert(g.has('封存后积蓄 '+left)&&g.has('直交后积蓄 '+(left+1)))
        assert.deepEqual(copy(g.s.state),before)
        g.tap(guess?425:545)
        assert.equal(g.s.state.a[0],guess?left:left+1)
        assert(g.s.cover&&!g.has('租带院子的房子')&&!g.has('封存后积蓄'))
        g.tap(304);g.tap(425)
        assert(g.has('租带院子的房子')&&!g.has('号猜你会'))
    }
    const draft=boot(relay)
    draft.tap(437);draft.tap(455);draft.tap(425);draft.tap(425);draft.tap(480);draft.tap(425)
    draft.tap(594)
    assert(draft.has('积蓄不足 2')&&draft.has('封存后积蓄 1')&&draft.has('直交后积蓄 2'))
    draft.tap(206)
    assert(!draft.s.letter.fund,'直交奖励不能提前用于托付')
    const old=copy(draft.s)
    delete old.letter.letterMode
    const resumed=boot(relay,old)
    resumed.tap(304)
    assert(resumed.has('不猜，直接交棒')&&resumed.has('直交后积蓄 1'))
    resumed.tap(545)
    assert.equal(resumed.s.state.a[0],1,'旧草稿不能凭空多出启动金')
    console.log('通过：封存或直交各自到账、托付开关、积蓄不足、同名选项与旧草稿')
}
handoffBalances()
