// R11 story feedback: observed canvas text plus real state transitions, persistence and branch replay.
const assert = require('node:assert/strict')
const {launch, enterDiary, copy} = require('./r10-story')

function diaryReceipts() {
  for (const island of [false,true]) for (const swap of [false,true]) {
    const g=enterDiary({island,swap})
    g.tap(180,412)
    assert.equal(g.s.i,8)
    const owner=swap?'b':'a', q=g.read(owner==='a'?'fork()':'fork(oppositePath())')
    const slot=Number(Object.keys(q.promiseActions)[0]), k=swap?1-slot:slot
    assert(!g.has('旧约已兑现'),'offer a real choice without pre-claiming either reward')
    g.tap(180,412+55*k)
    const used=g.s.promise.receipts[8], snapshot=copy(g.s)
    assert(g.has((swap?'另一页':'这页')+' · 旧约已兑现 · 亲密 +1'))
    assert(g.has(used.action),'show the actual action that earned the old-item reward')
    g.resume()
    assert.deepEqual(copy(g.s),snapshot,'read and reload do not award the receipt again')
    assert(g.has(used.action),'receipt survives reload')
    g.press('交换人生')
    assert(g.has((swap?'这页':'另一页')+' · 旧约已兑现 · 亲密 +1'),'receipt follows the recipient across a swap')
    g.tap(180,412)
    assert(!g.has('旧约已兑现'),'next ordinary choice clears the last-action receipt')
    while(!g.s.end) g.tap(180,412)
    g.tap(265,546);g.press('改写第十站')
    assert(g.has(used.action),'rewrite restores the real earlier use')
    g.resume();assert(g.has(used.action))
    while(!g.s.end) g.tap(180,412)
    g.tap(265,546);g.press('改写第六站')
    assert(!g.has('旧约已兑现'),'rewinding before use must not invent the later receipt')
  }
  const noUse=enterDiary()
  noUse.tap(180,412)
  const slot=Number(Object.keys(noUse.read('fork().promiseActions'))[0])
  noUse.tap(180,412+55*(1-slot))
  assert(!noUse.has('旧约已兑现'))
  const g=launch('如果那天');g.tap(180,439);g.tap(180,412);g.tap(180,412)
  assert(g.has('旧物来信 · 相机'),'the in-scene entry should name the object, not just the category')
}

function successionReceipts() {
  for (const mode of ['accepted','declined','natural']) {
    const g=launch('我死后成了祖宗',{seed:11});g.tap(180,439)
    assert(!g.has('第1代 · 沈'),'do not invent a response before the first choice')
    Object.assign(g.s,{g:30,p:12,f:8,w:0})
    const k=copy(g.s.kids[0]), jobs=['经商','求学','务农'], j=[0,1,2].find(i=>i!==k.t)
    g.tap(180,402)
    if(mode==='natural')g.tap(180,568)
    else {
      g.read('Math.random=()=>'+(mode==='accepted'?0:.999999))
      g.tap(180,402)
    }
    const snapshot=copy(g.s), job=mode==='accepted'?j:k.t
    assert.equal(g.s.i,1)
    assert(g.has('第1代 · '+k.name),'identify which generation actually responded')
    const expected=mode==='natural'?'顺志：'+jobs[job]:mode==='accepted'
      ?'听劝 · 改行'+jobs[job]:'未听劝 · 仍'+jobs[job]
    assert(g.has(expected),'current screen must say what actually happened: '+mode)
    if(mode!=='natural')assert(g.has('托梦：'+jobs[j]),'show the recommendation rather than an invented motive')
    g.resume();assert.deepEqual(copy(g.s),snapshot)
    assert(g.has(expected),'the actual choice remains visible after animation and refresh')
  }
  const legacy=launch('我死后成了祖宗');legacy.tap(180,439);legacy.tap(180,402);legacy.tap(180,568)
  delete legacy.s.succession
  legacy.resume();assert(!legacy.has('顺志：'),'historic saves do not fabricate a succession receipt')
}

function commissionPreview() {
  for(const width of [320,390]) {
    const g=launch('我死后成了祖宗',{width})
    g.tap(180,439); Object.assign(g.s,{i:2,trade:0,g:40,p:8,f:9,offer:true,storySeed:0})
    g.tick()
    const snapshot=copy(g.s), names=g.s.kids.map(k=>k.name), jobs=['经商','求学','务农']
    g.press('乡约工程')
    assert(g.has('本代候选 · 下代人选未定'))
    for(const [i,k] of g.s.kids.entries()) {
      assert(g.has(names[i]+' · 顺志'+jobs[k.t]),'show the actual upcoming candidate and natural career')
    }
    assert.deepEqual(copy(g.s),snapshot,'preview never signs, advances or spends')
    g.press('先不接');assert.deepEqual(copy(g.s),snapshot)
    g.press('乡约工程');g.press('出资开工');assert.equal(g.s.g,34)
    assert.equal(g.s.i,snapshot.i);assert.equal(g.s.offer,false);assert.deepEqual(g.s.kids.map(k=>k.name),names)
    assert.equal(g.s.commission.left,2)
  }
}

const cases={diaryReceipts,successionReceipts,commissionPreview}
for(const test of process.argv.slice(2).length?process.argv.slice(2):Object.keys(cases)) {
  cases[test]()
  console.log('R11 story: '+test+' passed')
}
