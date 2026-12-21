// Frozen receipts captured from base 30d54260; same actions compare every S field.
const fs=require('fs'),crypto=require('crypto'),{launch}=require('./r10-story')
const title='消失的第13层',cur=fs.readFileSync(title+'/client/game.js','utf8');
function receipts(source){let records=[],steps=0;for(let seed=1;seed<=16;seed++)for(let mode=0;mode<5;mode++){
 const g=launch(title,{source,seed}),h=crypto.createHash('sha256');g.press(['先记住这间展厅','双重异常','错位双异常','交接巡馆','每日挑战'][mode]);
 for(let guard=0;guard<100&&!g.s.end;guard++){
 if(g.read('doorLeft()>0'))g.tick(1100)
 else if(g.s.review){g.press('对照原图');g.press(g.s.i===12||!g.s.hp?'查看结局':'进入下一站')}
 else if(g.s.permit&&!g.s.permit.accepted)g.press('签收 · 带新底片进馆')
 else if(g.s.view)g.press(g.s.arriving?'记住了，开始计时':g.s.started||g.s.i?'返回现场':'记住了，进电梯')
 else if(g.s.bad===-2)g.tick(1600)
 else {let id=g.s.twin&&g.s.first>=0?g.s.second:g.s.bad;if(seed%4===0&&g.s.i===1)id=(id+1)%8;if(id<0)g.press('一切如常');else{let xy=g.read('exhibitPositions()['+id+']');g.tap(xy[0],xy[1])}}
 h.update(JSON.stringify(g.s));steps++
 }
 records.push(h.digest('hex'));if(!g.s.end)throw Error('did not finish')
 }return{records,steps}}
const a=require('./fixtures/r20-floor-baseline.json'),b=receipts(cur);require('assert').deepStrictEqual(a,b);console.log('R20 floor frozen base parity:',b.records.length,'journeys',b.steps,'full-state checkpoints');
