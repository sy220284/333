const title = "万物有价"
const accent = '#eec888',
    intro = '槌声一落，余生易主。\n今晚十件拍品，件件拿命来换——你敢为哪一件，多付几年？',
    help = '你有 80 年寿命，十场暗拍。左手顾长风、右手钱多多，对手买下物品会消耗预算并改变偏好，放弃竞价也能消耗对手，先看两家偏好与预算再调整出价。高于所有对手才成交，同价对手得手；每场拍卖另耗一年，没拍中不扣出价。午夜场起始 68 年、探价 3 次，连续放弃两件返 3 年；举牌没拍中也会中断连放。\n恰好按成交底价截拍（高出对手一年），当前领价者会在下一拍回应：顾长风让价 3 年，钱多多追价 3 年。报价最低 1 年、最多用尽预算。多付一年能避开追价。\n爱情、创造、见识各达 12 且余寿至少 10 年，才是圆满人生。拍下序号相差三的两件拍品会触发「回响」，全项额外加二。\n基础探价两次，明镜可增加次数：点「探价」直接亮出成交底价，稀缺资源，留给最想要的拍品。探完再点底价可快速调价，不会直接落槌。\n每局还可在待拍册进行一次「人生换探价」：自选一项已有的人生值减四，换一次探价；会真实降低爱情、创造或见识，可能跌回圆满目标之下，确认前可看缺口。\n待拍册中点选拍品可查看组合。每局可用一次探价签一份回响约，指定本件或未来一件和其后三号拍品。两件都拿到，除原有回响外再返 6 年；任一失手，签约花掉的探价不退。点左下收据可翻阅逐槌账本。结局的本局记录含实际成交款、入场费和各项返寿。记住槌爷的话：命比东西金贵，但有些东西，错过就没了。'
const lots = [
    ['一次久别重逢', 9, 0, 1],
    ['过目不忘', 0, 2, 8],
    ['永不熄灭的灵感', 0, 9, 1],
    ['故乡的一场雪', 5, 0, 4],
    ['无名画室', 1, 7, 2],
    ['环游世界的船票', 1, 0, 9],
    ['一次被原谅的机会', 8, 1, 0],
    ['一双巧手', 2, 8, 0],
    ['一封未来的回信', 3, 0, 6],
    ['和家人的最后一餐', 9, 1, 0]
]

const pool=[['一次久别重逢',9,0,1],['过目不忘',0,2,8],['永不熄灭的灵感',0,9,1],['故乡的一场雪',5,0,4],['无名画室',1,7,2],['环游世界的船票',1,0,9],['一次被原谅的机会',8,1,0],['一双巧手',2,8,0],['一封未来的回信',3,0,6],['和家人的最后一餐',9,1,0],['初恋的最后一面',8,0,2],['写完那本小说',0,9,2],['听懂所有语言',1,0,9],['童年夏天的蝉鸣',6,1,2],['一间面朝大海的书房',2,6,3],['登顶一次雪山',0,2,8],['被所有人原谅',7,1,1],['即兴演奏的天赋',0,8,2],['知道明天的天气',0,1,7],['与祖辈对谈一夜',7,0,4],['永不迷路',1,0,8],['画出梦里的颜色',0,9,1],['一次重返十八岁',6,2,2],['读完所有想读的书',0,2,9],['让花为你而开',5,4,1],['发明一件小东西',0,8,3],['看遍四季的海',4,1,6],['说出那句对不起',8,1,0],['一双看透谎言的眼睛',1,0,9],['与自己和解',7,2,3],['母亲年轻时的照片',7,0,3],['一场说走就走的旅行',2,1,7],['不怕黑的勇气',5,2,2],['旧钢琴上的第一课',1,8,1],['一个完整的童年',8,2,0],['深夜的一碗热汤面',6,1,1],['星空下的第一次告白',7,2,1],['属于自己的名字',4,3,5],['雨天的旧书屋',2,6,3],['别人写给你的歌',7,4,0]]
const midnight=[['把一场噩梦还给海',6,0,4],['时间停止的十秒',0,4,7],['让陌生人记住你的名字',3,7,0],['找回忘记的生日',8,1,1],['失落古城的钥匙',0,3,8],['会做梦的画笔',0,9,0],['永远有人等你回家',10,0,0],['读懂动物的语言',2,1,8],['创造一种新颜色',0,10,0],['和十年前的自己谈话',4,4,4]]
// 每件拍品一句小传，槌爷上拍前念的那种
const lore={'一次久别重逢':'站台上等了十年的人，终于回头','过目不忘':'看过的每一页，都刻进脑子','永不熄灭的灵感':'深夜三点，它替你睁着眼','故乡的一场雪':'落在老屋顶上，化在心里','无名画室':'没人知道地址，颜料管够','环游世界的船票':'单程的，风景管够','一次被原谅的机会':'那句对不起，终于有人听','一双巧手':'木头在它手里会唱歌','一封未来的回信':'十年后的你，字迹潦草但真诚','和家人的最后一餐':'菜还是热的，人都还在','初恋的最后一面':'她站在梧桐树下，和当年一样','写完那本小说':'烂尾的青春，这次有结局','听懂所有语言':'连猫的抱怨都听得明明白白','童年夏天的蝉鸣':'外婆的蒲扇，和冰镇西瓜','一间面朝大海的书房':'窗外是潮汐，桌上是远方','登顶一次雪山':'云海在脚下，喘气都带光','被所有人原谅':'欠下的，今晚一笔勾销','即兴演奏的天赋':'手指一落，旋律自己来','知道明天的天气':'带不带伞，再不用赌','与祖辈对谈一夜':'他们讲的故事，你从没听过','永不迷路':'再深的巷子，也走得出去','画出梦里的颜色':'那种蓝，现实里不存在','一次重返十八岁':'校服还合身，心跳还吵','读完所有想读的书':'书单清零，人生开卷','让花为你而开':'你走过的地方，春天跟随','发明一件小东西':'改变世界的那种小','看遍四季的海':'春潮夏浪，秋雾冬雪','说出那句对不起':'憋了半辈子的话，今晚落地','一双看透谎言的眼睛':'谁在说谎，一眼分明','与自己和解':'和那个拧巴的自己，握个手','把一场噩梦还给海':'潮起潮落，梦归深海','时间停止的十秒':'足够看清一张脸','让陌生人记住你的名字':'擦肩而过，也被记住','找回忘记的生日':'蛋糕不大，蜡烛正好','失落古城的钥匙':'门后是宝藏还是往事','会做梦的画笔':'它画的，你都梦见过','永远有人等你回家':'灯亮着，饭热着','读懂动物的语言':'猫说：罐头，谢谢','创造一种新颜色':'调色盘上从未有过的那一格','和十年前的自己谈话':'他问：后来过得好吗','母亲年轻时的照片':'那时她的辫子，比你的还长','一场说走就走的旅行':'背包一甩，地图扔掉','不怕黑的勇气':'关灯之后，你不再数羊','旧钢琴上的第一课':'琴键落指，音还不准，心已经飞','一个完整的童年':'缺的那块拼图，今晚补上','深夜的一碗热汤面':'面是普通的，热气是专程的','星空下的第一次告白':'那句话，星星先听见了','属于自己的名字':'不用再解释你是谁','雨天的旧书屋':'檐水滴答，书页沙沙','别人写给你的歌':'旋律里，全是你的名字'}
const attrs=[{n:'爱情',c:'#ef8e86'},{n:'创造',c:'#79ccca'},{n:'见识',c:'#a8b8ff'}]
// 两位常客对手：顾长风儒雅克制，钱多多咋咋呼呼
const rivalsInfo=[
 {name:'顾长风',reaction:'让价',shift:-3,seed:3,suit:'#33526e',low:'不急，慢慢来。',mid:'这位朋友，有眼光。',high:'命，要省着花。',won:'承让，承让。',lost:'恭喜，好眼力。',skip:'明智之举。'},
 {name:'钱多多',reaction:'追价',shift:3,seed:5,suit:'#7a3a4d',low:'就这？加钱啊！',mid:'哼，我志在必得！',high:'跟不起，跟不起！',won:'哈哈，归我啦！',lost:'可恶，被截胡了！',skip:'没劲儿，下一件！'}
]
const gavelLines={
 win:['成交！槌爷都替你心疼这几年。','落槌无悔，这件归你了！','好气魄！全场都看了你一眼。'],
 lose:['慢了一步，对手先举了牌。','差一口气，槌爷替你可惜。','这件，今晚跟别人回家了。'],
 skip:['放弃。槌爷点头：命比东西金贵。','收手也是一种本事。','槌爷：下一件，或许更值得。']
}
function drawDeck(src){let a=src.map((_,i)=>i);for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,10)}
function deck(){if(!S.deck)S.deck=drawDeck(S.night?midnight:pool);return S.deck}
function lotAt(i){return (S.night?midnight:pool)[deck()[i]]}
function cur(){return lotAt(S.i)}

function fresh() {
    return {
        life: 80,
        i: 0,
        a: [0, 0, 0],
        bid: 7,
        wins: [],
        rivals: [rnd(3), rnd(3)],
        last: '槌爷敲了敲桌子：「诸位，今晚只收寿命。」'
    }
}

// —— 简笔图标：爱心 / 画笔 / 书本 ——
function iconHeart(x,y,s,col){c.save();c.translate(x,y);c.beginPath();c.moveTo(0,s*.85);c.bezierCurveTo(-s*1.25,-s*.1,-s*.62,-s*1.05,0,-s*.38);c.bezierCurveTo(s*.62,-s*1.05,s*1.25,-s*.1,0,s*.85);c.fillStyle=col;c.fill();c.restore()}
function iconBrush(x,y,s,col){c.save();c.translate(x,y);c.rotate(.7);box(-s*.16,-s*1.05,s*.32,s*1.15,'#b38369',s*.14);poly([-s*.3,s*.08,s*.3,s*.08,0,s*1.05],col);box(-s*.3,-s*.08,s*.6,s*.24,'#c9ccd4',3);c.restore()}
function iconBook(x,y,s,col){c.save();c.translate(x,y);poly([-s*.95,-s*.72,0,-s*.42,0,s*.82,-s*.95,s*.52],col);poly([s*.95,-s*.72,0,-s*.42,0,s*.82,s*.95,s*.52],col);line(0,-s*.42,0,s*.82,'rgba(0,0,0,.35)',2.4);for(let i=0;i<3;i++){line(-s*.72,-s*.34+i*s*.34,-s*.2,-s*.16+i*s*.34,'rgba(255,255,255,.75)',2);line(s*.2,-s*.16+i*s*.34,s*.72,-s*.34+i*s*.34,'rgba(255,255,255,.75)',2)}c.restore()}
function attrIcon(i,x,y,s){[iconHeart,iconBrush,iconBook][i](x,y,s,attrs[i].c)}
function drawHammer(x,y,ang,z){c.save();c.translate(x,y);c.rotate(ang);c.scale(z,z);box(-3,-4,6,30,'#6e4525',3);box(-17,-20,34,16,'#8a5a33',5);box(-17,-20,6,16,'#e8b64c',3);box(11,-20,6,16,'#e8b64c',3);c.restore()}

