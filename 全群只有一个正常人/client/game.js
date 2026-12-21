const title = "全群只有一个正常人"
const accent = '#f1c36e',
    seats = 4,
    intro = '五轮暗投，人人揣着秘密任务。\n到底谁在装正常，谁是真·显眼包？',
    help = '同机 3 至 8 人轮流传递，开局前可调人数，好友房支持 3 至 20 人，房主开始后锁定座位。\n整场每人能换一次任务，换牌后不能撤回。投票时，任务和选票只给本人看；揭晓后公布各席的任务和选票。每人按秘密任务投票，达成得一分。\n三分钟后可结算未完成投票，缺席不得分。揭晓分别公布参与人数、本轮最多票的选择和任务总积分，翻开全员任务。\n投票时只参考同题材已揭晓的旧票；默契派看下家，镜像派看上家。旧票说的是当时怎么选，不是本题答案。揭晓后点「换票试算」，能看自己和同桌的得分如何联动，不改真实票。「积分走势」能看到每轮得失、追分和并列。同机可选经典题、荒岛一夜或深夜夜市。新开的情境局中，多数票改变处境，五轮后定下共同结局；三项至少各有 3 点就是三面都守住。并列或无人投票时处境不变，加赛只计个人分。每局选项顺序开局抽定，续玩不重抽。同机终轮可保留战绩同桌再战，优先新题。揭晓三十秒后任一席可推进下一轮，好友自动同步，也可点击刷新。揭晓后在菜单的本局记录查看所有身份。'

function fresh() {
    return {}
}

// —— 派对吐槽风文案层（只改 client 显示，不动 rules 接口）——
const qPolish = {
    '只能留下一种超能力': '超能力大清仓，只能带走一种',
    '全群一起开店，你做什么': '全群合伙开店，你负责哪一摊',
    '独自住进古堡，最怕听到': '一个人住古堡，半夜最怕听见',
    '聚会有人迟到一小时': '饭局有人迟到整整一小时',
    '突然中奖，第一件事': '突然中了大奖，第一件事是',
    '醒来发现成了猫': '一觉醒来，你变成了一只猫',
    '只剩一张船票，你给谁': '船要开了，只剩最后一张票',
    '老板发来“在吗”': '深夜，老板发来一句「在吗」',
    '用一年假期做一件事': '白捡一年假期，你拿它干什么',
    '朋友把你忘了怎么办': '好朋友突然不记得你了',
    '你们三人合租一座岛，谁先醒？': '三人合租一座岛，谁先睁眼',
    '穿回古代，只能带一样东西': '穿越回古代，行李只能带一件',
    '哪条朋友圈最想删掉？': '哪条朋友圈是你的人生污点',
    '假如时间静止十分钟': '全世界暂停十分钟，你先干嘛',
    '只能在群里保留一种功能': '群功能大裁员，只能留一个',
    '如果猫会说话，第一句是？': '你家猫开口说话，第一句是',
    '朋友开了火锅店，你会': '朋友火锅店开业，你怎么捧场',
    '凌晨收到神秘包裹': '凌晨三点，门口多了个包裹',
    '十年后的聚会，谁最晚到？': '十年后聚会，谁压轴迟到',
    '全员参加运动会，你报哪项？': '全群运动会，你报哪个项目',
    '你变成了群里的一个物件': '你变成了群聊里的一个物件',
    '大家一起拍电影，你抢什么岗位？': '全群拍电影，你抢哪个岗位',
    '一次免单机会给谁？': '天降一次免单，你送给谁',
    '突然失去手机一天': '手机被没收整整一天',
    '必须放弃一种味道': '味觉大清仓，必须扔掉一种',
    '世界只剩一种天气': '天气预报只剩一种天气',
    '朋友在台上忘词，你会': '朋友在台上忘词，空气凝固了',
    '从明天开始，哪种天赋最有用？': '明天起白送一种天赋，选哪个',
    '聚餐只剩最后一块蛋糕': '桌上只剩最后一块蛋糕',
    '在博物馆过夜，选哪个展厅？': '博物馆过夜，你睡哪个展厅'
}
const taskFlavor = {
    '孤胆派': ['不跟任何人撞票', '只有自己选这一项才得分'],
    '随大流': ['猜中全桌的选择', '选唯一最高票；并列不得分'],
    '默契派': ['和下一席站在一起', '与下一席同选才得分'],
    '双生派': ['刚好两人，才算同伴', '恰好两人同选才得分'],
    '逆流派': ['不站在最多人的一边', '票数低于最高票才得分'],
    '镜像派': ['和上一席各走一边', '与上一席不同才得分']
}
const seatCols = ['#f1c36e', '#9dd5a8', '#f29073', '#f1e1b7', '#9fc3bd', '#e2aa8f']
const felt='#203935', wool='#182c2b', brass='#c99652', cream='#f6e5bd', varnish='#432d25'
const votePaper=['#f2dfb3','#cedfc0','#efc8ac']
const weave=Array.from({length:120},(_,i)=>[(i*71+13)%359,(i*97+31)%191,i%2])
function tabletop(y,h) {
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,'#162a25');g.addColorStop(.68,'#263e37');g.addColorStop(1,'#172624')
    box(10,y,340,h,g,19)
    for(const [x,dy,i] of weave) {
        if(x<21||x>335||dy>h-8)continue
        line(x,y+dy+3,x+4,y+dy+3,i?'rgba(223,208,133,.19)':'rgba(0,0,0,.25)',1)
    }
    line(28,y+1,332,y+1,'rgba(241,195,110,.38)',1)
}
function partyButton(str,y,fn,x=18,w=324,primary=false,h=46) {
    box(x,y+3,w,h,'#111d1b',9)
    box(x,y,w,h,primary?accent:'#2d4840',9)
    line(x+11,y+2,x+w-11,y+2,primary?'#ffe0a1':'#537567',1.2)
    label(str,x+w/2,y+h/2,16,primary?'#302016':'#f9edce','center',w-14,true)
    hit(x,y,w,h,fn,str)
    if(pulse && Date.now()-pulse.t<150 && pulse.x>=x && pulse.x<=x+w && pulse.y>=y && pulse.y<=y+h)
        box(x,y,w,h,'rgba(255,238,201,.14)',9)
}
function partyRow(items,y) {
    const w=332/items.length
    items.forEach(([s,fn],i)=>partyButton(s,y,fn,18+i*w,w-8))
}
function dashed(x,y,w,col) {
    for(let dx=0;dx<w;dx+=7) line(x+dx,y,x+Math.min(w,dx+4),y,col,1)
}
function cardStock(x,y,w,h,bg,edge,rad=6) {
    box(x,y+3,w,h,'rgba(8,13,13,.42)',rad)
    box(x,y,w,h,bg,rad)
    line(x+7,y+.5,x+w-7,y+.5,edge,1.25)
    line(x+8,y+h-3,x+w-8,y+h-3,'rgba(95,58,32,.23)',1)
}
// One cut-paper family across the cover, seats and ballot cards. Shape depends on seat,
// never on hidden role, so an unopened face cannot become a task hint.
function maskStamp(x,y,r,col,shape) {
    if(r<=0)return
    const k=((shape||0)%6+6)%6
    const crest=[[-.84,-.86,.84,-.86],[-.7,-1,.7,-1],[-.9,-.48,.9,-.48],[-.55,-.96,.55,-.96],[-.9,-.75,.9,-.75],[-.8,-.42,.8,-.42]][k]
    c.save();c.translate(x,y)
    poly([-r,-r*.08,crest[0]*r,crest[1]*r,-r*.22,-r*.5,r*.22,-r*.5,crest[2]*r,crest[3]*r,r,-r*.08,r*.72,r*.53,0,r*.87,-r*.72,r*.53],col)
    const eye=k%3===0?.14:k%3===1?.23:.09
    ell(-r*.37,r*.04,r*.23,r*eye,wool);ell(r*.37,r*.04,r*.23,r*eye,wool)
    line(0,-r*.36,0,r*.3,'rgba(255,246,208,.6)',Math.max(1,r*.045))
    poly([-r*.13,r*.3,r*.13,r*.3,0,r*.48],wool)
    line(-r*.62,r*.4,-r*.3,r*.55,'rgba(55,44,24,.28)',Math.max(1,r*.04))
    line(r*.62,r*.4,r*.3,r*.55,'rgba(55,44,24,.28)',Math.max(1,r*.04))
    c.restore()
}
function theatre(y,h,closed=false) {
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,'#122925');g.addColorStop(.6,'#203932');g.addColorStop(1,'#101e1d')
    box(10,y,340,h,g,17)
    const edge=closed?68:24
    for(const side of [0,1]) {
        const x=side?350-edge:10
        box(x,y,edge,h,'#402b2a',side?0:12)
        for(let k=5;k<edge;k+=7)line(x+k,y+3,x+k+(side?2:-2),y+h-4,k%2?'#513530':'#332525',3)
        line(side?x:x+edge,y+3,side?x:x+edge,y+h-3,brass,1)
    }
    line(34,y+3,326,y+3,'#ab8656',1)
    ell(180,y+h-8,121,9,'rgba(182,154,96,.08)')
}
function publicBallots(r,counts) {
    const readingStart=accessibleText.length
    // Only called after reveal. Counts and options come from the public recap,
    // not the private role, pending vote or full local-room object.
    ell(180,194,157,32,'#142c27');ell(180,194,154,29,'#6b523a');ell(180,192,151,28,'#203d33')
    counts.forEach((n,i)=>{
        const x=19+i*111,w=100,y=146,col=votePaper[i]
        for(let j=Math.min(3,n);j>0;j--)cardStock(x+j*2,y+j*2,w-8,65,'#aa9876','#d2ba89',4)
        cardStock(x,y,w-8,65,col,'#fff2d8',4)
        label('ABC'[i]+' · '+n+' 票',x+(w-8)/2,y+14,15,'#332d23','center',w-14,true)
        for(let j=0;j<r.scores.length;j++) {
            const dx=x+12+(j%10)*7.5,dy=y+30+Math.floor(j/10)*9
            box(dx,dy,4.5,6,n>j?'#43584a':'rgba(73,70,46,.18)',1)
        }
        label(r.q[1][i],x+(w-8)/2,y+55,13,'#403526','center',w-16,true)
    })
    if(accessibleCapture)accessibleText.splice(readingStart,accessibleText.length-readingStart,...counts.map((n,i)=>'ABC'[i]+' · '+r.q[1][i]+' · '+n+' 票'))
}
function sealedVote(r) {
    const left=remaining()
    theatre(54,475)
    topBar(r)
    cardBack(180,194,132,141)
    label('选票已经封好',180,295,23,cream,'center',304,true)
    label('任务与选票已收起',180,328,15,dim)
    label('已投 '+r.total+'/'+r.scores.length,180,366,18,accent,'center',300,true)
    bar(62,389,236,10,r.total/r.scores.length,'#9bb89b')
    label('还差 '+(r.scores.length-r.total)+' 票揭晓',180,423,15,cream)
    if(!left)partyButton('结算本轮',457,()=>send('timeout'),18,324,true)
    else label('全桌剩 '+left+' 秒 · 揭晓后按席公开',180,470,14,dim,'center',322,false,'等待全桌投票；本轮限时三分钟，揭晓后按席公开')
}
function cardBack(x,y,w,h,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle)
    cardStock(-w/2,-h/2,w,h,'#27453a',brass,9)
    box(-w/2+4,-h/2+4,w-8,h-8,brass,7)
    box(-w/2+5,-h/2+5,w-10,h-10,'#284636',6)
    for (let dx=-w/2+20;dx<w/2-15;dx+=15) {
        for(let dy=-h/2+16;dy<h/2-10;dy+=14) {
            if(Math.abs(dx)<w*.26&&Math.abs(dy)<h*.25)continue
            poly([dx-3,dy,dx,dy-2,dx+3,dy,dx,dy+2],'rgba(241,195,110,.28)')
        }
    }
    dot(0,0,Math.min(w,h)*.29,'#1b3028')
    maskStamp(0,0,Math.min(w,h)*.21,accent,0)
    c.restore()
}
function paintGameArt(part,{y,h}) {
    if(part==='resultBody') {
        cardStock(14,254,332,205,'#223a34',brass,10)
        return true
    }
    if(part==='home'||part==='scene'||part==='result'){
        box(0,y,360,h,'#172824')
        theatre(y,h)
        const yy=y+h*.53
        if(part==='result') {
            const scores=S.state?.scores,high=scores?.length?Math.max(...scores):null
            cardBack(180,yy,125,108)
            label(high==null?'本桌记录':'最高任务分 · '+high,180,yy+43,14,cream,'center',150,true)
        } else {
            ell(180,yy+26,124,32,'#70523b');ell(180,yy+22,119,29,'#2a4539')
            for(let i=0;i<5;i++) {
                const [x,dy]=seatXY(i,5,180,yy+17,118,42)
                dot(x,dy,23,'#192c27');maskStamp(x,dy,19,seatCols[i],i)
                dot(x+15,dy+15,8,'#28382d');label(i+1,x+15,dy+15,10,cream,'center',14,true)
            }
            cardBack(180,yy+19,58,66)
            label('看任务 · 暗投票 · 一起揭晓',180,y+h-12,13,cream,'center',300,true)
        }
        return true
    }
    return false
}
const optCols = ['#e6aa84', '#d7c071', '#8fbdb3']

