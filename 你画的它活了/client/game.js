const title = "你画的它活了"
const accent = '#f9d262',
    intro = '你随手画的那团线条，睁开眼睛了。\n它说：「带我去赛跑吧，我跑得可快了！」',
    help = '在画布里连画一笔，足够大的轮廓会睁开眼睛。宽身在平地更快，底部有更多分散足点的造型适合海岸起伏，高个子更容易跨过高栏。重心越稳，速度越快。\n比赛中轻触跳跃，空中可以再点一次二段跳，每段限两次，接近地面或飞得太高时不可用。上挑或平收能滑翔抬高，过栏后下压收笔的选手能俯冲抢距离。空中点下方尾招，与二段跳共用两次机会。撞红栏会减速。成功越过第 2、4 栏能接到顺风。点借风冲刺抢时间，不点则留作护盾，下次撞栏不后退、减速缩短。护盾最多一层。\n赛前可点右上角策略：轻装保留两次空中机会；护符用掉一次机会，换开局一层护盾。每次起跑重新补给，已经在跑的比赛不受配装影响。策略页还可选择变奏赛道：六种栏位节奏，本局三段、重试和续玩固定；它单独结算，不写标准最佳，也不分享标准配速。好友挑战固定使用标准赛道。\n画好可直接起跑，也可进试跑对照，看看原稿和拉高／拉宽版的落点与滞空。试跑不写成绩。画好就可发起挑战；用同一只怪兽赢下三段后，好友将按你本局真实配速竞速。换选手会重开三段。'

function fresh() {
    delete fx.pen
    return {
        standardBest: loadBest(),
        bestPending: !!S?.bestPending,
        pts: [],
        stage: 0,
        x: 0,
        race: false,
        vy: 0,
        h: 0,
        time: 0,
        best: [],
        retry: false
    }
}

function art() {
    // 首页/结局：三只涂鸦怪兽蹦蹦跳跳去赛跑
    line(24, 212, 336, 212, dim, 3)
    for (let i = 0; i < 9; i++) line(36 + i * 36, 212, 48 + i * 36, 212, accent, 4)
    for (let i = 0; i < 3; i++) {
        let x = 79 + i * 100,
            y = 148 + Math.sin(T * 3 + i) * 7;
        c.globalAlpha = .25; box(x - 26, 204, 52, 8, '#000', 4); c.globalAlpha = 1
        for (let a of [-1, 1]) line(x + a * 15, y + 22, x + a * 26 + Math.sin(T * 7 + i) * 7, 204, ink, 6);
        dot(x, y, 32, [accent, '#ef8e86', '#79ccca'][i]);
        if (Math.sin(T * 2.4 + i * 2.1) > .95) line(x + 3, y - 6, x + 19, y - 6, dark, 3)
        else { dot(x + 11, y - 6, 11, ink); dot(x + 15, y - 5, 5, dark) }
        c.strokeStyle = dark; c.lineWidth = 2.4; c.beginPath(); c.arc(x + 8, y + 8, 8, .2 * Math.PI, .8 * Math.PI); c.stroke()
    }
    // 终点小旗
    line(330, 150, 330, 212, ink, 3)
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) box(330 + q * 8, 150 + r * 8, 8, 8, (r + q) % 2 ? ink : dark)
}

// 最后一截按实际笔长回溯，避免触摸事件疏密和最后几像素抖动改变动作。
function tailMove(points, size) {
    const length = clamp(size * .15, 8, 34)
    const end = points[points.length - 1]
    let remaining = length
    for (let i = points.length - 1; i > 0; i--) {
        const [x, y] = points[i], [a, b] = points[i - 1]
        const d = Math.hypot(x - a, y - b)
        if (d >= remaining) {
            const startY = y + (b - y) * remaining / d
            return end[1] - startY > length * .12 ? 'dive' : 'glide'
        }
        remaining -= d
    }
    return 'glide'
}

function shape(p=S.pts) {
    let 
        xs = p.map(q => q[0]),
        ys = p.map(q => q[1]),
        l = Math.min(...xs),
        r = Math.max(...xs),
        u = Math.min(...ys),
        b = Math.max(...ys),
        w = r - l,
        h = b - u
    if (w < 14 || h < 14 || p.length < 6) return null
    let sum = 0,
        mass = 0,
        feet = new Map()
    const floor = b - h * .16, bucket = x => clamp(Math.floor(5 * (x - l) / w), 0, 4)
    for (let i = 1; i < p.length; i++) {
        let [x, y] = p[i], len = Math.hypot(p[i - 1][0] - x, p[i - 1][1] - y);
        sum += len;
        mass += len * (x + p[i - 1][0]) / 2;
        // 裁出笔迹落在底部 16% 的线段，按它实际踩过的格子计足点。
        const [x0, y0] = p[i - 1]
        if (Math.max(y, y0) <= floor) continue
        const left = y0 <= floor ? x0 + (x - x0) * (floor - y0) / (y - y0) : x0
        const right = y <= floor ? x + (x0 - x) * (floor - y) / (y0 - y) : x
        const min = Math.min(left, right), max = Math.max(left, right)
        for (let slot = bucket(min); slot <= bucket(max); slot++) {
            const center = l + (slot + .5) * w / 5, px = clamp(center, min, max)
            const py = x === x0 ? Math.max(y, y0) : y0 + (px - x0) * (y - y0) / (x - x0)
            if (!feet.has(slot) || Math.abs(px - center) < Math.abs(feet.get(slot)[0] - center))
                feet.set(slot, [px, py])
        }
    }
    let balance = 1 - Math.abs((mass / sum - l) / w - .5) * 2;
    const ratio = h / w;
    return {
        l,
        u,
        w,
        h,
        feet: feet.size,
        contacts: Array.from(feet.values()),
        tail: tailMove(p, Math.max(w, h)),
        balance,
        ratio,
        speed: 55 + balance * 21 + Math.min(5, feet.size) * 4 - Math.min(3, sum / (w + h) / 4),
        leap: clamp(175 + 60 * ratio, 190, 295)
    }
}

// 怪兽命名：长相决定名字，画着画着就改名
function petName(m) {
    if (!m) return '小涂涂'
    let first = m.feet >= 5 ? '蜈蚣侠' : m.leap > 262 ? '弹簧腿' : m.speed > 86 ? '小旋风' : m.balance > .86 ? '圆滚滚' : m.balance < .45 ? '歪歪扭' : '涂涂怪'
    return first + '·阿' + '跳跑蹦冲飞'[Math.min(4, m.feet)]
}
const lanes = ['风车草地', '潮汐湾', '月球环道']
const laneStory = [
    '风车吱呀转，草地软得像棉花糖。',
    '浪花追着脚后跟，跑慢了要湿鞋！',
    '重力打了折，跳一下能飘好久。'
]
function drawComment(m) {
    if (!m) return '解说员：选手还在画布里孵化呢……'
    if (m.balance < .45) return '解说员：重心有点飘，跑起来怕是要画圈！'
    if (m.feet >= 5) return '解说员：足点密密麻麻，这是要跑出残影啊！'
    if (m.leap > 262) return '解说员：这腿长，跳起来能摸到云！'
    if (m.speed > 86) return '解说员：好家伙，这造型一看就带风！'
    if (m.balance > .86) return '解说员：圆滚滚的，滚起来谁也拦不住！'
    return '解说员：造型很有想法，就看临场发挥了！'
}