// 记忆物件语汇：每件拍品有明确对象，而不是按最大属性换一个徽章。
// 只读标题，不取随机数、不写存档；旧档与午夜场沿用原拍品身份。
const memoryKinds = [
 'station','book','lamp','snowhouse','studio','ship','letter','tools','letter','meal',
 'bench','novel','voices','cicada','seawindow','mountain','letters','piano','umbrella','teapot',
 'compass','palette','uniform','library','flower','invention','seasons','letter','eye','mirror',
 'photo','suitcase','candle','piano','puzzle','noodles','stars','name','bookshop','song',
 'dreamsea','watch','name','cake','key','brush','home','cat','palette','mirror'
]
function memorySpec(name) {
 const n=pool.concat(midnight).findIndex(q=>q[0]===name)
 return {key:n>=0?'memory-'+n:'memory-unknown',kind:memoryKinds[n]||'letter',prop:n,
  accent:['#b86550','#6b9b94','#caab68','#8c8eaf'][Math.max(0,n)%4]}
}
function drawMemory(name,x,y,w,h) {
 const capture=accessibleCapture;accessibleCapture=false
 try {
 const m=memorySpec(name),p=m.prop,col=m.accent
 c.save();c.translate(x+w/2,y+h/2);c.scale(w/140,h/100)
 const ivory='#f3e2bc',shadow='#243638',red='#b96752',blue='#74999b',gold='#c7a361'
 const stroke=(a,b,d,e,color=shadow,z=1.5)=>line(a,b,d,e,color,z)
 const book=(a,b,z=1)=>{box(a,b,23*z,30*z,col,2);box(a+3*z,b+2*z,17*z,26*z,ivory,1);stroke(a+5*z,b+9*z,a+17*z,b+9*z,gold);stroke(a+5*z,b+15*z,a+17*z,b+15*z,gold)}
 const envelope=(a,b,z=1)=>{box(a,b,48*z,30*z,ivory,2);poly([a,b,a+24*z,b+18*z,a+48*z,b],'#debf8c');stroke(a,b+30*z,a+18*z,b+14*z,gold);stroke(a+48*z,b+30*z,a+30*z,b+14*z,gold);dot(a+24*z,b+16*z,4*z,col)}
 const person=(a,b,z=1)=>{c.save();c.translate(a,b);c.scale(z,z);dot(0,0,5,'#dabb90');c.fillStyle=shadow;c.beginPath();c.arc(0,-1,5.2,Math.PI,Math.PI*2);c.fill();poly([-5,5,5,5,8,26,-8,26],col);poly([-4,6,0,12,4,6],ivory);stroke(-4,26,-5,35,shadow,3);stroke(4,26,5,35,shadow,3);stroke(-7,11,-11,21,col,3);c.restore()}
 const window=(sea=false)=>{box(-40,-36,80,69,shadow,4);box(-34,-30,68,57,sea?'#759d9d':'#48676a',2);dot(21,-15,8,gold);if(sea){for(let k=0;k<3;k++)stroke(-33,7+k*6,33,7+k*6,'#c1d9c3',1)}stroke(0,-30,0,28,ivory,3);stroke(-35,-2,35,-2,ivory,3)}
 const roof=(a,b,z=1)=>{box(a-21*z,b,42*z,31*z,'#ceae79',2);poly([a-27*z,b,a,b-24*z,a+27*z,b],shadow);box(a-6*z,b+12*z,12*z,19*z,'#704a3c',1);box(a-17*z,b+8*z,9*z,9*z,gold,1)}
 const steam=()=>{for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(k*11,-7);c.bezierCurveTo(k*11-6,-19,k*11+8,-23,k*11,-34);c.strokeStyle='#f6e5b5';c.lineWidth=1.5;c.stroke()}}
 // 同一台面与接触阴影贯穿拍卖、珍藏、结算，资产不是漂浮小图标。
 const contact=c.createRadialGradient(0,37,2,0,37,51);contact.addColorStop(0,'rgba(28,30,25,.25)');contact.addColorStop(1,'rgba(28,30,25,0)');c.save();c.translate(0,37);c.scale(1,.16);dot(0,0,51,contact);c.restore()
 switch(m.kind) {
 case 'station':
  box(-57,-27,114,5,shadow,1);stroke(-49,-22,-49,32,shadow,3);stroke(49,-22,49,32,shadow,3);dot(0,-19,12,ivory);stroke(0,-19,0,-26,shadow);stroke(0,-19,6,-16,shadow);stroke(-56,36,56,36,gold,3);person(-19,-4);person(22,0,.85);box(-3,19,12,15,red,2);break
 case 'book': case 'novel': case 'library': case 'bookshop':
  if(m.kind==='bookshop'){roof(0,0,1.35);for(let j=0;j<6;j++)stroke(-50+j*20,-40,-54+j*20,-27,blue,1.5);box(-33,8,28,23,ivory,1);for(let j=0;j<4;j++)box(-30+j*6,12,4,16,['#b96752',blue,gold,col][j],1)}
  else if(m.kind==='library'){box(-51,-33,102,70,shadow,3);for(let j=0;j<8;j++)book(-46+j*12,-28,.48);stroke(-48,8,48,8,gold,3);for(let j=0;j<6;j++)book(-40+j*14,13,.52)}
  else {book(-23,-35,1.9);if(m.kind==='novel'){stroke(31,-31,18,29,gold,5);poly([18,29,24,20,21,34],shadow);envelope(-51,18,.55)}else{for(let j=0;j<4;j++){stroke(-10,-18+j*13,10,-18+j*13,gold);dot(34,-28+j*13,2.2,gold)}}}break
 case 'lamp': case 'candle':
  if(m.kind==='lamp'){stroke(0,31,0,-3,shadow,5);box(-22,31,44,5,gold,2);poly([-31,-6,-17,-34,17,-34,31,-6],col);box(-4,-6,8,6,gold,2);book(22,15,.65)}
  else{box(-12,-2,24,32,ivory,3);dot(0,-7,7,gold);poly([0,-26,-7,-8,6,-10],gold);box(-23,30,46,6,col,3);for(let k=0;k<3;k++){stroke(-38+k*30,-33,-36+k*30,-29,ivory)}}break
 case 'snowhouse': case 'home':
  roof(0,1,1.3);if(m.kind==='snowhouse'){poly([-35,0,0,-33,35,0,30,4,0,-25,-29,4],ivory);for(let j=0;j<10;j++)dot(-53+(j*23)%108,-35+(j*13)%60,j%3?1.5:2.5,ivory)}else{box(-8,18,16,22,gold,1);box(26,13,22,20,red,2);steam()}break
 case 'studio': case 'palette': case 'brush':
  if(m.kind==='studio'){stroke(-21,-37,-39,40,shadow,3);stroke(21,-37,39,40,shadow,3);box(-31,-26,62,49,ivory,2);poly([-24,16,-6,-16,10,10,23,-8,26,18],col);stroke(-38,26,38,26,gold,4)}
  else if(m.kind==='palette'){c.fillStyle=ivory;c.beginPath();c.ellipse(-6,4,38,27,-.3,0,Math.PI*2);c.fill();dot(12,-6,6,shadow);[[red,-27,-2],[blue,-15,-13],[gold,-2,-19],[p===48?'#ed9cce':'#a2ae86',-28,15]].forEach(([v,a,b])=>dot(a,b,6,v));stroke(22,33,41,-30,shadow,5);poly([41,-30,36,-29,45,-43,46,-27],col)}
  else {stroke(-35,31,24,-28,gold,8);poly([20,-25,35,-42,45,-44,42,-31,29,-18],col);for(let j=0;j<3;j++){stroke(-45+j*16,-29,-37+j*16,-35,blue,3)}}break
 case 'ship': case 'suitcase':
  if(m.kind==='ship'){box(-49,-35,98,65,ivory,3);stroke(-40,-26,28,-26,blue);poly([-32,5,36,5,21,23,-19,23],col);stroke(0,5,0,-22,shadow,2);poly([3,-22,28,1,3,1],gold);for(let j=0;j<3;j++)stroke(-41,29+j*4,42,29+j*4,blue,1)}
  else{box(-37,-17,74,54,col,5);box(-14,-27,28,13,gold,3);box(-8,-22,16,6,shadow,1);stroke(-22,-15,-22,37,gold,4);stroke(22,-15,22,37,gold,4);envelope(4,7,.45);dot(-6,11,8,ivory)}break
 case 'letter': case 'letters':
  if(m.kind==='letters'){envelope(-43,-18,1.2);c.save();c.rotate(-.22);envelope(-18,-32,.9);c.restore()}
  else{envelope(-42,-20,1.75);if(p===8){box(28,-28,13,18,blue,1);label('10',34.5,-19,10,ivory)}else if(p===27){stroke(-29,-34,29,-34,red,2);stroke(-13,-39,13,-39,red,2)}else{box(-37,-14,16,9,gold,1)}}break
 case 'tools': case 'invention':
  if(m.kind==='tools'){box(-44,20,88,17,col,2);stroke(-25,24,0,-29,gold,7);box(-10,-36,32,13,shadow,3);stroke(20,25,36,-25,shadow,7);box(29,-31,16,10,gold,2)}
  else{for(let j=0;j<8;j++){const t=j*Math.PI/4;stroke(Math.cos(t)*22,Math.sin(t)*22,Math.cos(t)*32,Math.sin(t)*32,gold,8)}dot(0,0,24,col);dot(0,0,9,ivory);box(28,20,24,12,shadow,2);stroke(23,12,40,20,gold,2)}break
 case 'meal': case 'noodles': case 'teapot':
  box(-52,25,104,9,shadow,2);stroke(-41,34,-45,44,shadow,3);stroke(41,34,45,44,shadow,3)
  if(m.kind==='meal'){for(let j=-1;j<=1;j++){dot(j*29,13,11,ivory);dot(j*29,13,7,col)}box(-17,-24,34,19,col,3);dot(0,-30,5,gold);stroke(-30,2,-30,23,gold,2)}
  else if(m.kind==='noodles'){poly([-32,-4,32,-4,22,24,-22,24],col);c.strokeStyle=ivory;c.lineWidth=2;for(let j=-1;j<=1;j++){c.beginPath();c.arc(j*10,1,7,0,Math.PI);c.stroke()}stroke(12,-12,45,-25,gold,2);stroke(12,-8,45,-21,gold,2);steam()}
  else{dot(0,4,22,col);poly([18,-4,38,-18,29,7,18,12],col);dot(-23,4,12,gold);dot(-23,4,7,shadow);box(-14,-20,28,6,gold,3);dot(0,-24,5,gold);dot(40,16,7,ivory);steam()}break
 case 'bench': case 'stars':
  box(-40,15,80,6,col,2);stroke(-33,21,-35,38,shadow,3);stroke(33,21,35,38,shadow,3);box(-38,1,76,6,col,2);person(-18,-12,.8);person(20,-12,.8);if(m.kind==='stars'){for(let j=0;j<7;j++){let a=-50+j*17,b=-38+(j%3)*6;stroke(a-2,b,a+2,b,gold);stroke(a,b-3,a,b+3,gold)}}else{stroke(-51,30,-51,-24,shadow,3);dot(-49,-29,17,'#7a9c82')}break
 case 'voices': case 'song':
  if(m.kind==='song'){box(-39,-32,78,71,ivory,3);for(let j=0;j<5;j++)stroke(-31,-17+j*8,31,-17+j*8,gold);for(let j=0;j<3;j++){dot(-19+j*19,5-(j%2)*10,5,col);stroke(-15+j*19,5-(j%2)*10,-15+j*19,-20-(j%2)*10,col,2)}}
  else{[-32,0,32].forEach((v,i)=>{box(v-16,-27+(i%2)*14,32,26,[col,gold,blue][i],7);poly([v-5,-3+(i%2)*14,v+4,-3+(i%2)*14,v-6,8+(i%2)*14],[col,gold,blue][i]);label(['文','A','音'][i],v,-14+(i%2)*14,14,ivory)})}break
 case 'cicada':
  stroke(-47,35,40,-28,shadow,6);c.fillStyle=blue;c.beginPath();c.ellipse(-3,3,15,29,-.8,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(17,0,15,28,.7,0,Math.PI*2);c.fill();box(3,-22,11,49,shadow,6);dot(9,-24,9,col);dot(5,-27,2,ivory);dot(13,-27,2,ivory);break
 case 'seawindow': window(true);box(-50,29,100,8,gold,2);book(-30,13,.55);break
 case 'mountain':
  poly([-57,34,-8,-39,24,17,40,-9,59,34],blue);poly([-25,-14,-8,-39,8,-17,0,-18,-8,-12,-15,-18],ivory);stroke(23,-5,23,-35,shadow,2);poly([24,-35,42,-30,24,-23],col);break
 case 'piano':
  box(-45,-33,90,58,shadow,4);box(-42,4,84,19,ivory,1);for(let j=0;j<11;j++)stroke(-42+j*8,4,-42+j*8,22,gold,.8);for(let j=0;j<9;j++)if(j%3!==2)box(-37+j*8,4,4,11,shadow);stroke(-35,25,-38,42,gold,3);stroke(35,25,38,42,gold,3);if(p===33)box(-13,-24,26,22,ivory,1);else{dot(8,-15,5,col);stroke(12,-15,12,-31,col,2)}break
 case 'umbrella':
  c.fillStyle=col;c.beginPath();c.arc(0,1,39,Math.PI,0);c.fill();stroke(0,-1,0,32,shadow,3);c.beginPath();c.arc(-7,32,7,0,Math.PI);c.strokeStyle=shadow;c.lineWidth=3;c.stroke();for(let j=0;j<6;j++)stroke(-53+j*22,-40,-56+j*22,-31,blue);break
 case 'compass': case 'watch':
  dot(0,0,36,gold);dot(0,0,30,ivory);if(m.kind==='watch'){box(-8,-44,16,10,gold,2);stroke(0,0,0,-20,shadow,3);stroke(0,0,17,10,col,3)}else{poly([0,-25,9,3,0,25,-9,-3],col);poly([0,-25,0,25,-9,-3],shadow)}for(let j=0;j<12;j++){const t=j*Math.PI/6;stroke(Math.cos(t)*26,Math.sin(t)*26,Math.cos(t)*29,Math.sin(t)*29,gold)}dot(0,0,3,shadow);break
 case 'uniform':
  poly([-17,-31,-40,-12,-27,0,-22,-7,-22,38,22,38,22,-7,27,0,40,-12,17,-31],ivory);poly([-17,-31,0,-13,17,-31,10,-32,0,-25,-10,-32],col);stroke(0,-13,0,38,gold);for(let j=0;j<4;j++)dot(7,-6+j*11,1.8,col);break
 case 'flower':
  box(-18,15,36,24,col,3);stroke(0,15,0,-18,shadow,3);for(let j=0;j<5;j++){const t=j*Math.PI*2/5;dot(Math.cos(t)*13,-22+Math.sin(t)*13,10,p===24?red:blue)}dot(0,-22,8,gold);poly([0,7,-22,-2,-14,12],blue);break
 case 'seasons': case 'dreamsea':
  box(-53,-34,106,75,shadow,3);for(let j=0;j<4;j++){box(-49+j*25,-30,23,65,['#88a893','#73a1aa','#ba9067','#c7d9c8'][j],1);for(let k=0;k<3;k++)stroke(-48+j*25,13+k*6,-28+j*25,13+k*6,ivory)}if(m.kind==='dreamsea'){dot(0,-12,18,shadow);dot(7,-18,15,gold)}break
 case 'eye':
  c.fillStyle=ivory;c.beginPath();c.moveTo(-52,0);c.quadraticCurveTo(0,-45,52,0);c.quadraticCurveTo(0,45,-52,0);c.fill();dot(0,0,19,col);dot(0,0,8,shadow);dot(-6,-6,3,ivory);stroke(-45,29,-25,33,gold);break
 case 'mirror':
  box(-32,-40,64,75,gold,20);box(-25,-33,50,60,blue,16);stroke(-18,19,16,-24,ivory,2);person(p===49?-8:0,-10,.65);if(p===49)person(11,-1,.45);box(-40,35,80,7,shadow,3);break
 case 'photo':
  c.save();c.rotate(-.075)
  box(-35,-41,72,83,'rgba(63,47,30,.15)',2);box(-37,-43,72,83,ivory,2)
  c.save();c.beginPath();c.rect(-31,-37,60,60);c.clip()
  const photoLight=c.createLinearGradient(-31,-37,29,23);photoLight.addColorStop(0,'#adbaa2');photoLight.addColorStop(.6,'#899a85');photoLight.addColorStop(1,'#586f69');box(-31,-37,60,60,photoLight)
  for(let j=0;j<5;j++) {stroke(-30+j*15,-37,-38+j*15,24,'rgba(241,221,169,.12)',2);dot(-27+j*17,-26+(j%2)*9,5,'rgba(227,217,172,.14)')}
  // 相纸里的年轻母亲：侧分发与长辫、高领衬衣，头肩构图而不是火柴人。
  poly([-26,27,-20,10,-9,4,9,4,20,10,28,27],'#c3b489')
  poly([-8,4,-1,13,-11,12,-16,8],'#f1e1ba');poly([8,4,-1,13,10,12,15,8],'#e2cea1')
  box(-4,-1,8,10,'#d6b58e',3)
  c.fillStyle='#393c34';c.beginPath();c.ellipse(0,-16,15,20,-.06,0,Math.PI*2);c.fill()
  c.fillStyle='#dec49c';c.beginPath();c.ellipse(0,-14,10,15,-.06,0,Math.PI*2);c.fill()
  c.fillStyle='#484537';c.beginPath();c.moveTo(-14,-14);c.bezierCurveTo(-15,-36,13,-36,14,-17);c.bezierCurveTo(6,-22,2,-23,1,-27);c.bezierCurveTo(-3,-23,-4,-22,-12,-18);c.fill()
  stroke(-8,-16,-3,-17,'#786449',.8);stroke(3,-17,8,-16,'#786449',.8)
  stroke(-7,-14,-4,-14,'#554b3b',.8);stroke(4,-14,7,-14,'#554b3b',.8)
  stroke(0,-13,-1,-8,'#b49b77',.65);stroke(-3,-3,3,-3,'#a27666',.8)
  for(let j=0;j<7;j++){dot(12+(j%2)*1.5,-3+j*3.9,3.1,j%2?'#4c4b3b':'#3a3d34')}
  stroke(12,25,16,27,'#b2654d',2);stroke(-2,14,-2,30,'#a79b78',.8);dot(1,18,.8,'#f5e9cd')
  for(let j=0;j<55;j++)dot(-30+(j*17)%59,-36+(j*23)%59,.25,'rgba(245,230,197,.26)')
  c.restore()
  stroke(-27,30,-5,29,'#ad9065',.7);stroke(-19,32,17,31,'#b69b74',.7);stroke(19,-36,27,-36,'rgba(255,250,225,.6)',.8)
  c.restore();break
 case 'puzzle':
  for(let j=0;j<9;j++){const a=-39+(j%3)*26,b=-36+Math.floor(j/3)*25;box(a,b,24,23,[col,blue,gold][j%3],3);if(j!==8)dot(a+24,b+12,4,[col,blue,gold][j%3])}break
 case 'name':
  box(-50,-29,100,58,ivory,3);stroke(-42,-18,42,-18,gold);label(p===42?'初次见面':'我的名字',0,1,19,shadow,'center',84,true);box(24,17,17,17,col,2);label('印',32,25,10,ivory);break
 case 'cake':
  box(-33,-4,66,35,col,4);box(-35,-6,70,10,ivory,4);box(-42,31,84,6,gold,3);for(let j=-1;j<=1;j++){stroke(j*18,-6,j*18,-25,ivory,3);dot(j*18,-30,4,gold)}break
 case 'key':
  c.save();c.rotate(.48);dot(-20,0,19,gold);dot(-20,0,11,shadow);box(-4,-5,57,10,gold,2);box(30,4,8,13,gold,1);box(44,4,8,10,gold,1);c.restore();break
 case 'cat':
  dot(0,0,27,col);poly([-26,-9,-26,-39,-5,-23],col);poly([26,-9,26,-39,5,-23],col);stroke(-13,-4,-8,-4,shadow,3);stroke(8,-4,13,-4,shadow,3);poly([-4,5,4,5,0,10],shadow);for(let j=-1;j<=1;j++){stroke(-20,10+j*5,-47,7+j*7,ivory);stroke(20,10+j*5,47,7+j*7,ivory)}break
 }
 c.restore()
 } finally {accessibleCapture=capture}
}
function collectedMemories() {
 const source=S.night?midnight:pool, ledger=Array.isArray(S.ledger)?S.ledger:[]
 return [...new Set(Array.isArray(S.wins)?S.wins:[])].filter(i=>Number.isInteger(i)&&source[S.deck?.[i]])
  .map(i=>({i,q:source[S.deck[i]],entry:ledger.find(e=>e&&e.i===i&&e.outcome==='成交'&&[e.paid,e.before,e.after].every(Number.isFinite))}))
}
function openCollection(){S.collectionOpen=true;S.collectionIndex=Math.max(0,collectedMemories().length-1)}
function collectionPage(){
 const items=collectedMemories(),index=clamp(S.collectionIndex||0,0,Math.max(0,items.length-1)),item=items[index]
 heading('今夜的珍藏',91)
 label('用过的年月，留在这些物件里',180,120,14,hallPaper)
 box(20,143,320,330,'#e9d3ab',8)
 if(item){
  drawMemory(item.q[0],51,157,258,174)
  label(item.q[0],180,350,22,hallInk,'center',286,true)
  label(lore[item.q[0]],180,380,14,'#604735','center',280)
  const e=item.entry
  label(e?'成交款 '+e.paid+' 年':'旧局未留成交款',180,414,18,'#684b33','center',285,true)
  label(e?'第 '+(item.i+1)+' 槌 · 余寿 '+e.before+' → '+e.after+' 年':'拍品留存，旧账不补写',180,445,14,'#624b3a','center',288)
  if(index>0)btn('上一件',493,()=>S.collectionIndex=index-1,18,135)
  if(index+1<items.length)btn('下一件',493,()=>S.collectionIndex=index+1,207,135)
  label(index+1+' / '+items.length,180,515,14,hallPaper,'center',50,true)
 }else{
  box(62,276,236,9,'#b49770',2)
  box(85,285,190,24,'#d7be96',3)
  line(160,218,200,218,'#b49770',2)
  label('待收录',180,241,14,'#927858')
  label('尚未拍下记忆',180,365,22,hallInk,'center',280,true)
  label('拍中后才会留下你的珍藏',180,401,15,'#624b3a','center',280)
  label('收手保留余生，也是一个选择',180,435,14,'#624b3a','center',290)
 }
 btn('回到拍台',574,()=>{delete S.collectionOpen},18,324,true,54)
}

