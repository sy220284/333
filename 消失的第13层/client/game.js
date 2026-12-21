const title = "消失的第13层"
const accent = '#f8a483',
    intro = '请记住十二楼的样子——每一件陈设。\n下一次开门，别相信自己的记忆。',
    help = '这栋楼没有第十三层，可电梯总在十二楼停下。每局底片不同，按本局原图记方向、形状和数量。第 5、9 站切换到海底馆和观星台，会先给你看原图。双重异常每馆从两处醒目变化逐渐转向两处细节，须都点中。普通和每日每站至多有一处改变，也可能一切如常——第一站同样如此，如常的概率每站浮动。点中异常物件，或确认一切如常。\n误判或超时会吹熄一格灯油；判断满 12 站之前灯油耗尽，你就会成为房间里的一件陈设。错过的物件更容易回来找你。\n越往深处时间越紧：第 5–8 站限时 20 秒，第 9–12 站限时 12 秒，双重异常各加 6 秒；回看原图也计时。总额度前期 2 次，中期收紧至 1 次（含已用），后期关闭。每 3 连对有奖励。每日挑战按日期种子固定 12 站，全员同题，成绩单独记录。传说碎片每推进两站解锁一片；回标题页的图册可重读。错位展厅使用第二套馆内布局，每日挑战两套交替。交接巡馆每站会先给一张批准单：把批准的变化记进新底片，只查未经批准的变化。已签收的陈设会保留到下一站，每四站换馆重新记忆。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { S.card={title:t,lines} } catch (e) {} }
// 可视化辅助安全包装（外壳 sync 前后都不崩）：动画只走 fx，不改规则状态
const vFx = k => { try { if (typeof setFx === 'function') setFx(k) } catch (e) {} },
    vAnim = (k, d) => { try { return typeof anim === 'function' ? anim(k, d || 600) : 1 } catch (e) { return 1 } },
    vEase = p => { try { return typeof easeOut === 'function' ? easeOut(p) : 1 - Math.pow(1 - p, 3) } catch (e) { return 1 - Math.pow(1 - p, 3) } },
    vBack = p => { try { return typeof easeBack === 'function' ? easeBack(p) : 1 } catch (e) { return 1 } },
    vBurst = (x, y, col, n) => { try { if (typeof burst === 'function') burst(x, y, col, n || 16) } catch (e) {} },
    vBar = (x, y, w, h, f, col) => { try { if (typeof bar === 'function') return bar(x, y, w, h, f, col) } catch (e) {} box(x, y, w, h, 'rgba(0,0,0,.4)', h / 2); if (f > 0) box(x, y, Math.max(h, w * Math.min(1, f)), h, col, h / 2) }
function ring(x, y, r, col, w, a) {
    c.save(); c.globalAlpha = a === undefined ? 1 : a
    c.beginPath(); c.arc(x, y, Math.max(1, r), 0, Math.PI * 2)
    c.strokeStyle = col; c.lineWidth = w || 3; c.stroke(); c.restore()
}
function flame(x, y, s, lit, seed) { // 灯油火苗：摇曳的泪滴形火焰 + 光晕；熄灭只剩青烟
    if (!lit) {
        c.save(); c.globalAlpha = .45; c.strokeStyle = dim; c.lineWidth = 1.6; c.beginPath()
        c.moveTo(x, y); c.bezierCurveTo(x - 3, y - 6 * s, x + 4, y - 9 * s, x + Math.sin(T * 2 + seed) * 3, y - 15 * s); c.stroke(); c.restore()
        dot(x, y, 1.8, '#55506b'); return
    }
    const f = 1 + Math.sin(T * 13 + seed * 2.4) * .16 + Math.sin(T * 29 + seed) * .07,
        sway = Math.sin(T * 7 + seed * 1.9) * 2.2 * s
    let g = c.createRadialGradient(x, y - 6 * s, 1, x, y - 6 * s, 20 * s)
    g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,140,60,0)')
    dot(x, y - 6 * s, 20 * s, g)
    poly([x - 5 * s, y, x + sway, y - 17 * s * f, x + 5 * s, y, x, y + 2.5 * s], '#ff9a3c')
    poly([x - 2.8 * s, y, x + sway * .7, y - 11 * s * f, x + 2.8 * s, y, x, y + 1.6 * s], '#ffd166')
    dot(x, y - 2 * s, 1.7 * s, '#fff6d8')
}
// 每站氛围文本（随站数推进，恐怖递增）
const mood = [
    '电梯停在十二楼，门外安静得不像话。',
    '走廊的灯闪了一下，像有人眨眼。',
    '墙里传来水管声，节奏像心跳。',
    '空气里有旧木头和雨水的味道。',
    '电梯开始加速，数字跳得比心跳快。',
    '你数了三遍陈设，每一遍都更紧张。',
    '舷窗外，深海传来第二声电梯铃。',
    '最后一道水密门，通往星空。',
    '限时更短了。十三层在催你犯错。',
    '灯油的火苗，朝门的方向倾斜。',
    '你听见门后有呼吸声——和你的重叠。',
    '最后一站。门后的人，也在等你判断。'
]
// 楼层传说碎片：每推进两站解锁一片
const legend = [
    '传说碎片 1/6：图纸上，十二层与十四层之间有一道夹层。',
    '传说碎片 2/6：夹层里住着守夜人，他只数灯油，不数人。',
    '传说碎片 3/6：房间会模仿住户的记忆，模仿得越像越危险。',
    '传说碎片 4/6：第十三层不吃人，它吃“确信”。',
    '传说碎片 5/6：离开的方法，是在它模仿成功前指出破绽。',
    '传说碎片 6/6：灯油烧完的人，会成为下一站的一件陈设。'
]
let keepDaily = null, // 每日成绩跨 reset 保留（外壳 reset 只保留 clears/album/record）
    clockLive = false
const objects = ['挂钟', '盆栽', '门牌', '灯罩', '画框', '行李箱', '地毯', '窗户'],
    classicPlaces = [
        [61, 140, 38, 38],
        [55, 342, 42, 59],
        [184, 202, 30, 31],
        [182, 113, 38, 34],
        [289, 250, 43, 40],
        [272, 369, 51, 52],
        [162, 449, 99, 33],
        [286, 140, 42, 47]
    ]

// 第二套取景不是翻图：移门、调换展架位置，再将大物件按新的展位等比缩放。
const alternateSites=[
    [[292,253,.92],[289,405,.88],[99,222,1],[154,111,1],[203,320,1],[78,395,.81],[185,451,.64],[284,135,.95]],
    [[284,242,.94],[66,370,.90],[183,142,1],[291,111,.83],[63,252,.84],[282,371,.94],[179,448,.80],[68,138,.88]],
    [[283,228,.92],[265,366,.88],[84,197,.92],[182,146,1],[186,269,.9],[76,372,.9],[183,447,.82],[281,128,.94]]
]
const alternatePlaces=alternateSites.map(gallery=>gallery.map(([x,y,scale],i)=>[
    x,y,classicPlaces[i][2]*scale,classicPlaces[i][3]*scale
]))
let places=classicPlaces
function exhibitPositions(){
    return S.arrangement===1?alternatePlaces[S.gallery||0]:classicPlaces
}
function exhibitAt(id,paint){
    if(S.arrangement!==1){paint();return}
    const [x,y,k]=alternateSites[S.gallery||0][id], [px,py]=classicPlaces[id]
    c.save();c.translate(x,y);c.scale(k,k);c.translate(-px,-py)
    paint()
    c.restore()
}
const loreKey='floor-legend-fragments'
function loreCount(){
    return Math.min(6,Math.max(0,Number(wx.getStorageSync?.(loreKey))||0))
}
function saveLore(){
    const n=Math.min(6,Math.floor(S.i/2))
    if(n>loreCount())wx.setStorageSync?.(loreKey,n)
}
function loreAlbum(){
    const n=loreCount()
    heading('第13层 · 传说图册',85)
    label('已拾到 '+n+'/6 · 每过两站解锁一片',180,120,14,accent)
    legend.forEach((text,i)=>{
        const y=150+i*63
        box(18,y,324,55,'#28263b',6)
        label('0'+(i+1),43,y+28,14,accent,'center',37,true)
        if(i<n)wrap(text.split('：')[1],238,14).forEach((line,j)=>label(line,70,y+20+j*18,14,ink,'left',245))
        else label('未拾到 · 完成第 '+((i+1)*2)+' 站',70,y+28,14,dim,'left',246)
    })
    btn('返回标题页',553,()=>{delete S.loreOpen;S.active=false;S.paused=false},18,324,true)
}


function exhibitHits(f, verb) {
    places.forEach(([x, y, w, h], i) => {
        // 摆锤摆到面盘下方，整个挂钟都能响应触摸。
        const bottom = !S.gallery && i === 0 ? 30*(S.arrangement===1?alternateSites[0][0][2]:1) : 0
        hit(x - w, y - h, w * 2, h * 2 + bottom, () => f(i),
            verb ? verb+' '+exhibits[S.gallery||0][i]+' · '+visibleFacet(i,S.view?-1:S.bad,S.twin&&!S.view?S.second:-1) : '')
    })
}

