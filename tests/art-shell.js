// 外壳美术合约：独立游戏可装饰四个部位，未订阅时不改画面；按键和读档仍归外壳。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const shell = fs.readFileSync('shared/shell.js', 'utf8')
const title = '未来的我正在求救'
const result = ['第七条时间线', '信号仍在\n十年后的世界没有忘记你\n'+Array(6).fill('这一段需要完整阅读').join('\n')]
function boot(hook = '', {load = true} = {}) {
    const trace=[], effects=[], storage={}
    const c = new Proxy({
        globalAlpha: 1,
        fillText: (s,x,y) => trace.push(['text',s,x,y,c.font]),
        measureText: s => ({width:String(s).length * 13}),
        createLinearGradient: () => ({addColorStop(){}}),
        createRadialGradient: () => ({addColorStop(){}})
    },{
        get: (o,k) => o[k] ?? ((...args)=>trace.push([k,...args]))
    })
    let now=1800000000000
    const env=vm.createContext({
        trace, result, Date: class extends Date {static now(){return now}},
        requestAnimationFrame(){},
        wx:{
            createCanvas:()=>({getContext:()=>c}),
            createImage:()=>({set src(x){if(load)this.onload()}}),
            getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),
            getStorageSync:k=>storage[k],
            setStorageSync:(k,v)=>{storage[k]=v;effects.push('save')},
            shareAppMessage:()=>effects.push('share'),
            onTouchStart(){},onTouchMove(){},onTouchEnd(){},onHide(){},onShow(){}
        }
    })
    vm.runInContext(`const title=${JSON.stringify(title)},accent='#9fd8f4',intro='简介';
        function fresh(){return {}}; function art(){}; function play(){illustration(70,190)}
        ${hook}
        ${shell}`,env)
    const run=code=>vm.runInContext(code,env)
    const snap=()=>{
        trace.length=0;effects.length=0
        run('render()')
        const state=run('JSON.stringify(S)')
        const hits=JSON.parse(run('JSON.stringify(buttons)'))
        return {trace:JSON.parse(JSON.stringify(trace)),effects:effects.slice(),state,hits}
    }
    return {run,snap,trace,effects,advance:ms=>now+=ms}
}
const wrapState = ['home','scene','result']
const drawable = `function paintGameArt(part, bound) {
    trace.push(['hook',part,bound.x,bound.y,bound.w,bound.h]);
    c.translate(240,260); c.fillRect(-300,-300,500,500); return true;
}`
function setScreen(app,part) {
    if(part !== 'home')app.run("S.active=true;S.resultWorld='如果那天'")
    if(part === 'result')app.run('S.end=result')
}
for(const load of [true,false]){
    for (const part of wrapState) {
        const a=boot('',{load}), b=boot(drawable,{load})
        for(const app of [a,b])setScreen(app,part)
        const before=a.snap(), after=b.snap()
        const expected={
            home:[['hook','home',0,0,360,190]],
            scene:[['hook','scene',0,70,360,190]],
            result:[['hook','result',0,57,360,190],['hook','resultBody',14,254,332,210]]
        }[part]
        assert.deepEqual(after.trace.filter(([cmd])=>cmd==='hook'),expected)
        for(const bound of expected) {
            const i=after.trace.findIndex(e=>JSON.stringify(e)===JSON.stringify(bound))
            assert.deepEqual(after.trace.slice(i-4,i).map(a=>a[0]),['save','beginPath','rect','clip'])
            assert.deepEqual(after.trace[i-2].slice(1),bound.slice(2))
            assert.deepEqual(after.trace[i+3],['restore'])
        }
        if(load) assert.deepEqual(after.trace.filter(([cmd])=>cmd==='drawImage'),before.trace.filter(([cmd])=>cmd==='drawImage'),'插画来源和裁切不能改变')
        assert.deepEqual(after.hits,before.hits,'装饰不能添加或覆盖触区')
        assert.deepEqual([after.state,after.effects],[before.state,before.effects],'装饰不触发存档或分享')
        const unchanged=t=>t.filter(([cmd,...e])=>cmd==='text'&&!['蓝线','白线','灰线'].includes(e[0]))
        assert.deepEqual(unchanged(after.trace),unchanged(before.trace),'保留标题、结局、分享和按钮的文字与位置')
        if(part==='result') {
            const plate=after.trace.findIndex(a=>a[0]==='hook'&&a[1]==='resultBody')
            const body=after.trace.findIndex(a=>a[0]==='text'&&a[1]===result[0])
            assert(plate<body&&body>0,'不盖住结局正文')
        }
    }
}
const untouched=boot(), ignore=boot('function paintGameArt(part) { if (part === "home") return true }')
for(const a of [untouched,ignore])setScreen(a,'result')
const omit=t=>t.filter(([cmd])=>!['save','restore','beginPath','clip','rect'].includes(cmd))
assert.deepEqual(omit(ignore.snap().trace),omit(untouched.snap().trace),'部分订阅不改变另一界面')