function art() {
    // 首页/结局：聚光灯下翻动的拍品卡 + 金币
    poly([140,52,220,52,292,238,68,238],'rgba(255,220,150,.10)')
    for (let i = 0; i < 5; i++) { c.globalAlpha = .12; dot(180, 148, 88 - i * 13, accent) }
    c.globalAlpha = 1
    let s = Math.abs(Math.cos(T * .8))
    box(180 - 56 * s, 92, 112 * s, 112, s > .12 && Math.cos(T * .8) > 0 ? '#f7ead2' : '#7a2f3d', 12)
    if (s > .25) {
        c.save(); c.translate(180, 148); c.scale(s, 1)
        if (Math.cos(T * .8) > 0) { iconHeart(0, -16, 27, '#ef8e86'); label('万物有价', 0, 34, 16, '#5d3820', 'center', 100, true) }
        else drawHammer(0, 6, -.6, 1.5)
        c.restore()
    }
    drawHammer(258, 196 + Math.sin(T * 2) * 4, -.7 + Math.sin(T * 2) * .12, 1.1)
    for (let j = 0; j < 7; j++) { dot(52 + j * 42, 228 - (j % 3) * 6, 8, '#e8b64c'); label('年', 52 + j * 42, 228 - (j % 3) * 6, 9, '#5d3820') }
}

function extras(){btn('午夜拍场 · 68年 / 探价3次',538,()=>{S.night=true;S.active=true;S.life=68;S.deck=drawDeck(midnight);S.looks=-1;log('午夜拍场开槌：68年、探价3次。连续两次放弃，返还3年。')})}
function purse(){return S.cash||(S.cash=[49,55])}
function offer(q, i, extra) {
    // 贴底截拍只改变下一件的竞价意愿。估价、探价和盲拍都经由同一条报价路径。
    const shift = S.counterBidder === i ? rivalsInfo[i].shift : 0
    const amount = 3 + extra + Math.floor(q[S.rivals[i] + 1] * .85) + shift
    return Math.min(purse()[i], Math.max(1, amount));
}
function bidRange(q) {
    return [0, 7].map(extra => Math.max(offer(q, 0, extra), offer(q, 1, extra)));
}
function priceFor(q){
    const offers = S.rivals.map((_, i) => offer(q, i, rnd(8)));
    S.buyer=offers[0]>=offers[1]?0:1
    return Math.max(...offers)
}
function seal(){return deck()[S.i]%4}

const contractYears = 6
const marks = ['回春','明镜','补缺','普通']
function peeksLeft() { return Math.max(0, 2 - (S.looks || 0)) }
function canPledge(n) {
    return S.pledge == null && peeksLeft() && n >= S.i && n + 3 < deck().length
}
function contractStatus() {
    const n = S.pledge
    if (n == null) return ''
    if (S.i <= n) return '等第 ' + (n + 1) + ' 件'
    if (!S.wins.includes(n)) return '前件失约'
    if (S.i <= n + 3) return '等第 ' + (n + 4) + ' 件'
    return S.wins.includes(n + 3) ? '双收返 ' + contractYears + ' 年' : '后件失约'
}
// 试算、收益筹码、实际落槌共用结算。只读本场明牌，不掷暗价，不猜未成交的未来印记。
function purchase(q, b) {
    const echo = S.wins.includes(S.i - 3)
    const promised = echo && S.pledge === S.i - 3
    const gain = q.slice(1).map(v => v + (echo ? 2 : 0))
    if (seal() === 2) gain[S.a.indexOf(Math.min(...S.a))] += 2
    const years = (seal() === 0 ? 3 : 0) + (promised ? contractYears : 0)
    return {gain, echo, promised, years, life: S.life - b + years - 1}
}
function counterHint() {
    if (S.i === 9) return '最后一拍 · 圆满需留 10 年'
    if (S.price == null) return '贴底成交 · 顾让 3 / 钱追 3'
    const rival = rivalsInfo[S.buyer]
    if (!rival || !S.price) return '对手不再加价'
    if (S.bid > S.price + 1) return '高于底价 · 不触发' + rival.reaction
    if (S.bid === S.price + 1 && rival.shift > 0) return rival.name + '下轮追价 3 · 加 1 可避'
    return '贴底：' + rival.name + '下轮' + rival.reaction + ' 3 年'
}
// 只有主动连放才返寿。预览和结账共用判断，不抽取本槌暗价。
function passBonus() { return S.night && S.skips === 1 ? 3 : 0 }
function auctionEnding() {
    const acquired = S.wins.map(i=>lotAt(i)[0]);
    const names = acquired.length
        ? '带走「' + acquired.slice(0,2).join('」「') + '」' + (acquired.length>2 ? '等 ' + acquired.length + ' 件。' : '。')
        : '这场没有买下拍品。';
    const net = (S.night ? 68 : 80) - S.life;
    const years = net > 0 ? '净用 ' + net + ' 年' : net < 0 ? '净返 ' + -net + ' 年' : '余寿没有净变化';
    // 老局可没有前几槌的独立账单；此时只呈现有依据的藏品、净寿命和剩余寿命。
    const passed = S.ledger?.length === S.i && S.ledger.every((e,i)=>e.i===i)
        ? S.ledger.filter(e=>e.bid===0).length : null;
    const trade = years + '，余 ' + S.life + ' 年' + (passed == null ? '。' : ' · 主动放弃 ' + passed + ' 件。');
    return [names,trade,'每项成交款与返寿，见本局记录。'].join('\n');
}
function bid(b) {
    const before = S.life, i = S.i;
    let q = cur(),
        price=S.price??priceFor(q)
    const plan = purchase(q, b)
    const contractLot = S.pledge === S.i || plan.promised
    delete S.price
    delete S.counterBidder
    const night = b ? 0 : passBonus()
    S.skips=b?0:(S.skips||0)+1
    if(night){S.life+=night;S.skips=0;log('守夜契约生效，槌爷返还三年')}
    let res = b > price ? 'win' : b ? 'lose' : 'skip'
    const noSale = res === 'skip' && !price, won = res === 'win'
    const buyer=won || noSale ? null : S.buyer??0
    if (res === 'win') {
        S.life = plan.life
        if (seal() === 1) S.looks = (S.looks || 0) - 1
        S.wins.push(S.i)
        S.a = S.a.map((v, i) => v + plan.gain[i])
        S.last = gavelLines.win[S.i % 3] + '「' + q[0] + '」−' + b + ' 年'
        sfx('good'); buzz()
        if (S.i < 9 && price > 0 && b === price + 1 && rivalsInfo[S.buyer]) {
            S.counterBidder = S.buyer
            const rival = rivalsInfo[S.buyer]
            S.last = '贴底成交 ' + b + ' 年 · ' + rival.name + '下轮' + rival.reaction + ' 3 年。'
        }
        if (plan.echo) S.last += ' 回响共鸣，全项 +2！'
        if (plan.promised) S.last += ' 回响约双收返 ' + contractYears + ' 年！'
    } else {
        S.life--
        if (!noSale) {
            purse()[buyer]=Math.max(0,purse()[buyer]-price)
            S.rivals[buyer]=(S.rivals[buyer]+1)%3
        }
        S.last = (noSale ? '无人出价，拍品流拍。' : rivalsInfo[buyer].name + '拍下了。') + gavelLines[res][S.i % 3]
        if (b) sfx('bad')
    }
    const gap = price + 1 - b;
    const outcome = res === 'win' ? '成交 ' + b + ' 年' : noSale ? '流拍' : res === 'skip' ? '放弃' : '上件少 ' + gap + ' 年'
    const after = S.counterBidder == null ? '' : rivalsInfo[S.counterBidder].reaction + ' 3 年'
    const effect = contractLot ? (res !== 'win' ? '失约' : plan.promised ? '双收返 ' + contractYears + ' 年' : '已收前件')
        : res === 'win' && plan.echo ? '回响 +2' : ''
    S.receipt = [q[0], [outcome, effect || (noSale ? '无人出价' : '对手 ' + price + ' 年')].join(' · '), after]
    if (contractLot && res !== 'win') S.last += ' 回响约失约。'
    S.last += '（对手最高 ' + price + ' 年）';
    if (S.i === 4) S.last += ' 槌爷：「下半场，拍品更烫手。」'
    const entry = {
        i, title:q[0], before, after:S.life, bid:b, paid:won ? b : 0,
        renew:won && seal() === 0 ? 3 : 0, pledge:won && plan.promised ? contractYears : 0,
        night, eco:won && seal() === 1 ? 1 : 0, gain:won ? plan.gain : [0,0,0],
        patch:won && seal() === 2 ? plan.gain.findIndex((v,k)=>v - q[k+1] - (plan.echo ? 2 : 0) === 2) : -1,
        echoFrom:won && plan.echo ? i - 3 : null,
        echoTitle:won && plan.echo ? lotAt(i-3)[0] : '',
        outcome:won?'成交':noSale?'流拍':b?'未拍中':'主动放弃',
        price, buyer, effect,
        reaction:S.counterBidder == null ? '' : rivalsInfo[S.counterBidder].name + after,
        signed:S.pledge === i || S.pledge === i-3
    }
    S.ledger = [...(Array.isArray(S.ledger) ? S.ledger.slice(-9) : []), entry]
    log('第 ' + (i+1) + ' 槌｜' + q[0] + ' · ' + S.last + '\n' + ledgerMath(entry) +
        (ledgerPair(entry) ? '\n' + ledgerPair(entry) : '') + '\n' + ledgerYield(entry));
    // 落槌动画与粒子（纯视觉）
    fx.winner = buyer ?? -1
    fx.result = res; setFx('gavel')
    // 动效移到收据；旧粒子在场外生成，保留它原先占用的抽样次序。
    if (res === 'win') burst(-4096, 212, '#ffd166', 26)
    else if (res === 'lose') burst(-4096, 212, '#9aa7bd', 10)
    delete S.buyer
    if (++S.i === 10 || S.life < 2) return finish(Math.min(...S.a) >= 12 && S.life >= 10 ? (S.night?'午夜收藏家':'圆满人生') : S.wins.length ? '珍藏有价' : '守时人',
        auctionEnding())
    S.bid = Math.min(S.life - 1, 7)
}