function oldDaily() {
    try { return S.dailyBest || null } catch (e) { return null }
}

function fresh() {
    return {
        i: 0,
        hp: 3,
        baseMasks: negatives(rnd),
        bad: -1,
        peek: 2,
        peekUsed: 0,
        miss: [],
        view: true,
        started: false,
        streak: 0,
        bestStreak: 0,
        correct: 0,
        bonus: 0,
        deadline: 0,
        dailyBest: keepDaily || oldDaily(),
        last: '记住八件陈设的位置与颜色'
    }
}

// 完整重置开局（保留收藏/每日成绩），供模式入口用，避免沿用上一局残局
function startMode(patch) {
    delete fx.studyIndex
    S = {
        ...fresh(),
        history: [],
        clears: S.clears || 0,
        album: S.album || [],
        record: S.record || [],
        ...patch
    }
    S.active = true
    save()
}

// 每日挑战：以东八区日期为种子，固定生成 12 站序列（与答题表现无关，全员同题）
function todayInfo() {
    let z = Math.floor((Date.now() + 8 * 3600000) / 86400000) + 719468,
        era = Math.floor(z / 146097),
        doe = z - era * 146097,
        yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365),
        y = yoe + era * 400,
        doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)),
        mp = Math.floor((5 * doy + 2) / 153),
        d = doy - Math.floor((153 * mp + 2) / 5) + 1,
        m = mp < 10 ? mp + 3 : mp - 9
    if (m <= 2) y++
    return { key: y + '-' + m + '-' + d, label: m + '/' + d }
}