function ell(x, y, rx, ry, color) {
    c.save(); c.translate(x, y); c.scale(rx, ry); c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fillStyle = color; c.fill(); c.restore()
}
function ringArc(x, y, r, frac, color, w) {
    c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac, 0, 1)); c.strokeStyle = color; c.lineWidth = w || 4; c.lineCap = 'round'; c.stroke()
}
function fullRing(x, y, r, color, w) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = color; c.lineWidth = w || 3; c.stroke()
}
function glyph(kind, x, y, s, color) {
    if (kind === 'clock') { fullRing(x, y, s, color, 3); line(x, y, x, y - s * .62, color, 3); line(x, y, x + s * .45, y + s * .2, color, 3) }
    else if (kind === 'heart') { dot(x - s * .38, y - s * .25, s * .42, color); dot(x + s * .38, y - s * .25, s * .42, color); poly([x - s * .78, y - s * .05, x + s * .78, y - s * .05, x, y + s * .95], color) }
    else if (kind === 'cat') { dot(x, y + s * .15, s * .72, color); poly([x - s * .65, y - s * .25, x - s * .5, y - s * .95, x - s * .05, y - s * .45], color); poly([x + s * .65, y - s * .25, x + s * .5, y - s * .95, x + s * .05, y - s * .45], color); dot(x - s * .26, y + s * .1, s * .1, dark); dot(x + s * .26, y + s * .1, s * .1, dark) }
    else if (kind === 'coin') { dot(x, y, s, '#e8b64c'); fullRing(x, y, s * .68, '#b8860b', 2); label('¥', x, y + 1, s * 1.05, '#8a5a00', 'center', s * 2, true) }
    else if (kind === 'boat') { poly([x - s, y + s * .35, x + s, y + s * .35, x + s * .62, y + s * .85, x - s * .62, y + s * .85], color); line(x, y + s * .35, x, y - s * .9, color, 3); poly([x, y - s * .9, x, y + s * .2, x + s * .72, y + s * .2], ink) }
    else if (kind === 'cake') { box(x - s * .85, y - s * .1, s * 1.7, s * .8, color, 4); box(x - s * .85, y - s * .42, s * 1.7, s * .34, ink, 4); dot(x, y - s * .72, s * .26, '#ff5a76'); line(x, y - s * .5, x, y - s * .85, color, 2) }
    else if (kind === 'phone') { box(x - s * .48, y - s * .9, s * .96, s * 1.8, color, 5); box(x - s * .34, y - s * .68, s * .68, s * 1.15, dark, 3); dot(x, y + s * .68, s * .12, dark) }
    else if (kind === 'moon') { dot(x, y, s * .85, color); dot(x + s * .42, y - s * .3, s * .72, shade) }
    else if (kind === 'book') { box(x - s * .75, y - s * .85, s * 1.5, s * 1.7, color, 3); line(x, y - s * .85, x, y + s * .85, dark, 2); line(x - s * .55, y - s * .4, x - s * .15, y - s * .4, dark, 2); line(x + s * .15, y - s * .4, x + s * .55, y - s * .4, dark, 2) }
    else if (kind === 'sun') { dot(x, y, s * .55, '#ffd166'); for (let k = 0; k < 8; k++) { let a = k * Math.PI / 4; line(x + Math.cos(a) * s * .72, y + Math.sin(a) * s * .72, x + Math.cos(a) * s, y + Math.sin(a) * s, '#ffd166', 3) } }
    else if (kind === 'chat') { box(x - s, y - s * .72, s * 2, s * 1.35, color, s * .45); poly([x - s * .3, y + s * .6, x + s * .35, y + s * .6, x - s * .05, y + s * 1.05], color); dot(x - s * .45, y - s * .05, s * .14, dark); dot(x, y - s * .05, s * .14, dark); dot(x + s * .45, y - s * .05, s * .14, dark) }
    else if (kind === 'crown') { poly([x - s, y + s * .6, x - s, y - s * .35, x - s * .42, y + s * .08, x, y - s * .75, x + s * .42, y + s * .08, x + s, y - s * .35, x + s, y + s * .6], '#ffd166'); box(x - s, y + s * .6, s * 2, s * .28, '#e8b64c', 2) }
    else if (kind === 'users') { avatar(x - s * .45, y, s * .62, 1, 1); avatar(x + s * .5, y + s * .12, s * .55, 3, 1) }
    else if (kind === 'bolt') { poly([x + s * .25, y - s, x - s * .55, y + s * .15, x - s * .02, y + s * .15, x - s * .25, y + s, x + s * .55, y - s * .18, x + s * .02, y - s * .18], color) }
    else { for (let k = 0; k < 5; k++) { let a = -Math.PI / 2 + k * Math.PI * 2 / 5; line(x, y, x + Math.cos(a) * s, y + Math.sin(a) * s, color, 3) } dot(x, y, s * .3, color) }
}
function optIcon(text, i) {
    const t = String(text)
    if (/时间|昨天|暂停|静止|迟到|一小时/.test(t)) return 'clock'
    if (/猫/.test(t)) return 'cat'
    if (/钱|中奖|免单|红包|辞职|会员/.test(t)) return 'coin'
    if (/船|岛|海/.test(t)) return 'boat'
    if (/吃|蛋糕|火锅|餐|试吃|试菜|盒饭|甜|辣|咸/.test(t)) return 'cake'
    if (/手机|语音|表情|撤回|红点|朋友圈/.test(t)) return 'phone'
    if (/睡|躺|觉|夜|躲/.test(t)) return 'moon'
    if (/书|公告|百科|合照/.test(t)) return 'book'
    if (/晴|天气|雪|雨/.test(t)) return 'sun'
    if (/朋友|群|人心|认识|陌生人|聚会|客人|上门/.test(t)) return 'heart'
    return ['bolt', 'star', 'chat'][i % 3]
}
function checkBadge(x, y, p) {
    let s = easeBack(clamp(p, 0, 1))
    if (s <= 0) return
    dot(x, y, 9 * s, '#57d977'); fullRing(x, y, 9 * s, ink, 2)
    line(x - 4 * s, y, x - 1 * s, y + 3.4 * s, dark, 2.6); line(x - 1 * s, y + 3.4 * s, x + 4.6 * s, y - 3.6 * s, dark, 2.6)
}
function seatXY(i, n, cx, cy, rx, ry) {
    let a = -Math.PI / 2 + i * Math.PI * 2 / Math.max(n, 1)
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
}
// 投票桌：圆桌 + 席位头像围坐；active 高亮呼吸，votedFn 决定打勾，emptyFrom 起画空席
function tableScene(r, cy, active, votedFn, emptyFrom) {
    let n = Math.max(r.scores.length, emptyFrom || 0)
    const compact=!!votedFn
    const rad=compact?(n<=8?14:10):n<=4?20:n<=8?16:n<=12?12:9
    ell(180,cy+9,139,46,'rgba(7,17,15,.56)')
    ell(180,cy+4,137,45,'#412e26');ell(180,cy,134,45,'#966239')
    ell(180,cy-1,131,42,brass);ell(180,cy-1,127,39,felt)
    ell(180,cy-1,112,32,'#2a4640')
    for(const [x,dy,i] of weave) {
        const y=cy+(dy%65-32)
        if(((x-180)/114)**2+((y-cy)/33)**2<1)line(x,y,x+4,y,i?'#34534a':'#243e38',1)
    }
    cardStock(156,cy-19,48,31,varnish,brass)
    box(166,cy-22,28,5,'#1b1d1b',2)
    maskStamp(180,cy-2,9,accent,0)
    for (let i = 0; i < n; i++) {
        let [x, y] = seatXY(i, n, 180, cy, 132, 47)
        if (compact) {
            // 原椭圆底座的头像和名字会被任务卡盖住；两排按顺时针围桌。
            const split=Math.ceil(n/2), upper=i<split
            const count=upper?split:n-split
            const gap=Math.min(125,300/count)
            x=180+((upper?i:n-i-1)-(count-1)/2)*gap
            y=cy+(upper?-29:29)
        }
        let bob = 0
        if (emptyFrom && i >= r.scores.length) {
            c.save(); c.setLineDash && c.setLineDash([4, 4]); fullRing(x, y, rad, dim, 2); c.restore()
            label('空席', x, y, 10, dim); continue
        }
        if (i === active) {
            let pulse = 1 + Math.sin(T * 4.2) * .09
            c.globalAlpha = .32 + .18 * Math.sin(T * 4.2); dot(x, y + bob, (rad + 9) * pulse, accent); c.globalAlpha = 1
            fullRing(x, y + bob, (rad + 5) * pulse, accent, 3)
        }
        dot(x, y + bob, rad + 2.5, seatCols[i % 6])
        if (compact && n>8) label(String(i+1),x,y+bob,12,wool,'center',23,true)
        else {
            dot(x,y+bob,rad,'#24392f')
            maskStamp(x,y+bob-1,rad*.75,seatCols[i%6],i)
            if (compact) {
                dot(x-14,y+bob+9,9,dark)
                label(i+1,x-14,y+bob+9,12,ink,'center',16,true)
            } else if (n<=10 || i===active) label((r.names||[])[i] || (i+1)+'号',x,y+bob+rad+10,11,i===active?accent:dim,'center',62,i===active)
        }
        if (votedFn && votedFn(i)) {
            let key = 'chk' + r.round + '-' + i + '-' + (r.deadline || 0)
            if (!fx[key]) setFx(key)
            checkBadge(x + rad * .78, y + bob - rad * .78, anim(key, 420))
        }
    }
}
function topBar(r) {
    const readingStart=accessibleText.length
    for (let k = 0; k < 5; k++) {
        let x = 34 + k * 24
        dot(x, 72, k === r.round ? 9 : 6.5, k < r.round ? '#57d977' : k === r.round ? accent : 'rgba(255,249,236,.22)')
        if (k === r.round) label(String(k + 1), x, 72, 10, dark, 'center', 18, true)
        if (k < 4) line(x + 9, 72, x + 15, 72, 'rgba(255,249,236,.3)', 2)
    }
    label(r.round >= 5 ? '决胜轮' : '第 ' + (r.round + 1) + ' / 5 轮', 34, 90, 11, dim, 'left', 110)
    dot(253,74,13,wool)
    maskStamp(253,74,9,seatCols[r.i%6],r.i)
    label('你是 '+(r.i+1)+' 号',276,74,14,accent,'left',72,true)
    if(accessibleCapture)accessibleText.splice(readingStart,accessibleText.length-readingStart,(r.round>=5?'决胜轮':'第 '+(r.round+1)+' / 5 轮')+' · 你是 '+(r.i+1)+' 号')
}
function bigCard(text, sub, y, fn, icon, color, delayKey, idx) {
    const readingStart=accessibleText.length
    hit(18,y,324,46,fn,delayKey ? '投票 '+'ABC'[idx]+' · '+text : text)
    let p = delayKey ? clamp(anim(delayKey, 950) * 1.45 - (idx || 0) * .17, 0, 1) : 1
    let dx = (1 - easeBack(p)) * ((idx || 0) % 2 ? 12 : -12)
    const tint=delayKey?votePaper[idx] : cream
    cardStock(18+dx,y,324,46,tint,'#fff2d8')
    box(26+dx,y+6,45,34,delayKey?optCols[idx]:accent,4)
    if(delayKey) label('ABC'[idx],48+dx,y+23,22,wool,'center',42,true)
    else glyph(icon,48+dx,y+23,11,wool)
    for(let cy=y+5;cy<y+46;cy+=7)dot(78+dx,cy,.75,'#8e7552')
    dot(18+dx,y+23,3,wool);dot(342+dx,y+23,3,wool)
    label(text,91+dx,sub?y+16:y+23,17,'#28251e','left',215,true)
    if(sub)label(sub,91+dx,y+34,12,'#59462e','left',240)
    label('›',329+dx,y+23,19,'#4d3928','center',18,true)
    if(accessibleCapture)accessibleText.splice(readingStart,accessibleText.length-readingStart,(delayKey?'ABC'[idx]+' · ':'')+text+(sub?' · '+sub:''))
}

