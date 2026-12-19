// node tests/art-social-round5.js：检查视觉焦点、触区和画布层不会泄露未揭晓内容。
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

function partyArt() {
    const g=boot(party)
    g.tap(437);g.tap(400)
    assert(g.has('派对圆桌'))
    g.tap(446)
    assert(g.has('背面朝上')&&!g.has('秘密任务'))
    const cover=g.texts.slice()
    const seat=g.s.local.roles[g.s.user]
    g.s.local.roles[g.s.user]=(seat+1)%6
    g.s.state.role=require('../'+party+'/client/rules').view(g.s.local,g.s.user).role
    g.step()
    assert.deepEqual(g.texts,cover,'封面不因待揭开的任务改变')
    g.tap(304);g.step(700)
    assert(g.has('秘密任务 · ')&&g.has('第 1 / 5 轮'))
    g.tap(365);g.tap(365)
    assert.equal(g.s.state.total,1)
    for (let i=0;i<3;i++) {g.tap(304);g.tap(365+i*55)}
    assert.equal(g.s.state.phase,'reveal')
    assert(g.has('公开记分'))
    g.tap(510);assert(g.has('积分走势'))
    g.tap(518)
    assert(g.has('本轮揭晓'))
}
function relayArt(){
    const g=boot(relay)
    g.tap(437)
    assert(g.has('五棒接力'))
    g.tap(455);g.tap(425)
    for (let i=0;i<3;i++)g.tap(425)
    g.tap(594)
    assert(g.has('下一棒') && g.has('封存预测'))
    g.tap(425)
    assert(g.s.cover&&g.s.state.waiting)
    assert(g.has('原封递交')&&!g.has('封存预测')&&!g.has('猜中'))
    const labels=g.texts.slice()
    g.s.local.sealed.guess=1-g.s.local.sealed.guess
    g.step()
    assert.deepEqual(g.texts,labels,'原封页不能携带猜测或所选项')
    g.tap(304);g.tap(425);g.tap(425)
    assert(g.has('号猜你会'))
    const h=boot(relay)
    h.tap(437);h.tap(405)
    for (let i=0;i<30&&!h.s.end;i++) {
        const p=h.s.state
        h.tap(h.s.letter?545:p.owner>0||p.owner<0&&p.last===0?510:425)
    }
    assert(h.s.end?.[1].includes('八十岁，最后一封信写给家人。'))
}
partyArt()
relayArt()
console.log('通过：两款视觉状态、交接保密、热区和单人完整收信路径')