// 拍卖台场景：拍品、水牌、对手各占一层，不让落槌覆盖下一件。
const hallInk = '#221a1b', hallPaper = '#ecd8ac', hallBronze = '#b68e5d'
function ticket(x,y,w,h,col) {
    box(x, y + 3, w, h, '#150f16', 6)
    box(x, y, w, h, col, 6)
    dot(x, y+h/2, 3.8, dark)
    dot(x+w, y+h/2, 3.8, dark)
}
function frameBrass(x,y,w,h) {
    const g = c.createLinearGradient(x,y,x+w,y+h)
    g.addColorStop(0,'#785136');g.addColorStop(.46,'#ebcb87');g.addColorStop(.54,'#a37a47');g.addColorStop(1,'#6e4b34')
    box(x,y,w,h,g,6)
    box(x+3,y+3,w-6,h-6,hallInk,4)
}
function paintGameArt(part, {x,y,w,h}) {
 if(part!=='home'&&part!=='result')return false
 // 完全遮住旧宣传原画；同一套实物与台面贯穿初见、举牌和离场。
 box(x,y,w,h,hallInk)
 const light=c.createRadialGradient(x+w/2,y+25,5,x+w/2,y+h*.7,w*.65)
 light.addColorStop(0,'#69433c');light.addColorStop(1,hallInk)
 box(x,y,w,h,light)
 for(let j=0;j<7;j++)line(x+j*w/6,y,x+j*w/6,y+h,'rgba(240,199,140,.045)',3)
 if(part==='home') {
  label('记 忆 拍 卖 馆',x+w/2,y+21,14,hallPaper,'center',w-24,true)
  drawMemory('一次久别重逢',x+26,y+39,90,91)
  drawMemory('雨天的旧书屋',x+122,y+31,116,111)
  drawMemory('一封未来的回信',x+247,y+47,84,80)
  box(x+15,y+h-32,w-30,3,hallBronze,1)
  label('一件往事 · 几年余生',x+w/2,y+h-13,13,hallPaper)
 }else{
  const items=collectedMemories()
  label(items.length?'这场带走的记忆':'把余生带回家',x+w/2,y+15,15,hallPaper,'center',w-20,true)
  if(!items.length){
   line(x+42,y+h-65,x+w-42,y+h-65,hallBronze,3)
   label('空展台，也是一种选择',x+w/2,y+h*.48,18,hallPaper,'center',w-30,true)
  }else{
   const cols=items.length<=3?items.length:5,rows=Math.ceil(items.length/cols)
   const cw=(w-28)/cols,ch=(h-58)/rows
   items.forEach((v,i)=>{const xx=x+14+(i%cols)*cw,yy=y+30+Math.floor(i/cols)*ch
    drawMemory(v.q[0],xx+2,yy,cw-4,ch-7)
    line(xx+3,yy+ch-4,xx+cw-3,yy+ch-4,hallBronze,2)
   })
  }
  label('珍藏 '+items.length+' 件  ·  余寿 '+S.life+' 年',x+w/2,y+h-14,16,hallPaper,'center',w-24,true)
 }
 return true
}
function hallBidder(r,i) {
    const x = i ? 306 : 54, pref = S.rivals[i]
    const reacting = S.counterBidder === i, gp = anim('gavel', 1000)
    const mood = gp < 1 ? (i === fx.winner ? 1 : -1) : S.bid >= 11 ? -1 : 0
    box(x-43,101,86,103,'#281f2a',10)
    box(x-39,105,78,94,'#342832',9)
    // 贵宾席上的小肖像，帽檐和领襟组成剪影，不堆叠对话。
    box(x-24,155,48,31,r.suit,12)
    poly([x-8,153,x+9,153,x,174],'#d9c5a6')
    avatar(x,143,18,r.seed,mood)
    line(x-21,126,x+20,126,i?'#805b64':'#596d77',3)
    attrIcon(pref,x-23,117,6)
    label('偏爱'+attrs[pref].n,x+10,117,11,hallPaper,'center',55,true)
    box(x-41,161,82,24,reacting?'#66503f':hallInk,5)
    label(r.name,x,167,11.5,hallPaper,'center',76,true)
    label(reacting ? r.reaction+' 3 年' : '余 '+purse()[i]+' 年',x,179,11,reacting?'#efd08e':'#d5bca9','center',73)
}
function stage(q) {
    c.save(); c.beginPath(); c.rect(0,54,360,194);c.clip()
    const curtain = c.createLinearGradient(0,54,360,246)
    curtain.addColorStop(0,'#301c2c');curtain.addColorStop(.48,'#503035');curtain.addColorStop(1,'#261924')
    box(0,54,360,194,curtain)
    const lamp = c.createRadialGradient(182,72,8,182,140,156)
    lamp.addColorStop(0,'rgba(247,190,119,.44)');lamp.addColorStop(1,'rgba(247,190,119,0)')
    box(0,54,360,194,lamp)
    for (let x=0;x<360;x+=24) {
        poly([x,54,x+12,54,x+21,226,x+2,226],'rgba(18,11,24,.16)')
        line(x+8,67,x+16,199,'rgba(237,147,117,.075)',2)
    }
    for (let i=0;i<7;i++)
        dot(120+(i*47)%120,72+(i*31+T*4)%142,i%3===0?1.6:.8,'rgba(255,224,160,.44)')
    line(15,93,345,93,'#8e6654',1)
    label((S.night ? '午夜场' : '日光场')+'  '+(S.i+1)+'/10',62,79,12,hallPaper,'center',94,true)
    label('余寿 '+S.life+' 年',305,79,13,S.life<=15?'#ffad95':hallPaper,'center',95,true)
    hallBidder(rivalsInfo[0],0);hallBidder(rivalsInfo[1],1)
    box(0,224,360,23,'#432b25')
    line(0,225,360,225,'#ab7b48',2)
    box(110,199,140,35,'#604031',7)
    line(120,230,239,230,'#996847',1)
    const lift = easeOut(anim('flip',600)), open = Math.abs(Math.cos(lift*Math.PI)), face = lift > .5
    box(166,181,28,18,'#9b754e',3)
    c.save();c.translate(180,142);c.scale(Math.max(.018,open),1)
    frameBrass(-65,-46,130,86)
    if (face) {
        box(-59,-40,118,74,'#f3e2bf',4)
        drawMemory(q[0],-54,-38,108,72)


    } else {
        box(-59,-40,118,74,'#793c40',4)
        for(let j=-2;j<=2;j++)line(j*17-18,-33,j*17+18,30,'#ac7058',1)
        drawHammer(0,6,-.65,1.06)
    }
    c.restore()
    const gp = anim('gavel',650)
    const tilt = gp < 1 ? -.62 - .45*Math.sin(gp*Math.PI*2) : -.55
    drawHammer(175,220,tilt,.65)
    // 年签而非钱币：一根一年的视觉刻度，不把寿命画成现金。
    let shown = Math.round(fx.bidShown ?? S.bid)
    for(let i=0;i<Math.min(shown,12);i++){
     const px=18+(i%6)*9,py=211+Math.floor(i/6)*15
     box(px,py,6,12,i<6?'#d4b37a':'#a68159',1)
     line(px+2,py+3,px+4,py+3,'#4b3829',1)
    }
    label('押 '+shown+' 年',51,199,11.5,hallPaper,'center',72,true)
    if(shown>12)label('+'+(shown-12),84,233,11,hallPaper,'center',29,true)

    c.restore()
}

function closeCatalog() {
    delete S.lotFocus
    delete S.lotPage
    S.catalog = false
}
function signPair(n) {
    if (!canPledge(n)) return
    S.pledge = n
    S.looks = (S.looks || 0) + 1
    log('签下回响约：第 ' + (n + 1) + ' 和第 ' + (n + 4) + ' 件 · 探价 −1')
    closeCatalog()
    setFx('signed')
    sfx('good')
}
function lotDetail(selected) {
    // 点到已签的后件也要显示原搭档，而非将其当作下一对的前件。
    const n = S.pledge === selected - 3 ? S.pledge : selected
    const paired = n + 3 < deck().length
    heading(paired ? '回响约 · 第 ' + (n + 1) + ' 和第 ' + (n + 4) + ' 件' : '第 ' + (n + 1) + ' 件拍品', 98)
    const drawLot = (i, y) => {
        const [name, ...v] = lotAt(i)
        box(25, y, 310, 93, dark, 12)
        label((i + 1) + '  ' + name, 39, y + 24, 16, ink, 'left', 222, true)
        label(marks[deck()[i] % 4], 320, y + 24, 14, accent, 'right', 52, true)
        label(lore[name], 39, y + 47, 13, dim, 'left', 280)
        v.forEach((amount, k) => label(attrs[k].n + ' +' + amount, 78 + 100*k, y + 72, 14, attrs[k].c, 'center', 90, true))
    }
    drawLot(n, 124)
    if (paired) {
        drawLot(n + 3, 239)
        const missed = S.pledge === n && n < S.i && !S.wins.includes(n)
        label(missed ? '前件失约 · 后件仍可正常竞拍' : '两件都拍到 · 回响全项 +2', 180, 360, 15, ink)
        if (S.pledge == null) {
            label('提前签约 · 双收返 ' + contractYears + ' 年', 180, 391, 17, accent, 'center', 300, true)
            label('每局限签一对，任一失手不退探价', 180, 420, 13, dim)
        } else if (S.pledge === n && !missed) {
            label('已签约 · 双收返 ' + contractYears + ' 年', 180, 391, 17, accent, 'center', 300, true)
        }
    } else {
        label(S.wins.includes(n - 3) ? '回响预备 · 成交全项 +2' : '本件后不足三件，无法新签约', 180, 274, 15, ink)
    }
    if (canPledge(n)) {
        btn('用 1 次探价签约 · 现有 ' + peeksLeft() + ' 次', 479, () => signPair(n), 25, 310, true, 53)
    } else {
        const status = S.pledge == null ? (paired ? '探价不足 · 明镜可补' : '仍可正常竞拍')
            : '已签第 ' + (S.pledge + 1) + ' 和第 ' + (S.pledge + 4) + ' 件 · ' + contractStatus()
        label(status, 180, 504, 15, accent, 'center', 298, true)
    }
    btn('返回待拍册', 570, () => { delete S.lotFocus }, 18, 157)
    btn('回到当前拍品', 570, closeCatalog, 185, 157)
}
// 情报来自明确的人生取舍：每局只交换一次，不改暗价、不抽随机数。
function openExchange() {
    S.exchangeOpen = true
    delete S.exchangeAttr
}
function closeExchange() {
    delete S.exchangeOpen
    delete S.exchangeAttr
    S.catalog = true
}
function exchangePeek() {
    const k=S.exchangeAttr
    if (S.exchangeUsed || !Number.isInteger(k) || k<0 || k>2 || S.a[k]<4) return
    S.a[k]-=4
    S.looks=(S.looks || 0)-1
    S.exchangeUsed=true
    S.exchangeFrom=k
    log('人生换探价：'+attrs[k].n+' −4 · 探价 +1；'+attrs[k].n+'余 '+S.a[k]+'/12。')
    closeExchange()
    sfx('good')
}
function exchangePage() {
    heading('人生换探价',88)
    label(S.exchangeUsed?'本局已交换 · 不再扣除':'每局一次 · 自选一项 −4，换探价 +1',180,119,15,accent,'center',324,true)
    label('不花寿命；换出的值不再计入圆满',180,145,13.5,dim,'center',324)
    attrs.forEach((a,k)=>{
        const y=168+k*89, left=S.a[k]-4, ready=S.a[k]>=4 && !S.exchangeUsed
        box(18,y,324,78,S.exchangeAttr===k?'#654638':shade,10)
        attrIcon(k,40,y+26,10)
        label(a.n+' '+S.a[k]+' / 12',60,y+25,16,ink,'left',178,true)
        label(S.exchangeUsed?'已结束':ready?(S.exchangeAttr===k?'✓ 已选':'选择 ›'):'不足 4 点',325,y+25,14,ready?accent:dim,'right',87,true)
        label(S.exchangeUsed?(S.exchangeFrom===k?'本局从此项换过一次探价':'当前值保留'):
            ready?'换后 '+left+' / 12 · '+(left<12?'离圆满差 '+(12-left):'仍达到圆满目标'):'需要再获得 '+(4-S.a[k])+' 点才能交换',37,y+57,14,ready&&left<12?'#ffb6a6':ink,'left',289)
        if(ready) hit(18,y,324,78,()=>{S.exchangeAttr=k},'选择'+a.n+'交换')
    })
    const k=S.exchangeAttr, ready=!S.exchangeUsed && Number.isInteger(k) && k>=0 && k<3 && S.a[k]>=4
    label(ready?'放下 '+attrs[k].n+' 4 点，换看清一次底价':'选择后再确认；不交换也能继续拍卖',180,463,14,ink,'center',324)
    if(ready) btn('确认交换 · '+attrs[k].n+' −4 / 探价 +1',495,exchangePeek,18,324,true,54)
    else label('现有探价 '+peeksLeft()+' 次',180,521,17,accent,'center',314,true)
    btn('返回待拍册',576,closeExchange,18,324,false,51)
}