function dailyRandom(ds) {
    let seed = 0
    for (let ch of ds) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
    return () => { // mulberry32
        seed = (seed + 0x6D2B79F5) >>> 0
        let t = seed
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function dailySeq(ds) {
    const rng = dailyRandom(ds)
    let seq = [], old = -9
    for (let s = 0; s < 12; s++) {
        let nw = 2 + Math.floor(rng() * 3), // 如常权重浮动 2–4
            opts = [...Array(nw).fill(-1), 0, 1, 2, 3, 4, 5, 6, 7],
            v
        do { v = opts[Math.floor(rng() * opts.length)] } while (old >= 0 && v === old)
        seq.push(v)
        old = v
    }
    return seq
}

function art() {
    c.save();
    c.translate(60, 28);
    c.scale(.66, .45);
    room(-1);
    c.restore()
    // 首页电梯门缝光与楼层牌（叠在房间小图上）
    box(168, 18, 24, 30, 'rgba(10,10,18,.85)', 5)
    label(Math.sin(T * 2.6) > .93 ? '13' : '12', 180, 34, 17, '#ff8a7a', 'center', 40, true)
}

const exhibits=[
    objects,
    ['舷窗','珊瑚','水压表','潜水灯','鱼群','宝箱','贝壳','水母'],
    ['月亮','观测镜','星轨','北斗','流星','手稿','台阶','行星']
]
// 本局原图以 8 位掩码记录。每馆随机翻转 2/3/4 处，旧存档没有底片时沿用原版。
function negatives(draw) {
    return [0,1,2].map(g => {
        const pool = objects.map((_, i) => i).filter(i => g !== 0 || i !== 2) // 十二楼原图门牌永远是 12
        let mask = 0
        for (let i=0; i<g+2; i++) mask |= 1 << pool.splice(draw(pool.length), 1)[0]
        return mask
    })
}

function inverted(g, id) {
    return !!(S.baseMasks?.[g] & (1 << id))
}

const details = [
    ['房间如常','挂钟横针','盆栽主枝','门牌','灯罩','画中雪峰','行李箱','地毯圆点','窗外月亮'],
    ['深海静悄悄','舷窗横梁','珊瑚末梢','水压指针','潜水灯','鱼群朝向','宝箱锁扣','贝壳','水母触须'],
    ['星空没有变化','月亮缺口','镜筒右端','星轨亮星','北斗星点','流星尾迹','手稿文字','台阶','行星环']
]
const facets = [
    [['向右','向左'],['三枝','两枝'],['12','13'],['橙色素面','青色横纹'],['偏左','偏右'],['青色无菱纹','金色菱纹'],['五个','四个'],['右窗','左窗']],
    [['横向','竖向'],['红圆点','蓝菱形'],['向右','向左'],['圆形黄灯','菱形红灯'],['向右','向左'],['居中','偏右'],['五枚','四枚'],['五条','三条']],
    [['向右','向左'],['朝上','朝下'],['右侧','左侧'],['七颗','六颗'],['右上','左上'],['四行','六行'],['四级','三级'],['右上倾','右下倾']]
]
function clueText(g, id) {
    if (id < 0) return details[g][0]
    const pair = facets[g][id], before = inverted(g, id) ? 1 : 0
    return details[g][id + 1] + ' · ' + pair[before] + ' → ' + pair[1-before]
}

// 描述与 drawPlate 使用相同的二值外观，仅读当前取景；不生成差异/答案提示。
// 八件展品顺序固定，改变后不重排或标注；原图只能在原图层读取。
function visibleFacet(id, b, other) {
    const g=S.gallery||0, shown=inverted(g,id)!==(b===id||other===id)
    return details[g][id+1]+' · '+facets[g][id][shown?1:0]
}
function keyboardScreen() {
    return 'floor:'+S.i+':'+(S.loreOpen?'lore':S.patrol&&S.permit&&!S.permit.accepted?'permit':
        S.review?(S.review.baseline?'review-original':'review-scene'):doorLeft()?'lift':
        S.bad===-2?'verdict':S.view?'original':'scene')
}
function keyboardHeading() {
    if(S.loreOpen)return '第13层 · 传说图册'
    if(S.patrol&&S.permit&&!S.permit.accepted)return '第 '+(S.i+1)+' 站 · 交接单'
    if(S.review)return '第 '+S.i+' 站 · 复盘'+(S.review.baseline?'原图':'现场')
    if(doorLeft())return '电梯运行中 · 等门打开再观察'
    if(S.bad===-2)return '第 '+S.i+' 站 · 核验'
    return ['十二楼','海底馆','观星台'][S.gallery||0]+' · '+(S.view?'记忆底片':'第 '+(S.i+1)+' 站现场')
}
function readPatrolClock() {
    const left=S.deadline?Math.ceil(Math.max(0,clockLive?S.deadline-Date.now()-doorLeft():S.clockLeft||0)/1000):0
    toast('灯油 '+S.hp+'/3 · '+(S.deadline?'剩余 '+left+' 秒':'本站不计时')+' · 回看 '+peekLeft()+' 次')
}

// 每馆四站：轮廓对 → 两次一大一小 → 细节对。相邻站不重复，避免背同一个位置。
const boldTargets = [[2,3,5,7], [0,1,3,4], [0,1,2,7]]
function nextPair() {
    const step = S.i % 4, bold = boldTargets[S.gallery || 0]
    const pool = objects.map((_, i) => i).filter(i => !step || (i !== S.bad && i !== S.second))
    const a = pick(pool.filter(i => bold.includes(i) === (step !== 3)))
    const b = pick(pool.filter(i => i !== a && bold.includes(i) === (step === 0)))
    S.bad = a
    S.second = b
}

// 同一座夜巡馆贯穿封面、观察现场与巡馆档案。美术只读状态，不制造题目。
const museumColors=[
    {wall:'#294239',deep:'#122720',wood:'#674837',brass:'#c6a16a',paper:'#eadfc5',glass:'#a6c9bd'},
    {wall:'#214750',deep:'#112d36',wood:'#675442',brass:'#c3ac76',paper:'#e6dfca',glass:'#a8d9d7'},
    {wall:'#263942',deep:'#12242e',wood:'#514c49',brass:'#bdaa7b',paper:'#e9e2c7',glass:'#adc8d6'}
]
function patrolReceipt(){
    const known=new Map()
    for(const text of S.history||[]){
        const m=/^第(\d+)站 (正确|误判|超时) · /.exec(text)
        if(m&&!known.has(+m[1]))known.set(+m[1],m[2]==='正确'?'ok':m[2]==='超时'?'timeout':'miss')
    }
    return Array.from({length:Math.min(12,Math.max(0,S.i||0))},(_,i)=>({station:i+1,result:known.get(i+1)||'unknown'}))
}
function entrancePanel(g,w,h,day){
    const p=museumColors[g]
    const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,p.wall);bg.addColorStop(1,p.deep)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    // Fixed receding walls: no scan lines, moving motes, blinking number or false anomaly.
    const cx=w*.50,top=13,doorW=73,base=h-11
    for(const side of [-1,1]){
        for(let i=0;i<3;i++){
            const x=cx+side*(48+i*31),dy=13+i*7
            line(x,dy,x,base,p.brass,1)
            line(x,dy,x+side*24,dy-9,p.brass,1)
        }
        poly([cx+side*47,base,cx+side*90,h,cx+side*w,h],p.deep)
    }
    box(cx-doorW/2-5,top,doorW+10,base-top,p.deep,2)
    box(cx-doorW/2,top+6,doorW,base-top-6,p.wood,1)
    box(cx-doorW/2+7,top+11,doorW-14,base-top-20,'rgba(0,0,0,.18)',1)
    line(cx,top+10,cx,base,p.brass,1)
    if(day){
        box(cx-5,top+6,10,base-top-6,'#f5e8be')
        poly([cx-5,base,cx+5,base,cx+46,h,cx-46,h],'rgba(246,231,188,.15)')
    }else line(cx-doorW/2+4,base,cx+doorW/2-4,base,p.brass,2)
    box(cx-16,top+22,32,23,p.paper,2)
    label('12',cx,top+34,16,p.deep,'center',30,true)
    for(const side of [-1,1]){
        const x=cx+side*91
        box(x-10,40,20,30,p.deep,2);box(x-7,44,14,20,day?'#e9dcc0':'#c9ad6b',1)
        line(x-14,72,x+14,72,p.brass,2)
    }
}
function paintGameArt(part,{x,y,w,h}){
    if(part!=='home'&&part!=='result')return
    c.save();c.translate(x,y);c.scale(w/360,h/190)
    c.fillStyle='#101e1c';c.fillRect(0,0,360,190)
    if(part==='home'){
        entrancePanel(0,360,190,false)
        box(15,137,97,32,'#e7dcc3',2)
        label('夜 巡 馆',64,153,17,'#263d32','center',87,true)
        box(250,137,95,32,'#152c26',2)
        label('八件陈设',297,148,12,'#dbcda9','center',85)
        label('十二次开门',297,161,12,'#dbcda9','center',85)
    }else{
        const passed=!!S.hp,p=museumColors[S.gallery||0]
        c.save();c.beginPath();c.rect(0,0,124,190);c.clip();entrancePanel(S.gallery||0,124,190,passed);c.restore()
        box(127,9,221,172,p.paper,3)
        box(139,18,4,154,p.brass)
        label('巡馆档案',157,34,19,p.deep,'left',165,true)
        label(passed?'已归来':'未归来',331,34,13,passed?'#306151':'#8a4e41','right',58,true)
        line(156,49,332,49,'#b8ac8a',1)
        const stamps=patrolReceipt()
        for(let i=0;i<12;i++){
            const e=stamps[i],xx=160+(i%6)*29,yy=65+Math.floor(i/6)*33
            box(xx-10,yy-9,24,25,e?(e.result==='ok'?'#2d5b49':e.result==='unknown'?'#d1c6aa':'#9e6650'):'#ddd3b9',2)
            label(String(i+1).padStart(2,'0'),xx+2,yy+2,12,e&&e.result!=='unknown'?p.paper:p.deep,'center',23,true)
            if(e&&e.result==='ok')line(xx-4,yy+12,xx+8,yy+12,'#e4d7ad',1.5)
            else if(e&&e.result==='miss'){line(xx-3,yy+10,xx+7,yy+14,p.paper,1.5);line(xx+7,yy+10,xx-3,yy+14,p.paper,1.5)}
            else if(e&&e.result==='timeout')dot(xx+2,yy+12,2,p.paper)
        }
        label('评分',158,133,12,'#665d49','left',40)
        label(String(S.score??0),158,155,25,p.deep,'left',112,true)
        label('已巡 '+(S.i||0)+'/12',330,139,13,p.deep,'right',83)
        label('灯油 '+(S.hp||0)+'/3',330,159,13,p.deep,'right',83)
    }
    c.restore();return true
}

// 布景只依赖展馆，不看答案、站数或时钟。底片与现场共享透视与光照。
function backdrop(sea) {
    if (sea) {
        for (let j=0;j<2;j++) {
            const base=462+j*12
            for (let i=0;i<12;i++){
                const x=10+i*31, h=24+(i*37+j*61)%64
                poly([x-35,base,x,base-h,x+44,base],j?'#092638':'#104154')
            }
        }
        for (const x of [27,322]) for(let j=0;j<5;j++){
            const stem=x+j*3, dy=389-(j*19)%55
            c.beginPath();c.moveTo(stem,456)
            c.bezierCurveTo(stem-17,413,stem+8,dy+14,stem-8,dy)
            c.strokeStyle='#215365';c.lineWidth=4;c.stroke()
        }
        for (let j=0;j<9;j++) ring(112+(j*31)%30,369-26*j,j%3+2,'rgba(154,233,247,.25)',1)
    } else {
        // 天文台穹顶与赤道仪经纬圈；细线留在陈设下层。
        c.strokeStyle='rgba(167,187,241,.16)';c.lineWidth=1
        for(const r of [140,148,212]){
            c.beginPath();c.arc(180,257,r,0,Math.PI*2);c.stroke()
        }
        for(let i=0;i<24;i++) {
            const a=i*Math.PI/12
            line(180+140*Math.cos(a),257+140*Math.sin(a),180+148*Math.cos(a),257+148*Math.sin(a),'#656188',1)
        }
        for(const x of [111,249]){
            box(x-4,260,8,146,'#262644')
            box(x-8,256,16,7,'#484467',1)
        }
    }
}

function gallery(changed){
    const sea=S.gallery===1, p=museumColors[S.gallery||0], gold=p.paper, ice=p.glass, coral=sea?'#ce8d72':'#c79478'
    const grad=c.createLinearGradient(0,63,0,484)
    grad.addColorStop(0,p.wall)
    grad.addColorStop(1,p.deep)
    c.fillStyle=grad;c.fillRect(14,62,332,424)
    for(const xx of [24,336])line(xx,83,xx,475,p.brass,1)
    for(const yy of [84,475])line(24,yy,336,yy,p.brass,1)
    backdrop(sea)
    if(S.arrangement===1)for(const x of [112,245]){
        line(x,83,x,472,sea?'rgba(98,188,195,.26)':'rgba(168,135,207,.25)',4)
        for(const y of [192,325])line(x-67,y,x+67,y,sea?'#144455':'#414165',2)
    }
    if(sea){
        for(let i=0;i<6;i++)poly([44+i*61,62,74+i*61,62,14+i*50,292],'rgba(160,255,254,.055)')
        for(let i=0;i<16;i++)dot(28+i*20,472,14+i%3*2,'#163850')
        exhibitAt(0,()=>{
            dot(61,140,33,'#a88261');dot(61,140,27,'#17546a')
            ring(61,140,35,'#564451',2)
            for (let i=0;i<8;i++) dot(61+30*Math.cos(i*.7854),140+30*Math.sin(i*.7854),1.5,gold)
            poly([37,129,74,117,81,122,34,139],'rgba(195,246,255,.19)')
            if(changed(0))line(61,113,61,167,gold,5)
            else line(34,140,88,140,gold,5)
        })
        exhibitAt(1,()=>{
            for(let i=-2;i<=2;i++){
                let x=55+i*15,y=300+Math.abs(i)*11
                line(55,384,x,y,coral,6)
                if (changed(1)) poly([x,y-10,x+8,y,x,y+10,x-8,y],ice)
                else dot(x,y,7,coral)
            }
        })
        exhibitAt(2,()=>{
            dot(184,202,27,gold);dot(184,202,22,'#264259')
            for(let j=-3;j<=3;j++) {
                const a=j*Math.PI/7
                line(184+15*Math.sin(a),202-15*Math.cos(a),184+20*Math.sin(a),202-20*Math.cos(a),ice,1.6)
            }
            dot(184,211,4,gold)
            line(184,211,changed(2)?166:202,195,coral,4)
        })
        exhibitAt(3,()=>{
            line(182,62,182,113,gold,3)
            if (changed(3)) poly([182,100,202,120,182,141,162,120],coral)
            else dot(182,120,17,gold)
            box(163,97,38,16,'#25435a',7)
        })
        exhibitAt(4,()=>{
            for(let i=0;i<3;i++){
                const x=279+i%2*21,y=224+i*25,d=changed(4)?-1:1
                dot(x,y,11,gold);dot(x+4*d,y-2,2,dark)
                poly([x-8*d,y,x-21*d,y-8,x-21*d,y+8],coral)
            }
        })
        exhibitAt(5,()=>{
            box(227,338,90,62,'#a45a48',11);line(227,362,317,362,gold,5)
            for(const x of [235,307]){
                box(x,341,4,58,'#713f44')
                for(const y of [347,392])dot(x+2,y,2,gold)
            }
            const lock=changed(5)?297:272
            box(lock-8,353,16,22,gold,4)
            dot(lock,362,3,dark);line(lock,362,lock,368,dark,2.5)
        })
        exhibitAt(6,()=>{
            for(let i=0;i<(changed(6)?4:5);i++){
                const x=92+i*35
                dot(x,446,13,coral);dot(x,446,8,gold);dot(x,446,4,coral)
            }
        })
        exhibitAt(7,()=>{
            for(let i=0;i<(changed(7)?3:5);i++)line(263+i*11,132,269+i*11,176-i%2*9,ice,3)
            dot(286,124,25,'#95cbee');box(255,130,62,10,ice,5)
            dot(277,110,4,'#d0f6ff');dot(270,117,2,'#d0f6ff')
            for(const x of [280,293]) dot(x,122,2.5,'#214965')
        })
    }else{
        poly([14,379,109,244,225,405,346,312,346,486,14,486],'#233541')
        for(let i=0;i<6;i++){
            const x=7+i*65, y=347+(i*37)%53
            poly([x-68,410,x,y-17,x+64,410],'#192d35')
        }
        exhibitAt(0,()=>{
            dot(61,140,29,gold);dot(changed(0)?48:74,135,26,'#263942')
        })
        exhibitAt(1,()=>{
            line(55,338,30,391,gold,4);line(55,338,80,391,gold,4)
            line(30,changed(1)?316:360,84,changed(1)?360:316,ice,17)
            const rim=changed(1)?360:316, sign=changed(1)?1:-1
            line(75,rim+10*sign,93,rim-10*sign,gold,6)
            dot(55,338,6,'#3b5151');dot(55,338,3,gold)
        })
        exhibitAt(2,()=>{
            ring(184,202,24,ice,2)
            ring(184,202,16,'rgba(157,230,241,.26)',1)
            dot(changed(2)?160:208,202,7,gold)
        })
        exhibitAt(3,()=>{
            const stars=[[151,106],[160,122],[176,122],[182,106],[190,126],[203,129],[214,140]]
            stars.slice(0,changed(3)?6:7).forEach(([x,y],i)=>{
                if(i)line(...stars[i-1],x,y,ice,1)
                dot(x,y,4,gold)
            })
        })
        exhibitAt(4,()=>{
            line(289,250,changed(4)?260:319,220,gold,4);dot(289,250,8,gold)
        })
        exhibitAt(5,()=>{
            box(240,329,64,79,gold,5)
            box(236,325,72,9,'#cf9d69',4)
            box(236,402,72,9,'#cf9d69',4)
            for(let i=0;i<(changed(5)?6:4);i++)line(250,342+i*10,294,342+i*10,'#885666',2)
        })
        exhibitAt(6,()=>{
            for(let i=changed(6)?1:0;i<4;i++)box(110-i*13,422+i*14,104+i*26,12,'#98a9a6',3)
        })
        exhibitAt(7,()=>{
            dot(286,140,24,coral)
            c.beginPath();c.arc(286,140,21,.1,2.3)
            c.strokeStyle='#bd6259';c.lineWidth=5;c.stroke()
            dot(277,128,4,'#ffd99f')
            const slope=changed(7)?15:-15
            line(251,140-slope,321,140+slope,gold,6)
        })
    }
}
function room(b, other = S.twin && !S.view && b >= 0 ? S.second : -1, still = false) {
    // 原图/现场事实由同一外观掩码的展品描述承载，钟面数字与图案不重复读出。
    const capture=typeof accessibleCapture==='boolean'&&accessibleCapture
    if(capture)accessibleCapture=false
    // 木地板透视线与海底光束均收在同一裁幅内。
    c.save()
    c.beginPath(); c.rect(15,65,330,422); c.clip()
    drawPlate(b,other,still)
    c.restore()
    if(capture)accessibleCapture=true
}
function drawPlate(b,other,still) {
    const phase = 0 // 观察图恒定：时间只影响外部计时条，不让证物自行摇摆。
    const changed = id => inverted(S.gallery || 0, id) !== (b === id || other === id)
    if(S.gallery)return gallery(changed)
    const flick = .82 + .18 * Math.sin(phase * 23) * Math.sin(phase * 7.3)
    const p=museumColors[0]
    let wg=c.createLinearGradient(0,65,0,487)
    wg.addColorStop(0,p.wall);wg.addColorStop(.7,'#203b31');wg.addColorStop(1,p.deep)
    box(15,65,330,422,wg,3)
    // Quiet wall panels carry the same museum joinery as the doorway illustration.
    for(const x of [24,104,248,334])line(x,83,x,365,'rgba(206,180,128,.17)',1)
    for(const y of [84,285,356])line(24,y,334,y,'rgba(206,180,128,.17)',1)
    poly([15,65,40,84,40,370,15,487],'rgba(0,0,0,.13)')
    poly([345,65,320,84,320,370,345,487],'rgba(0,0,0,.13)')
    poly([15,65,345,65,320,84,40,84],'rgba(0,0,0,.18)')
    box(15,356,330,14,'#493d2e')
    line(15,356,345,356,p.brass,1.6)
    poly([15,370,345,370,345,487,15,487],'#352e26')
    for(let i=-4;i<=4;i++)line(180+i*26,371,180+i*58,486,'rgba(198,161,106,.15)',1)
    for(const yy of [402,442,482])line(15,yy,345,yy,'rgba(0,0,0,.22)',1)
    poly([258,372,322,372,306,486,196,486],'rgba(190,215,225,.07)')
    line(15,370,345,370,'#101d17',3)
    exhibitAt(2,()=>{
        // —— 门：门框/木纹/嵌板/猫眼/把手/门缝光 + 门牌(2) ——
        box(118, 152, 128, 218, '#0e211b', 8)
        let dg = c.createLinearGradient(128, 0, 236, 0)
        dg.addColorStop(0, '#584333'); dg.addColorStop(.5, '#7a5d43'); dg.addColorStop(1, '#513e2f')
        box(128, 160, 108, 210, dg, 5)
        for (let x = 140; x < 232; x += 13) line(x, 164, x, 366, 'rgba(60,25,20,.18)', 2)
        box(140, 226, 84, 58, 'rgba(0,0,0,.14)', 6); box(146, 232, 72, 46, 'rgba(255,220,190,.07)', 5)
        box(140, 298, 84, 56, 'rgba(0,0,0,.14)', 6); box(146, 304, 72, 44, 'rgba(255,220,190,.07)', 5)
        dot(182, 176, 4.5, '#2b2118'); dot(180.5, 174.5, 1.6, '#ffe9b0') // 猫眼
        box(159, 187, 47, 27, dark, 6)
        ring(182, 200, 15, 'rgba(248,164,131,.35)', 1.5)
        ;[[164, 192], [200, 192], [164, 209], [200, 209]].forEach(p => dot(p[0], p[1], 1.6, '#8c8578'))
        label(changed(2) ? '13' : '12', 182, 201, 17, accent, 'center', 40, true)
        dot(216, 285, 6, '#d8b36a'); line(216, 285, 202, 289, '#d8b36a', 4); dot(216, 298, 2.4, '#2b2118')
        c.save(); c.globalAlpha = .45 + .3 * Math.sin(phase * 3.1)
        box(132, 365, 100, 3.4, '#ffca7a', 2); c.restore() // 门缝光呼吸
    })
    exhibitAt(3,()=>{
        // —— 吊灯(3)：摇摆吊线 + 光晕闪烁 + 灯罩颜色为异常特征 ——
        const sway = Math.sin(phase * 1.35) * 3
        let lg = c.createRadialGradient(182 + sway, 122, 4, 182 + sway, 122, 96)
        lg.addColorStop(0, 'rgba(255,226,150,' + (.34 * flick) + ')'); lg.addColorStop(1, 'rgba(255,226,150,0)')
        dot(182 + sway, 122, 96, lg)
        line(182, 65, 182 + sway, 94, ink, 2)
        dot(182 + sway, 122, 13, '#fff2ab')
        poly([150 + sway, 123, 165 + sway, 92, 199 + sway, 92, 214 + sway, 123], changed(3) ? '#86d4cb' : accent)
        line(165 + sway, 92, 199 + sway, 92, 'rgba(0,0,0,.25)', 3)
        for (let i = -1; i <= 1; i++) line(182 + sway + i * 12, 94, 182 + sway + i * 19, 121, 'rgba(0,0,0,.16)', 2)
        if (changed(3)) line(159 + sway, 115, 205 + sway, 115, '#24515c', 5)
        for (let i = 0; i < 4; i++) dot(206 + sway, 126 + i * 6, 1.7, '#cbb8a0') // 拉绳
    })
    exhibitAt(0,()=>{
        // —— 挂钟(0)：刻度/数字/摆锤摆动，分针方向为异常特征 ——
        line(61, 166, 61 + Math.sin(phase * 2.3) * 13, 196, '#8c8578', 2.4)
        dot(61 + Math.sin(phase * 2.3) * 13, 199, 7, '#c8a855'); dot(61 + Math.sin(phase * 2.3) * 13, 199, 3, '#8a6a2a')
        dot(64, 143, 32, 'rgba(0,0,0,.35)')
        dot(61, 140, 32, '#3a2e28'); dot(61, 140, 28, '#f3ead2')
        for (let i = 0; i < 12; i++) {
            const a = i * Math.PI / 6
            line(61 + Math.sin(a) * 23, 140 - Math.cos(a) * 23, 61 + Math.sin(a) * 26.5, 140 - Math.cos(a) * 26.5, '#6b5a48', i % 3 ? 1.4 : 2.6)
        }
        label('12', 61, 124, 9, '#6b5a48'); label('6', 61, 157, 9, '#6b5a48')
        line(61, 140, 61, 118, dark, 3)
        line(61, 140, changed(0) ? 44 : 78, 140, dark, 4)
        dot(61, 140, 3.4, accent)
    })
    exhibitAt(7,()=>{
        // —— 窗户(7)：夜空/星/屋顶剪影/窗帘，月亮位置为异常特征 ——
        box(249, 93, 73, 90, '#241f33', 4)
        let ng = c.createLinearGradient(0, 100, 0, 176)
        ng.addColorStop(0, '#2c4470'); ng.addColorStop(1, '#557495')
        box(256, 100, 59, 76, ng)
        for (let i = 0; i < 12; i++) {
            c.save(); c.globalAlpha = .35 + .55 * Math.abs(Math.sin(phase * 1.8 + i * 1.7))
            dot(261 + (i * 37) % 50, 106 + (i * 23) % 52, i % 3 ? 1 : 1.7, ink); c.restore()
        }
        poly([256, 176, 272, 158, 288, 176, 300, 162, 315, 176], '#22304a') // 远处屋顶
        const mx = changed(7) ? 269 : 303
        let mg = c.createRadialGradient(mx, 120, 2, mx, 120, 26)
        mg.addColorStop(0, 'rgba(255,244,194,.55)'); mg.addColorStop(1, 'rgba(255,244,194,0)')
        dot(mx, 120, 26, mg)
        dot(mx, 120, 9, '#fff4c2'); dot(mx - 3, 117, 2.2, '#e3d29a'); dot(mx + 3.5, 123, 1.7, '#e3d29a')
        line(285, 96, 285, 178, dark, 5); line(254, 140, 318, 140, dark, 5)
        const cw = Math.sin(phase * 1.6) * 2
        poly([246, 93, 256, 93, 253 + cw, 150, 246, 168], '#345d50')
        poly([325, 93, 315, 93, 318 - cw, 150, 325, 168], '#345d50')
        box(246, 181, 79, 6, '#3d4d3b', 3) // 窗台
        poly([262, 184, 314, 184, 300, 470, 198, 470], 'rgba(190,215,255,.055)') // 月光束
    })
    exhibitAt(4,()=>{
        // —— 画框(4)：金框/山景/飞鸟，山峰位置为异常特征 ——
        box(256, 222, 68, 61, 'rgba(0,0,0,.35)', 3)
        box(253, 219, 68, 61, '#8a6a42', 3); box(257, 223, 60, 53, '#e8c49a')
        let pg = c.createLinearGradient(0, 226, 0, 274)
        pg.addColorStop(0, '#7d86b8'); pg.addColorStop(1, '#594971')
        box(260, 226, 54, 48, pg)
        dot(298, 239, 8, accent); dot(298, 239, 11, 'rgba(248,164,131,.25)')
        poly([260, 274, 282, 248, 314, 274], '#5d7d8c')
        const peak = changed(4) ? 298 : 276
        poly([260, 274, peak, 236, 314, 274], '#89c4c6')
        poly([peak - 5, 243, peak, 236, peak + 5, 243, peak, 246], ink) // 雪顶
        for (let i = 0; i < 3; i++) { // 飞鸟
            const bx = 268 + i * 13 + Math.sin(phase * .9 + i) * 2, by = 234 + (i % 2) * 5
            line(bx - 3.4, by, bx, by - 2.2, dark, 1.4); line(bx, by - 2.2, bx + 3.4, by, dark, 1.4)
        }
    })
    exhibitAt(1,()=>{
        // —— 盆栽(1)：叶簇轻摇，缺叶为异常特征 ——
        c.save(); c.globalAlpha = .3; c.beginPath(); c.ellipse(56, 388, 30, 6, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.restore()
        for (let i = -1; i <= 1; i++) {
            if (changed(1) && i === 1) continue
            const lx = 56 + i * 19, ly = 309 + Math.abs(i) * 12
            line(56, 360, lx, ly + 4, '#6e9a5e', 3.4)
            c.save(); c.translate(lx, ly); c.rotate(i * .55 + Math.sin(phase * 1.7 + i * 2) * .07); c.scale(1, .58)
            dot(0, 0, 13, '#79af84'); dot(-5, -4, 7, '#a2cf8b'); c.restore()
            c.save(); c.translate(lx + 6, ly + 9); c.rotate(i * .8 + .5 + Math.sin(phase * 2 + i) * .08); c.scale(1, .5)
            dot(0, 0, 8.5, '#5d9468'); c.restore()
        }
        poly([32, 344, 80, 344, 73, 384, 39, 384], '#99714e')
        box(29, 338, 54, 11, '#b99a70', 4)
        line(38, 362, 74, 362, 'rgba(90,45,25,.4)', 3); line(41, 374, 71, 374, 'rgba(90,45,25,.3)', 2.4)
    })
    exhibitAt(5,()=>{
        // —— 行李箱(5)：拉杆/绑带/贴纸/滚轮，颜色为异常特征 ——
        c.save(); c.globalAlpha = .3; c.beginPath(); c.ellipse(272, 404, 44, 6, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.restore()
        line(264, 330, 264, 348, '#b9c8d5', 3.4); line(281, 330, 281, 348, '#b9c8d5', 3.4)
        box(257, 324, 31, 8, ink, 4)
        box(232, 345, 81, 54, changed(5) ? '#c8a855' : '#68979a', 9)
        for (let x = 240; x < 310; x += 10) line(x, 349, x, 395, 'rgba(0,0,0,.13)', 2.4)
        for (let x of [247, 298]) { box(x, 345, 5, 54, dark); dot(x + 2, 401, 4.4, dark) }
        box(266, 366, 13, 10, '#d8b36a', 2); dot(272, 371, 2.2, dark) // 锁扣
        dot(258, 358, 4.6, '#ff8fab'); label('✈', 258, 358, 7, ink) // 旅行贴纸
        if (changed(5)) poly([286,351,295,359,286,367,277,359], '#fff2ab')
        box(284, 382, 15, 9, '#fff2ab', 2); line(287, 386, 296, 386, '#b03a2e', 1.6)
    })
    exhibitAt(6,()=>{
        // —— 地毯(6)：双层边框/流苏，圆点个数为异常特征 ——
        box(65, 425, 195, 49, '#684332', 24)
        box(72, 431, 181, 37, '#866244', 18)
        box(80, 436, 165, 27, '#d1b686', 13)
        for (let i = 0; i < 9; i++) { dot(88 + i * 18.5, 434.5, 1.8, '#ffd9a0'); dot(88 + i * 18.5, 464.5, 1.8, '#ffd9a0') }
        for (let i = 0; i < (changed(6) ? 4 : 5); i++) {
            dot(98 + i * 32, 449, 8, '#4b392d'); ring(98 + i * 32, 449, 8, 'rgba(255,217,160,.5)', 1.4)
        }
        for (let i = 0; i < 5; i++) { line(63, 432 + i * 9, 55, 434 + i * 9, '#c98a6a', 2); line(262, 432 + i * 9, 270, 434 + i * 9, '#c98a6a', 2) }
    })
    // Stable contact/shadow information only; no dust/scan/animated overlay inside evidence.
    let vg=c.createRadialGradient(180,276,150,180,276,330)
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,18,12,.22)')
    box(15,65,330,422,vg,3)
}

// 电梯转场：关门滚动楼层数字 → “叮” → 开门露出房间（开门前不受理作答）
function liftOverlay() {
    let p = vAnim('lift', 980)
    if (p >= 1) p = vAnim('door', 560)
    if (p >= 1) return
    const open = vEase(Math.min(1, Math.max(0, (p - .44) / .56)))
    c.save();c.translate(0,16);c.scale(1,406/422)
    c.translate(0,65*16/422)
    c.save(); c.beginPath(); c.rect(15,65,330,422); c.clip()
    for (const d of [-1,1]) {
        c.save(); c.translate(180+165*d*open,0); c.scale(d,1)
        const g = c.createLinearGradient(0,0,165,0)
        ;['#171724','#5f5a65','#403f51','#252638','#756760'].forEach((color,i)=>g.addColorStop([0,.12,.46,.89,1][i],color))
        box(0,65,165,422,g)
        for (let i=0;i<4;i++){
            const u=i*6, gold=i===1?'#f5d5a2':'#ac8264'
            line(14+u,77,14+u,450-u,gold,1)
            line(14+u,450-u,47+u,479,gold,1)
            line(148-u,74,148-u,164+u,gold,1)
            line(148-u,164+u,79,233,gold,1)
            line(79,233,79,473,gold,1)
        }
        poly([0,194,57,266,0,338],'#232538')
        poly([0,201,51,266,0,331],'#957053')
        poly([0,205,48,266,0,327],'#343245')
        for(let j=0;j<6;j++)line(1,246+j*8,12+(j%2)*10,246+j*8,'#e8c48f',2)
        box(0,65,3,422,'#12101a')
        for(const y of [71,481]) box(0,y,165,3,'#b59774')
        c.restore()
    }
    c.restore()
    if (open < .98) { // 门缝光
        c.save(); c.globalAlpha = .8 * (1 - open)
        box(178.5, 65, 3, 422, '#ffca7a'); c.restore()
    }
    // 楼层指示牌：数字滚动后停在 12，偶尔闪成 13
    box(128, 76, 104, 44, 'rgba(12,11,22,.94)', 9)
    ring(180, 98, 20, 'rgba(248,164,131,.4)', 1.6)
    const seq = ['12', '11', '10', '11', '13', '12'],
        num = p < .44 ? seq[Math.min(5, Math.floor(p / .44 * 6))] : (Math.sin(T * 31) > .94 ? '13' : '12')
    label(num, 180, 99, 27, num === '13' ? '#ff5a4e' : '#ffca7a', 'center', 60, true)
    label(p < .44 ? '▼' : '◆', 146, 99, 13, accent); label(p < .44 ? '▼' : '◆', 214, 99, 13, accent)
    for (let i = 0; i < 12; i++) dot(126 + i * 9.8, 134, 2.6, i <= S.i ? accent : 'rgba(255,249,236,.22)') // 站数进度灯
    if (p >= .44 && p < .8) label('叮——', 180, 158, 17, '#ffca7a', 'center', 80, true)
    c.restore()
}

// 取景器与灯号不读取 bad/second，原图和现场上沿等高，永远避开吊灯与星座。
function monitor(status) {
    const tint=museumColors[S.gallery||0].paper
    const area=(S.arrangement===1?['错位房间','深潜侧舱','观星侧台']:['原始房间','海底馆','观星台'])[S.gallery||0]
    box(13,51,334,30,'#10241f',3)
    label(area,25,66,14,tint,'left',68,true)
    label(status,180,66,14,ink,'center',158,true)
    for(let i=0;i<12;i++) {
        const x=267+5*i+4*Math.floor(i/4)
        box(x,61,3,10,i<S.i?tint:'#444153',1)
    }
    for(const x of [16,344]) for(const y of [82,485]){
        line(x,y,x+(x===16?16:-16),y,tint,2)
        line(x,y,x,y+(y===82?13:-13),tint,2)
    }
}

// HUD：站数 / 灯油火焰 / 回看 / 连对（面板在按钮上方，不动按钮坐标）
function hud() {
    box(15,491,330,34,'#1c3029',3)
    for (const x of [108,205,284]) line(x,498,x,518,'#565066',1)
    label('第 ' + Math.min(12, S.i + (S.bad === -2 ? 0 : 1)) + ' / 12 站', 62, 508, 14, accent, 'center', 86, true)
    for (let i = 0; i < 3; i++) {
        box(112 + i * 22, 513, 13, 8, '#6e4525', 3) // 油盏
        flame(118.5 + i * 22, 513, .72, i < S.hp, i)
    }
    label('灯油'+S.hp, 190, 508, 12, dim)
    c.save(); c.beginPath(); c.ellipse(226, 508, 10, 6, 0, 0, Math.PI * 2)
    c.strokeStyle = accent; c.lineWidth = 1.8; c.stroke(); c.restore()
    dot(226, 508, 2.8, accent)
    label('回看 ' + peekLeft(), 258, 508, 13, ink)

    label('连对 ' + (S.streak || 0), 315, 508, 13, (S.streak || 0) >= 2 ? '#ffd166' : ink)
}

// 回看总预算随进程减少：前 4 站 2 次，第 5–8 站 1 次，第 9 站起关闭
function peekBudget() {
    return S.i < 4 ? 2 : S.i < 8 ? 1 : 0
}

function peekLeft() {
    if (S.peekUsed === undefined) S.peekUsed = 2 - (S.peek === undefined ? 2 : S.peek) // 旧存档兼容
    return Math.max(0, peekBudget() - S.peekUsed)
}

function extras() {
    let t = todayInfo(), db = S.dailyBest
    btn('错位双异常',374,()=>{
        startMode({twin:true,arrangement:1,last:'错位展厅 · 请重记八件物件'})
        log('错位展厅：三馆更换取景布局，两处变化都要找出。')
        fxTrack('start',{mode:'alternate'})
    },18,104,false,34)
    btn('交接巡馆',374,()=>{
        startMode({patrol:1,last:'先记住原图，再逐站签收合法变更'})
        log('交接巡馆：批准的变化成为新底片，其余变化才是异常。')
    },128,104,false,34)
    btn('传说图册 '+loreCount()+'/6',374,()=>{S.loreOpen=true;S.active=true},238,104,false,34)
    const arrangement=Math.floor((Date.now()+28800000)/86400000)%2===0?1:0
    row([
        ['双重异常 · 两处在动', () => { startMode({ twin: true, last: '两处变化都要找出' }); log('双重异常模式：它这次模仿了两处。'); fxTrack('start', { mode: 'twin' }) }],
        ['每日挑战 ' + t.label + (db && db.date === t.key ? ' · 最佳' + db.score : ''), () => { const rng = dailyRandom('底片' + t.key); startMode({ daily: t.key, arrangement, seq: dailySeq(t.key), baseMasks: negatives(n => Math.floor(rng() * n)), last: '每日挑战 · 记住原图' }); log('每日挑战 ' + t.key + '：全员同题，同一部电梯。'); fxTrack('start', { mode: 'daily' }) }]
    ], 538)
}

// 交接巡馆：一次只批准一件变更；写入底片的操作只在签收时执行一次。
function patrolNotice() {
    const p=S.permit,g=S.gallery||0
    heading('第 '+(S.i+1)+' 站 · 交接单',91)
    label(['十二楼','海底馆','观星台'][g]+' · 馆员已盖章',180,128,15,accent)
    box(20,161,320,190,'#263c33',3)
    line(35,177,325,177,'#b69a69',1)
    line(35,335,325,335,'#b69a69',1)
    label(exhibits[g][p.id],180,197,27,ink,'center',292,true)
    label(details[g][p.id+1],180,235,16,dim)
    label(p.from+' → '+p.to,180,285,23,accent,'center',292,true)
    paragraph('本次只批准这一处改变。\n签收后，它会留在新底片里。\n其他物件若变化，仍要指出。',388,294,17)
    btn('签收 · 带新底片进馆',505,()=>{
        if(p.accepted)return
        S.baseMasks[g]^=1<<p.id
        p.accepted=true
        log('第'+(S.i+1)+'站批准：'+exhibits[g][p.id]+' '+p.from+'→'+p.to)
        next()
    },18,324,true,54)
    label('看交接单不计时 · 进入展馆才开始',180,598,14,dim)
}
function preparePatrol() {
    const g=S.gallery||0,id=pick(objects.map((_,i)=>i).filter(i=>g!==0||i!==2))
    const before=inverted(g,id)?1:0
    S.permit={id,from:facets[g][id][before],to:facets[g][id][1-before],accepted:false}
    S.deadline=0;S.doorUntil=0;clockLive=false
}

function limitMs() {
    const seconds = S.i < 4 ? 0 : S.i < 8 ? 20 : 12;
    return (seconds ? seconds + (S.twin ? 6 : 0) : 0) * 1000;
}
function openDoor(key, ms) {
    S.doorUntil = Date.now() + ms;
    vFx(key);
}
function doorLeft(now = Date.now()) {
    return Math.max(0, (S.doorUntil || 0) - now);
}
function sampleClock(now = Date.now()) {
    if (S.deadline && clockLive) S.clockLeft = Math.max(0, S.deadline - now - doorLeft(now));
}
function resumeClock(now = Date.now()) {
    if (!S.deadline || clockLive || popup || paused) return;
    // 旧存档没有活跃剩余时间；没看到的时间不判作超时。
    const cap = limitMs(), old = S.deadline - now;
    S.clockLeft = Number.isFinite(S.clockLeft) ? clamp(S.clockLeft, 0, cap) : old > 0 ? Math.min(old, cap) : cap;
    S.doorUntil = 0; // 重进时房间直接可见，不重复播放一半的开门。
    S.deadline = now + S.clockLeft;
    clockLive = true;
}
// 外壳在打开弹层、隐藏页面前调用。由下次进入可见游戏时恢复。
function gamePauseClock() {
    sampleClock();
    clockLive = false;
    S.doorUntil = 0;
    delete fx.lift;
    delete fx.door;
}
function next() {
    if(S.patrol && !S.permit?.accepted){if(!S.permit)preparePatrol();return}
    if (S.daily && S.seq) S.bad = S.seq[Math.min(S.i, 11)]
    else if (S.twin) nextPair()
    else {
        // 如常权重每站浮动 2–4；只禁止同一异常连出，如常可连出、第一站也可如常
        let nw = 2 + rnd(3),
            options = [-1, -1, ...Array(nw - 2).fill(-1), ...objects.map((_, i) => i), ...S.miss].filter(id=>!S.patrol || id!==S.permit.id),
            old = S.bad
        do {
            S.bad = pick(options)
        } while (old >= 0 && S.bad === old)
    }
    if (S.twin) S.first = -1
    S.view = false
    S.started = true
    openDoor('lift', 980);
    S.clockLeft = limitMs();
    const limit = S.clockLeft / 1000;
    clockLive = true;
    S.deadline = limit ? S.doorUntil + S.clockLeft : 0;

}

function endGame() {
    let correct = S.correct === undefined ? Math.max(0, S.i - (3 - S.hp)) : S.correct
    S.score = correct * 100 + S.hp * 50 + (S.bestStreak || 0) * 10 + (S.bonus || 0)
    let name = S.hp ? (S.patrol ? '交接完成，巡馆归来' : S.twin ? '双重真相' : S.daily ? '每日挑战完成' : '天亮了，电梯到站') : '被困在第十三层'
    if (S.daily) {
        let prev = S.dailyBest
        if (!prev || prev.date !== S.daily || S.score > prev.score) S.dailyBest = { date: S.daily, score: S.score, correct }
        keepDaily = S.dailyBest
        log('每日挑战成绩 ' + S.score + ' 分，答对 ' + correct + '/12')
    }
    fxSfx(S.hp ? 'win' : 'bad')
    if (!S.hp) fxBuzz(); else vBurst(180, 240, accent, 26)
    fxTrack('finish', { score: S.score, correct, mode: S.patrol ? 'patrol' : S.daily ? 'daily' : S.twin ? 'twin' : 'normal' })
    fxShare(title + ' · ' + name, ['评分 ' + S.score + ' · 答对 ' + correct + '/12', '最高连对 ' + (S.bestStreak || 0) + ' · 灯油剩 ' + S.hp, S.patrol ? '交接巡馆模式' : S.daily ? '每日挑战 ' + S.daily : S.twin ? '双重异常模式' : '普通模式'])
    const frags = Math.min(6, Math.floor(S.i / 2)),
        story = S.hp
            ? '第十二次开门，门牌是 12，走廊尽头有天光。守夜人在身后数着灯油，说：“下次，它会模仿得更像。”'
            : '最后一格灯油熄灭时，房间安静下来。下一位住户推门进来，会看见八件陈设——其中一件，是你。'
    finish(name, story + '\n经过 ' + S.i + ' 站 · 正确 ' + correct + ' 次\n评分 ' + S.score + ' 分\n传说碎片 ' + frags + '/6\n' + S.last)
}

function resolve(ok, timedOut, picked = -2) {
    vFx('verdict') // 答对/答错反馈动画时钟
    if (ok) {
        const t = S.bad >= 0 ? places[S.bad] : [180, 270]
        vBurst(t[0], t[1], '#ffd166', 20)
    }
    if (!ok) {
        S.hp--;
        S.miss.push(...(S.twin ? [S.bad, S.second].filter(id => id !== S.first) : [S.bad]))
        S.streak = 0
        fxSfx('bad'); fxBuzz()
        if (S.hp === 2 && !S.__oilTaught) S.__oilTaught = true // 旧档首次熄灯标记，代价改在复盘卡显示
    } else {
        S.correct = (S.correct || 0) + 1
        S.streak = (S.streak || 0) + 1
        S.bestStreak = Math.max(S.bestStreak || 0, S.streak)
        fxSfx('good')
        if (S.streak % 3 === 0) { // 连对奖励：优先补灯油，其次回看，最后加分
            const reward = S.twin ? toast : fxFloat
            if (S.hp < 3) { S.hp++; reward(S.streak + ' 连对 · 灯油+1') }
            else if (S.i < 8 && S.peekUsed > 0) { S.peekUsed--; reward(S.streak + ' 连对 · 回看+1') }
            else { S.bonus = (S.bonus || 0) + 50; reward(S.streak + ' 连对 · +50分') }
        }
    }
    const gallery = S.gallery || 0, ids = S.bad < 0 ? [] : S.twin ? [S.bad, S.second] : [S.bad];
    const clues = ids.length ? ids.map(id => clueText(gallery, id)) : [details[gallery][0]];
    S.last = (timedOut ? '超时 · ' : ok ? '正确 · ' : '误判 · ') +
        (ids.length ? ids.map(id => exhibits[gallery][id]).join('和') + '变了' : '房间如常') + '——' + clues.join(' / ');
    log('第' + (++S.i) + '站 ' + S.last);
    if(S.i%2===0)saveLore();
    S.deadline = 0;
    S.clockLeft = 0;
    S.doorUntil = 0;
    S.view = false;
    if (!ok || S.twin) {
        // 先结束现场提示和粒子，复盘第一帧即为干净的证物。连对奖励移到标题栏。
        bursts.length = 0
        if (notice === '请找出另一处' || notice === '两处变化都要亲手点出来') until = 0
        S.review = {ids, gallery, clues, picked, ok, timedOut, baseline:false};
        return;
    }
    if (!S.hp || S.i === 12) return endGame();
    S.reveal = S.bad;
    S.wait = Date.now() + 1100;
    S.bad = -2;
}
function nextAfterReveal() {
    if(S.patrol)delete S.permit
    if (S.i === 4 || S.i === 8) {
        S.gallery = S.i / 4; S.view = true; S.arriving = true;
        S.miss = []; S.first = -1;
        S.last = '新区域 · 请记住八件陈设';
    } else next();
}
function reviewRound() {
    const r = S.review, [first=-1, second=-1] = r.ids;
    room(r.baseline ? -1 : first, r.baseline ? -1 : second, true);
    monitor('第 ' + S.i + ' 站 · ' + (r.baseline ? '原图' : '现场') + '定帧')
    r.ids.forEach((id, i) => {
        const [x,y,w,h]=places[id], l=x-w, top=Math.max(86,y-h), bottom=y+h
        // 宽物件（地毯、台阶）的变化在边缘；夹角标注不压住最外一枚图案。
        for(const dx of [-1,1]) for(const dy of [-1,1]) {
            const bx=x+dx*w, by=dy<0?top:bottom
            line(bx,by,bx-dx*12,by,accent,2.6)
            line(bx,by,bx,by-dy*10,accent,2.6)
        }
        dot(l+4,top+4,9,accent)
        label(String(i+1),l+4,top+4,12,dark,'center',17,true)
    })
    if (!r.baseline && r.picked >= 0 && !r.ids.includes(r.picked)) {
        const [x, y] = places[r.picked];
        ring(x, y, 11, '#f1a4a0', 2);
        label('×', x, y, 15, '#f1a4a0', 'center', 22, true);
    }
    box(15,489,330,72,'#1d3028',3)
    label('证据 · ' + (r.ids.length ? r.ids.length + ' 处异常' : '房间如常'),28,502,13,ink,'left',155,true)
    label(r.ok ? '找对了' : (r.timedOut?'超时':'误判')+' · 灯油−1，剩 '+S.hp,332,502,13,r.ok?'#8ce4bc':accent,'right',166,true)
    line(28,513,332,513,'#534956',1)
    r.clues.forEach((clue, i) => {
        if (r.ids.length) {
            dot(35,526+i*20,8,accent)
            label(String(i+1),35,526+i*20,12,dark,'center',15,true)
        }
        // 第二个目标也可能被先找到。复盘用已命中的物件编号判定，不把漏看和点错混在一起。
        const partial = r.ids.length === 2 && !r.ok
        const found = partial && r.ids[i] === S.first
        const prefix = partial ? (found ? '已找到 · ' : '漏看 · ') : ''
        label(prefix + clue,50,526+i*20,14,found?'#8ce4bc':ink,'left',284)
    })
    const done = !S.hp || S.i === 12;
    btn(r.baseline ? '切到现场' : '对照原图', 568, () => {r.baseline = !r.baseline}, 18, 152);
    btn(done ? '查看结局' : '进入下一站', 568, () => {
        delete S.review;
        if (done) endGame();
        else nextAfterReveal();
    }, 190, 152, true);
}

function guess(i) {
    if (doorLeft() || S.review || S.view) return;
    if (S.deadline && clockLive && Date.now() >= S.deadline) return resolve(false, true);
    if (S.twin && i === S.first) return toast('请找出另一处')
    let ok = i === S.bad || (S.twin && S.second === i)
    if (S.twin && ok && S.first === -1) { S.first = i; S.last = '已揪出' + exhibits[S.gallery||0][i] + '，还有一处在模仿你'; fxSfx('click'); vFx('found'); vBurst(places[i][0], places[i][1], accent, 12); return }
    resolve(ok, false, i)
}

function tick() {
    if(S.loreOpen || (S.patrol && S.permit && !S.permit.accepted))return
    const now = Date.now();
    if (S.review) return;
    resumeClock(now);
    sampleClock(now);
    if (S.bad === -2 && now >= S.wait) {
        S.bad = S.reveal;
        nextAfterReveal();
        save()
    } else if (S.deadline && !doorLeft(now) && S.bad !== -2 && now >= S.deadline) {
        resolve(false, true)
        save()
    }
}

function play() {
    if (S.loreOpen)return loreAlbum()
    if(S.patrol && S.permit && !S.permit.accepted)return patrolNotice()
    places=exhibitPositions()
    if (S.review) return reviewRound();
    resumeClock();
    const opening = doorLeft() > 0;
    if (S.bad === -2) { // —— 揭示：聚光灯 + 放大镜 + 红圈脉冲 + 对错印章 ——
        const ok = S.last.indexOf('正确') === 0,
            p = vAnim('verdict', 1100),
            col = ok ? '#7ee2a0' : '#ff5a4e'
        c.save()
        if (!ok && p < 1) c.translate(Math.sin(p * 42) * (1 - p) * 6, 0) // 答错震屏
        room(S.reveal)
        monitor('第 ' + S.i + ' 站 · 核验')
        const targets = S.reveal >= 0 ? [S.reveal].concat(S.twin && S.second !== undefined ? [S.second] : []) : []
        if (!targets.length) { // 一切如常：放大镜横扫全屋
            const sx = 64 + vEase(p) * 232
            poly([182, 116, sx - 42, 330, sx + 42, 330], 'rgba(255,230,160,.10)')
            dot(sx, 276, 34, 'rgba(255,249,236,.07)')
            ring(sx, 276, 34 * vBack(Math.min(1, p * 1.6)), col, 4)
            line(sx + 24, 300, sx + 46, 326, col, 7)
        }
        targets.forEach((id, ti) => {
            const [x, y, w, h] = places[id], R = Math.min(w, h) + 15
            poly([182, 116, x - R, y + R * .8, x + R, y + R * .8], 'rgba(255,230,160,' + (.09 + .04 * Math.sin(T * 6 + ti)) + ')') // 聚光灯扫过
            dot(x, y, R, 'rgba(255,249,236,.07)') // 放大镜镜面
            ring(x, y, R * vBack(Math.min(1, p * 1.7)), col, 4)
            ring(x, y, R + 6 + Math.sin(T * 7 + ti * 2) * 3.5, '#ff5a4e', 2.6, .75) // 红圈脉冲
            ring(x, y, R + ((T * 46 + ti * 22) % 26), col, 2, .45 * (1 - ((T * 46 + ti * 22) % 26) / 26))
            line(x + R * .72, y + R * .72, x + R * .72 + 24, y + R * .72 + 26, col, 7) // 放大镜手柄
            line(x - 7, y, x + 7, y, col, 2); line(x, y - 7, x, y + 7, col, 2)
        })
        if (!ok) { // 红色暗角压迫
            let rg = c.createRadialGradient(180, 276, 110, 180, 276, 310)
            rg.addColorStop(0, 'rgba(255,40,30,0)'); rg.addColorStop(1, 'rgba(255,40,30,' + (.30 * (1 - p * .5)) + ')')
            box(15, 65, 330, 422, rg, 18)
        }
        c.save(); c.translate(180, 452); c.rotate(-.1); c.globalAlpha = Math.min(1, p * 2.4)
        const stamp = ok ? (targets.length ? '✓ 揪出来了' : '✓ 一切如常') : S.last.indexOf('超时') === 0 ? '✗ 来不及了' : '✗ 它骗过你了'
        box(-76, -19, 152, 38, 'rgba(12,11,22,.82)', 9)
        label(stamp, 0, 1, 19, col, 'center', 142, true); c.restore()
        c.restore()
        hud()
        heading(S.last.split('——')[0], 539)
        label(clueText(S.gallery||0, S.reveal), 180, 568, 13.5, '#ffb59d')
        label(S.i % 2 ? '再过一站，拾取下一片传说' : legend[S.i / 2 - 1], 180, 594, 12, dim)
        return
    }
    // 门帘遮住的数字不进入文字面板；门打开前也不注册展品命中区。
    room(S.view ? -1 : S.bad)
    monitor(opening ? '电梯运行中' : S.view ? '原图 · 记忆底片' : '现场 · 第 ' + (S.i+1) + ' 站')
    const study = S.view && !opening ? fx.studyIndex : undefined;
    if (S.view) { // 原图取景框
        if (!opening) exhibitHits(i => { fx.studyIndex = i }, '观察')
        if (study !== undefined) {
            const [x, y, w, h] = places[study];
            ring(x, y, Math.min(w, h) + 5, accent, 2.2);
        }
    }
    if (!S.view && S.twin && S.first >= 0) { // 双异常已找到一处
        const [x, y] = places[S.first], fp = vAnim('found', 600)
        ring(x, y, 17 + Math.sin(T * 6) * 2.4, accent, 3)
        ring(x, y, 17 + fp * 22, accent, 2, .5 * (1 - fp))
        dot(x, y, 11, accent); label('✓', x, y, 15, dark, 'center', 20, true, '已找到 '+exhibits[S.gallery||0][S.first]+' · 还差一处')
    }
    const liftCapture=accessibleCapture
    accessibleCapture=false
    liftOverlay()
    accessibleCapture=liftCapture
    hud()
    const left = S.deadline ? (clockLive ? Math.max(0, S.deadline - Date.now() - doorLeft()) : S.clockLeft || 0) : 0;
    const remain = Math.ceil(left / 1000);
    if (S.deadline) { // 开门期间保留完整的燃烧条
        const frac = left / Math.max(1, limitMs());
        vBar(18, 527, 324, 4, frac, remain <= 5 ? (Math.sin(T * 10) > 0 ? '#ff5a4e' : '#ff9a3c') : '#ffca7a')
    }
    if (opening) {
        box(18, 533, 324, 46, shade, 12);
        label('电梯门开启中 · 不扣观察时间', 180, 556, 14, accent);
    } else if (S.view) btn(S.arriving?'记住了，开始计时':S.started || S.i ? '返回现场' : '记住了，进电梯', 533, () => {
        delete fx.studyIndex;
        if (S.arriving||(!S.started && !S.i)){S.arriving=false;next()}
        else { S.view = false; openDoor('door', 560); if (S.deadline) S.deadline += 560; }
    }, 18, 324, true)
    else {
        exhibitHits(guess, '指认')
        row([
            [S.twin ? (S.first >= 0 ? '已找到 1/2 · 还差一处' : '双异常 · 0/2') : '一切如常', () => S.twin ? toast('两处变化都要亲手点出来') : guess(-1)],
            [peekLeft() ? '回看原图' : '回看已关闭', () => {
                if (!peekLeft()) return vFx('noPeek');
                S.view = true;
                delete fx.studyIndex;
                S.peekUsed++;
                S.peek = peekLeft()
                fxSfx('click'); openDoor('door', 560); if (S.deadline) S.deadline += 560;
            }]
        ], 533)
    }
    if(!opening){
        label('点灯油栏报时',180,585,12,dim)
        hit(15,491,330,34,readPatrolClock,'查看剩余时间与灯油')
    }
    if (!S.view && !opening && vAnim('noPeek',1300)<1)
        return label(S.i>=8?'第 9 站起关闭回看':'本阶段回看已用完',180,604,14,accent)
    const footer=S.view
        ? (study !== undefined ? '记住：' + visibleFacet(study,-1,-1) : (S.arriving ? '每站 '+(limitMs()/1000)+' 秒 · 回看 '+peekLeft()+' 次' : '点物件查看观察重点'))
        : (S.patrol && S.permit ? '已批准 '+exhibits[S.gallery||0][S.permit.id]+' → '+S.permit.to+'；其余仍按底片' : !S.i && !S.twin && !S.daily && !opening ? '点变了的物件；没变化就选「一切如常」' :
            S.twin ? ['先看轮廓，两处都醒目','一处醒目，一处藏在细节里','再找一大一小两处变化','两处都藏在细节里了'][S.i%4] : mood[Math.min(11, S.i)])
    const footerCapture=accessibleCapture
    accessibleCapture=false
    label(footer+(remain&&!opening?' · 剩余 '+remain+' 秒':''),180,604,S.view&&!opening?15:13.5,remain&&remain<=5?'#ff8a7a':S.view&&!opening?ink:dim)
    accessibleCapture=footerCapture
    if(footerCapture&&!opening)accessibleText.push(footer)

}

// 只调整窄屏已结算的文字，不参与观察时限、回看预算或异常判定。
function resultTextLayout() {
    if(scale<.9)return {size:18,lineHeight:22,maxLines:6}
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
const genre='记忆挑战·异常调查'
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
