const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const relay=require('../借我一分钟/client/rules')
const now=1800000000000, clone=v=>JSON.parse(JSON.stringify(v))
function bootRelay() {
    const name='借我一分钟', disk={}, ev={}, labels=[]
    let app, frame, clock=now
    const canvas=new Proxy({
        fillText:s=>labels.push(String(s)),measureText:s=>({width:[...String(s)].length*12}),
        createLinearGradient:()=>({addColorStop(){}})
    },{get:(o,k)=>o[k]??(()=>{})})
    const wx={
        getWindowInfo:()=>({windowWidth:320,windowHeight:568,pixelRatio:2}),
        createCanvas:()=>({getContext:()=>canvas}),
        getStorageSync:k=>disk[k],setStorageSync:(k,v)=>disk[k]=v
    }
    for(const e of ['TouchStart','TouchMove','TouchEnd','Show','Hide'])wx['on'+e]=f=>ev[e]=f
    const read=s=>vm.runInContext(s,app)
    const launch=()=>{
        labels.length=0
        app=vm.createContext({wx,requestAnimationFrame:f=>frame=f,Date:class extends Date{static now(){return clock}},require:()=>relay})
        read(fs.readFileSync(name+'/client/game.js','utf8'))
    }
    launch()
    return {
        read, labels, get s(){return read('S')},has:regex=>labels.some(t=>regex.test(t)),
        tap(y,x=180){labels.length=0;const[a,c,z]=read('[ox,oy,scale]');ev.TouchStart({touches:[{clientX:a+x*z,clientY:c+y*z}]});ev.TouchEnd()},
        step(dt){labels.length=0;clock+=dt;frame()},
        reload(){ev.Hide();launch();ev.Show({});this.step(50)}
    }
}

const g=bootRelay();g.tap(437)
for(let i=0;i<3;i++)g.tap(329,313)
assert.equal(g.s.tableSize,5,'plus must stop at five, not wrap to two')
assert(!g.read('buttons.some(b=>b.x===284 && b.y===306)'),'maximum plus must not accept input')
for(let i=0;i<4;i++)g.tap(329,47)
assert.equal(g.s.tableSize,2,'minus must stop at two, not wrap to five')
assert(!g.read('buttons.some(b=>b.x===18 && b.y===306)'),'minimum minus must not accept input')
console.log('R15 relay: 2–5 bounds clamp and disable')

function fullRun(chapter,seed,side) {
    const r=relay.create(0)
    for(let i=1;i<5;i++)relay.act(r,i,{op:'join'},now)
    if(chapter)relay.openLocal(r,'station',seed)
    while(r.step<15) {
        const i=Math.floor(r.step/3)
        if(r.owner<0)relay.act(r,i,{op:'claim',round:r.turn,step:r.step},now)
        relay.act(r,i,{op:'move',round:r.turn,step:r.step,v:(r.step+side)%2,...(r.step%3===2 && r.step<14?{letterMode:2}:{})},now)
    }
    return relay.view(r,0)
}
assert.equal(typeof g.read('typeof relayPostcards'), 'string')
assert.equal(g.read('typeof relayPostcards'),'function','ending postcards must use validated public history')
for(const chapter of [false,true])for(let seed=0;seed<32;seed++)for(const side of [0,1]) {
    const r=fullRun(chapter,seed,side)
    const literal=JSON.stringify(r)
    const cards=clone(g.read('relayPostcards('+literal+')'))
    assert.deepEqual(cards,clone(relay.causalTrail(r.history)[0]),'postcards show actual causal pair, not largest attribute or unused options')
    const hidden={...r,sealed:{guess:1,SECRET:'PRIVATE_GUESS'},fund:{choice:1},path:Array(15).fill(1-side)}
    assert.deepEqual(clone(g.read('relayPostcards('+JSON.stringify(hidden)+')')),cards,'private or hypothetical route cannot affect postcards')
}
assert.equal(g.read('relayPostcards({history:[]})'),null)
assert.equal(g.read('relayPostcards({history:["2号托付 2 积蓄", "第1席时间耗尽"]})'),null,'old missing route stays explicitly unknown')
g.read('S.state='+JSON.stringify(fullRun(false,1,0)))
const before=g.read('JSON.stringify(S)')
g.read('let randomDraws=0;Math.random=()=>{randomDraws++;return .5};for(let i=0;i<10;i++)paintGameArt("result",{y:57,h:190})')
assert.equal(g.read('randomDraws'),0,'postcards must not consume gameplay RNG')
assert.equal(g.read('JSON.stringify(S)'),before,'postcards must not alter saves')
assert(g.labels.some(x=>/因果邮路/.test(x)),'ending visibly explains these cards are connected')
console.log('R15 relay: 128 real complete histories, private isolation, empty legacy data, pure rendering')
const draft=bootRelay();draft.tap(437);draft.tap(455);for(let i=0;i<4;i++)draft.tap(425)
assert(draft.s.letter)
assert.equal(draft.read('bursts.length'),0,'handoff stationery must not be obscured by previous choice particles')
assert.equal(g.read("iconFor('六岁 · 车站捡到一把旧钥匙')"),'key','station keepsake must show its actual key, not generic decoration')
