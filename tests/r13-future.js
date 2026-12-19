// R13: device evidence is a pure projection of the very same public exhibits.
// Never pass answer, matches, correct-option order or generated world data to the view.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('未来的我正在求救/client/game.js','utf8').split('// 独立微信小游戏')[0]
const g=vm.createContext({});vm.runInContext(src,g)
const read=s=>vm.runInContext(s,g)
assert.equal(read('typeof rescueExhibit'),'function','R13 public exhibit projection missing')
const scenes=[
 [0,'旧栈桥','行程 9 分，校时后 22:11 到达，通行','route'],
 [1,'22:12','天线 22:12 架好；从 22:12 发到 22:15','send'],
 [2,'岩纹电池','21 格电，5 公斤；能播 3 分钟','battery'],
 [3,'甲牌','按从左到右记为 724，有 3 道压痕','plate'],
 [4,'仓→北→塔','避难仓 → 北码头 → 灯塔','voyage'],
 [5,'22:32','在 22:32 离岸，22:39 通过浅滩','depart']]
for(const [i,label,scene,kind] of scenes){g.input={i,label,scene};const p=read('rescueExhibit(input.i,input.label,input.scene)');assert.equal(p.kind,kind);assert.equal(p.label,label);assert.equal(p.scene,scene);assert(!JSON.stringify(p).includes('matches'))}
assert.equal(read('rescueExhibit(0,"旧证物","旧版内容不匹配")').kind,'text','unknown old exhibits retain text rather than fabricated art')
for(let seed=0;seed<4096;seed++){
 g.seed=seed
 const book=read('lighthouseCases(seed)')
 for(const [stage,q] of book.entries())for(const trial of q[9]){
  g.input={stage,label:q[4][trial.choice],scene:trial.scene}
  const a=JSON.stringify(read('rescueExhibit(input.stage,input.label,input.scene)'))
  assert(!a.includes('"kind":"text"'),'all generated exhibits get an exact schematic')
  assert.equal(a,JSON.stringify(read('rescueExhibit(input.stage,input.label,input.scene)')))
 }
}
// Consumer has no hidden-answer data. No reading of q[5], q[6], matches or RNG in projection.
const projection=src.slice(src.indexOf('function rescueExhibit('),src.indexOf('function paintRescueExhibit('))
assert(!/q\[[569]\]|\.matches|rnd\(/.test(projection))
const drawing=src.slice(src.indexOf('function paintRescueExhibit('),src.indexOf('function showRescueLab('))
assert(!/S\.|q\[|rnd\(|Math\.random/.test(drawing),'visuals must depend only on the public projection')
const consumer=src.slice(src.indexOf('function showRescueLab('),src.indexOf('function showLab('))
assert(!/q\[[567]\]|\.matches|rnd\(|Math\.random/.test(consumer),'lab cannot consult answers, hints or truth flags')
console.log('R13 future: 4096 seeds × 6 stages × 3 public exhibits; exact projections, no truth data, old-text fallback passed')