function lotCatalog() {
    frameBrass(14,62,332,493)
    box(18,66,324,485,'#433130',4)
    if (Number.isInteger(S.lotFocus) && S.lotFocus >= S.i && S.lotFocus < deck().length)
        return lotDetail(S.lotFocus)
    const pages = Math.ceil((deck().length - S.i) / 5)
    const page = clamp(S.lotPage || 0, 0, pages - 1)
    const offset = S.i + page * 5
    heading('待拍册   ' + (page + 1) + ' / ' + pages, 91)
    label('点拍品看回响约',25,124,13,ink,'left',163)
    label(S.exchangeUsed?'已换过探价 ›':'人生换探价 ›',327,124,14,accent,'right',135,true)
    hit(198,108,137,32,openExchange,'人生换探价')
    deck().slice(offset, offset + 5).forEach((id, i) => {
        const n = offset + i, y = 147 + i * 58
        const [name, ...v] = lotAt(n)
        const pledged = S.pledge === n || S.pledge === n - 3
        const missed = S.pledge === n - 3 && S.pledge < S.i && !S.wins.includes(S.pledge)
        const tag = missed ? '前件失约' : S.wins.includes(n - 3) ? '回响预备' : pledged ? '已签约' : marks[id % 4]
        ticket(23,y,314,52,n === S.i ? '#5a4039' : '#2d242a')
        label((n + 1) + '   ' + name, 37, y + 16, 14, n === S.i ? accent : ink, 'left', 194, true)
        label(v.join('    /    '), 37, y + 37, 13, dim, 'left', 125, false, v.map((amount,k)=>attrs[k].n+'增加 '+amount).join('，'))
        label(tag, 312, y + 26, 13, missed ? '#ff9989' : pledged || S.wins.includes(n - 3) ? '#8fdbcd' : accent, 'right', 78, true)
        label('›', 324, y + 25, 20, dim)
        hit(23, y, 314, 52, () => S.lotFocus = n,'查看第 '+(n+1)+' 件：'+name)
    })
    const status = S.pledge == null ? '隔三号双收，全项 +2 · 签约另返 ' + contractYears + ' 年'
        : '已签第 ' + (S.pledge + 1) + ' 和第 ' + (S.pledge + 4) + ' 件 · ' + contractStatus()
    label(status, 180, 455, 14, accent, 'center', 314, true)
    if (pages > 1) {
        box(25, 483, 310, 52, dark, 12)
        label(page ? '‹  查看前五件' : '查看后 ' + (deck().length - S.i - 5) + ' 件  ›', 180, 509, 16, ink, 'center', 300, true)
        hit(25, 483, 310, 52, () => S.lotPage = 1 - page,page?'查看前五件':'查看后续拍品')
    }
    btn('回到当前拍品', 570, closeCatalog, 18, 324, true, 52)
}
function ledgerMath(e) {
    return e.before+' 年 → '+e.after+' 年：入场 −1 年 · 成交款 −'+e.paid+' 年'
        +(e.renew?' · 回春 +'+e.renew+' 年':'')+(e.pledge?' · 回响约 +'+e.pledge+' 年':'')+(e.night?' · 守夜 +'+e.night+' 年':'')
}
function ledgerPair(e) {
    if (e.echoFrom != null) return '回响搭档：第 '+(e.echoFrom+1)+' 件「'+e.echoTitle+'」 · 全项 +2'+(e.pledge?' · 双收返 '+e.pledge+' 年':'')
    if (e.signed) return '回响约 · '+(e.effect || '前件已失约，本件没有约金')
    return ''
}
function ledgerYield(e) {
    return e.outcome === '成交'
        ? attrs.map((a,i)=>a.n+' +'+e.gain[i]).join(' · ')+(e.eco?' · 明镜 探价 +1':'')+(e.patch>=0?' · 补缺 '+attrs[e.patch].n+' +2':'')
        : e.outcome === '流拍' ? '双方余寿耗尽，无人出价'
        : (e.bid ? '我出 '+e.bid+' 年，'+(e.bid===e.price?'同价对手优先':'距成交差 '+(e.price+1-e.bid)+' 年')+' · ' : '')
            +rivalsInfo[e.buyer].name+' 实付 '+e.price+' 年'
}
function openLedger() {
    S.ledgerOpen = true
    S.ledgerIndex = Math.max(0,(S.ledger || []).length-1)
}
function ledgerPage() {
    const data = S.ledger || []
    const j = clamp(S.ledgerIndex || 0,0,Math.max(0,data.length-1)), e = data[j]
    frameBrass(14,62,332,432)
    box(18,66,324,424,'#483230',4)
    heading('逐槌账本',90)
    if (e) {
        ticket(28,114,304,105,hallPaper)
        label('第 '+(e.i+1)+' 槌  ·  '+e.outcome,180,135,15,'#583a29','center',280,true)
        label(e.title,180,164,22,hallInk,'center',286,true)
        label('余寿 '+e.before+' → '+e.after+' 年',180,196,22,'#503d38','center',283,true)
        const charges = [['入场费','−1 年'],['实付成交款','−'+e.paid+' 年'],['合计返寿','+'+(e.renew+e.pledge+e.night)+' 年']]
        charges.forEach(([name,v],k)=>{
            const x = 79+k*101
            label(name,x,247,14,'#edc8b6','center',99)
            label(v,x,273,20,'#f7d993','center',99,true)
        })
        const returns = [e.renew?'回春 +'+e.renew+' 年':'',e.pledge?'回响约 +'+e.pledge+' 年':'',e.night?'守夜 +'+e.night+' 年':''].filter(Boolean)
        label(returns.join(' · ') || '这一槌没有返寿',180,301,14,'#e2c3ba','center',307,true)
        line(37,322,323,322,'#916250',1)
        wrap(ledgerYield(e),290,15).slice(0,2).forEach((v,k)=>label(v,180,345+k*22,15,ink,'center',300))
        wrap(ledgerPair(e),293,15).slice(0,2).forEach((v,k)=>label(v,180,399+k*19,15,'#efd291','center',300,true))
        if(e.reaction) label(e.reaction+' · 仅影响下一拍',180,450,13,'#e8cab8','center',307)
    } else {
        label(S.i ? '旧局结算未保存独立账单' : '第一槌尚未落下',180,226,18,hallPaper,'center',300,true)
        label(S.i ? '早先经过可在原有本局记录查看' : '每次落槌后回来，就能对照余命与印记',180,263,14,ink,'center',300)
        if(S.i) btn('打开本局记录',340,()=>openPage('本局记录'),44,272)
    }
    if(j>0) btn('上一槌',512,()=>S.ledgerIndex=j-1,18,134)
    if(j+1<data.length) btn('下一槌',512,()=>S.ledgerIndex=j+1,208,134)
    if(data.length) label(j+1+' / '+data.length,180,534,14,ink,'center',55,true)
    btn('回到拍台',574,()=>{delete S.ledgerOpen},18,324,true,54)
}
function play() {
    if (S.collectionOpen) return collectionPage()
    if (S.exchangeOpen) return exchangePage()
    if (S.ledgerOpen) return ledgerPage()
    if (S.catalog) return lotCatalog();
    let q = cur(), key = (S.night ? 'n' : 'd') + S.i + '/' + deck()[S.i]
    if (fx.lotKey !== key) { fx.lotKey = key; setFx('flip') }
    // 纯视觉的平滑显示值（不进存档）
    fx.bidShown = fx.bidShown == null ? S.bid : fx.bidShown + (S.bid - fx.bidShown) * .34
    if (Math.abs(S.bid - fx.bidShown) < .05) fx.bidShown = S.bid
    fx.aShown = fx.aShown || [0, 0, 0]
    S.a.forEach((v, i) => fx.aShown[i] += (v - fx.aShown[i]) * .14)
    stage(q)
    label('珍藏 '+collectedMemories().length+' ›',180,78,13.5,hallPaper,'center',110,true)
    hit(116,50,128,50,openCollection,'打开珍藏')
    const peeks = peeksLeft()
    const plan = purchase(q, S.bid)
    if (S.price != null) {
        const floor = S.price + 1, afford = floor < S.life
        box(222, 184, 112, 54, shade, 12)
        label('本件底价 ' + floor + ' 年', 278, 199, 13, accent, 'center', 104, true)
        label(!afford ? '余寿不足' : S.bid === floor ? '已填底价' : '点此填入', 278, 221, 13, afford ? ink : '#ff9989')
        if (afford) hit(222, 184, 112, 54, () => { S.bid = floor; setFx('bidChg') },'填入已探底价 '+floor+' 年')
    } else if (peeks) {
        btn('探价 × ' + peeks, 184, () => {
            S.price = priceFor(q);
            S.looks = (S.looks || 0) + 1;
            setFx('peek'); sfx('good');
        }, 222, 112, false, 42);
        if (S.i === 0) label('亮出本件成交底价', 278, 238, 11.5, accent, 'center', 120, true);
    } else {
        box(222, 184, 112, 42, shade, 12)
        label(S.exchangeUsed?'探价用完 · 明镜可补':'人生换探价 ›', 278, 205, 12, ink, 'center', 108)
        if(!S.exchangeUsed) hit(222,184,112,42,openExchange,'人生换探价')
    }
    // 三属性进度条 + 目标刻度（12）
    attrs.forEach((at, i) => {
        let x = 18 + i * 112
        attrIcon(i, x + 11, 265, 9)
        label(at.n + ' ' + S.a[i] + '/12' + (S.a[i] >= 12 ? ' ✓' : ''), x + 58, 265, 13, S.a[i] >= 12 ? '#ffd166' : ink, 'center', 82, true)
        bar(x, 277, 104, 9, fx.aShown[i] / 16, at.c)
        line(x + 104 * 12 / 16, 274, x + 104 * 12 / 16, 289, ink, 2)
    })
    heading(q[0]);
    // 收益筹码签
    plan.gain.forEach((v, i) => {
        let x = 45 + i * 92
        c.globalAlpha = v ? 1 : .42
        box(x, 326, 86, 25, shade, 12)
        attrIcon(i, x + 17, 338, 9)
        label('+' + v, x + 52, 339, 15, attrs[i].c, 'center', 50, true, attrs[i].n+'增加 '+v)
        c.globalAlpha = 1
    })
    label(lore[q[0]] || '', 180, 361, 13, ink, 'center', 330);
    const mark = ['回春 · 返 3 年','明镜 · 探价 +1','补缺 · 最低项 +2','普通拍品'][seal()]
    const echo = plan.echo ? '｜含回响 +2' : ''
    const pledge = plan.promised ? '｜双收返 ' + contractYears + ' 年' : S.pledge === S.i ? '｜签约前件' : ''
    label(mark + echo + pledge, 180, 378, 13, accent, 'center', 328, true)
    const [lo, hi] = bidRange(q)
    const estimate = S.price != null ? '已探价 · 同价对手得手' : '对手估价 ' + lo + (lo === hi ? '' : '–' + hi) + ' 年'

    const floor = (S.price ?? lo) + 1
    const prediction = floor >= S.life ? '余寿不足 · 无法成交'
        : S.bid < floor ? (S.price != null ? '再加 ' + (floor - S.bid) + ' 年可成交' : '至少加 ' + (floor - S.bid) + ' 年才有机会')
        : '若成交余 ' + plan.life + ' 年' + (plan.life < 2 ? ' · 离场' : '')
    box(18,389,324,38,'#453333',6)
    const readings = [['本场出价',S.bid+' 年', '#f2cd8e'], [estimate, counterHint(), ink],
        ['余命预报',prediction,S.bid < floor || plan.life < 10 ? '#ffaea0' : '#9ddad1']]
    // 中栏显示价差关系，不把精确暗价当作公开估值。
    const centers = [52,157,286]
    readings.forEach(([name,value,col],i)=>{
        label(name,centers[i],397,i===1?12:11.5,'#e9cbbb','center',i===1?130:102,true)
        label(value,centers[i],414,i===0?18:i===1?11.5:13,col,'center',i===1?135:106,true)
    })
    line(86,393,86,422,'#754e4e')
    line(229,393,229,422,'#754e4e')
    row([-5, -1, 1, 5].map(v => [(v > 0 ? '+' : '') + v, () => { S.bid = clamp(S.bid + v, 1, S.life - 1); setFx('bidChg') }]), 433)
    // 主行动线：落槌高亮放大（本局核心决策），放弃次级——视觉权重对齐行动权重
    // 签约按钮与两种不可撤销操作位置重合，切换时短暂显示签单，防止连触穿透。
    if (anim('signed', 320) < 1) {
        box(18, 495, 324, 54, shade, 14)
        label('已签回响约 · 探价 −1', 180, 522, 17, accent, 'center', 300, true)
    } else {
        // 预报栏给出成交结果，两个按钮紧贴决策展示另外两种走向。
        const bonus = passBonus()
        const left = n => '余 ' + n + ' 年' + (n < 2 ? '离场' : '')
        const rivalMax = S.price ?? hi
        const tied = S.bid === rivalMax && rivalMax === floor - 1
        const miss = S.bid >= floor ? '若未中' : tied ? '同价落败' : '拍不到'
        const bidNote = S.bid > rivalMax ? '稳拿 · ' + left(plan.life) : miss + ' · ' + left(S.life-1)
        const passNote = (bonus ? '扣 1 返 '+bonus : '扣 1') + ' · ' + left(S.life-1+bonus)
        btn('', 495, () => bid(S.bid), 18, 164, true, 54, '落槌！')
        label('落槌！',100,511,16,dark,'center',106,true)
        drawHammer(52,512+Math.sin(T*3)*1.5,-.7,.6)
        label(bidNote,100,534,13,dark,'center',152,true)
        btn('', 495, () => bid(0), 190, 152, false, 54, '放弃这件')
        label('放弃这件',266,511,16,ink,'center',140,true)
        label(passNote,266,534,13,bonus?'#9ddad1':ink,'center',140,true)
    }
    // 上一槌与签约进度分栏，不让长台词挤到触控区。
    ticket(18, 556, 192, 72, '#503b38')
    const inkDry = anim('gavel',750);
    if(inkDry<1) {
        c.globalAlpha=(1-inkDry)*.8;
        line(31,559,31+166*easeOut(inkDry),559,fx.result==='win'?'#f1c17e':'#bf9699',2.4);
        c.globalAlpha=1;
    }
    hit(18,556,192,72,openLedger,'打开上一槌账单')
    const note = S.receipt || ['槌爷 · 今晚只收寿命', '同价对手得手', '']
    label(S.receipt ? '上一槌 ›  '+note[0] : note[0]+'  ›', 29, 570, 13, ink, 'left', 170, true)
    label(note[1], 29, 592, 13, accent, 'left', 170, true)
    const night = S.night ? '连放 ' + (S.skips || 0) + '/2 · 返 3 年' : ''
    label(note[2] || night || '圆满需留 10 年 · 每槌耗 1 年', 29, 614, 12, dim, 'left', 170)
    frameBrass(217,556,125,72)
    label('待拍册  ›', 279, 578, 16, ink, 'center', 118, true)
    label(contractStatus() || (S.i < 7 ? '查看回响约' : '余 ' + (deck().length - S.i) + ' 件'), 279, 605, 13, accent, 'center', 115, true)
    hit(217, 556, 125, 72, () => { S.catalog = true },'打开待拍册')
}


// Browser pilot screen identifiers contain navigation only, never secret prices or future outcomes.
function keyboardScreen() {
 return S.collectionOpen?'collection':S.exchangeOpen?'exchange':S.ledgerOpen?'ledger':
  S.catalog?(S.lotFocus!=null?'lot:'+S.lotFocus:'catalog'):'auction:'+S.i
}

// 独立微信小游戏 • 逻辑坐标 360 × 640
const cv = wx.createCanvas(),
    c = cv.getContext('2d')
let W, H, scale, ox, oy
function resizeCanvas() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    W = info.windowWidth;
    H = info.windowHeight;
    const d = Math.min(info.pixelRatio || 1, 3);
    // 先容纳完整的 360×640，包括贴近底边的说明与操作；坐标按同一安全区回算。
    const safeTop = Math.min(H - 1, Math.max(info.safeArea?.top || 0, wx.getMenuButtonBoundingClientRect?.().bottom || 50) + 4)
    const safeBottom = Math.max(safeTop + 1, Math.min(H, info.safeArea?.bottom ?? H))
    const available = safeBottom - safeTop
    scale = Math.min(W / 360, available / 640)
    ox = (W - 360 * scale) / 2
    oy = safeTop + (available - 640 * scale) / 3
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d)
    c.setTransform?.(1, 0, 0, 1, 0, 0)
    c.scale(d, d)
    c.translate(ox, oy)
    c.scale(scale, scale)
}
resizeCanvas()
const themes = {
    '如果那天': ['#201c30', '#3c314b'],
    '谁偷了我的时间': ['#0d242d', '#1c414a'],
    '全群只有一个正常人': ['#20182d', '#393051'],
    '我死后成了祖宗': ['#271e21', '#493235'],
    '借我一分钟': ['#241e2b', '#443141'],
    '消失的第13层': ['#171523', '#36304a'],
    '万物有价': ['#221d25', '#44353a'],
    '今天轮到你当神': ['#11272a', '#244544'],
    '未来的我正在求救': ['#111e31', '#203858'],
    '你画的它活了': ['#151f31', '#263957']
}
const ink = '#fff9ec',
    dim = '#b9c8d5',
    dark = themes[title][0],
    shade = themes[title][1]
