// node tests/gameplay-social-round6.js：检查视觉焦点、触区和画布层不会泄露未揭晓内容。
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