function art() {
    ell(180, 158, 128, 42, '#5a3d63'); ell(180, 154, 104, 33, '#7a5484')
    box(154, 128, 52, 38, '#3c2a4d', 8); label('?', 180, 147, 24, accent, 'center', 44, true)
    for (let i = 0; i < 5; i++) {
        let [x, y] = seatXY(i, 5, 180, 152, 128, 46)
        let bob = Math.sin(T * 2.6 + i * 1.7) * 3
        dot(x, y + bob, 21, seatCols[i]); avatar(x, y + bob, 18.5, i + 1, i === 2 ? 0 : 1)
        if (i % 2 === 0) glyph('chat', x + 26, y + bob - 22, 9, ink)
    }
    glyph('crown', 180, 84 + Math.sin(T * 3) * 3, 13, '#ffd166')
}

function passed(op) {
    let r = S.state
    if (S.local) {
        if (r.phase === 'vote' && ['vote', 'next', 'start'].includes(op)) switchUser(r.total);
        if (r.phase === 'reveal' || r.phase === 'end') {
            switchUser(0);
            S.cover = false
        }
    }
}

function finishParty(r) {
    if (S.end) return
    const best = Math.max(...r.scores)
    const winners = r.scores.flatMap((score, i) => score === best ? [r.names?.[i] || (i + 1) + '号'] : [])
    const summary = winners.length === 1 ? winners[0] + ' · 全群认证正常人' : winners.length + ' 人并列 · 全群认证正常人'
    S.history = r.history.slice()
    floats.length=0
    finish(summary, (r.scene?r.scene.title+' · '+r.scene.ending+'\n'+r.scene.axes.map((k,i)=>k+' '+r.scene.a[i]).join(' · ')+'\n':'')+'主持人宣布：' + winners.join('、') + ' 以 ' + best + ' 分封神。\n各席得分 ' + r.scores.join(' · ') + '。\n打开本局记录，复盘每一轮的任务与选择。')
}