// Opt-in browser pilot: only text actually painted in the current visible layer is exported.
let accessibleText = [], accessibleTitles = [], accessibleCapture = false
const accessiblePilot = typeof keyboardScreen === 'function' && typeof wx.presentAccessibleFrame === 'function'
let buttons = [],
    T = 0,
    popup = '',
    page = 0,
    notice = '',
    until = 0,
    paused = false,
    drag = null,
    last = Date.now(),
    clock = 0
// T is decoration only. Rules use tick(dt), their own clocks and anim() lifetimes.
// Keep the media query on the browser side; independent wx packages have no window.
let motionQuery = null, reducedMotion = false
try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
        motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
} catch (_) {}
function syncMotionPreference() {
    try { reducedMotion = motionQuery?.matches === true } catch (_) { reducedMotion = false }
    if (reducedMotion) T = 0
}
syncMotionPreference()
// Only opt visual interpolation into this helper. Never use it for expiry/visibility or rule gates.
const motionProgress = p => reducedMotion ? 1 : p
const pick = a => a[Math.floor(Math.random() * a.length)],
    clamp = (x, l = 0, h = 100) => Math.min(h, Math.max(l, x)),
    rnd = n => Math.floor(Math.random() * n)

function box(x, y, w, h, color, r = 0) {
    r = Math.min(r, w / 2, h / 2);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.fill()
}

function dot(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill()
}

function line(x, y, a, b, color, width = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke()
}

function poly(points, color) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill()
}

function label(str, x, y, size = 15, color = ink, align = 'center', max = 322, bold = false, accessibleLabel = str) {
    c.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    c.fillStyle = color;
    c.textBaseline = 'middle';
    c.textAlign = align
    if (c.measureText(String(str)).width > max) c.font = (bold ? 'bold ' : '') + Math.floor(size * max / c.measureText(String(str)).width) + 'px sans-serif'
    c.fillText(String(str), x, y)
    if (accessibleCapture && String(str).trim()) accessibleText.push(String(accessibleLabel))
}

function wrap(str, max = 300, size = 15) {
    c.font = size + 'px sans-serif';
    let a = [],
        s = ''
    for (let v of str) {
        if (v === '\n' || c.measureText(s + v).width > max) {
            a.push(s);
            s = ''
        }
        if (v !== '\n') s += v
    }
    a.push(s);
    return a
}

function paragraph(str, y, max = 300, size = 15) {
    const start = accessibleText.length
    wrap(str, max, size).forEach((l, i) => label(l, 180, y + i * (size + 8), size))
    // All lines above are painted. Reflow only this full paragraph, never paged/sliced labels.
    if (accessibleCapture) accessibleText.splice(start, accessibleText.length-start, ...String(str).split("\n").filter(s=>s.trim()))
}

function hit(x, y, w, h, f, name = '') {
    buttons.push({
        x,
        y,
        w,
        h,
        f,
        ...(accessiblePilot ? {name} : {})
    })
}
let pulse

function btn(str, y, f, x = 18, w = 324, primary = false, h = 46, accessibleName = str) {
    box(x, y, w, h, primary ? accent : shade, 14);
    label(str, x + w / 2, y + h / 2, 16, primary ? dark : ink, 'center', w - 14, true);
    hit(x, y, w, h, f, accessibleName)
    if (pulse && pulse.x >= x && pulse.x <= x + w && pulse.y >= y && pulse.y <= y + h && Date.now() - pulse.t < 220) {
        c.globalAlpha = reducedMotion ? .16 : .16 * (1 - (Date.now() - pulse.t) / 220);
        box(x, y, w, h, ink, 14);
        c.globalAlpha = 1
    }
}

function row(a, y) {
    let w = 332 / a.length;
    a.forEach(([s, f], i) => btn(s, y, f, 18 + w * i, w - 8, false))
}

function choices(a, y = 380, gap = 55) {
    a.forEach(([s, f], i) => btn(s, y + i * gap, f, 18, 324, false))
}

function stats(a, y = 270) {
    a.forEach((s, i) => label(s, (i + .5) * 360 / a.length, y, 15, accent, 'center', 350 / a.length - 8, true))
}

function heading(str, y = 308) {
    label(str, 180, y, 21, ink, 'center', 322, true)
    if (accessibleCapture) accessibleTitles.push(String(str))
}

function sky(col = '#293654', start = 60, h = 186) {
    let g = c.createLinearGradient(0, start, 0, start + h);
    g.addColorStop(0, col);
    g.addColorStop(1, dark);
    box(12, start, 336, h, g, 22)
    for (let i = 1; i < 30; i++) {
        c.globalAlpha = .48 + .35 * Math.sin(T * 2 + i);
        dot(24 + i * 79 % 310, start + 9 + i * 113 % (h - 25), i % 3 ? 1 : 1.8, ink)
    }
    c.globalAlpha = 1
}

function house(x, y, z, roof) {
    box(x - z, y - z, z * 2, z, '#efd9b1');
    poly([x - z * 1.4, y - z, x, y - 2 * z, x + z * 1.4, y - z], roof);
    box(x - z * .22, y - z * .65, z * .44, z * .65, dark);
    box(x - z * .75, y - z * .7, z * .32, z * .32, '#ffa949')
}

function tree(x, y, z, col) {
    line(x, y, x, y - z, '#b38369', z / 6);
    dot(x, y - z * 1.2, z * .68, col);
    dot(x + z * .33, y - z, z * .36, col)
}

// —— 可视化交互辅助：动画时钟/缓动/头像/进度条/翻牌/粒子 ——
const fx = {}
function setFx(k) { fx[k] = Date.now() }
function anim(k, dur = 600) {
    const elapsed = Date.now() - fx[k]
    return fx[k] && elapsed >= 0 ? Math.min(1, elapsed / dur) : 1
}
const easeOut = p => 1 - Math.pow(1 - p, 3)
// 首帧显式归零，避免浮点尾差令头像半径为负，保留后续回弹。
const easeBack = p => p <= 0 ? 0 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)
function avatar(x, y, r, seed = 0, mood = 0) {
    const skins = ['#f6cfa5', '#e8b48c', '#c98a5e', '#f9dcbc'], hairs = ['#2b2118', '#5a3a22', '#8c8c8c', '#b03a2e', '#33526e', '#3a6e4f']
    dot(x, y, r, skins[seed % 4])
    c.save(); c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fillStyle = hairs[seed % 6]; c.fill(); c.restore()
    box(x - r, y - r * .28, r * 2, r * .3, hairs[seed % 6], r * .14)
    const blink = Math.sin(T * 2.2 + seed * 1.7) > .96
    if (blink) { line(x - r * .42, y + r * .08, x - r * .14, y + r * .08, dark, 2); line(x + r * .14, y + r * .08, x + r * .42, y + r * .08, dark, 2) }
    else { dot(x - r * .3, y + r * .06, r * .09, dark); dot(x + r * .3, y + r * .06, r * .09, dark) }
    c.strokeStyle = dark; c.lineWidth = 2; c.beginPath()
    if (mood > 0) c.arc(x, y + r * .34, r * .34, .15 * Math.PI, .85 * Math.PI)
    else if (mood < 0) c.arc(x, y + r * .72, r * .3, 1.15 * Math.PI, 1.85 * Math.PI)
    else { c.moveTo(x - r * .22, y + r * .48); c.lineTo(x + r * .22, y + r * .48) }
    c.stroke()
    c.globalAlpha = .5; dot(x - r * .58, y + r * .34, r * .16, '#ff9d9d'); dot(x + r * .58, y + r * .34, r * .16, '#ff9d9d'); c.globalAlpha = 1
}
function bar(x, y, w, h, frac, color) {
    box(x, y, w, h, 'rgba(0,0,0,.4)', h / 2)
    if (frac > 0) box(x, y, Math.max(h, w * clamp(frac, 0, 1)), h, color, h / 2)
}
function flipCard(x, y, w, h, p, color) { // p:0..1 翻牌进度，返回是否已翻到正面
    const s = Math.abs(Math.cos(p * Math.PI))
    box(x + w * (1 - s) / 2, y, w * s, h, color, 12)
    return p > .5
}
let bursts = []
function burst(x, y, color, n = 16) {
    for (let i = 0; i < n; i++) bursts.push({ x, y, vx: (Math.random() - .5) * 190, vy: -Math.random() * 170 - 30, t: Date.now(), color })
    bursts = bursts.slice(-140)
}
function drawBursts() {
    bursts = bursts.filter(b => Date.now() - b.t < 900)
    // Generation still consumes the same RNG; hiding decoration must not reroll the game.
    if (reducedMotion) { c.globalAlpha = 1; return }
    bursts.forEach(b => {
        const s = (Date.now() - b.t) / 1000
        c.globalAlpha = 1 - s / .9
        dot(b.x + b.vx * s, b.y + b.vy * s + 230 * s * s, 3.2, b.color)
    })
    c.globalAlpha = 1
}
function toast(s) {
    notice = s;
    until = Date.now() + 2000
}

// 合集导流数据：十个小世界 + 一句话钩子（结局页推荐用）
const WORLDS = [['如果那天', '双线人生，日记交换'], ['谁偷了我的时间', '四季钟楼，查贼指认'], ['全群只有一个正常人', '五轮暗投，谁是显眼包'], ['我死后成了祖宗', '托梦十二代，香火传家'], ['借我一分钟', '六十秒接棒过一生'], ['消失的第13层', '别相信你的记忆'], ['万物有价', '用寿命拍下十件人生'], ['今天轮到你当神', '两岸祈愿，一念百年'], ['未来的我正在求救', '三条时间线，一句假话'], ['你画的它活了', '随手一笔，它活过来赛跑']]
function resultWorld() {
    const previous = WORLDS.find(([name]) => name === S.resultWorld && name !== title)
    if (previous) return previous
    let col = {}
    try { col = JSON.parse(wx.getStorageSync('collection@1') || '{}') || {} } catch (e) {}
    let pool = WORLDS.filter(([n]) => n !== title && !(col[n] || []).length)
    if (!pool.length) pool = WORLDS.filter(([n]) => n !== title)
    const world = pool[rnd(pool.length)];
    S.resultWorld = world[0];
    save()
    return world
}

// 20 席 × 6 轮 + 加赛标记和结语共 128 行。
const RECORD_LIMIT = 160
function log(s) {
    S.history.unshift(s);
    S.history.length = Math.min(S.history.length, RECORD_LIMIT)
}

// 失败只留在内存中；不删旧档、不改存档结构，也不以临时 toast 代替状态。
let savePending = false
let pendingCollection = []
function save() {
    const wasPending = savePending
    try {
        wx.setStorageSync(title + '@1', JSON.stringify(S))
        if (pendingCollection.length) {
            // 每次重试重新读收藏，只合并本页已产生的结局，不用旧快照覆盖其他条目。
            const col = JSON.parse(wx.getStorageSync('collection@1') || '{}')
            if (!col || typeof col !== 'object' || Array.isArray(col)) throw Error('Invalid collection')
            if (col[title] != null && !Array.isArray(col[title])) throw Error('Invalid collection entries')
            col[title] = [...new Set([...(col[title] || []), ...pendingCollection.map(item => item.ending)])]
            const today = new Date(Date.now()).toDateString()
            if (pendingCollection.some(item => item.day === today)) {
                if (col.__day !== today) col.__today = []
                col.__day = today
                col.__today = [...new Set([...(Array.isArray(col.__today) ? col.__today : []), title])]
            }
            wx.setStorageSync('collection@1', JSON.stringify(col))
            pendingCollection = []
        }
        savePending = false
    } catch (e) {
        savePending = true
    }
    // 网页适配层提供离开保护；微信继续使用原同步存档与生命周期回调。
    wx.setSaveState?.(savePending, save)
    if (wasPending && !savePending) toast('进度已保存')
    return !savePending
}

function finish(s, desc) {
    S.end = [s, desc];
    sfx('win'); buzz(); track('finish', {end: s});
    pendingCollection.push({ending: s, day: new Date(Date.now()).toDateString()})
    log(s);
    S.clears++
    S.album = [s, ...(S.album || []).filter(k => k !== s)].slice(0, 18)
    S.record = S.history.slice(0, RECORD_LIMIT);
    save()
}

function reset() {
    S = {
        ...(S?.nextRival?{rival:S.nextRival}:{}),
        ...(S?.seenPet?{seenPet:S.seenPet}:{}),
        ...fresh(),
        history: [],
        clears: S?.clears || 0,
        album: S?.album || [],
        record: S?.record || []
    };
    popup = '';
    drag = null;
    save()
}

function openPage(p) {
    if (typeof gamePauseClock === 'function') gamePauseClock()
    popup = p;
    page = 0;
    drag = null
}

function shelf() {
    let items = S.album || []
    return items.length ? '已收集 ' + items.length + ' 种结局\n' + items.join('  ·  ') + '\n\n最近一次通关\n' + (S.record || []).join('\n') : '完成第一局即可解锁结局收藏。'
}


// ---- 批次0 外壳统一服务：音效/震动/飘字/埋点/广告/分享图（十款共用）----
let audioCtx=null
const nativeVoices = {
    click: [.065, 575, 470],
    good: [.115, 490, 725],
    bad: [.105, 340, 220],
    win: [.165, 590, 880]
}
const nativeClips = Object.create(null)

function voiceWav([seconds, from, to]) {
    // 原创数学合成：单声道 22.05 kHz 16 位 PCM，短促淡入淡出，不依赖下载或第三方素材。
    const rate = 22050, samples = Math.floor(seconds * rate)
    const view = new DataView(new ArrayBuffer(44 + samples * 2))
    const tag = (offset, name) => {
        for (let i = 0; i < name.length; i++) view.setUint8(offset + i, name.charCodeAt(i))
    }
    tag(0, 'RIFF'); view.setUint32(4, view.byteLength - 8, true); tag(8, 'WAVE')
    tag(12, 'fmt '); view.setUint32(16, 16, true)
    view.setUint16(20, 1, true); view.setUint16(22, 1, true)
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true)
    view.setUint16(32, 2, true); view.setUint16(34, 16, true)
    tag(36, 'data'); view.setUint32(40, samples * 2, true)
    let phase = 0
    for (let i = 0; i < samples; i++) {
        const p = i / (samples - 1)
        const envelope = Math.min(1, i / (rate * .008)) * (1 - p) ** 2
        phase += 2 * Math.PI * (from + (to - from) * p) / rate
        view.setInt16(44 + i * 2, Math.round(3600 * envelope * Math.sin(phase)), true)
    }
    return view.buffer
}
function playNativeVoice(name) {
    if (!Object.prototype.hasOwnProperty.call(nativeVoices, name) || !wx.createInnerAudioContext) return
    const reused = name in nativeClips
    if (!reused) {
        let clip
        try {
            let src = wx.sfxSrc?.[name]
            if (!src) {
                const dir = wx.env?.USER_DATA_PATH
                const fs = wx.getFileSystemManager?.()
                if (!dir || !fs) { nativeClips[name] = null; return }
                src = dir + '/tenth-world-sfx-v1-' + name + '.wav'
                fs.writeFileSync(src, voiceWav(nativeVoices[name]))
            }
            clip = wx.createInnerAudioContext()
            clip.volume = .55
            nativeClips[name] = clip
            clip.onError?.(() => {
                nativeClips[name] = null
                try { clip.destroy?.() } catch (e) {}
            })
            clip.src = src
        } catch (e) {
            nativeClips[name] = null
            try { clip?.destroy?.() } catch (ignored) {}
            return
        }
    }
    const clip = nativeClips[name]
    if (clip) { if (reused) clip.stop?.(); clip.play() }
}