function pet(x, y, z, col) {
    let m = S.m,
        p = S.pts;
    let air = S.h > 2, landP = anim('land', 320)
    let squash = reducedMotion ? 1 : air ? 1 + Math.min(.16, Math.abs(S.vy) / 1600) : 1 - .22 * Math.sin(Math.min(1, landP) * Math.PI)
    c.save();
    c.translate(x, y);
    c.rotate(reducedMotion ? 0 : air ? clamp(-S.vy / 1400, -.28, .3) : Math.sin(S.x / 14) * .07);
    c.scale(z / Math.sqrt(squash), z * squash);
    let k = 56 / Math.max(m.w, m.h)
    // 小脚丫：落地交替蹬，空中收起
    for (let a of [-1, 1]) {
        let fx2 = a * 13 + (air ? a * 3 : Math.sin(S.x / 5 + (a > 0 ? Math.PI : 0)) * 8)
        let fy = air ? -4 : -2 - Math.max(0, Math.cos(S.x / 5 + (a > 0 ? Math.PI : 0))) * 6
        box(fx2 - 7, fy - 4, 15, 7, '#e07b39', 3.5)
    }
    c.beginPath()
    for (let [a, b] of p) c.lineTo((a - m.l - m.w / 2) * k, (b - m.u - m.h) * k)
    c.closePath()
    const paper = c.createLinearGradient(0,-56,0,0);
    paper.addColorStop(0,'#fae8a4');paper.addColorStop(1,col)
    c.fillStyle = paper; c.fill();
    c.lineJoin = 'round'; c.lineWidth = 7;
    c.strokeStyle = '#3e3643'; c.stroke();
    c.lineWidth = 3.4; c.strokeStyle = col; c.stroke();
    c.save();c.clip();
    for(let i=0;i<25;i++){
        const a=(i*71)%52-26,b=-(i*19)%58
        line(a,b,a+3+i%4,b-1.3,'rgba(142,88,58,.25)',1.3)
    }
    c.restore();
    // 眼睛：眨眼 + 瞳孔随升降看
    let ey = -m.h * 33 / Math.max(m.w, m.h)
    if (Math.sin(T * 2.6) > .96) line(0, ey, 13, ey, ink, 3)
    else {
        dot(6,ey,8.6,'#514246');
        dot(6, ey, 7, '#f8eed3');
        dot(8.5, ey + clamp(S.vy / 220, -2.4, 2.4), 3.4, dark)
    }
    // 嘴：跳跃张嘴，撞障晕乎，平地咧嘴
    c.strokeStyle = '#563a38'; c.lineWidth = 2.4; c.beginPath()
    if (S.slow) { c.arc(9, ey + 13, 4.5, 0, Math.PI * 2) }
    else if (air) { c.arc(9, ey + 12, 5, 0, Math.PI) }
    else c.arc(7, ey + 9, 7, .15 * Math.PI, .85 * Math.PI)
    c.stroke()
    c.globalAlpha = .55; dot(-6, ey + 10, 4.5, '#ff9d9d'); c.globalAlpha = 1
    c.restore()
}
function bestKey(){return title+'@best'}
// 独立纪录写满时，标准最佳仍随正常进度保存；重画和重开不丢这一份。
function mergeBest(...lists) {
    const out=[]
    for(const list of lists) if(Array.isArray(list)) list.slice(0,3).forEach((v,i)=>{
        if(Number.isFinite(v)&&v>0&&(!out[i]||v<out[i]))out[i]=v
    })
    return out
}
function loadBest(){
    let disk=[]
    try{disk=JSON.parse(wx.getStorageSync(bestKey())||'[]')}catch(e){}
    return mergeBest(disk,S?.standardBest, S && !variableCourse()?S.best:[])
}
function saveBest(retry=false){
    const b=loadBest()
    S.standardBest=b
    if(variableCourse()&&!retry)return b
    try{wx.setStorageSync(bestKey(),JSON.stringify(b));S.bestPending=false}catch(e){S.bestPending=true}
    return b
}
// 以固定长度的整数坐标传递整条轮廓，限制分享参数长度。
function encodePts(){
    const n=Math.min(60,S.pts.length)
    return S.pts.length<6?'':Array.from({length:n},(_,i)=>S.pts[Math.round(i*(S.pts.length-1)/(n-1))].map(x=>Math.round(x).toString(36).padStart(2,'0')).join('')).join('')
}
function decodePts(data){
    if(typeof data!=='string'||data.length>240||data.length<24||data.length%4||!/^[a-z0-9]+$/.test(data))return []
    const points=data.match(/.{4}/g).map(v=>[parseInt(v.slice(0,2),36),parseInt(v.slice(2),36)])
    return points.every(([x,y])=>x>=17&&x<=343&&y>=107&&y<=430)&&shape(points)?points:[]
}
function invite(_,q){
    if(!q?.pet||q.pet===S.seenPet||S.pendingPet)return
    const pts=decodePts(q.pet)
    if(!pts.length)return toast('挑战画稿无效，请重新分享')
    const scores=String(q.times||'').split('.').slice(0,3).map(v=>Number.isInteger(+v)&&+v>=700&&+v<=2000?Number(v)/100:0)
    S.pendingPet={pts,scores,id:q.pet}
    popup='';save()
}
function challengePrompt(){
    const pending=S.pendingPet
    illustration();heading('收到一只「'+petName(shape(pending.pts))+'」')
    paragraph('保留自己的画稿，和好友的怪兽赛跑。\n有成绩按配速跑，否则按轮廓估算。',351)
    choices([['接受好友挑战',()=>{
      S.seenPet=pending.id;delete S.pendingPet
      if(S.end||S.race||(variableCourse() && S.best?.length)){S.nextRival=pending;toast('已保留，下次新开局生效');return}
      S.rival=pending;S.variableCourse=false;S.active=true;S.paused=false;toast('画下你的选手，与好友同场竞速')
    }],['保留原局，不挑战',()=>{S.seenPet=pending.id;delete S.pendingPet}]],424)
}
function petChallenge(m) {
    const scores = variableCourse()?[]:(S.best || []).slice(0, 3), complete = scores.length === 3;
    const lines = variableCourse()?['变奏赛道 · 本局独立计时','点开用相同轮廓挑战标准赛道']:complete
        ? scores.map((time, i) => lanes[i] + ' · ' + time.toFixed(2) + ' 秒').concat('三段实跑配速 · 点开挑战')
        : ['已完成 ' + scores.length + '/3 段 · 点开挑战我的怪兽'];
    return {
        title: '我的小怪兽「' + petName(m) + '」',
        lines,
        query: 'pet=' + encodePts() + '&times=' + scores.map(v => Math.round(v * 100)).join('.'),
        action: complete ? '分享三段挑战' : '分享怪兽挑战好友'
    };
}
function sharePet() {
    const m = shape();
    if (!m) return toast('先画一只完整的小怪兽');
    const card = petChallenge(m);
    shareCard(card.title, card.lines, card.query);
}
function racePace(m, stage) {
    const ratio = m.ratio ?? m.h / m.w;
    return m.speed + (stage === 0 ? clamp((1.35 - ratio) * 8, 0, 6) :
        stage === 1 ? Math.min(5, m.feet) * 1.2 : clamp((.95 - ratio) * 4, 0, 3));
}
const trackTips = ['平地 · 宽身更快', '海岸 · 足点多更稳', '高栏 · 高身跳得更高'];
function useSketch(points) {
    S.pts = points
    S.retry = false
    delete S.lastRace
    fx.resultText = ''
    delete fx.awake
}
function sketchHint(points) {
    if (!points.length) return '按住画一笔，先画个小圈试试'
    if (points.length < 6) return '按住继续画，让线条再长一点'
    const xs = points.map(p => p[0])
    return Math.max(...xs) - Math.min(...xs) < 14 ? '向左或向右，把轮廓画宽些' : '向上或向下，把轮廓画高些'
}
function redrawPet() {
    S.standardBest=loadBest()
    useSketch([])
    S.stage = 0;
    S.best = [];
    S.totalStars = 0;
    S.redrawPrompt = false;
}
function askRedraw() {
    if (S.stage) S.redrawPrompt = true;
    else redrawPet();
}
function rivalSpeed(){
    const normal=70+S.stage*4
    if(!S.rival)return normal
    const record=S.rival.scores[S.stage]
    return record ? 1020 / record : clamp(racePace(shape(S.rival.pts), S.stage) * .9, normal - 4, normal + 6)
}
function extras(){
 btn('星光拉力赛  ·  三场收集十颗星',538,()=>{S.active=true;S.rally=true;log('完美越障时获得星星，三颗星触发冲刺。')})
}
function start() {
    S.m = shape();
    if (!S.m) return toast(sketchHint(S.pts))
    Object.assign(S, {
        x: 0,
        vy: 0,
        h: 0,
        time: 0,
        race: true,
        retry: false,
        slow: 0,
        windWindow: 0, windDash: 0, windGuard: S.prep === 'guard',
        passed: 0, stars: 0, double: S.prep === 'guard' ? 1 : 2, glide: 0, dive: 0, rush: 0, collisions: 0, lastRace: null, raceEvidence: {first: null, blocked: 0}
    })
    setFx('go'); fx.prevH = 0
}

const courses=[
    [160,336,512,688,864],
    [145,302,530,675,907],
    [189,338,500,735,878]
]
function variableCourse(){return !!S.variableCourse && !S.rival}
function courseShift(i){
    return variableCourse()?[-18,-12,-6,6,12,18][((S.courseSeed || 1)-1+S.stage*2+i)%6]:0
}
function hurdle(i){return (courses[S.stage]?.[i]??Infinity)+courseShift(i)}
function fence(i){return 23+S.stage*4+((i+S.stage)%3)*3+(variableCourse()?[-3,0,3][((S.courseSeed || 1)+S.stage+i)%3]:0)}
function toggleCourse(){
    if(S.rival || S.stage || S.best?.length)return
    if(!S.courseSeed)S.courseSeed=1+rnd(6)
    S.variableCourse=!S.variableCourse
}

function ground(x) {
    return 330 + Math.sin(x / 65) * (6 + S.stage * 9)
}

