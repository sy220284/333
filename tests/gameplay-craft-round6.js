// 回归第四轮两条可选决策。直接加载实际客户端，按 320 宽的触点和帧时钟运行。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function launch(name, old, seed) {
    let now = 1800000000000, frame
    const events = {}, labels = [], data = new Map()
    if (old) data.set(name + '@1', JSON.stringify(old))
    const gradient = () => ({addColorStop(){}})
    const ctx = new Proxy({
        createLinearGradient: gradient, createRadialGradient: gradient,
        measureText: s => ({width: String(s).length * 12}), fillText: s => labels.push(String(s))
    }, {get: (obj, k) => obj[k] || (() => {})})
    const wx = {
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 640, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => ctx}), createImage: () => ({}),
        getStorageSync: k => data.get(k), setStorageSync: (k, v) => data.set(k, v)
    }
    for (const k of ['TouchStart', 'TouchMove', 'TouchEnd', 'Hide', 'Show']) wx['on' + k] = fn => events[k] = fn
    const math=Object.create(Math)
    if (seed != null) math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
    const context = vm.createContext({wx, Math:math, Date: class extends Date {static now(){return now}}, requestAnimationFrame: f => frame = f})
    const read = s => vm.runInContext(s, context)
    read(fs.readFileSync(name + '/client/game.js', 'utf8'))
    const [ox, oy, scale] = read('[ox,oy,scale]')
    return {
        read,
        get s() { return read('S') },
        get labels() { return labels.slice() },
        has: str => labels.some(v => v.includes(str)),
        tap(x, y, type = 'TouchStart') {
            labels.length = 0
            events[type]({touches: [{clientX: ox + scale*x, clientY: oy + scale*y}]})
        },
        tick(ms = 20) { labels.length = 0; now += ms; frame() },
        end: events.TouchEnd,
        save() { events.Hide(); return JSON.parse(data.get(name + '@1')) }
    }
}

const race = '你画的它活了', auction = '万物有价'
function runner() {
    const g = launch(race)
    g.tap(180, 553)
    for (let i = 0; i <= 44; i++) {
        const t = i * Math.PI / 22
        g.tap(180 - 88*Math.cos(t), 250 + 85*Math.sin(t), i ? 'TouchMove' : 'TouchStart')
    }
    g.end()
    g.tap(85, 520)
    assert(g.s.race && g.s.rally)
    return g
}
function zeroBudgets() {
    const g=launch(auction, null, 20)
    g.tap(180,435)
    for(let i=0;i<9;i++)g.tap(265,520)
    assert.deepEqual(Array.from(g.s.cash),[0,0],'同一标准日光局，九次放弃可耗尽两家预算')
    const prefs=Array.from(g.s.rivals)
    g.tap(265,520)
    assert(g.s.last.includes('无人出价') && !g.s.last.includes('拍下了'), '零元无人举牌是真流拍')
    assert.deepEqual(Array.from(g.s.rivals),prefs)
    assert.equal(g.s.life,70,'流拍不免每轮一年')
    assert.equal(g.s.ledger.at(-1).outcome,'流拍')
    const chance=launch(auction,null,20)
    chance.tap(180,435)
    for(let i=0;i<9;i++)chance.tap(265,520)
    chance.tap(270,205);chance.tap(270,205)
    assert.equal(chance.s.bid,1,'没有对手出价时玩家仍可一岁起拍')
    chance.tap(85,522)
    assert.equal(chance.s.ledger.at(-1).paid,1)
    assert.equal(chance.s.ledger.at(-1).outcome,'成交')
    const night=launch(auction,null,20)
    night.tap(180,553);night.tap(266,521);night.tap(266,521)
    assert.equal(night.s.ledger[1].night,3)
    assert.equal(night.s.ledger[1].paid,0)
    assert.equal(night.s.ledger[1].before,67)
    assert.equal(night.s.ledger[1].after,69)
}
function ledger() {
    const first=launch(auction)
    first.tap(180,435)
    const old=first.save();old.deck=[0,1,3,2,4,5,6,7,8,9];old.rivals=[1,1]
    const g=launch(auction,old);g.read('Math.random = () => 0')
    g.tap(265,610);g.tap(85,180);g.tap(180,507);g.tick(350)
    g.tap(268,205);g.tap(268,205);g.tap(85,520)
    g.tap(265,520);g.tap(265,520)
    for(let k=0;k<3;k++)g.tap(306,450)
    g.tap(85,520)
    const [firstLot,skip,,pair]=g.s.ledger
    assert.equal(firstLot.before-firstLot.bid-1+firstLot.renew,firstLot.after)
    assert.equal(skip.paid,0)
    assert.equal(pair.pledge,6)
    assert.equal(pair.echoFrom,0)
    assert.equal(pair.after,g.s.life)
    assert.equal(g.s.ledger.length,4)
    g.tap(85,602)
    assert(g.has('逐槌账本') && g.has('回响约 +6 年'))
    const again=launch(auction,g.save())
    assert(again.has('第 4 槌'))
    again.tap(85,535)
    assert(again.has('第 3 槌'))
    again.tap(180,602)
    assert(!again.s.ledgerOpen && again.s.i===4)
    assert(again.s.history.some(x=>x.includes('入场 −1 年')&&x.includes('回响约 +6 年')),'标准结局记录保留实际账次')
}
function practice() {
    const g=runner()
    const old=g.save()
    old.race=false;old.best=[9.61];old.stage=1;old.totalStars=4;old.rival={pts:old.pts,scores:[9.3,9.8,10.2],id:'sample'}
    const game=launch(race,old)
    game.tap(85,611)
    assert(game.has('试跑对照') && game.has('一起试跳'), '有清晰下一动作，可从赛前跳过')
    assert(game.has('原稿') && game.has('拉高版'))
    game.tap(180,476)
    for(let i=0;i<25;i++)game.tick(50)
    assert(game.has('落点') && game.has('滞空'), '双轨对照实际落点和滞空')
    let left=game.labels.find(s=>s.includes('落点')&&s.includes('原稿'))
    const high=game.labels.find(s=>s.includes('拉高版')&&s.includes('落点'))
    const stats = label => label.match(/落点 (\d+) 米 · 滞空 (\d+\.\d+) 秒/).slice(1).map(Number)
    assert(stats(high)[1] > stats(left)[1], '同起跳线真正比较不同滞空')
    game.tap(260,530)
    assert(game.has('拉宽版'))
    game.tap(180,604)
    assert(!game.s.practiceOpen && !game.s.race)
    assert.deepEqual(Array.from(game.s.best),[9.61])
    assert.equal(game.s.stage,1)
    assert.equal(game.s.totalStars,4)
    assert.equal(game.s.rival.id,'sample')
    game.tap(85,520)
    assert(game.s.race,'不试跑也可直接继续正式比赛')
    const tiny=launch(race)
    tiny.tap(180,438)
    for(let i=0;i<=24;i++){
        const t=i*Math.PI/12
        tiny.tap(180+7.7*Math.cos(t),270+32*Math.sin(t),i?'TouchMove':'TouchStart')
    }
    tiny.end()
    assert(tiny.read('shape().w < 18'))
    tiny.tap(85,611)
    assert(tiny.has('一起试跳'),'合法的窄原稿切拉高也不崩')
}
// 第七轮：旧画稿必须等新稿真正成形才替换；出价、放弃各自按真实规则试算。
function keepDrawing() {
    const old = runner().save()
    Object.assign(old, {race:false, retry:true, lastRace:{won:false, collisions:2, left:40}})
    const g = launch(race,old)
    const original = g.read('encodePts()')
    g.tap(180,250)
    g.end()
    assert.equal(g.read('encodePts()'), original, '误点画板不能擦掉完整图形')
    g.tap(60,180)
    for(let i=1;i<=8;i++) g.tap(60+i*28,181,'TouchMove')
    g.tick(30)
    assert(g.has('向上或向下'), '提示细长画稿缺少哪一维')
    const restored = launch(race,g.save())
    assert.deepEqual(restored.save().pts,old.pts,'未成形就切后台也不丢原稿')
    const edit=launch(race,old)
    const stroke=[[65,300],[65,265],[130,244],[230,244],[285,265],[285,300],[65,300],[65,255]]
    stroke.forEach(([x,y],i)=>edit.tap(x,y,i?'TouchMove':'TouchStart'))
    edit.end();edit.tick(60)
    assert.notEqual(edit.read('encodePts()'),original)
    assert(edit.has('滑翔')&&!edit.has('撞栏 2 次'),'新稿显示自己的尾招，而不是上只的败因')
    assert(!edit.s.retry && !edit.s.lastRace)
    edit.tap(85,520)
    assert(edit.s.race && edit.s.m.tail==='glide')
    const wipe=launch(race,old)
    wipe.tap(261,518)
    assert.equal(wipe.s.pts.length,0,'明确擦除仍然生效')
}

