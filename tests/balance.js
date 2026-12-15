// 固定随机源，只运行仓库内的游戏代码。无需微信账号。
const assert = require("node:assert/strict");
const fs = require("fs"),
  names = [
    "如果那天",
    "谁偷了我的时间",
    "全群只有一个正常人",
    "我死后成了祖宗",
    "借我一分钟",
    "消失的第13层",
    "万物有价",
    "今天轮到你当神",
    "未来的我正在求救",
    "你画的它活了",
  ];
function run(i, code) {
  let src = fs.readFileSync(names[i - 1] + "/client/game.js", "utf8");
  let seed = 20261215,
    rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let ctx = new Proxy(
    {
      createRadialGradient: () => ({ addColorStop() {} }),
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: s.length * 15 }),
    },
    { get: (a, k) => a[k] || (() => {}) },
  );
  let wx = new Proxy(
    {
      getMenuButtonBoundingClientRect: () => ({ bottom: 50 }),
      getLaunchOptionsSync: () => ({}),
      createCanvas: () => ({ getContext: () => ctx }),
      getWindowInfo: () => ({
        windowWidth: 390,
        windowHeight: 844,
        pixelRatio: 2,
      }),
    },
    { get: (a, k) => a[k] || (() => (k === "createImage" ? {} : undefined)) },
  );
  new Function(
    "assert",
    "wx",
    "requestAnimationFrame",
    "Math",
    src +
      "\n" +
      `
function sim(n,fn){const counts={};for(let j=0;j<n;j++){S={...fresh(),history:[],clears:0};fn(j);let key=S.end?.[0]||"error";counts[key]=(counts[key]||0)+1}assert(!counts.error);console.log(title,counts);return counts}
` +
      code,
  )(assert, wx, () => {}, Object.assign(Object.create(Math), { random: rand }));
}
run(
  1,
  `
for(let island of [false,true]){
 const outcomes=sim(4096,j=>{
   S.island=island
   for(let k=0;k<12;k++)go((j>>k)&1)
 })
 assert(Object.keys(outcomes).length>=(island?7:10))
}
`,
);
const party = require("../全群只有一个正常人/client/rules");
const room = party.create(0);
for (let i = 1; i < 20; i++) party.act(room, i, { op: "join" }, 0);
party.act(room, 0, { op: "start" }, 1);
const redraw = { op: "redraw", round: 0 };
const initial = room.roles[0];
party.act(room, 0, redraw, 2);
assert.notEqual(room.roles[0], initial);
assert.throws(() => party.act(room, 0, redraw, 2));
room.roles[0] = 0;
room.roles[1] = 3;
assert(party.view(room, 0).role.startsWith("冷门派"));
assert(party.view(room, 1).role.startsWith("均衡派"));
for (let i = 0; i < 20; i++)
  party.act(
    room,
    i,
    { op: "vote", round: 0, v: i < 6 ? 0 : i < 13 ? 1 : 2 },
    3,
  );
assert.deepEqual(room.scores.slice(0, 2), [1, 1]);
const promises = new Map();
let relay = require("../借我一分钟/client/rules");
let count = [0, 0, 0],
  ties = 0;
for (let j = 0; j < 32768; j++) {
  let r = relay.create(0);
  for (let k = 0; k < 15; k++) {
    if (k % 3 === 0) relay.act(r, 0, { op: "claim", round: r.turn }, 1);
    let w = r.wish,
      old = r.fulfilled;
    relay.act(r, 0, { op: "move", round: r.turn, step: k, v: (j >> k) & 1 }, 2);
    if (w && k % 3 === 2) {
      const key = w.from + "-" + w.axis;
      promises.set(key, (promises.get(key) || 0) + Number(old !== r.fulfilled));
    }
  }
  let max = Math.max(...r.a);
  count[r.a.indexOf(max)]++;
  if (r.a.filter((v) => v === max).length > 1) ties++;
}
console.log("relay", count, ties);
assert(count[0] > 1500);
assert(promises.size >= 9 && [...promises.values()].every((n) => n > 0));
run(
  4,
  `
S={...fresh(),history:[],trade:0,chain:3,g:50,sel:0,w:0}
S.kids[0].t=0
dream(3)
assert(S.g<50)
S.work={job:0,name:'河港商号'}
S.sel=0
S.kids[0].t=1
dream(3)
assert(!S.work)
`,
);
run(
  8,
  `
for(let adaptive of [false,true]){
 const tally=sim(365,d=>{
   S.seed=20000+d
   while(!S.end){
     if(S.council){S.tech=(S.tech||[]).concat((S.i/5-1)*2);S.council=false}
     const [k,j]=adaptive?(prayer()[S.promised||0]||[S.i%2,1]):[S.i%2,Math.floor(S.i/2)%3]
     S.k=S.tribes[k][0]?k:1-k
     age(adaptive&&S.tribes[S.k][1]<4?0:j)
   }
 })
 const losses=tally['海上遗迹']||0
 assert(adaptive?losses<100:losses>200)
}
`,
);
run(
  7,
  `
let best=0
for(let x of [9,10,11,12,13,0]){
 const result=sim(1500,()=>{
  while(!S.end){
   let b=x||11
   if(!x){
     const q=cur()
     const high=Math.max(...S.rivals.map((v,k)=>Math.min(purse()[k],10+Math.floor(q[v+1]*.85))))
     if((S.looks||0)<2 && (S.i>=5 || seal()===1)){
       S.price=priceFor(q);S.looks=(S.looks||0)+1;b=S.price+1
     }else b=Math.min(12,high+1)
     if(S.a.every(a=>a>=12)||S.life-b<20-S.i)b=0
   }
   bid(Math.min(S.life-1,b))
  }
 })
 const perfect=result['圆满人生']||0
 if(x)best=Math.max(best,perfect)
 else assert(perfect>best+150)
}
`,
);
run(
  10,
  `for(let jump of [false,true]){S={...fresh(),history:[],clears:0};S.pts=Array.from({length:100},(_,j)=>[180+85*Math.cos(j*.063),250+85*Math.sin(j*.063)]);for(let k=0;k<3;k++){start();while(S.race){if(jump&&hurdle(S.passed)-S.x<38&&!S.h){S.h=.1;S.vy=S.m.leap}tick(1/60)}if(S.retry)break}assert.equal(S.stage,jump?3:0);console.log('circle',jump,S.stage,S.best)}`,
);