function gravity() { return 530 - S.stage * 40; }
function tailReady() {
    return S.double > 0 && S.h > 8 && !S.dive && !S.glide && !S.slow
}
function useTail() {
    if (!tailReady()) return
    S.double--
    if (S.m.tail === 'dive') {
        S.dive = .56
        S.vy = -245
    } else {
        S.glide = .38
        S.h += 12
        S.vy = 0
    }
    burst(82, ground(S.x) - S.h, S.dive ? '#ff9164' : '#79e9df', 8)
}
// 风门奖励和星光冲刺、空中招式彼此独立。窗口结束自动收风，不用抢点防守。
const windDuration = .92
function windGate(i) { return i === 1 || i === 3 }
function catchWind() {
    if (!(S.windWindow > 0)) return
    S.windWindow = 0
    S.windDash = 1.05
    burst(62, ground(S.x) - S.h - 17, '#68ecde', 9)
}
function stride() {
    return racePace(S.m, S.stage) + (S.rush ? 30 : 0) + (S.windDash ? 22 : 0) - (S.slow ? 49 : 0)
        - Math.max(0, -Math.cos(S.x / 65)) * S.stage * (4 - Math.min(5, S.m.feet) * .45);
}
// 沿用原来 60Hz 的抛物线。逐帧累计整帧重力会令慢机跳不高，提示与实跳应走同一条曲线。
function rise(vy, t) { return t * (vy - .5 * gravity() * (t + 1/60)) }
function jumpCue() {
    const gap = hurdle(S.passed) - S.x;
    if (S.h || gap <= 0 || gap > 82) return {kind: 'none'};
    const duration = gap / Math.max(8, stride()), g = gravity(), leap = S.m.leap, goal = fence(S.passed);
    const apex = leap / g - 1/120, height = rise(leap, duration);
    const maxHeight = rise(leap, apex);
    if (height >= Math.min(goal + 4, maxHeight - 1)) return {kind: 'jump'};
    return {kind: duration > apex ? 'wait' : 'late'};
}
function raceReceipt(r) {
    const result = r.won ? '胜出' : '对手先冲线 · 距终点 ' + r.left + ' 米';
    const head = (variableCourse() ? '变奏 ' + S.courseSeed + ' · ' : '') + lanes[r.stage] + ' · ' + (Number.isFinite(r.time) ? r.time : S.time).toFixed(2) + ' 秒 · ' + result;
    const evidence = r.evidence;
    const facts = !evidence ? '撞栏 ' + r.collisions + ' 次 · 本次未记录首撞详情' :
        !evidence.first ? '撞栏 0 次 · 不需要用盾挡退' :
        '撞栏 ' + r.collisions + ' 次 · 护盾挡退 ' + evidence.blocked + ' 次'
        + '\n首撞第 ' + evidence.first.number + ' 栏（' + evidence.first.gate + ' 米） · 高度少 ' + evidence.first.gap
        + '\n' + (evidence.first.shield ? '首撞消耗护盾，未后退' : '首撞无护盾，后退 34 米');
    const next = r.collisions ? '同一张画：看起跳提示，空中可再跳。' :
        '同一张画：跨过顺风栏后，可点借风冲刺。';
    return [head, facts, next].join('\n');
}
function tick(dt) {
    if (!S.race) return;
    if (S.m.ratio == null) S.m = shape() || S.m; // 兼容升级前的竞速存档
    if (S.windWindow > 0) {
        S.windWindow = Math.max(0, S.windWindow - dt)
        if (!S.windWindow) S.windGuard = true
    }
    const before = S.x, heightBefore = S.h;
    S.time += dt;S.rush=Math.max(0,(S.rush||0)-dt);
    const fall = dt - Math.min(dt, S.glide || 0)
    S.glide = Math.max(0, (S.glide || 0) - dt)
    S.h = Math.max(0, S.h + rise(S.vy, fall));
    S.vy -= gravity() * fall;
    if (!S.h) S.vy = 0
    S.slow = Math.max(0, S.slow - dt);
    S.x += dt * stride() + 32 * Math.min(dt, S.dive || 0);
    S.windDash = Math.max(0, (S.windDash || 0) - dt)
    S.dive = Math.max(0, (S.dive || 0) - dt)
    const gate = hurdle(S.passed);
    if (S.x >= gate) {
        const at = clamp((gate - before) / Math.max(.001, S.x - before), 0, 1);
        const clearance = heightBefore + (S.h - heightBefore) * at;
        const target = fence(S.passed);
        if (clearance < target) {
            S.collisions = (S.collisions || 0) + 1;
            // 只旁记真正触发的碰撞；旧局在赛道中恢复时，不伪造先前的首撞。
            if (S.raceEvidence) {
                if (!S.raceEvidence.first) {
                    const gap = target - clearance;
                    S.raceEvidence.first = {number:S.passed+1, gate, gap:gap < .05 ? '<0.1' : Math.round(gap*10)/10, shield:!!S.windGuard, target, clearance};
                }
                if (S.windGuard) S.raceEvidence.blocked++;
            }
            fx.blocked = !!S.windGuard
            S.slow = S.windGuard ? .35 : 1.15
            if (!S.windGuard) S.x -= 34
            S.windGuard = false
            S.rush = S.glide = S.dive = S.windDash = 0
            setFx('bonk'); burst(82, ground(S.x) - 18, fx.blocked ? '#68ecde' : '#fb7365', 12); buzz();
        } else if (windGate(S.passed)) {
            S.windWindow = windDuration
            burst(82, ground(S.x) - 40, '#68ecde', 8)
        }
        if (clearance >= 35 + S.stage * 3) {
            S.stars = (S.stars || 0) + 1; burst(82, ground(S.x) - 55, accent, 8);
            if (S.stars % 3 === 0) S.rush = 1.6;
        }
        S.passed++;
    }
    const opponent = 1020 / rivalSpeed();
    if (S.x >= 1020 || S.time >= opponent) {
        const crossing = S.x >= 1020 ? S.time - dt * ((S.x - 1020) / (S.x - before)) : Infinity;
        const won = crossing <= opponent;
        if (won) S.time = crossing;
        S.race = false;
        S.retry = true;
        fx.won = won; setFx('settle')
        // 只复制可见赛况，画稿与栏位属于这一段；以后重画或换赛道不会改写回执。
        S.lastRace = {stage:S.stage, won, time:S.time, collisions:S.collisions || 0,
            left:Math.max(0, Math.ceil(1020 - S.x)), passed:S.passed, evidence:S.raceEvidence,
            sketch:S.pts.map(p=>p.slice()), gates:Array.from({length:5},(_,i)=>({at:hurdle(i),height:fence(i)}))};
        delete S.raceEvidence;
        fx.resultText = won ? '解说员：冲线啦！「' + petName(S.m) + '」赢下' + lanes[S.stage] + '！' :
            S.lastRace.collisions ? '撞栏 ' + S.lastRace.collisions + ' 次 · 看起跳提示再试' :
            '无碰撞，落后 ' + S.lastRace.left + ' 米 · ' + ['试试宽身提速', '试试多足点', '可用集星冲刺'][S.stage];
        if (won) { burst(180, 210, '#ffd166', 30); burst(110, 250, '#79ccca', 18); burst(250, 250, '#ef8e86', 18); sfx('good') }
        log(raceReceipt(S.lastRace));
        if (won) {
            S.best.push(S.time);S.totalStars=(S.totalStars||0)+(S.stars||0);
            saveBest();
            if (++S.stage === 3) {
                S.card = petChallenge(S.m);
                return finish(S.rally ? (S.totalStars >= 10 ? '星光车神' : '遗落的星星') : S.rival ? '好友挑战冠军' : '三冠小怪兽',
                    S.best.map((t,i)=>lanes[i]+' · '+t.toFixed(2)+' 秒').join(' / ') + (variableCourse()?'\n变奏 '+S.courseSeed+' · 独立计时，不写标准纪录。':'') + '\n收集 ' + S.totalStars + ' / 15 颗星。三场总用时 '
                    + S.best.reduce((a, b) => a + b, 0).toFixed(2) + ' 秒。\n领奖时，那团线条回头眨了眨眼。');
            }
            S.retry = false
        }
        save()
    }
}

