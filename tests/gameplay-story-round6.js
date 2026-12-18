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

function covenants() {
    for(const [kind,mode,action] of [[4,'献林祈愿',2],[5,'献学育林',0]]) {
        function loadCouncil() {
            const g=launch('今天轮到你当神')
            g.tap(438)
            Object.assign(g.s,{i:15,council:true,kept:3,seals:2,tribes:[[20,8,9,0],[20,8,9,0]]})
            g.resume()
            assert(g.line(mode))
            g.tap(kind===4?459:515)
            assert(!g.s.council)
            return g
        }
        const next=loadCouncil(), legacy=loadCouncil()
        // 第十五世纪之前的旧存档，不会突然把普通联祷改成献祭。
        delete legacy.s.charter
        for(const g of [next,legacy]){g.tap(615);g.resume()}
        assert(next.line(mode,422) && !legacy.line(mode,422))
        const before=copy(next.s), plan=copy(next.read('century('+action+').state.tribes'))
        assert.deepEqual(copy(next.s),before)
        next.tap(459+55*action);legacy.tap(459+55*action)
        assert(next.s.charterUsed && !legacy.s.charterUsed)
        assert.deepEqual(copy(next.s.tribes),plan)
        assert.equal(next.s.seals,legacy.s.seals,'增强沿用已有盟印，不另加消费')
        for(let i=0;i<2;i++){
            const [p,f,k,b]=next.s.tribes[i], prev=legacy.s.tribes[i]
            if(kind===4){assert.equal(f-prev[1],-4);assert.equal(b-prev[3],5)}
            else {assert.equal(k-prev[2],-4);assert(p>=prev[0]);assert(f>=prev[1])}
        }
        if (kind===5) assert(next.s.tribes[1][1] > legacy.s.tribes[1][1], '未被甘霖直接选中的岸也增林')
        next.resume()
        assert(next.s.charterUsed && next.s.history.some(n=>n.includes(mode)))
        next.tap(515) // 第二段正常联祷
        next.s.seals=2
        next.tap(615)
        const repeatPlan=next.read('century('+action+')')
        assert(!repeatPlan.charter,'每局只兑现一次')
        const cancelled=loadCouncil()
        cancelled.tap(615);cancelled.tap(615);cancelled.tap(459+55*action)
        assert(!cancelled.s.charterUsed,'取消联祷不收费')
        const poor=loadCouncil()
        poor.s.tribes[1][kind===4?1:2]=3
        poor.tap(615)
        assert(poor.line('不足 4'))
        poor.tap(459+55*action)
        assert(!poor.s.charterUsed && poor.s.ritual,'不足时可照常联祷')
    }
}
covenants()
console.log('当神 · 议会分路、两种资源交换同预估、取消/余额不足/重复/继续旧档通过')

// R7：回信替题后，两个视角都要记住真正做过的选择。
function letterChoice() {
    for (const send of [3,6]) for (const swap of [false,true]) for (const open of [false,true]) for (const pick of [0,1]) {
        const g=launch('如果那天')
        g.tap(555)
        for(let i=0;i<9;i++) {
            if (i===send) g.tap(535)
            g.tap(409)
        }
        assert(g.s.letter)
        g.tap(580)
        if(!open) g.tap(580)
        if(swap) g.tap(522)
        const chosen=copy(g.read('[fork()['+(2+pick)+'],fork(S.path.map(v=>1-v))['+(3-pick)+']]'))
        g.tap(pick?465:409)
        g.resume()
        const before = copy(g.s)
        for(const side of [0,1]){
            g.tap(143,side?260:79)
            assert(g.line('当年：'+chosen[side]),'边注按该页真实回信记载：'+chosen[side])
            g.tap(596)
        }
        assert.deepEqual(copy(g.s),before)
        g.tap(409)
        g.resume()
        assert(g.line('49岁那年，'+chosen[0]),'终站回响读原题或打开后的回信')
        g.tap(409)
        assert(g.s.end)
    }
    const old=launch('如果那天')
    old.tap(555)
    Object.assign(old.s,{i:11,path:[null,0,0,0,0,0,0,0,0,0,0],letter:{source:0,choice:0,open:true,joined:true}})
    old.resume()
    assert(!old.line('捐船给邮路救援队')&&!old.line('捐船后封存旧事')&&!old.line('把船捐给救援队'),'残缺旧档不猜当年身份')
    old.tap(140,79)
    assert(!old.line('当年：捐船')&&!old.line('当年：把船捐给救援队'))
    old.tap(123,255)
    assert(!old.line('当年：收回信物')&&!old.line('当年：循着呼号出海')&&!old.line('当年：开船寻找失联的人'))
}
letterChoice()
console.log('日记 · 16 条回信路径及残缺旧档的双页边注与回响通过')

function familyChoice() {
    const g=launch('我死后成了祖宗')
    g.tap(438)
    const set = (w,money,people,fire,job) => {
        Object.assign(g.s,{w,g:money,p:people,f:fire,sel:-1})
        g.s.kids[0]={name:'沈长川',t:job}
        g.resume()
    }
    set(1,18,2,4,0)
    assert(g.line('救宅靠务农',415),'旱年人丁紧缺，应让玩家直接识别可救宅的改行')
    g.tap(402)
    assert(g.line('失宅',402)&&g.line('听劝后',457)&&g.line('失宅',568))
    set(1,1,2,4,0)
    assert(g.line('三路皆失宅',415),'无论怎样都失宅时不展示诱导改行的概率')
    g.tap(402);g.tap(568)
    assert(g.s.end[1].includes('人丁耗尽'),'一项归零时明说原因')
    const h=launch('我死后成了祖宗')
    h.tap(438)
    Object.assign(h.s,{w:1,g:1,p:2,f:0,sel:-1})
    h.s.kids[0]={name:'沈长川',t:1}
    h.resume()
    assert(h.line('香火不足',415))
    h.tap(402);h.tap(568)
    assert(h.s.end[1].includes('家产与人丁耗尽'),'两项损耗都需明示')
}
familyChoice()
console.log('祖宗 · 救宅分路、无路可救、香火不足与具体失宅原因通过')

function prayerDeadline() {
    const g=launch('今天轮到你当神')
    g.tap(438)
    const [first,second]=copy(g.read('prayer()'))
    Object.assign(g.s,{i:2,k:1-first[0],tribes:[[18,12,7,2],[18,12,7,2]]})
    g.resume()
    const before=copy(g.s)
    assert(g.line(first[0]?'先切东岸':'先切西岸'),'剩两步且两愿都未完成，指向正确的岸')
    g.redraw()
    assert.deepEqual(copy(g.s),before)
    g.tap(290,first[0]?260:80)
    assert(g.line('步步必应'))
    assert(g.line('将失约',459+55*((first[1]+1)%3)))
    g.tap(459+55*first[1])
    assert.equal(g.s.promised,1)
    g.tap(290,second[0]?260:80)
    g.tap(459+55*second[1])
    assert.equal(g.s.kept,1)
    Object.assign(g.s,{i:3,promised:0})
    g.resume()
    assert(g.line('已赶不上') && g.line('林−2'))
    Object.assign(g.s,{i:2,promised:2})
    g.resume()
    assert(g.line('已应齐'))
    g.s.promised=0
    g.s.tribes[first[0]][0]=0
    g.resume()
    assert(g.line('本轮无法守约') && !g.line('先切'),'不能引导玩家切到已经消亡的一岸')
}
prayerDeadline()
console.log('当神 · 切岸、限步、失约预警与已应齐的反馈通过')