function revealData(r) {
 if(r.recap){const counts=[0,0,0]
 const rows=r.recap.map(({task,value,scored})=>{if(value>=0)counts[value]++;return {task,choice:r.q[1][value]||'缺席',scored}})
 return {rows,counts}}
    let n = r.scores.length
    let at = r.history.findIndex(s => s.indexOf('第' + (r.round + 1) + '轮') === 0)
    let lines = at >= 0 ? r.history.slice(at + 1, at + 1 + n) : []
    let counts = [0, 0, 0], rows = []
    for (let j = 0; j < n; j++) {
        let s = lines[j] || ''
        let v = r.q[1].indexOf(s.split(' ').slice(2).join(' ').replace(/ \+1$/, ''))
        if (v >= 0) counts[v]++
        rows.push({ task: s.split(' ')[1] || '？？？', choice: v >= 0 ? r.q[1][v] : '缺席', scored: /\+1$/.test(s) })
    }
    return { counts, rows }
}
function questionTopic(prompt) {
    const names=[
        ['时间奇遇',/超能力|时间静止|梦里中奖|穿回古代|未来|一袋土豆|外星人|变成|变成了猫|群主.*读心|天赋/],
        ['好友相处',/朋友|群友|合租|合照|聚会|团建|聚餐|道歉|前任|撞衫|火锅店/],
        ['工作',/老板|开店|抢什么岗位|打工|赔钱|工作|拍电影/],
        ['钱与机会',/中奖|免单|红包/],
        ['休闲和出行',/假期|古堡|船票|博物馆|运动会|天气|味道/],
        ['手机和群聊',/朋友圈|群聊|手机|群里保留|神秘包裹/],
        ['日常想象',/会说话|神秘/]
    ]
    return names.find(([,pattern])=>pattern.test(prompt))?.[0]
}
function historicalBallots(r,target) {
    const topic=questionTopic(r.q[0])
    if(!topic)return []
    const relevant=[]
    let record
    // 第 N 轮的公开记录对应 0 起算 N-1；投票阶段只比较本轮之前。
    for(const line of r.history) {
        const head=/^第(\d+)轮 (.+)$/.exec(line)
        if(head){
            record=Number(head[1])<=r.round && questionTopic(head[2])===topic
                ? {q:head[2], votes:[]} : null
            if(record) relevant.push(record)
            continue
        }
        if(!record)continue
        const vote=/^(\d+)号 \S+ (.+?)(?: \+1)?$/.exec(line)
        if(vote&&vote[2]!=='缺席') record.votes.push([Number(vote[1])-1,vote[2]])
    }
    return relevant.flatMap(({q,votes})=>{
        const counts=new Map()
        for(const [,choice] of votes)counts.set(choice,(counts.get(choice)||0)+1)
        const top=Math.max(...counts.values()), leaders=[...counts].filter(([,n])=>n===top)
        return votes.filter(([seat])=>seat!==r.i && (target<0||seat===target))
            .map(([seat,choice])=>({q,seat,choice,leading:leaders.length===1&&choice===leaders[0][0]}))
    })
}
function voteTips(r) {
    if(fx.clueView===r && fx.clueRole===r.role)return fx.clueData
    fx.clueView=r;fx.clueRole=r.role
    const key=(r.role||'').slice(0,3), n=r.scores.length
    const target=key==='默契派'?(r.i+1)%n:key==='镜像派'?(r.i+n-1)%n:-1
    const who=target>=0?(target+1)+'号':'其他人'
    const goal={
        '孤胆派':'找一项没人撞', '双生派':'找一人同选', '随大流':'猜唯一热门',
        '冷门派':'找有人选的冷门', '均衡派':'找票数适中的选项',
        '逆流派':'避开最高票', '默契派':'和'+who+'同选', '镜像派':'和'+who+'错开'
    }[key] || '按任务投票'
    const votes=historicalBallots(r,target)
    const last=votes[0]
    const tip=last && target>=0?who+'同类旧票：'+last.choice
        : votes.length?'同类旧票：'+votes.filter(v=>v.leading).length+'/'+votes.length+' 投了当时唯一热门'
        : r.round?'无同类旧票 · '+goal:goal+' · 先听大家怎么想'
    return fx.clueData={
        tip, options:[0,1,2].map(i=>'ABC'[i]+' 位 · '+(last?'旧票仅作参考 · ':r.round?'':'首轮 · ')+goal)
    }
}