function sfx(name){
 try{
  const AC=typeof AudioContext!=='undefined'?AudioContext:(typeof webkitAudioContext!=='undefined'?webkitAudioContext:null)
  if(AC){audioCtx=audioCtx||new AC();const o=audioCtx.createOscillator(),g=audioCtx.createGain()
   const f={click:660,good:880,bad:220,win:1180}[name]||660
   o.frequency.value=f;o.type=name==='bad'?'sawtooth':'sine'
   g.gain.setValueAtTime(.08,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.18)
   o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.2);return}
  playNativeVoice(name)
 }catch(e){}
}
function buzz(){try{wx.vibrateShort&&wx.vibrateShort({type:'light'})}catch(e){}}
let floats=[]
function floatText(text,color){floats.push({text:String(text),color:color||accent,t:Date.now()});floats=floats.slice(-4)}
function drawFloats(){floats=floats.filter(f=>Date.now()-f.t<1400);floats.forEach((f,i)=>{const a=reducedMotion?1:1-(Date.now()-f.t)/1400;c.globalAlpha=a;label(f.text,180,120+i*26-(1-a)*24,17,f.color,'center',320,true);c.globalAlpha=1})}
function track(event,params){try{wx.reportEvent&&wx.reportEvent(event,Object.assign({game:title},params||{}))}catch(e){}}
function ad(slot,callback){track('ad_request',{slot:slot});try{
 if(wx.createRewardedVideoAd&&wx.adUnitId){const a=wx.createRewardedVideoAd({adUnitId:wx.adUnitId});a.onClose(r=>callback&&callback(!!(r&&r.isEnded)));a.show().catch(()=>callback&&callback(false));return}
}catch(e){} callback&&callback(false)}
function shareCard(cardTitle,lines,query){
 try{
  const oc=wx.createOffscreenCanvas?wx.createOffscreenCanvas({type:'2d',width:500,height:400}):null
  if(oc){const g=oc.getContext('2d');const gr=g.createLinearGradient(0,0,0,400);gr.addColorStop(0,shade);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,500,400)
   g.fillStyle=accent;g.beginPath();g.arc(430,60,90,0,7);g.fill();g.fillStyle=dark;g.beginPath();g.arc(430,60,70,0,7);g.fill()
   // 十款专属装饰带（底部 y340-400 与左下角，避开文字区）——分享卡就是小世界的脸面
   g.save()
   if(title==='万物有价'){ // 金币带+木槌
    for(let j=0;j<9;j++){g.fillStyle='#e8b64c';g.beginPath();g.arc(30+j*55,382,9,0,7);g.fill();g.fillStyle='#f6d488';g.beginPath();g.arc(30+j*55,382,6,0,7);g.fill()}
    g.save();g.translate(60,352);g.rotate(-.5);g.fillStyle='#8a5a33';g.fillRect(-26,-7,52,14);g.fillStyle='#6e4525';g.fillRect(-4,7,8,30);g.restore()
   }else if(title==='你画的它活了'){ // 蜡笔波浪+星星
    g.strokeStyle='#f9d262';g.lineWidth=4;g.setLineDash&&g.setLineDash([10,8]);g.beginPath();g.moveTo(10,378)
    for(let x=10;x<=490;x+=20)g.lineTo(x,378-Math.abs(Math.sin(x*.03))*26);g.stroke();g.setLineDash&&g.setLineDash([])
    g.strokeStyle='#79ccca';g.lineWidth=3;g.beginPath();g.moveTo(440,352);g.lineTo(470,352);g.moveTo(455,337);g.lineTo(455,367);g.stroke()
   }else if(title==='全群只有一个正常人'){ // 三只聊天气泡
    ;[[130,362,'#8ecae6'],[250,352,'#ff8fab'],[370,362,'#ffd166']].forEach(([bx,by,bc])=>{g.fillStyle=bc;g.beginPath();g.arc(bx,by,22,0,7);g.fill();g.beginPath();g.moveTo(bx-6,by+20);g.lineTo(bx+6,by+20);g.lineTo(bx,by+34);g.fill()})
   }else if(title==='我死后成了祖宗'){ // 远山+印章
    g.fillStyle='rgba(20,16,14,.5)';g.beginPath();g.moveTo(0,400);g.lineTo(110,330);g.lineTo(230,400);g.fill();g.beginPath();g.moveTo(180,400);g.lineTo(310,318);g.lineTo(460,400);g.fill()
    g.fillStyle='#b03a2e';g.fillRect(432,330,44,44);g.fillStyle=ink;g.font='bold 26px serif';g.textAlign='center';g.fillText('祖',454,362)
   }else if(title==='借我一分钟'){ // 胶片齿孔
    g.fillStyle='rgba(246,212,136,.4)';for(let j=0;j<12;j++){g.fillRect(14+j*42,6,18,10);g.fillRect(14+j*42,384,18,10)}
   }else if(title==='如果那天'){ // 日日月双线
    g.fillStyle='#ffd166';g.beginPath();g.arc(70,368,16,0,7);g.fill();g.fillStyle='#8ecae6';g.beginPath();g.arc(430,368,16,0,7);g.fill()
    g.strokeStyle='rgba(255,249,236,.35)';g.lineWidth=2;g.beginPath();g.moveTo(250,340);g.lineTo(250,396);g.stroke()
   }else if(title==='今天轮到你当神'){ // 星球弧+两岸篝火
    g.strokeStyle='#7fd8c8';g.lineWidth=5;g.beginPath();g.arc(250,470,110,Math.PI*1.15,Math.PI*1.85);g.stroke()
    g.fillStyle='#ffb37a';g.beginPath();g.arc(150,366,5,0,7);g.fill();g.beginPath();g.arc(350,366,5,0,7);g.fill()
   }else if(title==='谁偷了我的时间'){ // 钟面
    g.strokeStyle='#e8b64c';g.lineWidth=4;g.beginPath();g.arc(430,360,26,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(430,360);g.lineTo(430,342);g.moveTo(430,360);g.lineTo(444,366);g.stroke()
   }else if(title==='消失的第13层'){ // 电梯门缝
    g.fillStyle='rgba(126,232,216,.5)';g.fillRect(238,338,4,54);g.fillStyle='rgba(255,249,236,.25)';g.fillRect(214,338,12,54);g.fillRect(254,338,12,54)
   }else if(title==='未来的我正在求救'){ // 三色时间线波形
    ;[['#8ecae6',352],['#fff9ec',368],['9aa7bd',384]].forEach(([wc,wy])=>{g.strokeStyle=wc;g.lineWidth=2.5;g.beginPath();g.moveTo(20,wy)
     for(let x=20;x<=480;x+=8)g.lineTo(x,wy+Math.sin(x*.045+(wy%30))*8);g.stroke()})
   }
   g.restore()
   g.fillStyle=ink;g.textAlign='center';g.font='bold 34px sans-serif';g.fillText(String(cardTitle||title),250,90,460)
   g.font='22px sans-serif';(lines||[]).slice(0,6).forEach((l,i)=>g.fillText(String(l),250,150+i*38,460))
   g.fillStyle=accent;g.font='18px sans-serif';g.fillText(genre,250,372)
   const url=oc.toTempFilePathSync?oc.toTempFilePathSync({}):undefined
   wx.shareAppMessage({title:shareText(),imageUrl:url||undefined,query:query||(S.room&&!S.end?'room='+S.room:'')});track('share_card');return}
 }catch(e){}
 wx.shareAppMessage({title:shareText(),query:query||(S.room&&!S.end?'room='+S.room:'')})
}
// 程序化美术层：每款按自身题材独立设计（不统一模子），叠加 scene.jpg 或替代之
function artLayer(y,h){
 const cx=180,cy=y+h/2
 if(title==='万物有价'){ // 暗拍拍卖行：聚光灯+木槌+金币
  let g=c.createRadialGradient(cx,y+30,10,cx,cy,h);g.addColorStop(0,'rgba(255,214,140,.35)');g.addColorStop(1,'rgba(0,0,0,.45)');box(0,y,360,h,g)
  poly([cx-70,y,cx+70,y,cx+120,y+h,cx-120,y+h],'rgba(255,220,150,.10)')
  c.save();c.translate(cx+58,y+h-52);c.rotate(-.6);box(-34,-10,68,20,'#8a5a33',6);box(-6,8,12,44,'#6e4525',5);c.restore()
  for(let j=0;j<8;j++)dot(40+j*38,y+h-16-(j%3)*7,7,'#e8b64c')
 }else if(title==='你画的它活了'){ // 涂鸦手绘：蜡笔线条+星星涂鸦
  c.lineWidth=3;c.strokeStyle=accent;c.setLineDash&&c.setLineDash([7,6]);c.beginPath();c.moveTo(20,y+h-30)
  for(let x=20;x<=340;x+=16)c.lineTo(x,y+h-30-Math.abs(Math.sin(x*.05+T))*36);c.stroke();c.setLineDash&&c.setLineDash([])
  for(let j=0;j<7;j++){const sx=36+j*48,sy=y+30+(j%3)*22;c.strokeStyle=j%2?ink:accent;c.beginPath();c.moveTo(sx-8,sy);c.lineTo(sx+8,sy);c.moveTo(sx,sy-8);c.lineTo(sx,sy+8);c.stroke()}
 }else if(title==='全群只有一个正常人'){ // 社交派对：气泡+彩带
  for(let j=0;j<6;j++){const bx=48+(j%3)*120,by=y+36+Math.floor(j/3)*64+6*Math.sin(T*2+j);box(bx-34,by-18,68,36,j%2?shade:accent,16);poly([bx-6,by+18,bx+8,by+18,bx,by+30],j%2?shade:accent);dot(bx-14,by,3.4,dark);dot(bx,by,3.4,dark);dot(bx+14,by,3.4,dark)}
  for(let j=0;j<26;j++){c.globalAlpha=.8;box((j*53)%360,y+(j*37+T*26)%h,5,9,['#ff8fab','#ffd166','#8ecae6','#b8f1cc'][j%4],2)}c.globalAlpha=1
 }else if(title==='我死后成了祖宗'){ // 中式族谱水墨：远山+印章+香烟
  poly([0,y+h,90,y+h-70,180,y+h],'rgba(20,16,14,.55)');poly([120,y+h,230,y+h-92,360,y+h],'rgba(20,16,14,.4)')
  box(292,y+18,40,40,'#b03a2e',5);label('祖',312,y+39,24,ink,'center',36,true)
  for(let j=0;j<3;j++){c.strokeStyle='rgba(255,249,236,.5)';c.lineWidth=2;c.beginPath();c.moveTo(60+j*16,y+h-24);c.bezierCurveTo(50+j*16,y+h-60,76+j*16,y+h-86,62+j*16,y+h-118);c.stroke()}
 }else if(title==='借我一分钟'){ // 人生胶片：胶片孔+时间轴
  box(0,y,360,20,'rgba(0,0,0,.55)');box(0,y+h-20,360,20,'rgba(0,0,0,.55)')
  for(let j=0;j<12;j++){box(10+j*30,y+5,16,10,ink,2);box(10+j*30,y+h-15,16,10,ink,2)}
  line(30,cy,330,cy,accent,3);for(let j=0;j<6;j++){dot(40+j*56,cy,7,j===2?accent:ink);label(String(6+j*15),40+j*56,cy-20,12,dim)}
 }else if(title==='如果那天'){ // 双线日记：两条分岔线+纸页
  box(38,y+16,284,h-32,'rgba(255,249,236,.08)',8)
  c.lineWidth=3;c.strokeStyle=accent;c.beginPath();c.moveTo(60,y+h-30);c.bezierCurveTo(150,y+h-40,190,y+70,300,y+34);c.stroke()
  c.strokeStyle=dim;c.beginPath();c.moveTo(60,y+h-30);c.bezierCurveTo(150,y+h-16,210,y+h-70,300,y+h-52);c.stroke()
  dot(60,y+h-30,6,ink);dot(300,y+34,6,accent);dot(300,y+h-52,6,dim)
 }else if(title==='今天轮到你当神'){ // 文明星球：星球弧面+双岸灯火
  let g=c.createRadialGradient(cx,y+h+150,60,cx,y+h+150,260);g.addColorStop(0,'#3f7d74');g.addColorStop(1,'rgba(0,0,0,0)');dot(cx,y+h+150,250,g)
  for(let j=0;j<24;j++)dot(20+(j*67)%320,y+14+(j*41)%(h-70),j%4?1.2:2.2,ink)
  dot(96,y+h-34,4,'#ffd166');dot(264,y+h-34,4,'#ffd166');dot(cx,y+34,13,ink);dot(cx-4,y+30,3,dark)
 }else if(title==='谁偷了我的时间'){ // 小镇钟楼：钟面+屋顶剪影
  dot(cx,y+62,44,'rgba(255,249,236,.92)');dot(cx,y+62,38,shade)
  line(cx,y+62,cx,y+34,ink,4);const a=T*.5;line(cx,y+62,cx+26*Math.sin(a),y+62-26*Math.cos(a),accent,3)
  for(let j=0;j<5;j++)house(42+j*70,y+h-8,20,['#7a4a3a','#5d6e8c','#8c6a4a','#4a6e5d','#6e4a5d'][j])
 }else if(title==='消失的第13层'){ // 恐怖电梯：门缝光+楼层数字
  box(cx-52,y+8,104,h-16,'rgba(0,0,0,.6)',4);box(cx-3,y+8,6,h-16,'rgba(255,214,140,.85)')
  label('13',cx,y+34,30,'#ff5a4e','center',80,true)
  for(let j=0;j<14;j++){c.globalAlpha=.25+.4*Math.abs(Math.sin(T*3+j));dot(30+(j*83)%300,y+20+(j*59)%(h-40),1.6,ink)}c.globalAlpha=1
 }else if(title==='未来的我正在求救'){ // 时间线科幻：三线波形+节点
  const cols=['#6ec3ff',ink,'#9aa7bd']
  cols.forEach((col,k)=>{c.lineWidth=2.4;c.strokeStyle=col;c.beginPath();for(let x=24;x<=336;x+=8){const yy=y+34+k*(h-68)/2+Math.sin(x*.045+T*2+k*2)*11;x===24?c.moveTo(x,yy):c.lineTo(x,yy)}c.stroke();dot(60+((T*40+k*90)%240),y+34+k*(h-68)/2,5,col)})
 }
}
const genre='寿命交易·策略竞价'
const scene = wx.createImage?.()
let ready=false
if(scene){
 scene.onload=()=>{ready=true}
 scene.src=wx.sceneURL||'scene.jpg'
}
// 可选的单款美术钩子：只绘制，不增加触区、改变存档或判断玩法。
function paintArtSlot(part, x, y, w, h) {
    if (typeof paintGameArt !== 'function') return false
    c.save()
    try {
        c.beginPath()
        c.rect(x, y, w, h)
        c.clip()
        return paintGameArt(part, {x, y, w, h}) === true
    } finally {
        c.restore()
    }
}

