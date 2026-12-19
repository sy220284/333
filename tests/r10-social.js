const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const party = '全群只有一个正常人', relay = '借我一分钟'
const p = require('../'+party+'/client/rules')
const b = require('../'+relay+'/client/rules')
const now = 1800000000000
const clone = x => JSON.parse(JSON.stringify(x))

function table(id, seed, legacy = false) {
    const r = p.create(0)
    for (const i of [1,2]) p.act(r,i,{op:'join'},now)
    p.openLocal(r,id,seed)
    if (legacy) r.story.version = 1
    p.act(r,0,{op:'start'},now)
    return r
}

function vote(r, choices, uniqueIndividual = false) {
    r.roles = uniqueIndividual ? [1,0,0] : [5,5,5]
    for (const [i,v] of choices.entries()) p.act(r,i,{op:'vote',round:r.round,v},now)
}
function majority(r, axis, uniqueIndividual = false) {
    vote(r, Array(3).fill(r.story.order.indexOf(axis)),uniqueIndividual)
}
function next(r) { p.act(r,0,{op:'next',round:r.round},now) }

function partyScenarios() {
    for (const id of ['island','market']) {
        let balanced = 0
        for(let n=0;n<243;n++){
            const r=table(id,n)
            for(let i=0;i<5;i++){
                // 同一语义的多数选择在不同种子的题卡上可以占不同位置。
                majority(r,Math.floor(n/3**i)%3,true)
                if(i<4) next(r)
            }
            const view=p.view(r,0)
            assert.equal(view.phase,'end')
            assert(view.scene.teamLocked,'常规五轮结局必须独立锁定')
            assert.equal(view.scene.ending.includes('三面都守住'),Math.min(...view.scene.a)>=3)
            balanced+=Number(view.scene.ending.includes('三面都守住'))
        }
        assert.equal(balanced,90,'无并列、无加赛也能靠正常多数票守住三面')
        const r=table(id,792)
        for(const [i,axis] of [0,0,1,1,2].entries()){
            majority(r,axis)
            if(i<4) next(r)
        }
        const team=clone(p.view(r,0).scene)
        assert(r.phase==='reveal' && team.teamLocked && team.ending.includes('三面都守住'))
        for(const axis of [0,1,2]){
            const saved=clone(r)
            next(saved)
            const before=p.view(saved,1)
            assert.equal(before.phase,'vote')
            assert(before.role && !('recap'in before) && !('votes'in before))
            assert.equal(before.scene.ending,team.ending)
            assert.equal(before.scene.effects.length,0)
            majority(saved,axis,true)
            const end=p.view(saved,1)
            assert.equal(end.phase,'end')
            assert.deepEqual(end.scene.a,team.a)
            assert.equal(end.scene.ending,team.ending)
            assert.deepEqual(end.scores,[1,0,0],'个人加赛照常计分')
            assert.equal(end.recap.length,3)
        }
        for(const absent of [false,true]){
            const empty=table(id,117)
            for(let i=0;i<6;i++){
                if(absent) p.act(empty,0,{op:'timeout',round:empty.round},now+180000)
                else vote(empty,[0,1,2])
                if(i<5) next(empty)
            }
            assert.equal(p.view(empty,0).scene.ending,'未达成共识')
        }
        const old=table(id,792,true)
        for(const [i,axis] of [0,0,1,1,2].entries()){
            majority(old,axis)
            if(i<4) next(old)
        }
        const oldTeam=clone(old.story.a)
        assert(!p.view(old,0).scene.teamLocked && !p.view(old,0).scene.ending)
        next(old);majority(old,1)
        assert.notDeepEqual(old.story.a,oldTeam,'R9情境旧档仍让加赛计共同资源')
    }
    assert.equal(fs.readFileSync(party+'/client/rules.js','utf8'),fs.readFileSync(party+'/cloud/room/rules.js','utf8'))
    console.log('R10 派对：两情境各243条正常路径、独立加赛、秘密隔离、缺席/并列及R9兼容通过')
}

