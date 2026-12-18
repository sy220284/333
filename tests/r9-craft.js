// R9：折纸补给、固定种子变奏与人生换探价；加载实际客户端，按触点和帧时钟运行。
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
function draw(g) {
    for (let i=0;i<=44;i++) {
        const t=i*Math.PI/22
        g.tap(180-88*Math.cos(t),250+85*Math.sin(t),i?'TouchMove':'TouchStart')
    }
    g.end()
}
function prepared() {
    const g=launch(race)
    g.tap(180,435);draw(g)
    g.tap(281,79)
    assert(g.has('赛前折纸策略'),'画好后可以打开资源取舍，而不是立即开跑')
    g.tap(180,350)
    assert.equal(g.s.prep,'guard')
    g.tap(180,603)
    assert(g.has('护符起跑'))
    const old=g.save(), restored=launch(race,old)
    restored.tap(85,520)
    assert.equal(restored.s.double,1,'护符实际消耗一次空中机会')
    assert.equal(restored.s.windGuard,true,'护符实际给首个碰撞保护')
    // 用真实帧时钟让玩家不跳直到第一栏：保留护盾的决策真正影响碰撞。
    for(let n=0;n<220 && !restored.s.collisions;n++) restored.tick(20)
    assert.equal(restored.s.collisions,1)
    assert.equal(restored.s.windGuard,false)
    assert(restored.s.slow <= .35 && restored.s.slow >0)
    assert(restored.s.x>=160,'护符挡下首栏后退')
    const classic=launch(race)
    classic.tap(180,435);draw(classic);classic.tap(85,520)
    assert.equal(classic.s.double,2)
    assert.equal(classic.s.windGuard,false)
    const resumed=launch(race,classic.save())
    assert.equal(resumed.s.double,2,'已有竞速存档不会被新配装重分配')
    const change=launch(race,old)
    change.tap(281,79);change.tap(180,211);change.tap(180,603);change.tap(85,520)
    assert.equal(change.s.double,2)
    assert.equal(change.s.windGuard,false)
    const rally=launch(race)
    rally.tap(180,553);draw(rally);rally.tap(281,79);rally.tap(180,350);rally.tap(180,603);rally.tap(85,520)
    assert(rally.s.rally && rally.s.windGuard && rally.s.double===1)
}
function exchange() {
    const boot=launch(auction,null,20);boot.tap(180,435)
    const old=boot.save()
    // 支持升级前已有真实玩法字段的存档，场上下一件仍原样。
    Object.assign(old,{a:[12,3,8],looks:2,life:50})
    const g=launch(auction,old,20)
    const initial=JSON.parse(JSON.stringify(g.s))
    g.tap(270,205)
    assert(g.has('人生换探价'),'用完探价也有明确的可选交换路径')
    assert(g.has('换后 8 / 12') && g.has('离圆满差 4'))
    g.tap(180,295)
    assert.equal(g.s.exchangeAttr,undefined,'不足4点的项目不能选择')
    g.tap(180,205)
    assert.equal(g.s.exchangeAttr,0)
    assert.equal(g.s.a[0],12,'点选仍未扣除，要再确认')
    const prior=g.save(), resumed=launch(auction,prior,20)
    resumed.tap(180,522)
    assert.deepEqual(Array.from(resumed.s.a),[8,3,8])
    assert.equal(resumed.s.looks,1)
    assert.equal(resumed.s.exchangeUsed,true)
    assert.equal(resumed.s.life,50)
    assert.equal(resumed.s.i,initial.i)
    assert.deepEqual(Array.from(resumed.s.deck),Array.from(initial.deck))
    assert(resumed.s.history.some(s=>s.includes('爱情 −4') && s.includes('探价 +1')))
    resumed.tap(180,522)
    assert.equal(resumed.s.looks,1,'连触不重复交换')
    resumed.tap(180,602)
    resumed.tap(270,205)
    assert.equal(resumed.s.looks,2,'新探价真正可用')
    assert.equal(typeof resumed.s.price,'number')
    resumed.tap(266,610);resumed.tap(280,122)
    assert(resumed.has('本局已交换'))
    assert(!resumed.has('确认交换'))
    const cancel=launch(auction,old)
    cancel.tap(270,205);cancel.tap(180,205);cancel.tap(180,600)
    assert.deepEqual(Array.from(cancel.s.a),[12,3,8])
    assert.equal(cancel.s.looks,2)
    assert(!cancel.s.exchangeUsed)
    const night=launch(auction,Object.assign({},old,{night:true,looks:-1,deck:[0,1,2,3,4,5,6,7,8,9]}))
    night.tap(266,610);night.tap(280,122);night.tap(180,390);night.tap(180,522)
    assert.equal(night.s.looks,-2,'午夜额外探价仍保留')
    assert.equal(night.s.a[2],4)
}

