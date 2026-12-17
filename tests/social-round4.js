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
    r.tap(206)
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
    for(let n=2;n<=6;n++) {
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
    console.log('通过：同机 3～8 人投票、2～6 人接力与改选下一棒')
}
localSeats()