function boot(name,saved) {
    const disk={},ev={},texts=[]
    if(saved)disk[name+'@1']=JSON.stringify({active:true,history:[],...saved})
    let app,frame,clock=now
    const canvas=new Proxy({
        fillText:s=>texts.push(String(s)),measureText:s=>({width:[...String(s)].length*12}),
        createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
    },{get:(o,k)=>o[k]??(()=>{})})
    const wx={getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),createCanvas:()=>({getContext:()=>canvas}),
        getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v}
    for(const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+e]=f=>ev[e]=f
    const read=s=>vm.runInContext(s,app)
    function launch(){
        texts.length=0
        app=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return clock}},require:()=>name===party?p:b})
        read(fs.readFileSync(name+'/client/game.js','utf8'))
    }
    launch()
    return {
        get s(){return read('S')},has:s=>texts.some(t=>t.includes(s)),
        tap(y,x=180){texts.length=0;const[a,c,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+x*z,clientY:c+y*z}]});ev.TouchEnd()},
        step(dt=1000){texts.length=0;clock+=dt;frame()},
        reload(){ev.Hide();launch();ev.Show({});this.step(50)}
    }
}
function partyTouch() {
    const r=table('island',792)
    for(const [i,axis] of [0,0,1,1,2].entries()){
        majority(r,axis)
        if(i<4) next(r)
    }
    const g=boot(party,{local:r,user:0,state:p.view(r,0)})
    assert(g.has('共同结局已定') && g.has('三面都守住'))
    g.tap(451)
    assert(g.has('揭晓按席公开') && !g.has('秘密任务'))
    g.tap(304);g.step()
    assert(g.has('加赛只计个人分') && g.has('三面都守住'))
    assert(!g.has('多数选中'))
    const a=clone(g.s.state.scene.a)
    for(let i=0;i<3;i++){
        if(g.s.cover)g.tap(304)
        g.tap(365)
    }
    assert.equal(g.s.state.phase,'end')
    assert.deepEqual(clone(g.s.state.scene.a),a)
    assert(g.has('终轮揭晓') && g.has('三面都守住'))
    console.log('R10 派对触屏：遮屏不露任务、加赛提示、终轮回执与团队结局保持通过')
}
function selectSeats(g,n) {
    const label='同机人数   '+n+' 人'
    for(let i=0;i<5&&!g.has(label);i++)g.tap(329,(g.s.tableSize||3)<n?312:42)
    assert(g.has(label))
}
function relayLobby(n, station=false) {
    const g=boot(relay)
    g.tap(437)
    selectSeats(g,n)
    if(station)g.tap(570)
    g.tap(455)
    return g
}
function driveRelay(g, peek) {
    for(let guard=0;!g.s.end&&guard<16;guard++){
        if(g.s.cover){
            if (peek) peek(g)
            g.tap(304)
        }
        if(g.s.state.owner<0)g.tap(425)
        g.tap(425)
        if(g.s.letter)g.tap(545)
    }
    assert(g.s.end,'15站应从公开触点完成')
}
function relaySeats(){
    const lobby=boot(relay);lobby.tap(437)
    selectSeats(lobby,5)
    assert(lobby.has('15 站') && lobby.has('5 棒'))
    lobby.tap(329,312);lobby.step(100)
    assert(lobby.has('同机人数   5 人'),'新桌上限五席，不回绕也不选第六席')
    lobby.tap(329,42)
    assert(lobby.has('同机人数   4 人'))
    for(let i=0;i<3;i++)lobby.tap(329,42)
    lobby.step(100)
    assert(lobby.has('同机人数   2 人'),'下限两席，继续减少应停住')
    for(let n=2;n<=5;n++){
        const g=relayLobby(n,n%2===0)
        driveRelay(g)
        const seen=new Set(g.s.state.history.filter(v=>/^\d+号 · /.test(v)).map(v=>parseInt(v,10)))
        assert.equal(seen.size,n,'默认完整轮转必须让已报名各席都做决定')
    }
    const g=relayLobby(5)
    for(let i=0;i<4;i++)g.tap(425)
    assert(g.s.letter)
    g.tap(545);assert(g.s.cover && g.s.user===1)
    // 手动轮选一圈，已出手的1号不应挤掉尚未接棒的其他席。
    for(let i=0;i<7;i++){
        g.tap(305,306)
        assert.notEqual(g.s.user,0)
    }
    const nextSeat=g.s.user
    g.reload()
    assert(g.s.cover && g.s.user===nextSeat,'冷启动保留本次交棒位置')
    let defaultSeat = g.s.user
    g.tap(304);g.tap(425);g.step(61000)
    assert(g.s.cover && g.s.state.owner<0 && g.s.user!==defaultSeat && g.s.user!==0,'超时不将机会提前交回已出手者')
    driveRelay(g)
    const old=b.create(0)
    for(let i=1;i<6;i++) b.act(old,i,{op:'join'},now)
    const legacy=boot(relay,{local:old,user:0,state:b.view(old,0),tableSize:6})
    assert(legacy.has('旧六人局') && legacy.has('只有五棒'),'认领前即说明旧六席的参与限制')
    driveRelay(legacy)
    assert.equal(legacy.s.state.count,6,'已有六席存档保留座位')
    assert.equal(legacy.s.state.history.filter(v=>/^\d+号 · /.test(v)).length,15)
    console.log('R10 接力：新桌2至5席、两篇章、手选/超时/冷启动与旧6席完整续玩通过')
}
partyScenarios()
partyTouch()
relaySeats()