// 属性仪表盘：速度 / 跳跃 / 平衡，画线时指针实时摆动
// 彩铅、撕纸、粉笔画三种道面；颜色与地标绑定，障碍照旧沿同一地形出现。
function trackPaint(st, cam) {
    // Distant scenery is decorative; ground, hurdles and competitors keep real race positions.
    if (reducedMotion) cam = 0
    let bg = c.createLinearGradient(0,104,0,404);
    const cols = [['#a6d4d4','#eaf3d7'],['#efac8c','#fff0cc'],['#22274c','#66678d']][st];
    bg.addColorStop(0,cols[0]);bg.addColorStop(1,cols[1])
    box(0,104,360,300,bg)
    const scroll = (a,m) => ((a%m)+m)%m
    // 低对比纸纹，远离跳栏标记。基于固定采样，不引入随机的游戏状态。
    for(let i=0;i<91;i++) {
        const x=(i*223)%360,y=107+(i*71)%291
        line(x,y,x+3+i%7,y+(i%3-1)*1.2,st===2?'rgba(197,195,225,.07)':'rgba(92,82,66,.075)',1.2)
    }
    if(st===0) {
        for(let row=0;row<3;row++){
            const offset=scroll(cam*(.16+row*.13),220);
            c.beginPath();c.moveTo(-9,324)
            for(let x=-9;x<=370;x+=7)c.lineTo(x,268+row*13-24*Math.sin((x+offset+row*24)*Math.PI/110))
            c.lineTo(370,341);c.lineTo(-9,341);c.closePath();c.fillStyle=['#9dbd9d','#83a78b','#6e9778'][row];c.fill()
        }
        for(let i=0;i<3;i++){
            const x=scroll(i*311+122-cam*.43,720)-84,y=220+6*(i%2)
            poly([x-7,y,x+8,y,x+19,330,x-21,330],'#bc7d54')
            poly([x,y-9,x-15,y+7,x+15,y+7],'#785147')
            c.save();c.translate(x,y+2);c.rotate(.3+T*1.22+i)
            for(let j=0;j<4;j++){ c.rotate(Math.PI/2);poly([0,0,-7,-14,-6,-39,10,-38,6,-17],'#f3ebc6');line(1,-12,1,-37,'#c7a67f',1.3)}
            dot(0,0,5,'#8e5646');c.restore()
        }
    } else if(st===1) {
        dot(287,184,32,'#ffeecc')
        for(let row=0;row<4;row++){
            const shift=scroll(cam*(.26+row*.12)+T*13,138),y=233+row*23
            c.beginPath();c.moveTo(0,y)
            for(let x=0;x<=360;x+=6)c.lineTo(x,y+4*Math.sin((x+shift)*Math.PI/69))
            c.lineTo(360,350);c.lineTo(0,350);c.closePath();c.fillStyle=['#beccc5','#8fb8b6','#7ba8a5','#6a9396'][row];c.fill()
            for(let i=0;i<5;i++){
                const x=scroll(i*79-shift,400)-20
                line(x,y+10,x+26,y+9,'rgba(246,240,220,.63)',2)
            }
        }
        const b=scroll(390-cam*.37,600)-120
        poly([b-26,280,b+24,281,b+15,291,b-18,291],'#8e5244')
        line(b,280,b,233,'#60473e',2)
        poly([b-3,237,b-3,274,b-29,274],'#f5e8c2')
        poly([b+5,245,b+22,274,b+5,274],'#d78172')
    } else {
        const rx=279,ry=182
        for(let i=0;i<31;i++){
            const x=scroll(i*109-cam*.08,360),y=109+(i*41)%169
            dot(x,y,i%7===0?2:1,'#c5c6e2')
        }
        c.save();c.translate(rx,ry);c.rotate(-.36)
        c.strokeStyle='#b2bfd9';c.lineWidth=3;c.beginPath();c.ellipse(0,0,48,11,0,0,Math.PI*2);c.stroke()
        dot(0,0,25,'#8caed0');dot(-9,-8,7,'#a8c6de');dot(12,9,5,'#718eb6')
        c.beginPath();c.ellipse(0,0,48,11,0,0,Math.PI);c.stroke();c.restore()
        for(let i=0;i<6;i++){
            const x=scroll(i*125-cam*.37,670)-43,y=273+i%3*20
            c.save();c.translate(x,y);c.scale(1,.32);dot(0,0,28+i%3*9,'#7a769b');dot(0,-5,20,'#575f84');c.restore()
        }
    }
}
// 回执与封面只读原稿。这里不借用比赛中会摇摆/压缩的 S.m，旧回执也不套用新画。
function sketchPortrait(points, x, y, size, col='#f0bc58') {
    if (!Array.isArray(points) || points.length < 6) return false
    const m=shape(points)
    if(!m)return false
    const k=size/Math.max(m.w,m.h)
    c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round'
    line(-size*.2,3,-size*.27,9,'#ab6038',5)
    line(size*.18,3,size*.25,9,'#ab6038',5)
    c.beginPath()
    points.forEach(([a,b],i)=>{const u=(a-m.l-m.w/2)*k,v=(b-m.u-m.h)*k;i?c.lineTo(u,v):c.moveTo(u,v)})
    c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#354853';c.lineWidth=3;c.stroke()
    const ey=-m.h*k*.6
    dot(6,ey,7,'#fff8dc');dot(8,ey,3,'#273844')
    c.strokeStyle='#624737';c.lineWidth=2;c.beginPath();c.arc(5,ey+10,5,.15*Math.PI,.85*Math.PI);c.stroke()
    c.restore();return true
}
const coverSketch=[[0,47],[6,19],[20,5],[29,22],[42,0],[55,22],[64,36],[61,64],[41,71],[12,66],[0,47]]
function paintGameArt(part,{x,y,w,h}) {
    if (part !== 'home' && part !== 'result') return false
    box(x,y,w,h,'#efe2c1')
    for(let row=y+17;row<y+h;row+=22)line(x+12,row,x+w-12,row,'rgba(122,102,74,.12)',1)
    line(x+20,y+9,x+20,y+h-12,'#c9a18d',1)
    const own=Array.isArray(S.pts)?shape(S.pts):null,result=part==='result'
    box(x+29,y+14,result?143:132,25,'#304957',5)
    label(result?'三站跑过，原稿还在':'一笔画 · 跑三站',x+39,y+27,13,'#fff0ce','left',133,true)
    c.save();c.translate(x+103,y+154);c.rotate(-.07)
    box(-59,-103,118,114,'#d6c7a7',3)
    box(-62,-106,118,114,'#fff5dc',3)
    sketchPortrait(own?S.pts:coverSketch,-3,-9,82,'#f1c965')
    label(own?'你的原稿':'等你画一个',-3,-91,11,'#65736c','center',101)
    c.restore()
    if(result){
        for(let i=0;i<3;i++){
            const ty=y+63+i*34
            dot(x+186,ty,4,['#6e9274','#c58a65','#6d7296'][i])
            label(lanes[i],x+197,ty-4,11.5,'#5b655d','left',129)
            label(S.best?.[i]?S.best[i].toFixed(2)+' 秒':'尚未跑完',x+197,ty+11,15,'#2f454e','left',129,true)
        }
    }else{
        const notes=[['01','画出选手','宽窄、高矮都算数'],['02','带它过栏','轻点跳跃，空中再跳'],['03','看懂这一跑','留下原稿与碰撞回执']]
        notes.forEach(([n,name,desc],i)=>{
            const ty=y+58+i*37
            dot(x+187,ty,11,'#304957');label(n,x+187,ty,10,'#f8e8ba','center',20,true)
            if(i<2)line(x+187,ty+13,x+187,ty+23,'#b1a888',1.5)
            label(name,x+205,ty-4,14,'#304957','left',139,true)
            label(desc,x+205,ty+12,12,'#65736c','left',139)
        })
    }
    label(own?petName(own):'不挑画功，只认你的这一笔',x+180,y+h-12,11.5,'#65736c','center',315)
    return true
}

// 比赛结束后可直接打开的一张事实卡，不替玩家推断“画错了”或“跳早了”。
function raceReviewPage() {
    const r=S.lastRace
    if(!r){delete fx.raceReview;return play()}
    const first=r.evidence?.first, measured=first&&Number.isFinite(first.target)&&Number.isFinite(first.clearance)
    box(13,55,334,578,'#f3e8ce',10)
    label('本局记录',29,78,22,'#304957','left',196,true)
    label((lanes[r.stage]||'赛段')+' · 赛道回执',29,102,13,'#6a7161','left',290)
    box(26,119,308,125,'#fff7e3',8)
    if(!sketchPortrait(r.sketch,95,216,72)){
        line(58,162,130,162,'#bbab8b',2);line(58,179,116,179,'#bbab8b',2)
        label('旧回执未记录画稿',95,205,11,'#776c58','center',124)
    }else label('这一段的原稿',95,232,11,'#776c58','center',124)
    label(r.won?'越过终点':'对手先冲线',176,145,22,'#304957','left',149,true)
    label(Number.isFinite(r.time)?r.time.toFixed(2)+' 秒':'旧回执未记录用时',176,178,18,'#77552c','left',145,true)
    label('撞栏 '+r.collisions+' 次'+(r.won?'':' · 差 '+r.left+' 米'),176,211,12.5,'#5b655d','left',145,true)
    label('这一段的五道栏',29,266,12,'#65736c','left',194,true)
    line(40,310,319,310,'#b9b7a0',3)
    const gates=Array.isArray(r.gates)?r.gates:null
    for(let i=0;i<5;i++){
        const pos=gates?.[i]?.at,px=Number.isFinite(pos)?40+pos/1020*279:70+i*49
        const active=first?.number===i+1,col=active?'#b55336':'#7c8d80'
        line(px,310,px,292,col,3);line(px-7,292,px+7,292,col,3)
        label(String(i+1),px,284,11,col,'center',20,active)
        if(active){dot(px,310,5,col);label(first.gate+' 米',px,328,11,col,'center',65,true)}
    }
    if(!gates)label('旧回执 · 栏位为示意',326,266,10.5,'#776c58','right',139)
    box(26,349,308,165,'#e3dcc3',8)
    if(!r.evidence){
        label('本次未记录首撞详情',42,378,17,'#304957','left',275,true)
        label('原有赛况与文字记录仍然保留。',42,414,13,'#5b655d','left',275)
        label('下一段起跑会留下新的可视回执。',42,442,13,'#5b655d','left',275)
    }else if(!first){
        label('这一段，没有撞栏',42,378,19,'#304957','left',275,true)
        line(44,420,304,420,'#6b8c77',3)
        for(let i=0;i<5;i++){dot(58+i*56,420,7,'#6b8c77');label(i<(r.passed||0)?'✓':'·',58+i*56,420,11,'#fff7e3','center',15,true)}
        label('不需要用盾挡退',42,456,14,'#5b655d','left',275)
        label('过顺风栏后，借风可以抢下一段距离。',42,482,12,'#5b655d','left',275)
    }else{
        label('首撞第 '+first.number+' 栏 · '+first.gate+' 米',42,373,17,'#304957','left',275,true)
        if(measured){
            const groundY=469,k=1.65,gy=groundY-first.target*k,py=groundY-first.clearance*k
            line(43,groundY,150,groundY,'#a19d81',2)
            line(128,groundY,128,gy,'#b55336',5);line(117,gy,140,gy,'#b55336',5)
            // 点标的是轮廓底部的实际高度，不是凭截图估算的起跳位置。
            dot(74,py,5,'#304957');line(74,py,116,py,'#304957',1.5)
            label('脚底',73,py+13,10.5,'#304957','center',31)
            label('栏高',127,gy-12,10.5,'#a14d36','center',31)
            c.setLineDash?.([3,3]);line(43,gy,115,gy,'#b55336',1);c.setLineDash?.([])
            label('碰撞瞬间',94,493,11,'#6a7161','center',103)
        }else label('旧版首撞记录',96,438,12,'#6a7161','center',111)
        label('高度少 '+first.gap,165,411,20,'#ab4b31','left',152,true)
        label(first.shield?'护盾挡退':'没有护盾',165,445,15,'#304957','left',152,true)
        label(first.shield?'本次没有后退':'本次后退 34 米',165,472,13,'#5b655d','left',152)
    }
    label(first?'下一次：留意起跳提示，空中还可再跳。':'保持这张画，再试一段新的节奏。',180,536,12,'#5b655d','center',300)
    box(26,550,308,31,'#ddd4b9',5)
    label('查看文字流水 ›',180,565,13,'#304957','center',270,true)
    hit(26,548,308,35,()=>openPage('本局记录'),'查看本局记录')
    btn('回到画板',588,()=>{delete fx.raceReview},26,308,true,41)
}

