// R11: public proof, existing seasonal settlement, saved early decisions, and readable godhood outcomes.
const assert = require('node:assert/strict')
const { launch, copy } = require('./r10-story')
const town='谁偷了我的时间', god='今天轮到你当神'
const open = () => {const g=launch(town);g.press('接管钟楼小镇');return g}

function atTwo(agrees, interceptFirst=false) {
    const g=open()
    Object.assign(g.s,{keyOwner:2,reverse:false,culprit:agrees?2:0})
    g.tick(240000)
    g.press(interceptFirst?'截查·2拨针':'追查·2齿轮')
    g.tick(240000)
    g.press(interceptFirst?'追查·2齿轮':'截查·2拨针')
    assert.equal(g.s.q,8)
    return g
}
// Early confirmation cannot read the unused key, guess an unmatched lock, or omit the old fallback.
for (const interceptFirst of [false,true]) {
    const g=atTwo(false,interceptFirst)
    assert(!g.has('提前听证 ›'),'nonmatching lock and one known key still leave two candidates')
    g.press('推理奖针');g.press('排除 老温')
    assert(g.has('钥匙与锁屑不同，只能排除已知的持钥人'))
    g.press('返回小镇');g.tick(240000);g.press('追查·2齿轮')
    assert(g.has('钟楼听证会') && g.has('拿的是银钥匙'))
}
// Enumerate all key ownership permutations and clue subsets, including legacy IDs
// for which the lock is missing, or the sole key proves only one person innocent.
{
    const g = open()
    const subsets = [[0],[1],[2],[0,1],[0,2],[2,0],[1,2],[2,1],[2,2]]
    for (const keyOwner of [0,1,2]) for (const reverse of [false,true]) for (const culprit of [0,1,2]) {
        const direction=reverse?2:1
        const owners=[keyOwner,(keyOwner+direction)%3,(keyOwner+2*direction)%3]
        for (const factIds of subsets) {
            Object.assign(g.s,{keyOwner,reverse,culprit,clue:factIds.length,factIds})
            const publicKey=factIds.find(id=>id!==2)
            const match=factIds.length===2 && factIds.includes(2) && owners[publicKey]===culprit
            assert.equal(g.read('proofOwner()'),match?culprit:null,'only publicly matching evidence is sufficient')
        }
    }
}
function proofJourney() {
    const g=atTwo(true), baseline=atTwo(true)
    assert(g.has('提前听证 ›'),'matching publicly known key and flakes should permit early hearing')
    assert(!g.has('冬粮复核') && !g.has('支钟停摆'))
    g.press('提前听证 ›')
    assert(g.has('提前听证') && g.has('未取得') && !g.has('拿的是银钥匙'))
    g.press('暂缓听证')
    assert(g.has('提前听证 ›'))
    g.press('提前听证 ›')
    const food=g.s.food
    g.press('阿穗 · 粮仓管理员')
    assert.equal(g.s.food,food-2)
    g.press('阿穗 · 已排除')
    assert.equal(g.s.food,food-2,'repeated wrong choice cannot charge twice')
    baseline.s.food-=2
    g.press('老温 · 钟表匠')
    assert(g.has('第 12 季归还 6 粮') && !g.s.caseReceipt)
    assert.equal(g.s.food,food-2,'early confirmation cannot pay')
    assert.equal(g.s.clue,2,'never invent an uncollected third fact')
    g.resume()
    assert(g.has('第 12 季归还 6 粮'))
    const reach = (game,q) => game.tick(game.read("S.time + ("+q+"-S.q)*60000 - Date.now()")+1)
    reach(g,10);reach(baseline,10)
    assert.equal(g.s.q,10)
    assert.equal(g.s.food,baseline.s.food)
    g.tick(600000);reach(baseline,12)
    assert.equal(g.s.q,12,'offline catch-up must stop at the payout receipt')
    assert.equal(g.s.thefts,3,'third theft still happened on the old schedule')
    assert.equal(g.s.food,baseline.s.food+6)
    assert.equal(g.s.p,baseline.s.p,'population settles before repayment as on the old path')
    assert.equal(g.s.clue,2)
    assert(g.has('归还 6 粮'))
    g.resume();assert(g.has('归还 6 粮'))
    g.press('确认结案 · 返回小镇')
    assert(g.has('冬粮复核') && !g.has('支钟停摆'))
    g.press('回拨 ×')
    assert.equal(g.s.q,11)
    assert(g.has('第 12 季归还 6 粮'))
    const prior=g.s.food, pop=g.s.p
    g.tick(60000);assert(g.has('归还 6 粮'))
    assert.equal(g.s.food,Math.max(0,prior+2-Math.ceil(pop/3)-3)+6)
    g.press('确认结案 · 返回小镇')
    g.press('麦田 × 1');g.press('书院 × 0')
    g.tick(240000);assert.equal(g.s.q,16)
    assert(g.has('支钟停摆'))
    g.tick(480000);assert.equal(g.s.q,24)
    assert(g.has('钟表匠归来'))
}
proofJourney()
for (const width of [320,390]) {
    const g=launch(god,{width});g.press('照看两岸部族')
    Object.assign(g.s,{i:14,promised:0})
    g.s.tribes[0][1]=2
    g.tick()
    if(width===320){
        assert(g.has('先切') || g.has('步步必应'),'narrow viewport foregrounds last possible prayer actions')
        assert(g.has('西岸林 2 · 饥荒风险'),'critical forest must not rely only on a small colored bar')
        assert(g.has('赐予火种') && g.has('放飞白鸭'))
    }
    const check=(expected,line,tribes,kept=3,rites=[])=>{
        Object.assign(g.s,{tribes,kept,rites,event:'',i:20,end:undefined})
        g.read('finishMyth(...S.tribes)');g.tick()
        assert.equal(g.s.end[0],expected)
        assert(g.s.end[1].startsWith(line),copy(g.s.end).join(' | '))
    }
    check('群星航路','知识 55/55',[[44,9,28,0],[40,9,27,0]])
    check('白羽神国','信仰 24/24',[[44,8,29,12],[40,8,35,12]])
    check('两岸长青','联祷 3/3',[[44,6,29,12],[40,6,35,12]],3,[0,1,2])
    check('双星文明','两族存活',[[44,6,7,0],[40,6,8,0]])
    check('海上遗迹','未达成：守约 2/3、知识 14/15',[[44,6,7,0],[40,6,7,0]],2)
}
console.log('R11 resource: public proof, deferred settlement, refresh and rewind, 12/16 gates and 5 ending reasons verified.')
