// R11：从触屏、真实帧和可见账本验收两款结算回执。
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
    read(fs.readFileSync(process.env.R12_SOURCE || name + '/client/game.js', 'utf8'))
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


const race='你画的它活了'
function draw(g) {
    for(let i=0;i<=44;i++){const t=i*Math.PI/22;g.tap(180-88*Math.cos(t),250+85*Math.sin(t),i?'TouchMove':'TouchStart')}
    g.end()
}
function startRace(){const g=launch(race,null,42);g.tap(180,435);draw(g);g.tap(85,520);return g}
function settle(g,jump=false){for(let i=0;i<1300&&g.s.race;i++){if(jump&&g.read('jumpCue().kind')==='jump')g.tap(100,530);g.tick(20)}assert(!g.s.race)}
if(process.env.R12_TRACE){
    const crypto=require('node:crypto'),out=[]
    for(let stage=0;stage<3;stage++)for(const mode of ['idle','jump','guard','variable']){
        const q=startRace();q.read(`S.race=false;S.stage=${stage};S.prep='${mode==='guard'?'guard':'light'}';S.variableCourse=${mode==='variable'};S.courseSeed=81;start()`);
        const log=[];for(let n=0;n<1100&&q.s.race;n++){if(mode!=='idle'&&q.read('jumpCue().kind')==='jump')q.tap(100,530);q.tick(20);log.push(q.read(`JSON.stringify([S.stage,S.x,S.race,S.vy,S.h,S.time,S.best,S.retry,S.collisions,S.passed,S.stars,S.double,S.glide,S.dive,S.rush,S.slow,S.windDash,S.windWindow,S.windGuard,S.totalStars,S.m,S.pts])`))}
        out.push({stage,mode,frames:log.length,hash:crypto.createHash('sha256').update(log.join('\n')).digest('hex')})
    }
    console.log(JSON.stringify(out));process.exit(0)
}
const g=startRace(), original=JSON.parse(JSON.stringify(g.s.pts))
settle(g)
assert(g.s.lastRace.collisions>0)
assert.deepEqual(JSON.parse(JSON.stringify(g.s.lastRace.sketch)),original,'回执保留真实原稿，不以当前选手替代')
assert.equal(g.s.lastRace.time,g.s.time)
assert.equal(g.s.lastRace.gates.length,5)
assert.equal(g.s.lastRace.evidence.first.target,23)
assert.equal(g.s.lastRace.evidence.first.clearance,0)
g.tap(180,565)
assert(g.has('本局记录')&&g.has('160 米'))
assert(g.has('碰撞瞬间')&&g.has('23'),'事实高度可视化')
assert(g.has('回到画板'))
assert(g.read('fx.raceReview')===true)
g.tap(180,605)
assert(!g.read('fx.raceReview'))
assert.deepEqual(JSON.parse(JSON.stringify(g.s.pts)),original)
const saved=g.save(),old=JSON.parse(JSON.stringify(saved))
delete old.lastRace.sketch;delete old.lastRace.time;delete old.lastRace.gates;delete old.lastRace.evidence
const legacy=launch(race,old,42);legacy.tap(180,565)
assert(legacy.has('旧回执未记录画稿'))
assert(legacy.has('本次未记录首撞详情'))
assert(!legacy.has('碰撞瞬间'))
const clean=startRace();settle(clean,true)
assert.equal(clean.s.lastRace.collisions,0)
clean.tap(180,565)
assert(clean.has('这一段，没有撞栏'))
assert.equal(clean.read('bursts.length+floats.length'),0,'阅览回执时庆祝粒子不盖住事实')
const portrait=g.read('JSON.stringify(S.lastRace.sketch)')
g.read('S.pts=[[10,10],[30,10],[50,20],[40,70],[20,80],[10,10]]')
assert.equal(g.read('JSON.stringify(S.lastRace.sketch)'),portrait,'重画不污染上一段原稿')
const state=g.read('JSON.stringify(S)');g.read("raceReviewPage();paintGameArt('home',{x:0,y:0,w:360,h:190})")
assert.equal(g.read('JSON.stringify(S)'),state,'画面渲染不改变赛况或存档')
g.read("delete S.pts;paintGameArt('result',{x:0,y:57,w:360,h:190})")
console.log('R12 draw：真实画稿、首撞高度、无撞、旧回执、返回与只读渲染通过')
