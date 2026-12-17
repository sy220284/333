// node tests/gameplay-story-round6.js · 模拟 320px 微信入口，解析画布上给玩家看的结果，再点按核对。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const copy = x => JSON.parse(JSON.stringify(x))

function launch(name, seed = 123) {
    const source = new vm.Script(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const storage = {}, events = {}, rows = []
    const ctx = new Proxy({
        measureText: s => ({width: String(s).length * 12}),
        fillText: (s,x,y) => rows.push({s:String(s),x,y}),
        createLinearGradient: () => ({addColorStop() {}}),
        createRadialGradient: () => ({addColorStop() {}})
    }, {get:(o,k) => o[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth:320,windowHeight:568,pixelRatio:2}),
        createCanvas: () => ({getContext: () => ctx}),
        getStorageSync: k => storage[k],
        setStorageSync: (k,v) => { storage[k] = v }
    }
    for (const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on'+e] = cb => { events[e]=cb }
    const random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    let game,frame,now = 20001*86400000
    const read = code => vm.runInContext(code,game)
    function boot() {
        rows.length = 0
        game = vm.createContext({wx, requestAnimationFrame:f=>{frame=f}, Date: class extends Date {static now(){return now}},
            Math:Object.assign(Object.create(Math),{random})})
        source.runInContext(game)
    }
    boot()
    return {
        get s(){return read('S')},
        read,
        line: (part,y) => rows.find(r=>r.s.includes(part) && (y==null || Math.abs(r.y-y)<=22))?.s,
        redraw(){rows.length=0; now+=2200; frame()},
        resume(){events.Hide();boot();events.Show({});this.redraw()},
        tap(y,x=180){
            rows.length=0
            const [ox,oy,scale] = read('[ox,oy,scale]')
            events.TouchStart({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]})
            events.TouchEnd({})
        }
    }
}

function notebook() {
    for (const island of [false,true]) {
        const g=launch('如果那天')
        g.tap(island?556:439)
        for(let i=0;i<5;i++)g.tap(412)
        const early = copy(g.s)
        g.tap(140,80)
        assert(g.line('两页的因果边注'))
        assert(g.line('已写'))
        assert(g.line('未写'))
        assert(!g.line('校报最后一版')&&!g.line('鲸群守望者'))
        assert(g.line(island?'交给邮局':'把我的小说登上去'),'旧选择读取当前页')
        g.tap(123,255)
        assert(g.line(island?'留在灯塔里':'替同桌登寻人启事'),'另页以相反方向核对')
        g.tap(597)
        assert.deepEqual(copy(g.s),early,'试读边注不写进度、不耗资源')
        g.tap(521);g.resume();g.tap(140,80)
        assert(g.line(island?'留在灯塔里':'替同桌登寻人启事'),'交换并读档后边注跟人')
        g.tap(597)
        while(!g.s.end)g.tap(412)
        g.tap(546,265);g.tap(555,180)
        assert.equal(g.s.i,5)
        g.tap(140,245)
        assert(g.line('交换前先看'))
        assert(g.line(island?'留在灯塔里':'替同桌登寻人启事'))
    }
}
notebook()
console.log('日记 · 两篇因果边注，未写真相留白、双页切换、换页续档与重写通过')

function motives() {
    function scene(g,w,skill,t,wealth=22,p=5) {
        Object.assign(g.s,{i:0,w,g:wealth,p,r:1,f:4,sel:-1})
        g.s.kids[0]={name:'沈长川',skill,t}
        g.resume()
    }
    const choose=(g,y,roll)=>{
        const chosen = g.line('听劝 ',y)
        assert(chosen)
        g.read('Math.random=()=>'+roll)
        g.tap(y)
        return {pct:Number(chosen.match(/\d+/)[0]),job:g.s.trade}
    }
    for (const roll of [0.6,0.74,0.9]) {
        const strong=launch('我死后成了祖宗')
        strong.tap(439)
        scene(strong,1,1,0,18,2)
        assert(strong.line('务农',403))
        strong.tap(403)
        assert(strong.line('免失宅'))
        const {pct,job}=choose(strong,458,roll)
        assert(pct>70,'旱年救人应更易说服')
        assert.equal(job,roll*100<pct?2:0)
    }
    const reluctant=launch('我死后成了祖宗')
    reluctant.tap(439)
    scene(reluctant,2,2,0,24,8)
    reluctant.tap(403)
    assert(reluctant.line('珍惜所长'))
    const changed=choose(reluctant,403,.68)
    assert(changed.pct<70)
    assert.equal(changed.job,0)
    const old=launch('我死后成了祖宗')
    old.tap(439)
    scene(old,2,undefined,0,24,8)
    old.tap(403)
    assert(old.line('听劝 70%',403))
    old.tap(568)
    assert.equal(old.s.trade,0)
    assert.equal(old.s.f,5)
}
motives()
console.log('祖宗 · 旱年救急更肯听、逆手艺更难、提示等于实掷、旧档顺志免费通过')