function headline(r,counts) {
    const active=counts.reduce((a,b)=>a+b,0), high=Math.max(...counts)
    const options=r.q[1].filter((_,i)=>high>0 && counts[i]===high)
    const points=Math.max(...r.scores), leaders=r.scores.flatMap((s,i)=>s===points?[i+1]:[])
    const prefix=r.phase==='end'?'任务积分冠军：':'任务积分领先：'
    return {
        participation:'参与 '+active+'/'+r.scores.length+' · 缺席 '+(r.scores.length-active)+' 席',
        popular:options.length===0?'本轮没有热门选择':options.length===1
            ?'热门选择：'+options[0]+' · '+high+' 票'
            :'并列热门：'+options.join(' / ')+' · 各 '+high+' 票',
        leader:prefix+(leaders.length>1?leaders.length+' 席并列':leaders[0]+'号')+' · '+points+' 分'
    }
}

// 只在公开揭晓后演算；其余人的投票不动，但联动得分也按同一规则重算。
function trialVotes(r, rows, seat) {
    const options = r.q[1], votes = rows.map(row=>options.indexOf(row.choice))
    const shortList = ids => ids.slice(0,3).join('、')+'号'+(ids.length>3?'等'+ids.length+'人':'')
    return options.map((o,i)=>{
        const sim = votes.slice()
        sim[seat] = i
        const results = rows.map((row,j)=>rules.judge(row.task,j,sim))
        const gain = [], loss = []
        results.forEach(({scored},j)=>{
            if (seat!==j && scored!==rows[j].scored) (scored?gain:loss).push(j+1)
        })
        const change = []
        if (gain.length) change.push(shortList(gain)+'改得分')
        if (loss.length) change.push(shortList(loss)+'不再得分')
        return {...results[seat], original:votes[seat]===i, swing:change.join(' · ') || '其余席得分不变'}
    })
}

const seatsPerPage = 4
function reviewVotes(r, rows) {
    const i = fx.trialSeat, n = rows.length
    const turn = d => {fx.trialSeat = (i+n+d)%n}
    tabletop(54,178)
    heading('换票试算',78)
    label('只换一人的票，看看谁跟着翻盘 · 不改实分',180,105,13,dim)
    partyButton('上一席',122,()=>turn(-1),18,84)
    partyButton('下一席',122,()=>turn(1),258,84)
    label((r.names?.[i] || (i+1)+'号')+' · '+rows[i].task,180,145,14,accent,'center',148,true)
    label(qPolish[r.q[0]] || r.q[0],180,190,16,ink,'center',320,true)
    label('原票 · '+rows[i].choice+'   '+(rows[i].scored?'+1':'未得分'),180,214,13,dim)
    if (fx.trialFor!==r || fx.trialAt!==i) {
        fx.trialFor=r
        fx.trialAt=i
        fx.trials=trialVotes(r,rows,i)
    }
    fx.trials.forEach(({scored,reason,original,swing},k)=>{
        const y=231+k*82, col=optCols[k]
        cardStock(18,y,324,76,'#2c463b','#537760',7)
        dashed(27,y+26,306,'#638373')
        box(18,y,6,76,col,3)
        label('ABC'[k]+' · '+r.q[1][k]+(original?'  ✓ 原票':''),34,y+16,15,col,'left',245,true)
        label(scored?'+1':'未得分',328,y+16,14,scored?'#57d977':dim,'right',54,true)
        label(reason,34,y+39,13,ink,'left',294)
        label(swing,34,y+60,12,dim,'left',294)
    })
    partyButton('返回揭晓',488,()=>{fx.revealPage=Math.floor(i/seatsPerPage); delete fx.trialSeat})
}

// 复盘只读揭晓过的公开记录。缺页的旧档标问号，不当作该席失分。
function scoreTrail(r) {
    const trace=r.scores.map(()=>[])
    let round=-1
    for (const line of r.history) {
        const head=/^第(\d+)轮 /.exec(line)
        if (head) {round=Number(head[1])-1; continue}
        const seat=/^(\d+)号 /.exec(line)
        if (!seat || round<0 || round>r.round) continue
        const series=trace[Number(seat[1])-1]
        if (series) series[round]=/ 缺席$/.test(line)?'缺':/ \+1$/.test(line)?'+1':'0'
    }
    return r.scores.map((score,i)=>({i,score,marks:trace[i]}))
        .sort((a,b)=>b.score-a.score || a.i-b.i)
}
function raceLine(r) {
    if (r.phase==='reveal' && r.round===4) return '第一名并列 · 再加赛一轮'
    const top=Math.max(...r.scores), leaders=r.scores.filter(s=>s===top).length
    if (leaders>1) return leaders+' 人并列第一 · '+top+' 分'
    const gap=top-Math.max(...r.scores.filter(s=>s!==top))
    return (r.scores.indexOf(top)+1)+'号领先 '+gap+' 分 · '+(r.phase==='end'?'夺冠':'常规还剩 '+(4-r.round)+' 轮')
}
function showScores(r) {
    if (fx.scoreFor!==r) {fx.scoreFor=r; fx.board=scoreTrail(r)}
    const all=fx.board,start=fx.scorePage*5,n=all.length
    tabletop(54,380)
    heading('积分走势',82)
    label(raceLine(r),180,113,16,'#ffd166','center',320,true)
    label('同分同名次 · 绿格得分，缺席不计分',180,140,13,dim)
    label('名次   席位',70,171,13,dim)
    for(let j=0;j<6;j++) label(j<5?j+1:'加',139+j*28,171,13,j<=r.round?ink:dim)
    label('总分',317,171,13,dim)
    all.slice(start,start+5).forEach(({i,score,marks},k)=>{
        const readingStart=accessibleText.length
        const y=202+k*48,rank=all.findIndex(v=>v.score===score)+1
        const me=!S.local && i===r.i
        cardStock(16,y-20,328,40,me?'#4d5842':k%2?'#30473a':'#243b32','#5c7759',7)
        label(rank,44,y,16,rank===1?'#ffd166':dim,'center',30,true)
        label((i+1)+'号'+(me?'·你':''),89,y,14,ink,'center',63,true)
        for(let j=0;j<=r.round;j++) {
            const x=139+j*28, mark=marks[j]||'?', earned=mark==='+1'
            box(x-12,y-13,24,26,earned?'#6be6a0':dark,6)
            label(mark,x,y,13,earned?dark:dim,'center',22,true)
        }
        label(score,317,y,18,accent,'center',32,true)
        if(accessibleCapture)accessibleText.splice(readingStart,accessibleText.length-readingStart,'名次 '+rank+' · '+(r.names?.[i]||(i+1)+'号')+' · '+Array.from({length:r.round+1},(_,j)=>(j<5?'第'+(j+1)+'轮':'加赛')+' '+(marks[j]==='缺'?'缺席':marks[j]==='+1'?'得1分':marks[j]==='0'?'未得分':'旧记录缺失')).join('；')+' · 累计 '+score+' 分')
    })
    if (start) partyButton('上一组',435,()=>fx.scorePage--,18,90)
    if (start+5<n) partyButton('下一组',435,()=>fx.scorePage++,252,90)
    label((start+1)+'–'+Math.min(n,start+5)+' / '+n,180,459,14,ink)
    partyButton('返回揭晓',492,()=>{delete fx.scorePage})
}