function gauge(x, y, frac, name, col) {
    c.lineWidth = 6; c.lineCap = 'round'
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(x, y, 24, Math.PI, 2 * Math.PI); c.stroke()
    c.strokeStyle = col; c.beginPath(); c.arc(x, y, 24, Math.PI, Math.PI + Math.PI * clamp(frac, 0, 1)); c.stroke()
    let a = Math.PI + Math.PI * clamp(frac, 0, 1)
    line(x, y, x + Math.cos(a) * 18, y + Math.sin(a) * 18, ink, 3)
    dot(x, y, 4, ink)
    label(name, x, y + 13, 12.5, ink, 'center', 91, true)
}

// 同赛段同起跳线，比较形状对真实抛物线和配速的影响。只读赛况，不写赛道、纪录、挑战或随机源。
function practiceShape(points, fit) {
    const m=shape(points), x=m.l+m.w/2, y=m.u+m.h/2
    const a=fit==='wide'?1:clamp(14.1/m.w,.68,1)
    const b=fit==='wide'?clamp(14.1/m.h,.68,1):1
    return points.map(([u,v])=>[x+(u-x)*a,y+(v-y)*b])
}
function practiceTrial(m) {
    const gate=hurdle(0), start=gate-42, dt=1/120, pts=[[0,0,0]]
    let x=start, h=0, vy=m.leap, used=0, over=null
    for(let i=1;i<=180;i++){
        const oldX=x, oldH=h
        const friction=Math.max(0,-Math.cos(x/65))*S.stage*(4-Math.min(5,m.feet)*.45)
        x+=dt*(racePace(m,S.stage)-friction)
        const raw=oldH+rise(vy,dt)
        h=Math.max(0,raw)
        vy-=gravity()*dt
        const fraction=raw<0?oldH/(oldH-raw):1
        used=(i-1+fraction)*dt
        if(raw<0)x=oldX+(x-oldX)*fraction
        if(oldX<gate&&x>=gate)over=oldH+(h-oldH)*(gate-oldX)/(x-oldX)>=fence(0)
        if(i%5===0||raw<=0)pts.push([x-start,h,used])
        if(raw<=0)break
    }
    return {over, used, distance:x-start, pts}
}
function practiceOpen() {
    if(!shape())return toast('先在画板画一个轮廓')
    S.practiceOpen=true
    delete fx.practiceRun
    delete fx.practiceWide
}
function practiceClose() {
    delete S.practiceOpen
    delete fx.practiceRun
}
function practicePage() {
    const original=shape()
    if(!original)return practiceClose()
    const variant=fx.practiceWide?'wide':'tall'
    let altPts=practiceShape(S.pts,variant), alt=shape(altPts)
    if(!alt){alt=original;altPts=S.pts}
    const trials=fx.practiceRun
    const span=trials?Math.max(120,...trials.map(t=>t.distance)):120
    const age=trials?Math.max(0,(Date.now()-fx.practiceStart)/1000):0
    const ready=!!trials&&age>=Math.max(...trials.map(r=>r.used))
    heading('试跑对照',83)
    label('同一条起跳线 · 不记分、不改画稿',180,108,14,dim,'center',322)
    for(let lane=0;lane<2;lane++){
        const name=lane?(variant==='wide'?'拉宽版':'拉高版'):'原稿'
        const y=125+lane*145, inkPen=lane?'#207980':'#a24d3f'
        const chartX=42,floorY=y+96,sx=280/span,sy=.60
        const points=lane?altPts:S.pts, m=lane?alt:original, k=30/Math.max(m.w,m.h)
        const run=trials&&trials[lane]
        box(18,y,324,135,lane?'#e0edd8':'#f3e6c7',10)
        for(let j=20;j<=320;j+=13)line(j+4,y+101,j+13,y+99,'rgba(115,92,68,.14)',1.2)
        label(name,69,y+21,16,inkPen,'left',105,true)
        c.beginPath()
        points.forEach(([x,z],j)=>{const a=43+(x-m.l-m.w/2)*k,b=y+35+(z-m.u-m.h)*k;j?c.lineTo(a,b):c.moveTo(a,b)})
        c.strokeStyle=inkPen;c.lineWidth=3;c.stroke()
        label('配速 '+Math.round(racePace(m,S.stage))+' · 跳力 '+Math.round(m.leap),325,y+21,13,'#3d3a44','right',169,true)
        line(chartX,floorY,327,floorY,'#917e73',1.5)
        line(chartX,floorY-54,chartX,floorY+3,'#8b786a',1)
        const rail=chartX+42*sx
        line(rail,floorY,rail,floorY-fence(0)*sy,'#a34c41',2.5)
        line(rail-5,floorY-fence(0)*sy,rail+6,floorY-fence(0)*sy,'#a34c41',2.5)
        if(run){
            c.beginPath();c.moveTo(chartX,floorY)
            let last=run.pts[0]
            for(const p of run.pts){
               if(p[2]>age)break
               c.lineTo(chartX+p[0]*sx,floorY-p[1]*sy);last=p
            }
            c.strokeStyle=inkPen;c.lineWidth=2.2;c.stroke()
            dot(chartX+last[0]*sx,floorY-last[1]*sy,5,inkPen)
            if(ready) label(name+' · '+(run.over?'过栏':run.over===null?'提前落地':'会撞栏')+' · 落点 '+Math.round(run.distance)+' 米 · 滞空 '+run.used.toFixed(2)+' 秒',180,y+116,14,'#3f383d','center',303,true)
            else label(name+' 正在跳…',180,y+116,14,'#3f383d')
        }else{
            dot(chartX,floorY,5,inkPen);
            label('起跳线',chartX+4,y+116,13,'#5f483d')
            label('第一栏',rail,y+116,13,'#5f483d')
        }
    }
    label(ready?'点另一种变形可比较；回画板可直接起跑':trials?'两条轨迹同时出发，栏杆位置一样':'点「一起试跳」，看两只在哪里落地',180,423,14,ink,'center',327)
    btn(ready?'再试一跳':trials?'试跳中…':'一起试跳',449,()=>{
        if(trials&&!ready)return
        fx.practiceRun=[practiceTrial(original),practiceTrial(alt)]
        setFx('practiceStart')
    },18,324,true,54)
    btn('比较拉高版',511,()=>{fx.practiceWide=false;delete fx.practiceRun},18,157,!fx.practiceWide)
    btn('比较拉宽版',511,()=>{fx.practiceWide=true;delete fx.practiceRun},185,157,!!fx.practiceWide)
    label('变形仅作对照；撞栏不扣时间',180,569,13,dim,'center',322)
    btn('回画板',579,practiceClose,18,324,false,50)
}

// 配装只在起跑时分配现有的两次机会；切换菜单不改正在进行的比赛。
function prepPage() {
    heading('赛前折纸策略',91)
    label('把同一份补给，留在空中还是折成护符？',180,124,14,dim,'center',323)
    const choices = [
        ['light','轻装起跑','空中技巧 × 2 · 开局无护盾','多一次二段跳或尾招，适合抢星与补救'],
        ['guard','护符起跑','空中技巧 × 1 · 开局护盾 × 1','首撞不后退、减速更短；少一次空中招式']
    ]
    choices.forEach(([key,name,stock,note],i)=>{
        const y=154+i*139, selected=(S.prep || 'light')===key
        box(18,y,324,121,selected?'#335b58':shade,13)
        label((selected?'✓ ':'')+name,37,y+29,20,selected?'#a5f0d2':ink,'left',288,true)
        label(stock,37,y+62,16,accent,'left',286,true)
        label(note,37,y+94,13.5,ink,'left',286)
        hit(18,y,324,121,()=>{S.prep=key},name)
    })
    const varied=variableCourse(), locked=S.rival || S.stage || S.best?.length
    box(18,431,324,123,'#283b4a',10)
    label(varied?'变奏 '+S.courseSeed+' · 随机赛道 ✓':'标准赛道'+(locked?'':' · 点此换成变奏 ›'),180,451,15,accent,'center',305,true)
    label(varied?'本局固定 · 重试不重抽 · 不写标准纪录':S.rival?'好友配速只用标准赛道':locked?'三段中途不能换赛道':'六种栏位节奏；选完回画板起跑',180,476,13,ink,'center',305)
    label('本段首栏 '+hurdle(0)+' 米 / 高 '+fence(0)+' · 共五栏',180,500,13,dim,'center',305)
    line(41,538,319,538,'#8095a1',1.4)
    for(let i=0;i<5;i++){
        const x=41+hurdle(i)/1020*278
        line(x,538,x,538-fence(i)*.55,i===1||i===3?'#8addc9':'#f5c884',3)
    }
    if(!locked)hit(18,431,324,123,toggleCourse,'切换标准或变奏赛道')
    btn('回到画板',577,()=>{delete S.prepOpen},18,324,true,51)
}