function costs() {
    const g=launch(auction,null,20)
    g.tap(180,435)
    assert(g.has('扣 1 · 余 79 年'))
    g.read('S.bid=7; S.price=7; S.buyer=0; render()')
    assert(g.has('同价落败 · 余 79 年'))
    g.tap(86,521)
    assert.equal(g.s.life,79)
    assert(g.read('ledgerYield(S.ledger[0])').includes('同价'))
    g.read('S.bid=6; S.price=7; S.buyer=0; render()')
    assert(g.has('拍不到 · 余 78 年'))
    g.tap(86,521)
    assert(g.read('ledgerYield(S.ledger[1])').includes('差 2 年'))
    assert(!g.read('ledgerYield(S.ledger[1])').includes('同价'))
    const night=launch(auction,null,20)
    night.tap(180,552)
    assert(night.has('扣 1 · 余 67 年'))
    night.tap(267,521)
    assert(night.has('返 3 · 余 69 年'))
    const old=night.save()
    const resumed = launch(auction,old)
    assert(resumed.has('返 3 · 余 69 年'))
    resumed.tap(267,521)
    assert.equal(resumed.s.life,69)
    const losing=launch(auction,{...old,bid:1,price:3,buyer:1})
    assert(losing.has('拍不到 · 余 66 年'))
    losing.tap(86,521)
    assert.equal(losing.s.life,66,'出价未中不算连放')
    const last=launch(auction,{...old,night:false,life:2,bid:1,price:3,buyer:1})
    assert(last.has('余 1 年离场'))
    const blind=launch(auction,{...old,cash:[0,0],bid:1})
    assert(blind.has('稳拿') && blind.s.price==null && blind.s.buyer==null,'仅用公开上界判断，不提前抽暗价')
}
const group=process.argv[2]
if(!group||group==='auction'){zeroBudgets();ledger();costs()}
if(!group||group==='race'){practice();keepDrawing()}
console.log('日光流拍、逐槌账本、两种轮廓试跑、旧挑战、画稿保护与两种成本预览通过')