function rematch(r) {
    if (!S.local || r.phase!=='end') return
    const used=new Set(S.local.deck.slice(0,r.round+1)),storyChoice=r.scene?.id
    finishParty(r)
    reset()
    S.active=true
    S.storyChoice=storyChoice
    local(r.scores.length)
    const deck=S.local.deck
    S.local.deck=deck.filter(i=>!used.has(i)).concat(deck.filter(i=>used.has(i)))
    S.state=rules.view(S.local,0)
    delete fx.revealKey
    toast(storyChoice?'战绩已保存 · 情境重新洗牌':'战绩已保存 · 这一桌换新题')
}

function panel(r) {
    if (S.cover) return curtain()
    if (r.phase === 'lobby') {
        tabletop(54,246)
        tableScene(r, 168, r.i, null, Math.max(4, r.scores.length))
        label('派对圆桌 · 等人上桌', 180, 84, 15, accent, 'center', 300, true)
        if (S.local) {
            const n = r.scores.length
            heading('同机传递 · '+n+' 人',279)
            label('从 1 号开始，按座位顺序传手机',180,308,14,dim)
            for(let i=3;i<=8;i++) partyButton(i+'人',334,()=>local(i),18+(i-3)*55,49,i===n,48)
            partyButton('本机情境 · '+(r.scene?.title||'经典随机题')+' ›',383,()=>{
                const ids=[undefined,'island','market']
                S.storyChoice=ids[(ids.indexOf(S.storyChoice)+1)%ids.length]
                local(n)
            },18,324,false,44)
            partyButton('开始五轮博弈',431,()=>send('start'),18,324,true)
            label(r.scene?'五轮定共同结局 · 个人任务各自计分':'独立随机题，每人按秘密任务争分',180,498,14,accent)
            label('投前仅本人可见 · 揭晓后按席公开',180,524,13,dim)
            return
        }
        heading('已有 ' + r.scores.length + ' 人入座');
        paragraph('你是 ' + (r.i + 1) + ' 号，满三人房主就能敲锣开局。', 354)
        if (!r.i) partyButton('开始五轮博弈', 425, () => r.scores.length < 3 ? toast('人还没齐，再拉几个倒霉蛋') : send('start'), 18, 324, true);
        else {
            box(18, 425, 324, 46, shade, 14)
            label('等房主敲锣' + '·'.repeat(1 + Math.floor(T * 2) % 3), 180, 448, 15, dim)
        }
        for (let k = 0; k < 3; k++) dot(156 + k * 24, 502, 7, k < r.scores.length ? '#57d977' : 'rgba(255,249,236,.2)')
        label(r.scores.length >= 3 ? '人齐了，好戏开场' : '还差 ' + (3 - r.scores.length) + ' 人才能开局', 180, 528, 13, dim)
        return
    }
    if (r.phase === 'reveal' || r.phase === 'end') {
        const finalRound = r.phase === 'end'
        let n = r.scores.length, data = revealData(r), counts = data.counts, rows = data.rows
        const key = 'rev' + r.round + '-' + (r.deadline || 0) + '-' + (S.room || '')
        if (fx.revealKey !== key) {
            fx.revealKey = key
            // 同一轮的重绘、房间同步保留手动翻页；重新打开时定位本人。同机不标本人。
            fx.revealPage = S.room && r.i>=0 && r.i<n ? Math.floor(r.i/seatsPerPage) : 0
            delete fx.trialSeat
            delete fx.scorePage
            setFx(key)
        }
        if (fx.trialSeat != null) return reviewVotes(r, rows)
        if (fx.scorePage != null) return showScores(r)
        tabletop(54,322)
        label(r.round>=5?'决胜轮':'第 '+(r.round+1)+' / 5 轮',28,74,14,cream,'left',86,true)
        heading(finalRound ? '终轮揭晓' : '本轮揭晓', 74)
        label(S.local?'公开记分':'你是 '+(r.i+1)+' 号',332,74,14,accent,'right',88,true)
        label(qPolish[r.q[0]] || r.q[0],180,103,17,ink,'center',310,true)
        const summary=headline(r,counts)
        label(summary.participation,180,129,14,cream,'center',320,true)
        const rp = anim(key, 1900)
        publicBallots(r,counts)
        box(18,226,324,35,'rgba(255,209,102,.13)',7)
        label(counts.every(n=>!n)?'无人投票 · 没有热门':counts.filter(n=>n===Math.max(...counts)).length>1?'本轮平票 · 并列热门':summary.popular,29,235,13,cream,'left',305,true)
        label(summary.leader,29,252,13,accent,'left',305,true)

        // 3～20 席每页 4 人，保留完整任务、选择及累计分，不挤成缩略网格。
        const pages = Math.ceil(n / seatsPerPage)
        const start = fx.revealPage * seatsPerPage
        rows.slice(start, start + seatsPerPage).forEach((row, k) => {
            const readingStart=accessibleText.length
            const j = start + k, y = 264 + k * 29
            const name = r.names?.[j] || (j + 1) + '号'
            const me = !S.local && j===r.i
            cardStock(18,y,324,27,me?'#4d5842':k%2?'#254039':'#2d473d',me?brass:'#56745d',5)
            label(row.scored ? '+1' : row.choice==='缺席'?'—':'0', 32, y + 13.5, 12, row.scored ? '#57d977' : dim, 'center', 22, true)
            label(name, 46, y + 13.5, 12, ink, 'left', 98, true)
            label(row.task, 148, y + 13.5, 12, accent, 'left', 41, true)
            label(row.choice, 190, y + 13.5, 12, ink, 'left', 84)
            if (me) {
                box(277,y+4,19,19,accent,5)
                label('你',286.5,y+13.5,12,wool,'center',17,true)
            }
            label(r.scores[j] + '分', 330, y + 13.5, 12, dim, 'right', 36, true)
            if(accessibleCapture)accessibleText.splice(readingStart,accessibleText.length-readingStart,name+(me?'（你）':'')+' · '+row.task+' · '+row.choice+' · '+(row.scored?'本轮得1分':row.choice==='缺席'?'缺席不计分':'本轮未得分')+' · 累计 '+r.scores[j]+' 分')
        })
        if (pages > 1) {
            if (fx.revealPage > 0) partyButton('上一组', 379, () => fx.revealPage--, 18, 90)
            label('席位 ' + (start + 1) + '–' + Math.min(n, start + seatsPerPage) + ' / ' + n, 180, 402, 13, dim)
            if (fx.revealPage < pages - 1) partyButton('下一组', 379, () => fx.revealPage++, 252, 90)
        } else label(r.scene?.teamLocked?r.scene.ending:r.scene?r.scene.previous:'参加但没达成为 0 分 · 缺席记「—」',180,402,13,dim,'center',320)
        label('每张票都已公开',180,416,11,dim,'center',174)
        if (finalRound) partyButton('查看最终结果', 431, () => finishParty(r), 18, 324, true)
        else if (!r.i || Date.now() + (S.offset || 0) >= r.handoff) partyButton('下一轮', 431, () => send('next'), 18, 324, true)
        else {
            const wait = Math.max(0, Math.ceil((r.handoff - Date.now() - (S.offset || 0)) / 1000))
            box(18, 431, 324, 46, shade, 14); label(wait + ' 秒后全员可推进下一轮', 180, 454, 14, dim,'center',322,false,'等待房主推进；揭晓三十秒后全员可推进')
        }
        partyRow([
            ['换票试算', () => {fx.trialSeat = r.i>=start && r.i<start+seatsPerPage ? r.i : start}],
            ['积分走势', () => {fx.scorePage=0}],
            ['全员记录', () => openPage('本局记录')]
        ],488)
        if(r.scene && !finalRound && r.round!==4)label(r.scene.axes.map((a,i)=>a+' '+r.scene.a[i]).join(' · '),180,546,14,accent)
        if (r.round===4&&!finalRound)label(r.scene?.teamLocked?'共同结局已定 · 加赛只计个人分':'第一名并列 · 下一轮是加赛',180,546,14,accent,'center',320,true)
        if (pages>1 && r.scene?.teamLocked)label(r.scene.ending,180,611,13,cream,'center',320,true)
        if (finalRound && S.local) partyButton('保存战绩 · 同桌再战',548,()=>rematch(r))
        return
    }
    // Private task gets the spotlight; handoff and submitted views never paint this face.
    if(r.voted)return sealedVote(r)
    theatre(54,282)
    topBar(r)
    const tkey='task'+(r.deadline||0)+'-'+r.i+'-'+r.role
    if(!fx[tkey])setFx(tkey)
    const tp=easeOut(anim(tkey,680))
    const roleName=(r.role||'').slice(0,3),flavor=taskFlavor[roleName]||['大桌专属',(r.role||'').split(' · ').pop()]
    dot(57,163,37,'#132b25');fullRing(57,163,36,brass,1)
    maskStamp(57,162,28,seatCols[r.i%6],r.i)
    label((r.i+1)+'号',57,215,19,accent,'center',68,true)
    cardStock(104,112,238,114,tp>.5?'#f5e7c5':'#244639',brass,7)
    if(tp<=.5)label('秘密任务 · 封印解除中',223,167,15,cream,'center',218,true)
    else {
        label('秘密任务 · '+roleName,119,131,17,'#382b1b','left',210,true)
        dashed(119,146,208,'#a9956b')
        label(flavor[0],119,163,14,'#4f3a2f','left',208,true)
        wrap(flavor[1],205,14).slice(0,2).forEach((line,i)=>label(line,119,187+i*19,14,'#4f3a2f','left',208))
    }
    label('这一票，只给你看',180,243,13,accent,'center',316,true)
    heading(qPolish[r.q[0]] || r.q[0], 268)
    let n = r.scores.length, left = remaining()
    label('已投 ' + r.total + '/' + n, 18, 300, 13, dim, 'left', 80, true)
    bar(86, 294, 176, 12, n ? r.total / n : 0, '#57d977')
    fullRing(306, 300, 15, 'rgba(255,249,236,.2)', 4)
    ringArc(306, 300, 15, left / 180, left <= 30 ? '#ff5a76' : accent, 4)
    label(String(left), 306, 300, 13, left <= 30 ? '#ff5a76' : ink, 'center', 28, true,'本轮限时三分钟；点击倒计时或「查看剩余时间」查询')
    if(left)hit(282,278,48,44,partyTime,'查看剩余时间')
    const extra = r.round>=5 && r.scene?.teamLocked
    const tips = r.scene&&!extra?{tip:r.scene.previous,options:r.scene.effects}:voteTips(r)
    label(extra?'加赛只计个人分 · 不改变共同结局':tips.tip,180,315,12,dim)
    if(left)label(S.local?'点一张票，随后交给下一席':'点一张票，封好后等待揭晓',180,332,12,cream)
    if (!left) {
        label('时间到，没投票的自动缺席', 180, 360, 13, '#ff5a76')
        partyButton('结算本轮', 380, () => send('timeout'), 18, 324, true)
        glyph('clock', 52, 403, 13, dark)
    } else {
        if(r.scene){
            const axes = r.scene.axes.map((a,i)=>a+' '+r.scene.a[i]).join(' · ')
            label(extra?r.scene.ending:axes+('teamLocked' in r.scene?' · 目标各3':''),180,581,13,accent)
        }
        if(r.redraw)partyButton('换一次秘密任务 · 整场仅一次',515,()=>send('redraw'))
        r.q[1].forEach((s, i) => bigCard(s, tips.options[i], 343 + i * 55, () => { sfx('good'); buzz(); send('vote', i) }, optIcon(s, i), optCols[i], tkey, i))
    }
    if(S.local)partyButton('遮住任务',588,lockSeat,18,324,false,44)
}