// 连续一笔由玩家逐点决定；不生成模板、不修改形状计算或比赛规则。
function keyboardScreen(){
    return fx.pen?'draw:pen':S.race?'draw:race':S.redrawPrompt?'draw:redraw':
        fx.raceReview?'draw:receipt':S.prepOpen?'draw:prep':S.practiceOpen?'draw:practice':'draw:board'
}
function keyboardHeading(){return fx.pen?'逐点画笔':S.race?'怪兽竞速':'选手手帐'}
function openPen(){
    if(S.stage)return askRedraw()
    fx.pen={x:180,y:250,step:18,down:false,points:[]}
}
function movePen(dx,dy){
    const p=fx.pen;if(!p)return
    p.x=clamp(p.x+dx*p.step,21,339);p.y=clamp(p.y+dy*p.step,114,426)
    const prev=p.points[p.points.length-1]
    if(p.down&&p.points.length<600&&Math.hypot(p.x-prev[0],p.y-prev[1])>3)p.points.push([p.x,p.y])
}
function penPage(){
    const p=fx.pen
    heading('逐点画笔',80)
    label('落笔后移动，连出你的轮廓；方向和步长由你定',180,109,13,dim,'center',325)
    box(18,128,324,202,'#f5e7c8',10)
    const xy=(x,y)=>[180+(x-180)*160/312,138+(y-114)*160/312]
    for(let i=1;i<p.points.length;i++)line(...xy(...p.points[i-1]),...xy(...p.points[i]),'#304957',3)
    const [x,y]=xy(p.x,p.y);dot(x,y,5,p.down?'#b63e20':'#14705e');line(x-9,y,x+9,y,'#514246');line(x,y-9,x,y+9,'#514246')
    const m=shape(p.points)
    label(m?'宽 '+Math.round(m.w)+' · 高 '+Math.round(m.h)+' · 足点 '+m.feet+' · '+(m.tail==='dive'?'俯冲收笔':'滑翔收笔'):'连出至少六个点，让轮廓既有宽度也有高度',180,315,12,'#514246','center',310)
    label('笔尖 '+p.x+'，'+p.y+' · '+(p.down?'正在落笔':'提笔移动')+' · '+p.points.length+' 个点',180,350,14,ink,'center',326)
    const dirs=[[-1,-1,'左上'],[0,-1,'上'],[1,-1,'右上'],[-1,0,'左'],[0,0,''],[1,0,'右'],[-1,1,'左下'],[0,1,'下'],[1,1,'右下']]
    const capture=accessibleCapture;accessibleCapture=false
    dirs.forEach(([dx,dy,n],i)=>{
        const x=18+i%3*110,y=372+Math.floor(i/3)*49
        if(n)btn('向'+n,y,()=>movePen(dx,dy),x,104,false,44,'笔尖向'+n)
        else btn(p.down?'提笔':'落笔',y,()=>{p.down=!p.down;if(p.down)p.points=[[p.x,p.y]]},x,104,true,44)
    })
    btn(p.step===18?'步长：18':'步长：6',523,()=>{p.step=p.step===18?6:18},18,104,false,43)
    btn('采用这一笔',523,()=>{
        if(!shape(p.points))return toast('至少六个点，轮廓要有宽度和高度')
        useSketch(p.points.map(q=>q.slice()));delete fx.pen
    },128,214,true,43)
    accessibleCapture=capture
    label(p.down&&p.points.length>=600?'已达 600 点 · 可采用或重画':'提笔后再次落笔会另起一笔；原选手采用前不变',180,583,12,dim,'center',324)
    btn('放弃这一笔',598,()=>{delete fx.pen},18,324,false,40)
}