const toast=boot()
toast.run("S.active=true;toast('请先接通全部证词，核对灯号之后再选择对应时刻')")
const display=toast.snap()
const labels=display.trace.filter(([cmd,s])=>cmd==='text'&&('请先接通全部证词，核对灯号之后再选择对应时刻').includes(s)&&s)
assert.equal(labels.length,2,'长通知应至少能分成两行清晰阅读')
assert.equal(labels.map(a=>a[1]).join(''),'请先接通全部证词，核对灯号之后再选择对应时刻','不丢通知文案')
assert(labels.every(([,s,x,y])=>x>=20&&x<255&&y>=7&&y<=46),'通知留在标题栏：不占原图和菜单')
assert(display.hits.some(({x,y,w,h})=>x===278&&y===7&&w===64&&h===39))
toast.advance(2010)
assert(!toast.snap().trace.some(([cmd,s])=>cmd==='text'&&s.startsWith('请先接通')))
// 多行结局有完整页面；长版编辑只调整预览行距和展开热区，不占下方查看记录。
const long = boot()
setScreen(long,'result')
const pane=long.snap()
const longButton=pane.hits.find(b=>b.x===88&&b.w===184)
assert.deepEqual(longButton,{x:88,y:430,w:184,h:34},'长文展开在小屏至少约 27px 高')
assert(pane.hits.some(b=>b.x===18&&b.y===468&&b.w===324&&b.h===46),'原本的查看记录热区不动')
const previewLines=pane.trace.filter(([cmd,s,x,y])=>cmd==='text'&&y>=300&&y<430)
assert.equal(previewLines.length,7)
assert(previewLines.every(([,s,x,y])=>y+8<=longButton.y))
long.run("buttons.find(b=>b.x===88&&b.w===184).f()")
const full=long.snap()
assert(full.trace.some(([cmd,s])=>cmd==='text'&&s==='完整结局'))
assert.equal(long.run('S.end[1]'),result[1])

// 可选大字版的换行、展开和触区单独验证，未订阅仍保持上方默认布局。
const large = boot('function resultTextLayout(){return {size:18,lineHeight:22,maxLines:6}}')
setScreen(large,'result')
const big=large.snap()
const bigLines=big.trace.filter(([cmd,s,x,y])=>cmd==='text'&&y>=300&&y<430)
assert.equal(bigLines.length,6)
assert(bigLines.every(([,s,x,y,font],i)=>font==='18px sans-serif'&&y===303+22*i&&y+9<=longButton.y))
assert.deepEqual(big.hits,pane.hits,'改变字号后，查看记录和展开仍在原触区')
large.run("buttons.find(b=>b.x===88&&b.w===184).f()")
const bigFull=large.snap().trace.filter(([cmd,s,x,y])=>cmd==='text'&&x===26&&y>=102&&y<540)
assert.deepEqual(bigFull.map(e=>e[1]).join('\n'),result[1])
assert(bigFull.every(e=>e[4]==='18px sans-serif'),'展开后的正文仍用较大字号')
console.log('通过：四层美术裁切、未订阅回退、结局触区和长提示不压现场')