const rules = require('./rules')
let busy = false,
    cloudReady = false,
    pollAt = 0,
    failures = 0

function tick() {
    // 非正常断线有时没有失败回调。旧请求即使迟到，也不能覆盖新快照。
    if (busy && (busy.target!==S || Date.now()>=busy.until)) {
        busy=false
        pollAt=0
    }
    if (S.roomExpired) return
    if (S.room && S.state && !busy && !S.invitation && Date.now() > pollAt) {
        let r = S.state
        if (r.phase === 'end' || !S.syncDue && !failures && pollAt && r.phase==='vote' && !r.voted && remaining()>0) return
        send('read')
    }
}

// 菜单与切后台共用遮屏钩子，不修改投票截止时间。
// 立刻重绘，避免系统预览及回前台第一帧仍显示任务。冷启动也先落幕。
function lockSeat() {
    if (S.local && S.state?.phase === 'vote' && !S.cover) {
        switchUser(S.user)
        return true
    }
}
function gamePauseClock() {
    if (S.local?.phase==='vote') S.clockSample={at:Date.now(),deadline:S.local.deadline}
    if (lockSeat()) render()
}
function invite(id) {
    // 迁移存档或回拨系统时钟：只修复本地局的异常余量，正向离线照常扣时。
    if (S.local?.phase==='vote') {
        const now=Date.now(), saved=S.clockSample, due=S.local.deadline
        const lastLeft=saved?.deadline===due ? Math.max(0,due-saved.at) : 180000
        const capped=now+Math.min(180000,lastLeft)
        if (due>capped) {
            S.local.deadline=capped
            S.state=rules.view(S.local,S.user)
            delete S.clockSample
            save()
        }
    }
    lockSeat()
    if (S.room) pollAt=0
    if(id&&S.room===id&&!S.end){popup='';S.active=true;S.paused=false;pollAt=0;return}
    if (id && /^[a-f0-9]{32}$/.test(id) && S.room !== id) {
        if(!S.invitation)S.beforeInvite=!!S.active;S.invitation = id;
        S.active = true;
        popup = '';
        save()
    }
}

function local(n) {
    S.local = rules.create(0, '玩家1');
    if(S.storyChoice)rules.openLocal(S.local,S.storyChoice);
    for (let i = 1; i < n; i++) rules.act(S.local, i, {
        op: 'join', name: '玩家' + (i + 1)
    }, Date.now())
    S.user = 0;
    S.state = rules.view(S.local, 0);
    S.history = []
}

function remaining() {
    return clamp(Math.ceil((S.state.deadline-Date.now()-(S.offset||0))/1000),0,180)
}