function illustration(y=57,h=190,part='scene'){
 if(!ready){
  sky();art()
  if(!paintArtSlot(part,0,y,360,h))artLayer(y,h)
  return
 }
 const viewWidth=Math.min(553,272*360/h),viewHeight=Math.min(272,553*h/360)
 c.drawImage(scene,(553-viewWidth)/2,(272-viewHeight)/2,viewWidth,viewHeight,0,y,360,h)
 let fade=c.createLinearGradient(0,y,0,y+h)
 fade.addColorStop(0,dark);fade.addColorStop(.18,'rgba(0,0,0,0)');fade.addColorStop(.58,'rgba(0,0,0,0)');fade.addColorStop(1,dark)
 box(0,y,360,h,fade)
 // 单款接管此层时不再叠加粒子和旧装饰，原图与过渡渐变仍保留。
 if(paintArtSlot(part,0,y,360,h))return
 for(let j=0;j<17;j++){
 let a=(T*(8+j%4)+j*31)%h;c.globalAlpha=Math.sin(a*Math.PI/h)*.72
 dot((j*137+45+6*Math.sin(T+j))%360,y+h-a,.55+j%3*.48,accent)
 }
 c.globalAlpha=1
 artLayer(y,h)
}
// 首屏只交代当前这一局和第一步；详细规则仍按需查看，不插入教学弹窗。
const homeGuides = {
 '如果那天':['翻开第一篇日记','用选择写出两种人生','读这一页，选一个你想走的方向'],
 '谁偷了我的时间':['接管钟楼小镇','养活小镇，查出时间窃贼','先看粮食，再点麦田安排生产'],
 '全群只有一个正常人':['选择人数与玩法','按秘密任务投票，五轮争分','准备三人，选同机传递试一局'],
 '我死后成了祖宗':['挑选第一代继承人','守住旧宅，传承十二代','先看志向，再点一位继承人'],
 '借我一分钟':['选择接力方式','接力做选择，共写一个人生','一个人就选单人接力'],
 '消失的第13层':['先记住这间展厅','找出异常，平安走过十二站','先记住陈设，再开门找变化'],
 '万物有价':['查看第一件拍品','用寿命换取值得的人生','先看收益，再调报价或放弃'],
 '今天轮到你当神':['照看两岸部族','让两族一起活过二十世纪','点一岸选部族，再选下方神迹'],
 '未来的我正在求救':['接通第一条求救','交叉核对证词，改写未来','依次接通蓝、白、灰三条线'],
 '你画的它活了':['画出你的选手','让你的涂鸦跑完三条赛道','在纸上按住画一笔，松手看它醒来']
}
function home(){
 const guide=homeGuides[title]
 illustration(0,190,'home')
 label(title,180,208,28,ink,'center',328,true)
 label(genre,180,240,14,accent)
 if(S.paused){
  box(18,266,324,126,shade,18)
  label('上次停在这里',36,290,14,accent,'left',288,true)
  wrap(S.history[0]||'旅程刚刚开始',286,17).slice(0,3).forEach((l,i)=>label(l,36,319+i*23,17,ink,'left',288))
 }else{
  label('这一局的目标',180,269,13,dim)
  label(guide[1],180,294,18,ink,'center',324,true)
  box(18,313,324,53,shade,12)
  box(18,326,3,27,accent,1)
  label('先做这一步',33,328,12,accent,'left',294,true)
  label(guide[2],33,350,15,ink,'left',294)
 }
 btn(S.paused?'继续本局':guide[0],413,()=>{if(!S.paused&&title==='谁偷了我的时间')S.time=Date.now();S.active=true;S.paused=false;track('start');save()},18,324,true,54)
 row([['玩法说明',()=>openPage('玩法说明')],['结局收藏  '+(S.album||[]).length,()=>openPage('结局收藏')]],480)
 if(S.paused)row([['本局记录',()=>openPage('本局记录')],['重新开始',()=>openPage('重新开始')]],538)
 else if(typeof extras==='function') extras()
 else btn('上局回顾',538,()=>openPage('结局收藏'))
 label('已完成 '+S.clears+' 局',180,607,13,dim)
}
function shareQuery() {
    return S.end ? S.card?.query || '' : S.room ? 'room=' + S.room : ''
}

function share() {
    if (S.end) return shareCard(S.card?.title || S.end[0], S.card?.lines || wrap(S.end[1], 270, 15).slice(0, 5), shareQuery())
    wx.shareAppMessage({title: shareText(), query: shareQuery()})
}

function shareText() {
    return title + ' · ' + (S.room && !S.end ? '加入我的房间' : S.end?.[0] || intro.split('\n')[0])
}

function render() {
    buttons = [];
    accessibleText = []; accessibleTitles = []; accessibleCapture = accessiblePilot;
    // 个别玩法的小屏结局可选更大的字号，默认排版和按钮位置不变。
    const endLayout = S.active && S.end && typeof resultTextLayout === 'function' ? resultTextLayout() : undefined
    box(-ox / scale - 2, -oy / scale - 2, W / scale + 6, H / scale + 6, dark)
    if(S.active) label(title, 18, 27, 19, ink, 'left', 226, true)
    if (S.active&&!S.pendingPet) {
        btn('菜单', 7, () => openPage('菜单'), 278, 64, false, 39)
    }
    if(typeof challengePrompt==='function'&&S.pendingPet)challengePrompt();else if (S.active && S.invitation && typeof enter === 'function') enter();
    else if (!S.active) home()
    else if (S.end) {
        illustration(57,190,'result');
        paintArtSlot('resultBody',14,254,332,210);
        heading(S.end[0], 273);
        const size = endLayout?.size ?? 15
        const maxLines = endLayout?.maxLines ?? 7
        const lines = wrap(S.end[1], 302, size)
        const longEnding = lines.length > maxLines
        const lineHeight = endLayout?.lineHeight ?? (longEnding ? 19 : 21)
        lines.slice(0, maxLines).forEach((l,i)=>label(l,180,303+i*lineHeight,size))
        if(longEnding)btn('展开完整结局',430,()=>openPage('完整结局'),88,184,false,34)
        btn('查看本局记录', 468, () => openPage('本局记录'), 18, 324, true)
        row([
            [S.card?.action || '分享结局', share],
            ['再来一局', reset]
        ], 524);
        label('已收集 ' + (S.album || []).length + ' 种结局', 180, 590, 13, accent)
        // 合集导流：结局即广告位——推荐一款还没收集过结局的小世界
        const nw = resultWorld();
        // 网页合集可以直达；独立小程序在配置正式 AppID 前只展示推荐。
        const inWebCollection = typeof location !== 'undefined' && /^#(?:[1-9]|10)$/.test(location.hash || '')
        if (inWebCollection) hit(14, 598, 332, 26, () => {
            location.hash = '#' + (WORLDS.findIndex(w => w[0] === nw[0]) + 1)
        }, '另一个小世界：' + nw[0]);
        label((inWebCollection ? '› 另一个小世界' : '推荐下一款') + '：「' + nw[0] + '」· ' + nw[1], 180, 611, 12.5, accent, 'center', 330, true)
    } else play()
    if (popup) {
        buttons = [];
        accessibleText = []; accessibleTitles = []; // Covered gameplay/evidence is not part of the active modal.
        box(0, 0, 360, 630, 'rgba(11,16,28,.94)');
        heading(popup, 54)
        if (popup === '菜单') choices([
            ['继续游戏', () => popup = ''],
            ['玩法说明', () => openPage('玩法说明')],
            ['本局记录', () => openPage('本局记录')],
            ['分享给好友', share],
            ['返回首页', () => {
                S.active = false; S.paused=true;
                popup = ''
            }],
            ['重新开始', () => openPage('重新开始')]
        ], 120)
        else if (popup === '重新开始') {
            paragraph('当前进度会被清除，确认重新开始？', 222);
            row([
                ['保留进度', () => popup = ''],
                ['确定重开', reset]
            ], 345)
        } else {
            const size = popup === '完整结局' ? (endLayout?.size ?? 16) : 16
            let lines = wrap(popup==='完整结局'?S.end[1]:popup === '玩法说明' ? help : popup === '结局收藏' ? shelf() : S.history.join('\n') || '这一局还没有记录', 305, size)
            lines.slice(page * 16, page * 16 + 16).forEach((s, i) => label(s, 26, 102 + i * 25, size, ink, 'left', 310))
            row([
                ['上一页', () => page = Math.max(0, page - 1)],
                ['返回', () => popup = ''],
                ['下一页', () => page = Math.min(Math.ceil(lines.length / 16) - 1, page + 1)]
            ], 540)
            label((page + 1) + ' / ' + Math.ceil(lines.length / 16), 180, 606, 13, dim)
        }
    }
    accessibleCapture = false; // Decorative particles and transient floating numbers are not a second reading stream.
    drawBursts()
    drawFloats()
    if (savePending) {
        // 独立于教程/奖励 toast，持续到真正写入成功；按钮位于最上层。
        box(14, 5, 251, 44, '#ffe1ba', 11)
        label('尚未保存 · 点此重试', 26, 18, 14, dark, 'left', 227, true)
        label('先留在本页，检查本机存储', 26, 36, 12, dark, 'left', 227)
        hit(14, 5, 251, 44, save, '尚未保存 · 点此重试')
    } else if (Date.now() < until) {
        // 临时占顶部标题栏，避开菜单和各款 y=57 起的观察/对话内容。
        box(14, 5, 251, 44, ink, 11)
        box(20, 14, 3, 26, accent, 1.5)
        const [first, ...more] = wrap(notice, 227, 14)
        label(first, 31, more.length ? 18 : 27, 14, dark, 'left', 226, true)
        if (more.length) label(more.join(''), 31, 36, 14, dark, 'left', 226, true)
    }
    if (accessiblePilot) {
        const controls = buttons.filter(b => b.name).map(b => ({id:[b.x,b.y,b.w,b.h].join(':'), name:String(b.name)}))
        wx.presentAccessibleFrame({screen:popup ? 'popup:'+popup+':'+page : !S.active ? 'home' : S.end ? 'result' : keyboardScreen(),
            heading:popup || (!S.active ? title : S.end ? S.end[0] : typeof keyboardHeading === 'function' ? keyboardHeading() : title === '万物有价' ? '拍卖操作' : title),
            texts:accessibleText, titles:accessibleTitles, controls,
            status:savePending ? '尚未保存，请留在本页，检查本机存储后重试。' : Date.now()<until ? notice : '',
            activate:(id,name)=>{
                if(paused)return
                const b=buttons.find(b=>[b.x,b.y,b.w,b.h].join(':')===id&&String(b.name)===name)
                if(b)activateButton(b,b.x+b.w/2,b.y+b.h/2)
            }})
    }
}
let S
try {
    S = JSON.parse(wx.getStorageSync(title + '@1'))
} catch (e) {}
if (!S || !Array.isArray(S.history)) {
    S = null;
    reset()
} else {
    // 延用 @1 存档，只归整外壳字段，不覆盖单款玩法自己的存档和兼容逻辑。
    const strings = (items, limit) => Array.isArray(items) ? items.filter(v => typeof v === 'string').slice(0, limit) : []
    S.history = strings(S.history, RECORD_LIMIT)
    S.record = strings(S.record, RECORD_LIMIT)
    S.album = strings(S.album, 18)
    if (!Number.isSafeInteger(S.clears) || S.clears < 0) S.clears = 0
    if (S.end != null && (!Array.isArray(S.end) || typeof S.end[0] !== 'string' || typeof S.end[1] !== 'string')) {
        delete S.end
        delete S.card
    }
}

function xy(p) {
    return [(p.clientX - ox) / scale, (p.clientY - oy) / scale]
}
wx.onTouchStart(e => {
    if (paused || !e.touches.length) return
    let [x, y] = xy(e.touches[0]), b = buttons.slice().reverse().find(b => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h)
    if (b) activateButton(b,x,y)
})
// Native keyboard controls and touch share one activation/save/render path.
function activateButton(b,x,y) {
    pulse = {x,y,t:Date.now()}; drag=null; sfx('click');
    b.f(x,y); save(); render()
}
wx.onTouchMove(e => {
    if (drag && e.touches.length) drag(...xy(e.touches[0]))
})
function settlePointer() {
    if (drag) save();
    drag = null
}
wx.onTouchEnd(settlePointer)
wx.onTouchCancel?.(settlePointer)
wx.onWindowResize?.(() => {
    settlePointer()
    resizeCanvas()
    render()
})
wx.onHide(() => {
    if (typeof gamePauseClock === 'function') gamePauseClock()
    paused = true;
    drag = null;
    save()
})
// 设备校时后，不能等墙上时钟追上旧帧才继续绘制。只处理外壳的瞬时效果，
// 对局剩余时间、离线收益和好友房时限仍由各自的规则结算。
function frameTime() {
    const now = Date.now()
    if (now < last) {
        last = now
        pulse = null
        bursts = []
        floats = []
        until = 0
    }
    return now
}
wx.onShow(o => {
    paused = false;
    last = frameTime();
    if (typeof invite === 'function') invite(o?.query?.room,o?.query)
    if (savePending) save()
})
wx.showShareMenu?.({
    withShareTicket: false
});
wx.onShareAppMessage?.(() => ({
    title: shareText(),
    query: shareQuery()
}))
if (typeof invite === 'function') invite(wx.getLaunchOptionsSync?.().query?.room,wx.getLaunchOptionsSync?.().query)

function frame() {
    // Reading matches also follows live system changes without accumulating listeners on navigation.
    syncMotionPreference()
    const now = frameTime()
    if (!paused && now - last >= (drag || S.race ? 16 : popup ? 100 : 42)) {
        let dt = Math.min(.08, (now - last) / 1000);
        if (!reducedMotion) T += dt;
        last = now
        if (S.active && !S.pendingPet && !S.end && !popup && typeof tick === 'function') tick(dt)
        render()
    }
    requestAnimationFrame(frame)
}
render();
frame()
