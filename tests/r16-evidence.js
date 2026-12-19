// Explicit opt-in identifiers expose navigation, not any question/answer payload.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('未来的我正在求救/client/game.js','utf8').split('// 独立微信小游戏')[0]
const g=vm.createContext({clamp:(n,a,b)=>Math.min(b,Math.max(a,n))})
vm.runInContext(source,g)
const read=s=>vm.runInContext(s,g)
for(const [state,screen,heading]of [
 [{i:0},'case:0','未来的我正在求救'],
 [{i:5},'case:5','未来的我正在求救'],
 [{i:6},'last-choice','未来的我正在求救'],
 [{i:1,branchPick:true},'branches','旁路录音'],
 [{i:3,dossier:1},'dossier:1','已解卷宗'],
 [{i:3,dossier:99},'dossier:2','已解卷宗'],
 [{i:2,lab:{open:true,choice:-1,way:0}},'evidence:2','推演台 · 卷宗 3'],
 [{i:2,rescue:[],lab:{open:true,choice:1,way:0}},'evidence:2','电池 · 卷宗 3']
]){
 g.S=structuredClone(state);const before=JSON.stringify(g.S)
 assert.equal(read('keyboardScreen()'),screen);assert.equal(read('keyboardHeading()'),heading)
 assert.equal(JSON.stringify(g.S),before,'semantic identifiers cannot mutate progress')
}
const secret=new Proxy([],{get(){throw Error('navigation read hidden question data')}})
g.S={i:0,rescue:secret,lab:{open:true,choice:2,way:0}}
assert.equal(read('keyboardScreen()'),'evidence:0');assert.equal(read('keyboardHeading()'),'路线图 · 卷宗 1')
g.S.lab.choice=0;assert.equal(read('keyboardScreen()'),'evidence:0','same evidence layer preserves focus')
assert(source.includes("'切换到'+name"));assert(source.includes("'阅读'+m[0]+'证词'"))
console.log('R16 Future: public navigation, opaque question payload, no state mutation and stable evidence layer passed')
