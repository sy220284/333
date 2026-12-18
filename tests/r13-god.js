// R13 双岸沙盘：画面必须来自同一局真实状态；不替代浏览器触控/人工审美验收。
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {launch,copy}=require('./r10-story')
const name='今天轮到你当神'
const g=launch(name)
assert.equal(g.read('typeof godWorld'),'function','首页、进行中与结局需要同一个真实状态沙盘，而非常绿星球')
g.press('照看两岸部族')
function world(state){Object.assign(g.s,copy(state));return copy(g.read('godWorld(S)'))}
for(const forest of [0,1,2,3,7,14,15]){
 const w=world({tribes:[[12,forest,1,0],[0,0,0,0]],tech:[]})
 assert.equal(w.shores[0].trees,forest)
 assert.equal(w.shores[0].stumps,15-forest)
 assert.equal(w.shores[1].houses,0)
 assert.equal(w.shores[1].people,0)
 assert.equal(w.shores[1].ruined,true)
 assert.deepEqual(w.monuments,[],'未建造的工程不能出现在背景')
}
const bare=world({tribes:[[44,0,28,0],[40,4,27,0]],tech:[0,3],kept:3,rites:[],i:20})
g.read('finishMyth(...S.tribes)');g.tick()
assert.equal(g.s.end[0],'群星航路')
assert.equal(copy(g.read('godWorld(S)')).shores[0].trees,0,'成功也可能代价巨大，结局不能补绿森林')
assert.deepEqual(bare.monuments,[0,3])
const live=world({tribes:[[12,7,1,0],[12,7,1,0]],tech:[],i:0,end:undefined})
assert(live.shores[0].houses>0&&live.shores[0].people>0)
// Drawing a world or art slot is pure: no gameplay state, history, random sequence or saved schema changes.
for(const part of ['home','result']){
 const before=copy(g.s)
 g.read(`paintGameArt('${part}',{x:0,y:57,w:360,h:190})`)
 assert.deepEqual(copy(g.s),before)
}
console.log('R13 god: zero forests, extinct shores, actual monuments and pure shared-world projection passed')