function play() {
    if(fx.pen && !S.race)return penPage()
    if(fx.raceReview && !S.race) return raceReviewPage()
    if(S.prepOpen && !S.race) return prepPage()
    if(S.practiceOpen) return practicePage()
    const colour = ['#e8e9b9','#f6ceb2','#d8dcf1'][S.stage];
    box(18,59,324,42,'#263147',7)
    dot(34,75,6,colour)
    label(lanes[S.stage],48,75,17,colour,'left',147,true)
    label(variableCourse()?'变奏 '+S.courseSeed+' · 首栏 '+hurdle(0)+' 米 / 高 '+fence(0):laneStory[Math.min(2,S.stage)],48,92,11.5,'#cdd7e4','left',168)
    if (!S.race && !S.redrawPrompt) {
        box(224,62,111,35,shade,6)
        label((S.prep==='guard'?'护符起跑':'轻装起跑')+' ›',279,74,13,accent,'center',104,true)
        label('赛段 '+(S.stage+1)+' / 3 · 策略',279,89,11.5,ink,'center',104)
        hit(224,62,111,35,()=>{S.prepOpen=true},'赛前策略')
    } else label('赛段 '+(S.stage+1)+' / 3',324,75,13,ink,'right',90,true)
    if (S.redrawPrompt) {
        illustration();
        heading('为新的怪兽重新起跑？');
        paragraph('换选手会从第一段重跑，\n过往最佳纪录仍保留。', 345);
        choices([['换选手，重开三段', redrawPet], ['保留当前选手', () => S.redrawPrompt = false]], 419);
        return;
    }
    if (!S.race) {
        const points = drag?.draft && drag.draft.length > 1 ? drag.draft : S.pts
        const m = shape(points)
        // 手帐纸张只给画笔让位：细线见光即可，笔迹和脚印是唯一高饱和信息。
        box(17,114,326,319,'#101927',10)
        box(17,110,326,319,'#f5e7c8',10)
        for(let y=141;y<415;y+=24)line(24,y,336,y,'rgba(139,112,90,.16)',1.15)
        line(42,123,42,416,'rgba(170,86,72,.28)',1)
        for(let i=0;i<11;i++){
            dot(41+i*28,112,4,'#354257');line(41+i*28,112,41+i*28,106,'#b7c1cc',2.8)
        }
        if (!S.pts.length) label('选手手帐',58,134,13,'#50463c','left',154,true)
        if (!S.pts.length) {
            // 虚线幽灵怪兽 + 漂浮蜡笔，勾着你下笔
            c.strokeStyle = '#b39b6d'; c.lineWidth = 3.4; c.setLineDash && c.setLineDash([7, 6])
            c.beginPath(); c.arc(180, 252 + Math.sin(T * 2.4) * 5, 54, 0, Math.PI * 2); c.stroke(); c.setLineDash && c.setLineDash([])
            dot(198, 238 + Math.sin(T * 2.4) * 5, 8, '#b39b6d'); dot(201, 238 + Math.sin(T * 2.4) * 5, 3.6, '#f7ead2')
            label('按住画一笔，它就活了', 180, 340, 16, '#8a6d3b', 'center', 300, true)
            label('收笔上挑可滑翔，下压可俯冲', 180, 368, 13, '#78562e')
            c.save(); c.translate(272 + Math.sin(T * 2) * 14, 168 + Math.cos(T * 2.7) * 9); c.rotate(.8)
            box(-5, -34, 10, 44, '#ef8e86', 4); poly([-5, 10, 5, 10, 0, 24], '#f6cfa5'); dot(0, 19, 2.4, dark); c.restore()
        }
        hit(18, 110, 324, 319, (x, y) => {
            if (S.stage) return askRedraw();
            // 外壳在按下时即存档。已有选手时，试笔只挂在本次手势上，
            // 直至新线条能独立参赛；误点、半笔退后台或取消都保留原稿。
            const draft = [[x,y]]
            if (!shape()) useSketch(draft)
            drag = (a, b) => {
                const prev = draft[draft.length - 1]
                if (draft.length >= 600 || Math.hypot(a - prev[0], b - prev[1]) <= 3) return
                draft.push([clamp(a, 21, 339), clamp(b, 114, 426)])
                if ((draft !== S.pts || !fx.awake) && shape(draft)) {
                    if (draft !== S.pts) useSketch(draft)
                    setFx('awake'); sfx('good')
                }
            }
            drag.draft = draft
        })
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i]
            line(...a,...b,'#59758a',5.7+(i%3)*.4)
            line(a[0]+.4,a[1]-.7,b[0]+.4,b[1]-.7,'#304957',2.8)
        }
        if (points.length) { dot(...points[0], 5, '#ef8e86'); dot(...points[points.length - 1], 5, '#79ccca') }
        if (m) {
            // 它活了：眼睛眨、足点发光、名字牌
            let cx = m.l + m.w / 2, ey = m.u + m.h * .3
            let aw = motionProgress(anim('awake', 900)), pop = aw < 1 ? 1 + .7 * Math.sin(aw * Math.PI) : 1 // 睁眼瞬间放大回落
            if (Math.sin(T * 2.6) > .96) line(cx - 7 * pop, ey, cx + 7 * pop, ey, dark, 3)
            else { dot(cx, ey, 8 * pop, ink); dot(cx + 2.6 * pop, ey, 3.8 * pop, dark) }
            c.globalAlpha = .55; dot(cx - m.w * .28, ey + 13, 5, '#ff9d9d'); dot(cx + m.w * .28, ey + 13, 5, '#ff9d9d'); c.globalAlpha = 1
            m.contacts.forEach(([x,y], index) => {
                c.globalAlpha = .6 + .4 * Math.sin(T * 5 + index)
                dot(x, y, 5.5, '#e07b39')
            })
            c.globalAlpha = 1
            const [tx, ty] = S.pts[S.pts.length - 1], down = m.tail === 'dive'
            const dir = down ? 1 : -1, color = down ? '#b63e20' : '#14705e'
            const ax = clamp(tx + (tx > 314 ? -15 : 15), 34, 326), ay = clamp(ty, 159, 406)
            line(ax, ay - dir * 8, ax, ay + dir * 4, color, 3)
            poly([ax - 7, ay + dir, ax + 7, ay + dir, ax, ay + dir * 10], color)
            box(28, 122, 138, 24, shade, 12)
            label('它叫「' + petName(m) + '」', 97, 134, 12.5, accent, 'center', 130, true)
        }
        if(S.bestPending){
            btn('独立纪录待同步 · 点此重试',151,()=>{saveBest(true);toast(S.bestPending?'独立纪录仍未写入，请保留本机进度':'独立纪录已保存')},28,304,false,32)
        }
        let bb = loadBest()
        if (bb.length) label('标准最佳 ' + bb.map(v => v ? v.toFixed(2) + 's' : '-').join(' / '), 334, 134, 11, '#8a6d3b', 'right', 150, true)
        // 胜负结算横幅（赛后回到画布时播放）
        let sp = anim('settle', 2300)
        if (sp < 1 && fx.resultText && !drag) {
            c.save(); c.translate(180, 196); let sc = easeBack(motionProgress(Math.min(1, sp * 2.6))); c.scale(sc, sc); c.globalAlpha = reducedMotion ? 1 : sp > .8 ? 1 - (sp - .8) / .2 : 1
            box(-118, -30, 236, 60, fx.won ? '#ffd166' : shade, 16)
            label(fx.won ? '🏆 胜 出 ！' : '就差一点…', 0, -8, 24, fx.won ? dark : ink, 'center', 220, true)
            label(fx.won ? lanes[Math.max(0, S.stage - 1)] + '拿下！' : '幽灵选手先冲线了', 0, 16, 13, fx.won ? '#5d3820' : dim, 'center', 220, true)
            c.restore(); c.globalAlpha = 1
        }
        // 三仪表盘实时读数
        fx.gauge = fx.gauge || [0, 0, 0]
        let target = m ? [racePace(m, S.stage) / 100, (m.leap - 180) / 130, m.balance] : [0, 0, 0]
        target.forEach((v, i) => fx.gauge[i] += (v - fx.gauge[i]) * (reducedMotion ? 1 : .22))
        gauge(72, 462, fx.gauge[0], '本段配速' + (m ? ' ' + Math.round(racePace(m, S.stage)) : ''), '#ef8e86')
        gauge(180, 462, fx.gauge[1], '跳跃' + (m ? ' ' + Math.round(m.leap) : ''), accent)
        gauge(288, 462, fx.gauge[2], '平衡' + (m ? ' ' + Math.round(m.balance * 100) + '%' : ''), '#79ccca')
        btn(S.retry ? '再战一次' : '起跑！', 500, start, 18, 158, !!m)
        btn('擦掉重画', 500, askRedraw, 184, 158)
        btn('逐点画笔',383,openPen,222,110,false,40)
        const raceNote = S.retry && S.lastRace && !S.lastRace.won
            ? (S.lastRace.collisions ? '撞栏 ' + S.lastRace.collisions + ' 次 · 跟着起跳提示再试' :
                '无碰撞，落后 ' + S.lastRace.left + ' 米 · ' + ['试试宽身提速','试试多足点','可用集星冲刺'][S.stage])
            : '';
        const trick = m && (m.tail === 'dive' ? '下压收笔 · 过栏后俯冲提速' : '平收或上挑 · 滑翔抬高接星')
        const drawing = !m && points.length ? sketchHint(points) : ''
        if (Number.isInteger(S.lastRace?.stage) && !drawing) {
            const r = S.lastRace;
            box(18,550,324,30,'#263147',8)
            const result = r.won ? '胜出' : '差 ' + r.left + ' 米';
            label(lanes[r.stage]+' · '+result+' · 撞栏 '+r.collisions+' 次',29,565,13,ink,'left',185,true)
            label('查看上段回执 ›',330,565,13,accent,'right',116,true)
            hit(18,548,324,35,()=>{fx.raceReview=true;bursts=[];floats=[]},'查看上段回执')
        } else label(drawing || raceNote || (anim('settle', 6000) < 1 && fx.resultText ? fx.resultText : trick || drawComment(m)), 180, 565, 13.5, accent, 'center', 334)
        label(S.rival?'好友挑战 · 对手配速 '+Math.round(rivalSpeed())+' 米/秒':S.rally?'已获 '+(S.totalStars||0)+' 星 · 目标十星，三颗触发冲刺':trackTips[S.stage] + ' · 空中可二段跳', 180, 586, 12, dim)
        btn('试跑对照',596,practiceOpen,18,146,false,43);
        btn('分享怪兽挑战好友',596,sharePet,178,164,false,43);
        return
    }
    // 动态刻度不逐帧刷文字区，只保留与画面相同的起跳提示和按需赛况。
    accessibleCapture=false
    // —— 竞速：视差背景 / 观众席 / 路障 / 终点彩带 ——
    // 旧档在赛道中恢复时保留原来的配速和跳力，只补算收笔。
    if (!S.m.tail) S.m.tail = tailMove(S.pts, Math.max(S.m.w, S.m.h))
    let cam = S.x - 82, st = S.stage
    // 赛道视口开始
    c.save();c.beginPath();c.rect(0,104,360,300);c.clip()
    trackPaint(st,cam)
    // 观众席小人欢呼
    let ghost = S.time * rivalSpeed(), ahead = S.x >= ghost, nearEnd = 1020 - S.x < 150
    box(0,302,360,29,st===2?'#545674':st===1?'#756c68':'#698978')
    c.globalAlpha=.43;
    for (let i = 0; i < 12; i++) {
        let hx = 13 + i * 31, bob = Math.sin(T * (ahead || nearEnd ? 9 : 4) + i * 1.4) * (ahead || nearEnd ? 3.4 : 1.4)
        dot(hx, 306 + bob, 5.4, ['#f6cfa5', '#e8b48c', '#c98a5e', '#f9dcbc'][i % 4])
        box(hx - 5, 311 + bob, 10, 12, ['#ef8e86', '#79ccca', '#f9d262', '#a8b8ff'][i % 4], 4)
        if (nearEnd || (ahead && i%4===0)) { line(hx - 5, 313 + bob, hx - 10, 300 + bob, ink, 2.4); line(hx + 5, 313 + bob, hx + 10, 300 + bob, ink, 2.4) }
    }
    c.globalAlpha=1;
    // 地面
    let groundCols = [['#709678','#4f755c'],['#d9bc8f','#a48769'],['#9ca6b9','#636b89']][st]
    c.beginPath(); c.moveTo(-4, 404)
    for (let i = 0; i <= 360; i += 6) c.lineTo(i, ground(cam + i))
    c.lineTo(364, 404); c.closePath()
    let gg = c.createLinearGradient(0, 306, 0, 404); gg.addColorStop(0, groundCols[0]); gg.addColorStop(1, groundCols[1])
    c.fillStyle = gg; c.fill()
    for (let i = 0; i < 26; i++) { // 地面纹理随世界滚动
        let wx2 = Math.floor(cam / 46) * 46 + i * 46, sx = wx2 - cam
        line(sx, ground(wx2) + 16 + (wx2 % 3) * 9, sx + 20, ground(wx2) + 16 + (wx2 % 3) * 9, 'rgba(0,0,0,.16)', 3.4)
    }
    c.beginPath();c.moveTo(0,ground(cam)+2)
    for(let x=6;x<=360;x+=6)c.lineTo(x,ground(cam+x)+2);
    c.strokeStyle=['#e0d99f','#f7ddab','#d5e0ef'][st];c.lineWidth=3;c.stroke()
    // 路障：红白条纹栏架 + 警示旗，临近时脉冲提醒
    for (let i = 0; i < 5; i++) {
        let p = hurdle(i), h = fence(i), sx = p - cam
        if (sx < -30 || sx > 390) continue
        if (i < S.passed) continue
        let gy = ground(p), near = p - S.x > 0 && p - S.x < 72 && !S.h
        if (windGate(i) && sx >= 26 && sx <= 334) {
            const y = gy - h - 95 + Math.sin(T * 3) * 2
            box(sx - 25, y - 10, 50, 21, '#0b474d', 10)
            label('顺风', sx, y, 13, '#a8fff0', 'center', 39, true)
            for (let j = 0; j < 3; j++) {
                const x = sx - 13 + j * 10 + Math.sin(T * 7) * 3
                line(x, y + 14, x + 5, y + 18, '#0b474d', 2.8)
                line(x, y + 22, x + 5, y + 18, '#0b474d', 2.8)
            }
        }
        c.globalAlpha = .25; box(sx - 13, gy - 3, 26, 6, '#000', 3); c.globalAlpha = 1
        line(sx - 9, gy, sx - 9, gy - h - 12, '#8a5a33', 4); line(sx + 9, gy, sx + 9, gy - h - 12, '#8a5a33', 4)
        for (let s2 = 0; s2 < 3; s2++) box(sx - 14 + s2 * 9.5, gy - h - 21, 9.5, 10, s2 % 2 ? ink : '#fb7365', 2)
        poly([sx + 9, gy - h - 21, sx + 25, gy - h - 16 + Math.sin(T * 8 + i) * 2, sx + 9, gy - h - 11], '#fb7365')
        dot(sx, gy - h - 57, 11.5, '#714221')
        label('★', sx, gy - h - 57, 18, '#ffe273', 'center', 22, true)
        if (near) {
            const color = jumpCue().kind === 'jump' ? '#06574f' : '#98372b'
            box(sx + 14, gy - h - 47, 24, 22, color, 11)
            label(color === '#06574f' ? '跳' : '!', sx + 26, gy - h - 36, 14, ink, 'center', 23, true)
        }
    }
    // 终点：格纹彩带 + 双旗
    let fxX = 1020 - cam
    if (fxX > -60 && fxX < 420) {
        line(fxX, 196, fxX, ground(1020), ink, 4)
        for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) box(fxX + q * 9, 196 + r * 9 + Math.sin(T * 6 + q) * 1.6, 9, 9, (r + q) % 2 ? ink : dark)
        poly([fxX, 238, fxX + 34, 246 + Math.sin(T * 7) * 3, fxX, 256], '#ef8e86')
        label('终点', fxX + 18, 186, 13, ink, 'center', 60, true)
    }
    // 幽灵选手
    let gx = ghost - cam, gy2 = ground(ghost) - 16 + Math.sin(T * 5) * 3
    if(S.rival&&gx>-40&&gx<400){
          const p=S.rival.pts,m=shape(p)
          c.save();c.translate(gx,gy2+8);c.globalAlpha=.84
          const k=45/Math.max(m.w,m.h)
          c.beginPath();for(let [x,y] of p)c.lineTo((x-m.l-m.w/2)*k,(y-m.u-m.h)*k)
          c.strokeStyle='#ae59d7';c.lineWidth=4;c.stroke();dot(5,-14,5,ink);dot(6,-14,2,dark);c.restore()
          label('好友',gx,gy2-49,12,dark)
    }else if (gx > -40 && gx < 400) {
        c.globalAlpha = .82
        dot(gx, gy2 - 6, 14, '#dfe9f5'); box(gx - 14, gy2 - 6, 28, 16, '#dfe9f5')
        for (let i = 0; i < 4; i++) dot(gx - 10 + i * 7, gy2 + 11 + Math.sin(T * 9 + i * 1.6) * 2.4, 4, '#dfe9f5')
        dot(gx + 5, gy2 - 8, 3.4, dark); dot(gx - 4, gy2 - 8, 3.4, dark)
        c.globalAlpha = 1
        if (Math.abs(gx - 82) > 72) {
            box(gx - 18, gy2 - 41, 36, 18, dark, 9)
            label('幽灵', gx, gy2 - 32, 12, ink, 'center', 34, true)
        }
    }
    // 落地检测 → 尘土 + 压扁动画；跑动尘土
    if (fx.prevH > 6 && S.h === 0) { setFx('land'); burst(82, ground(S.x) - 2, st === 2 ? '#c7cfda' : '#d9c9a3', 8) }
    fx.prevH = S.h
    let py = ground(S.x) - S.h
    c.globalAlpha = .3 - Math.min(.2, S.h / 700); box(82 - 24 + S.h / 14, ground(S.x) - 4, 48 - S.h / 7, 8, '#000', 4); c.globalAlpha = 1
    if (!S.h && !S.slow) for (let i = 0; i < 4; i++) {
        let ph = (S.x / 26 + i * .25) % 1
        c.globalAlpha = .34 * (1 - ph); dot(58 - ph * 34, ground(S.x) - 3 - ph * 13, 3 + ph * 6, st === 2 ? '#c7cfda' : '#e6d7ae'); c.globalAlpha = 1
    }
    if (ahead && S.x > 60) for (let i = 0; i < 4; i++) line(30 - (T * 160 + i * 37) % 26, py - 44 + i * 15, 52 - (T * 160 + i * 37) % 26, py - 44 + i * 15, 'rgba(255,255,255,.65)', 3)
    if (S.glide || S.dive) {
        for (let i = 0; i < 3; i++) {
            const tx = 53 - (T * 94 + i * 8) % 22, ty = py - 7 - i * 7
            line(tx, ty, tx - 20, ty - (S.dive && S.h ? 14 : 0), S.dive ? '#ff9164' : '#79e9df', 3)
        }
    }
    if (S.windGuard) {
        c.lineWidth = 3
        c.strokeStyle = '#86fff2'
        c.beginPath(); c.arc(82, py - 24, 38 + 2 * Math.sin(T * 6), -.42 * Math.PI, .42 * Math.PI); c.stroke()
    }
    if (S.windDash) for (let i = 0; i < 5; i++)
        line(2, py - 10 * i, 50 - (T * 210 + i * 13) % 22, py - 10 * i, '#68ecde', 3)
    pet(82, py + (S.h || reducedMotion ? 0 : Math.abs(Math.sin(S.x / 6)) * -3), 1, S.slow ? '#ff7463' : accent)
    if (py > 182 && hurdle(S.passed) - S.x > 65) {
        box(30, py - 75, 104, 18, 'rgba(0,0,0,.62)', 9)
        label('「' + petName(S.m) + '」', 82, py - 66, 11.5, ink, 'center', 100, true)
    }
    if (anim('go', 900) < 1) label('跑！', 180, 190, 40 + easeBack(motionProgress(anim('go', 900))) * 14, accent, 'center', 200, true)
    if (anim('bonk', 700) < 1) {
        box(26, py - 110, 112, 27, dark, 13)
        label(fx.blocked ? '护盾挡下后退' : '撞栏减速', 82, py - 97, 14, fx.blocked ? '#86fff2' : '#ff9989', 'center', 110, true)
    }
    // 进度条：不靠颜色猜谁领先
    c.restore()
    // 不靠颜色猜谁领先：标注双轨，开局重叠时两方进度仍可见。
    const progress = (v,y,col) => {
        bar(99,y,238,5,v/1020,col);
        dot(99 + clamp(v/1020,0,1)*238,y+2.5,4,col)
    }
    label('你的怪兽',22,416,12,accent,'left',76,true)
    label('对手',22,431,12,'#d6dbea','left',65,true)
    progress(S.x,414,accent);progress(ghost,429,'#b3bad4')
    for(let i=0;i<3;i++)line(336+i*3,410,336+i*3,435,'#8f9bb4',1.2)
    label(S.time.toFixed(1) + ' 秒', 52, 452, 13, dim, 'center', 90, true)
    label(Math.floor(S.x) + ' / 1020 米', 308, 452, 13, dim, 'center', 110, true)
    label('★ ' + (S.stars || 0) + '/5  ' + (S.rush ? '冲刺中' : '空中 × ' + (S.double || 0)), 180, 451, 12, accent)
    const distance = Math.round(Math.abs(S.x - ghost))
    const lead = distance ? (ahead ? '领先 ' : '落后 ') + distance + ' 米' : '并驾齐驱'
    const message = S.windWindow ? (S.windGuard ? '已有护盾 · 借风冲刺不消耗盾' : '点右侧抢速度，不点留盾挡下次后退')
        : S.windDash ? '顺风加速！' : S.slow ? (fx.blocked ? '护盾破碎 · 没有后退' : '撞栏减速 · 看准再跳')
        : S.windGuard ? '护盾就绪 · 撞栏不后退' : windGate(S.passed) ? '越过顺风栏 · 可冲刺或留盾'
        : nearEnd ? '最后冲线！' : '集齐 3 星自动冲刺'
    label(S.windWindow ? message : lead + ' · ' + message, 180, 472, 14,
        S.windWindow || S.windGuard || S.windDash ? '#86fff2' : accent, 'center', 338, true)

    function jump() {
        if (S.h === 0) {
            S.vy = S.m.leap;
            S.h = .1
            burst(82, ground(S.x), '#e6d7ae', 5)
        } else if (S.double > 0 && S.h > 8 && S.h < 66 && !S.glide && !S.dive) {
            S.vy = S.m.leap * .72
            S.double--
        }
    }
    hit(0, 58, 360, 444, jump)
    btn('跳 跃', 506, jump, 18, 202, true, 64)
    const offered = S.windWindow > 0
    box(229, 506, 113, 64, offered ? '#86fff2' : shade, 14)
    label(offered ? '借风冲刺' : S.windDash ? '冲刺中' : S.windGuard ? '护盾 × 1' : '顺风',
        285, 529, 16, offered ? dark : ink, 'center', 105, true)
    if (offered) {
        bar(240, 548, 91, 8, S.windWindow / windDuration, '#075653')
        hit(229, 506, 113, 64, catchWind,'借风冲刺')
    } else {
        const note = S.windDash ? '速度 +22' : S.windGuard ? '自动挡后退' :
            S.passed < 4 ? '第 ' + (S.passed < 2 ? 2 : 4) + ' 栏可得' : '本段已过'
        label(note, 285, 552, 12, dim, 'center', 106)
    }
    const trick = S.m.tail === 'dive' ? '俯冲提速' : '滑翔抬高'
    const ready = tailReady()
    const hint = S.dive || S.glide ? '发动中' : !S.double ? '次数用完' :
        S.slow ? '减速中' : ready ? '与二段跳共用 × ' + S.double : '起跳后可用 × ' + S.double
    box(18, 579, 324, 45, ready ? (S.m.tail === 'dive' ? '#ffad84' : '#79e9df') : shade, 14)
    label(trick + ' · ' + hint, 180, 601, 14, ready ? dark : dim, 'center', 308, true)
    if (ready) hit(18, 579, 324, 45, useTail,trick)
    // 路障临近时按钮上方弹跳箭头提示起跳时机
    accessibleCapture=true
    const cue = jumpCue().kind;
    if (cue === 'jump') label('⬆ 现在跳！', 180, 493, 14, '#ffbf79', 'center', 170, true);
    if (cue === 'wait') label('准备，等栏杆再近一点', 180, 493, 12, ink, 'center', 200, true);
    if (cue === 'late') label('距离太近 · 留意下一栏', 180, 493, 12, dim, 'center', 200);
    if(cue==='none')label(S.h?'正在空中':'跑向下一栏',180,493,12,dim,'center',200)
    btn('读赛况',63,()=>toast('已过 '+S.passed+'/5 栏 · '+Math.floor(S.x)+'/1020 米 · '+S.time.toFixed(1)+' 秒 · '+lead+' · 空中技巧 '+S.double+' · '+(S.windGuard?'有护盾':'无护盾')+(S.windWindow?' · 可借风冲刺，不点留盾':'')),236,101,false,33)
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
const genre='一笔成形·物理竞速'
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