function variation() {
    const g=launch(race,null,20)
    g.tap(180,435);draw(g);g.tap(281,79);g.tap(180,451)
    assert(g.s.variableCourse && Number.isInteger(g.s.courseSeed),'可从策略页开启每局固定的变奏赛道')
    const sequence=g.read('courses.map((_,st)=>{let old=S.stage;S.stage=st;let out=courses[st].map((_,i)=>[hurdle(i),fence(i)]);S.stage=old;return out})')
    assert.notEqual(JSON.stringify(sequence),g.read('JSON.stringify(courses.map((a,st)=>a.map((p,i)=>[p,23+st*4+((i+st)%3)*3])))'))
    assert(g.has('不写标准纪录') && g.has('首栏'))
    g.tap(180,451);g.tap(180,451)
    assert.equal(JSON.stringify(g.read('courses.map((_,st)=>{let old=S.stage;S.stage=st;let out=courses[st].map((_,i)=>[hurdle(i),fence(i)]);S.stage=old;return out})')),JSON.stringify(sequence),'反复开关同一局不刷新路线')
    const saved=g.save(),reloaded=launch(race,saved,99)
    assert.equal(reloaded.s.courseSeed,saved.courseSeed,'续档不抽新赛道')
    reloaded.tap(180,603);reloaded.tap(85,520)
    assert.equal(reloaded.s.courseSeed,saved.courseSeed,'起跑不重抽')
    for(let n=0;n<1200 && reloaded.s.race;n++) {
        if(reloaded.read('jumpCue().kind')==='jump') reloaded.tap(86,538)
        reloaded.tick(20)
    }
    assert(!reloaded.s.race,'完成一次真实玩家路径比赛')
    assert.equal(reloaded.s.stage,1,'按可见起跳提示能赢下变奏首段')
    assert.equal(reloaded.read('loadBest().length'),0,'变奏成绩不会污染标准PB')
    assert(reloaded.read('petChallenge(shape()).query').endsWith('&times='),'变奏配速不冒充标准好友挑战')
    if(!reloaded.s.end) reloaded.tap(85,520)
    assert.equal(reloaded.s.courseSeed,saved.courseSeed,'重试或下一段沿用本局种子')
    const seeds=new Set(),patterns=new Set()
    for(let n=1;n<=30;n++) {
        const h=launch(race,null,n*7919)
        h.tap(180,435);h.tap(281,79);h.tap(180,451)
        seeds.add(h.s.courseSeed);patterns.add(h.read('JSON.stringify(courses[0].map((_,i)=>[hurdle(i),fence(i)]))'))
    }
    assert(seeds.size>=5 && patterns.size>=5,'新局可出现不同的可复玩节奏')
}

function pendingChallenge() {
    const g=launch(race);g.tap(180,435);draw(g)
    const old=g.save()
    Object.assign(old,{stage:1,best:[9.5],variableCourse:true,courseSeed:2,
        pendingPet:{pts:old.pts,scores:[9.1,9.8,10.2],id:'r9-friend'}})
    const resumed=launch(race,old)
    assert(resumed.has('接受好友挑战'))
    resumed.tap(180,441)
    assert(resumed.s.nextRival && !resumed.s.rival,'变奏赛已跑出的成绩不能混入标准好友配速')
    assert.equal(resumed.s.variableCourse,true)
}
function auctionRandomness() {
    const sets=new Set()
    for(let seed=1;seed<=12;seed++) {
        const g=launch(auction,null,seed*7919);g.tap(180,435)
        sets.add(JSON.stringify(g.s.deck))
        const old=g.save(),again=launch(auction,old,seed+200)
        assert.deepEqual(Array.from(again.s.deck),Array.from(old.deck),'待拍序列在续档中保持')
        again.tap(270,205)
        const known=again.save(),resumed=launch(auction,known,seed+400)
        assert.equal(resumed.s.price,known.price,'已探暗价不能通过重启刷新')
    }
    assert.equal(sets.size,12,'抽样12局有12套不同拍品顺序')
}

// 扩展物理验收：固定形状只跟随画面起跳提示，不直接改竞速状态。
function allCoursesPlayable() {
    const template=launch(race);template.tap(180,435);draw(template)
    const old=template.save()
    for(let seed=1;seed<=6;seed++) {
        const g=launch(race,Object.assign({},old,{variableCourse:true,courseSeed:seed}))
        for(let st=0;st<3;st++) {
            if(st) {
                g.tap(281,79);g.tap(180,451)
                assert(g.s.variableCourse && g.s.courseSeed===seed,'三段中途不能换赛道')
                g.tap(180,603)
            }
            g.tap(85,520)
            for(let n=0;n<1000 && g.s.race;n++) {
                if(g.read('jumpCue().kind')==='jump')g.tap(85,538)
                g.tick(20)
            }
            assert.equal(g.s.stage,st+1,'变奏 '+seed+' 第 '+(st+1)+' 段按提示可通关')
        }
        assert(g.s.end)
        assert.equal(g.read('loadBest().length'),0)
        assert(g.read('petChallenge(shape()).query').endsWith('&times='))
    }
    console.log('六种变奏 × 三赛段共18条真实输入路径通关，标准纪录和好友配速未被写入')
}
const which=process.argv[2]
if(which==='allCourses') allCoursesPlayable()
if(!which || which==='prepared') prepared()
if(!which || which==='exchange') exchange()
if(!which || which==='variation') variation()
if(!which || which==='auctionRandomness') auctionRandomness()
if(!which || which==='pendingChallenge') pendingChallenge()
console.log('R9 craft：折纸补给、变奏种子/PB/好友隔离、旧档；人生换探价、12局拍品差异/续档、一次性与取消通过')