function send(op, v) {
    if (busy) return
    const a = {
        op,
        room: op === 'join' ? S.invitation : S.room || '',
        round: S.state?.round ?? 0,
        step: S.state?.step ?? 0,
        v: v ?? 0
    }
    if (S.local && op!=='join') {
        try {
            rules.act(S.local, S.user, a, Date.now());
            S.state = rules.view(S.local, S.user);
            S.history = S.state.history;
            passed(op);
            save()
        } catch (e) {
            toast(e.message)
        }
        return
    }
    if (!wx.cloud) return toast('请在微信正式 AppID 下接入云开发')
    const target=S, canRefresh=!!S.room && ['start','vote','redraw','next','timeout'].includes(op)
    if (canRefresh && S.syncDue) return send('read')
    // 只保存“有操作待核对”，不保存网络请求、所投票位或封存预测。
    if (canRefresh) { S.syncDue=true; save() }
    const pending=busy={target,until:Date.now()+15000}
    let reconcile=false
    const failed=message=>{
        if (S!==target || busy!==pending) return
        failures++
        reconcile=canRefresh
        if (!S.syncDue) toast(message)
    }
    const settle=()=>{
        if (busy!==pending) return
        busy=false
        pollAt=Date.now()+(S.syncDue?4000:Math.min(60000,6000*2**Math.min(4,failures)))
        if (reconcile && S===target && !S.invitation) send('read')
    }
    try {
        if (!cloudReady) {
            wx.cloud.init({traceUser:false})
            cloudReady=true
        }
        wx.cloud.callFunction({name:'room',data:a}).then(({result:r})=>{
            if (S!==target || busy!==pending || op==='join' && S.invitation!==a.room) return
            if (r?.error==='房间已过期' && S.room && op!=='join') {
                S.roomExpired=true
                delete S.syncDue
                save()
                return
            }
            if (!r || r.error) return failed(r?.error || '无法进入房间')
            failures=0
            if (op==='join') {reset(); S.active=true}
            S.offset=r.now-Date.now()
            S.room=r.room
            S.state=r.state
            S.history=r.state.history
            delete S.syncDue
            if (op==='join') delete S.invitation
            passed(op)
            save()
        }).catch(()=>failed('连接中断，请刷新进度')).finally(settle)
    } catch (e) {
        failed('云环境尚未就绪，请先同机试玩')
        settle()
    }
}

function enter() {
    illustration();
    heading('选择玩法')
    if (S.invitation) {
        bigCard('接受邀请并替换本局', '上桌！别让全群等你', 380, () => {
            let id = S.invitation;
            S.invitation = id;
            send('join')
        }, 'users', optCols[0], null, 0)
        if (busy) return
        bigCard('取消', '先在门外偷听一会儿', 435, () => {delete S.invitation;S.active=!!S.beforeInvite;delete S.beforeInvite}, 'moon', optCols[2], null, 1)
        return
    }
    bigCard('同机传递 · 3 至 8 人', '选好人数，按座次传手机', 380, () => local(seats), 'phone', optCols[0], null, 0)
    bigCard('微信好友 · 创建房间', '拉全群下水，3 至 20 人', 435, () => send('create'), 'users', optCols[1], null, 1)
    label('好友房间保留 24 小时，需要已部署云开发', 180, 525, 13, dim)
}

function play() {
    if (busy && !S.state) {
        heading('正在与房间同步…');
        return
    }
    if (!S.state || S.invitation) return enter()
    if (S.roomExpired) {
        heading('房间已过期',255)
        paragraph('可以查看本机已同步的记录。',302)
        partyButton('本局记录',358,()=>openPage('本局记录'))
        partyButton('结束本局，返回首页',418,reset,18,324,true)
        return
    }
    if (S.syncDue) {
        heading('正在核对房间进度',248)
        paragraph('以房间已收到的操作为准，\n不会重复提交。',303)
        if (busy) label('等待房间回应…',180,416,16,accent)
        else partyButton('重新核对',393,()=>send('read'),18,324,true)
        return
    }
    panel(S.state)
    if (S.room && !S.end && S.state.phase !== 'end') partyRow([
        [S.state.phase === 'lobby' ? '邀请好友' : '本局记录', S.state.phase === 'lobby' ? share : () => openPage('本局记录')],
        ['刷新进度', () => send('read')]
    ], 563)
}

function switchUser(i) {
    S.user = i;
    S.state = rules.view(S.local, i);
    S.cover = true
    fx.curtainKey = 'cur' + Date.now() + '-' + i
    setFx(fx.curtainKey)
}

function curtain() {
    const p=easeOut(anim(fx.curtainKey||'cur',620))
    theatre(48,544,true)
    ell(180,219,68,11,'rgba(0,0,0,.36)')
    cardBack(180,163-8*(1-p),114,114,(1-p)*.13)
    // The number belongs to the public turn, not the private task or vote.
    dot(180,163,31,'#263d31');fullRing(180,163,29,brass,1)
    label(String(S.user+1),180,163,42,cream,'center',58,true)
    label('背面朝上 · 仅本人翻牌',180,237,14,cream,'center',246,true)
    const left=remaining(), r=S.state
    heading(left?'请交给 '+(S.user+1)+' 号玩家':'本轮投票已截止',261)
    // 与投票、换牌、推进下一轮的热区分离。双击不透传给下一位。
    partyButton(left?'我是 '+(S.user+1)+' 号，查看任务':'结算本轮',282,()=>{
        if (!remaining()) return send('timeout')
        S.cover=false
    },72,216,true,48)
    label('已投 '+r.total+'/'+r.scores.length+' · 全桌剩 '+left+' 秒',180,356,15,left<=30?'#ffb09d':'#ffd166','center',322,false,'已投 '+r.total+'/'+r.scores.length+' · 本轮限时三分钟')
    if(left)partyButton('查看剩余时间',535,partyTime,72,216,false,44)
    label(left?'投完自动遮屏 · 揭晓按席公开':'未投票的席位本轮缺席',180,391,13,ink,'center',244)
    label('把屏幕转向自己，再翻牌',180,423,13,dim,'center',240)
    ;['接手机','独看任务','投完即遮'].forEach((s,i)=>{
        const x=110+i*70
        dot(x,473,10,'#3b5040');label(i+1,x,473,12,cream,'center',18,true)
        label(s,x,498,12,dim,'center',66)
        if(i<2)line(x+16,473,x+54,473,'#657159',1)
    })
}


// Route only the visible layer; each recipient has a distinct focus scope.
// No role/vote/deck enters heading or screen identity. Closed cards never render their front.
function partyTime(){toast('本轮剩余 '+remaining()+' 秒；这是查询时的余量')}
function keyboardScreen(){
    if(S.invitation)return 'party:invitation'
    if(S.roomExpired)return 'party:expired'
    if(S.syncDue)return 'party:sync'
    const r=S.state
    if(!r)return 'party:entry'
    const base='party:'+r.round+':'+r.phase
    if(S.cover)return base+':handoff:'+S.user
    if(r.phase==='vote')return base+':'+(r.voted?'sealed':'private')+':'+r.i
    if(r.phase==='reveal'||r.phase==='end')return base+':'+(fx.trialSeat!=null?'trial':fx.scorePage!=null?'scores':'recap')
    return base
}
function keyboardHeading(){
    if(S.invitation)return '收到好友邀请'
    if(S.roomExpired)return '房间已过期'
    if(S.syncDue)return '正在核对房间进度'
    const r=S.state
    if(!r)return '选择玩法'
    if(S.cover)return remaining()?'交给 '+(S.user+1)+' 号 · 本人翻牌':'本轮投票已截止'
    if(r.phase==='vote')return r.voted?'选票已封好':(r.i+1)+' 号 · 只看自己的任务'
    if(r.phase==='reveal'||r.phase==='end')return fx.trialSeat!=null?'公开票 · 换票试算':fx.scorePage!=null?'公开票 · 积分走势':r.phase==='end'?'终轮揭晓':'本轮揭晓'
    return '派对圆桌 · 等人上桌'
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
const genre='秘密身份·好友博弈'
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
