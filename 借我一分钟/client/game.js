const title = "借我一分钟"
const accent = '#e7a37b',
    seats = 3,
    intro = '借你一分钟，替一个人过完一生。\n下一位，又会把他带去哪里？',
    help = '新同机 2 至 5 人，15 站分 5 棒，首次接棒优先；旧 6 人局可继续。单人由两位 AI 队友轮流接棒，也可指定队友。微信好友房抢棒，不保证每人都能接棒。\n拿到接力棒后，一分钟内最多选三次。时间到没选完，剩下的交给下一位。每棒交接时可选择稳妥直交，积蓄 +1；也可封存预测，猜中亲情 +2、未猜中无加成。旧版好友房会显示当房原规则。\n选择下方列的是基础变化，兑现约定、预测和还债会另外结算。交棒时还可托付 2 积蓄给下一位的一个选项，和预测分开算。选中另加 3 点约定属性，另选退回 1 积蓄。单人送出托付后，电脑在交棒结算有 5 积蓄时也会回赠。每棒最后留下一个约定；下一位把约定属性净增至少 3，再获 3 点。单次积蓄增加至少 3，另奖 2 本金。单人和同机可在入口切换海边的一生 / 小城来信；在线房间沿用海边的一生。小城来信的支线开局抽定，续玩不重抽。走完 15 站，在本局记录回看早年选择的后果：经典篇六处，小城篇七处。'

const kraft='#e9d6af', pale='#f7e6c7', paperInk='#302a23', postDark='#233433',
    postEdge='#857256', postGold='#d9a667', oxblood='#8e4c43', postMetal='#a9c3a9'
const grain=Array.from({length:68},(_,i)=>[i*113%313,i*89%251,i%3])
function postPaper(x,y,w,h,color=kraft,r=5) {
    box(x,y+3,w,h,'rgba(17,19,17,.32)',r)
    box(x,y,w,h,color,r)
    line(x+7,y+.7,x+w-7,y+.7,color===postDark?'#536953':'#ffeece',1.3)
    line(x+8,y+h-2,x+w-8,y+h-2,'rgba(91,61,37,.29)',1)
}
function postButton(str,y,fn,x=18,w=324,primary=false,h=46) {
    postPaper(x,y,w,h,primary?accent:postDark,7)
    label(str,x+w/2,y+h/2,16,primary?paperInk:pale,'center',w-14,true)
    hit(x,y,w,h,fn,str)
    if(pulse && Date.now()-pulse.t<150 && pulse.x>=x && pulse.x<=x+w && pulse.y>=y && pulse.y<=y+h)
        box(x,y,w,h,'rgba(252,231,189,.14)',7)
}
function postRow(items,y) {
    const w=332/items.length
    items.forEach(([s,fn],i)=>postButton(s,y,fn,18+i*w,w-8))
}
function stamp(x,y,size,paper,icon,fg) {
    box(x-size/2,y-size/2,size,size,paper,2)
    for(let u=-size/2+3;u<size/2-1;u+=6) {
        dot(x+u,y-size/2,1.4,postDark);dot(x+u,y+size/2,1.4,postDark)
        dot(x-size/2,y+u,1.4,postDark);dot(x+size/2,y+u,1.4,postDark)
    }
    glyph(icon,x,y,size*.25,fg)
}
function waxEnvelope(x,y,w,h,sealed=true) {
    postPaper(x,y,w,h,kraft,5)
    line(x+1,y+2,x+w/2,y+h*.65,'#b79873',1)
    line(x+w-1,y+2,x+w/2,y+h*.65,'#b79873',1)
    poly([x+2,y+1,x+w-2,y+1,x+w/2,y+h*.61],'#f2dfb7')
    line(x+1,y+h-1,x+w*.4,y+h*.57,'#b79873',1)
    line(x+w-1,y+h-1,x+w*.6,y+h*.57,'#b79873',1)
    if(sealed) {
        const xx=x+w/2,yy=y+h*.57,r=h*.18
        dot(xx,yy+2,r,'#714139');dot(xx,yy,r,oxblood)
        fullRing(xx,yy,r*.75,'#bf7a60',1)
        glyph('heart',xx,yy,r*.45,'#f4bd94')
    }
}
function postcardScene(x,y,w,h,k,tint='#d1b080') {
    postPaper(x,y,w,h,pale,5)
    const ix=x+7,iy=y+7,iw=w-14,ih=h-15
    const g=c.createLinearGradient(0,iy,0,iy+ih)
    g.addColorStop(0,['#53766c','#5d746f','#536367'][k%3])
    g.addColorStop(1,tint)
    box(ix,iy,iw,ih,g,3)
    dot(ix+iw*.73,iy+ih*.27,ih*.1,'#f5c987')
    poly([ix,iy+ih,ix,iy+ih*.59,ix+iw*.22,iy+ih*.41,ix+iw*.43,iy+ih*.6,ix+iw*.66,iy+ih*.44,
        ix+iw,iy+ih*.65,ix+iw,iy+ih],'#456457')
    poly([ix,iy+ih,ix,iy+ih*.78,ix+iw*.3,iy+ih*.64,ix+iw*.5,iy+ih*.79,ix+iw*.82,iy+ih*.63,
        ix+iw,iy+ih*.71,ix+iw,iy+ih],'#2e4b42')
    for(let j=0;j<5;j++) {
        const xx=ix+iw*(.13+j*.074), yy=iy+ih*(.72+(j%3)*.07)
        line(xx,yy-ih*.2,xx,yy,'#2b4637',1)
        poly([xx,yy-ih*.24,xx-ih*.07,yy-ih*.04,xx+ih*.07,yy-ih*.04],'#345143')
    }
    const end=x+w*.8
    poly([x+w*.42,iy+ih,x+w*.59,iy+ih,x+w*.58,iy+ih*.81,end,iy+ih*.7,end-3,iy+ih*.69,x+w*.54,iy+ih*.78],'#b68b60')
}
// 只从规则已核验的公开选择史取图，不猜旧档路线，也不读取封存预测。
function relayPostcards(r) {
    return rules.causalTrail(Array.isArray(r?.history)?r.history:[])[0] || null
}
function memoryPostcard(entry,x,y,w,h,role) {
    postPaper(x,y,w,h,pale,5)
    box(x+6,y+6,w-12,63,postDark,3)
    // 邮票中的物件来自这一站的公开事件，不把属性高低画成未做过的事。
    stamp(x+w/2,y+37,42,role==='起因'?postGold:postMetal,iconFor(entry.scene),paperInk)
    label(entry.stage+' · '+role,x+w/2,y+84,14,'#65513f','center',w-12,true)
    const rows=wrap(entry.choice,w-22,16)
    rows.slice(0,3).forEach((t,i)=>label(t,x+w/2,y+109+i*19,16,paperInk,'center',w-18,true))
    line(x+12,y+h-12,x+w-12,y+h-12,'#c0a882',1)
}
function paintGameArt(part,{y,h}) {
    if(part==='resultBody') {
        postPaper(14,254,332,207,'#253935',6)
        for (const [x,z] of grain) {
            if(z>200)continue
            line(23+(x%308),258+z,24+(x%308),258+z,'rgba(232,211,163,.14)',1)
        }
        return true
    }
    if(part!=='home'&&part!=='scene'&&part!=='result')return false
    // 盖住旧通用人物插画，入口、交接与归档都属于同一条邮路。
    box(0,y,360,h,postDark)
    for(const [x,z] of grain)line(18+x,y+z%h,19+x,y+z%h,'rgba(232,211,163,.12)',1)
    if(part==='result') {
        const pair=relayPostcards(S.state)
        if(pair) {
            memoryPostcard(pair.cause,18,y+5,151,h-24,'起因')
            memoryPostcard(pair.effect,191,y+5,151,h-24,'回响')
            line(172,y+h*.48,188,y+h*.48,postGold,2)
            poly([188,y+h*.48,183,y+h*.48-4,183,y+h*.48+4],postGold)
            label('本局因果邮路 · 其余回响见本局记录',180,y+h-6,12,postMetal,'center',324)
        } else {
            waxEnvelope(99,y+17,162,85,false)
            label('旧局未留完整选择记录',180,y+128,17,pale,'center',320,true)
            label('保留原结局，不补画未记下的经历',180,y+155,13,postMetal,'center',320)
        }
        return true
    }
    const cy=y+h*.60
    line(33,cy,326,cy,postGold,2)
    ;[6,18,35,60,80].forEach((age,i)=>{
        const x=37+i*72
        dot(x,cy,6,postGold)
        label(age+'岁',x,cy+21,12,pale,'center',55,true)
    })
    c.save();c.translate(180,y+45);c.rotate(-.08)
    waxEnvelope(-50,-30,100,60)
    c.restore()
    label('五棒接力，写完同一个人的一生',180,y+h-30,16,pale,'center',320,true)
    label('选择会留下回信，不只是改变数字',180,y+h-9,12,postMetal,'center',320)
    return true
}
function fresh() {
    return {}
}

// —— 人生胶片文案层（只改 client 显示，不动 rules 接口）——
// [新标题, 选项一, 选项二, 旁白, 是否回响]
const evCopy = {
    '六岁 · 捡到一只小狗': ['六岁 · 雨巷里的小狗', '抱回家藏起来', '替它找主人', '它跟了你三条街，尾巴摇得像在求职。'],
    '十二岁 · 夏天太漫长': ['十二岁 · 蝉鸣震耳的夏天', '去小卖部打工', '躲进画室学画', '暑假长得像一辈子，总得塞点什么进去。'],
    '十八岁 · 海边来了封信': ['十八岁 · 海风寄来的信', '坐船去远方看看', '留在老家过日子', '信封上沾着盐，字迹是没见过的远方。'],
    '二十岁 · 旧友想创业': ['二十岁 · 旧友深夜来敲门', '把积蓄借给他', '干脆加入团队', '他眼睛发亮，像揣着一整张藏宝图。'],
    '二十四岁 · 房租涨价': ['二十四岁 · 房东涨了房租', '搬去更远的郊外', '和朋友挤一挤', '城市的灯火很贵，合租的笑声便宜些。'],
    '二十八岁 · 遇见心上人': ['二十八岁 · 雨天共撑一把伞', '把心意说出口', '先把工作做完', '伞向她那边倾了大半，你的肩膀全湿了。'],
    '三十岁 · 闲置老宅': ['三十岁 · 祖宅的门锁生了锈', '改成一间书店', '改成临海民宿', '推开门，灰尘在阳光里像一场慢雪。'],
    '三十五岁 · 父亲退休': ['三十五岁 · 父亲交回了工牌', '陪他去看海', '送他一台相机', '他站在阳台上，忽然不知道手该放哪。'],
    '四十岁 · 地铁口的人群': ['四十岁 · 地铁口的人潮', '停下画一张速写', '赶去开那场会', '人潮里每个人的脸，都像一页没读完的书。'],
    '四十五岁 · 老同学来访': ['四十五岁 · 老同学拎着酒来', '下厨做一桌菜', '聊聊新项目', '他胖了，你也一样，笑起来还是少年。'],
    '五十岁 · 雨季漏水': ['五十岁 · 雨季，屋顶漏了', '爬上去修好它', '搬去南方晒太阳', '脸盆接水的声音，敲了一整夜的鼓。'],
    '五十五岁 · 一笔遗产': ['五十五岁 · 一笔意外的遗产', '捐给山里的学校', '投进一片茶园', '钱来得突然，像命运临时改了剧本。'],
    '六十岁 · 退休生活': ['六十岁 · 闹钟终于失业了', '在社区教孩子画画', '坐船周游列岛', '清晨醒来不用赶路，日子忽然变宽了。'],
    '七十岁 · 整理相册': ['七十岁 · 相册里的旧时光', '去找回老朋友', '办一场摄影展', '照片里的人都在笑，好像从未走散。'],
    '八十岁 · 最后的信': ['八十岁 · 最后一封信', '写给家人', '写给世界', '笔尖有点抖，但每个字都站得很稳。'],
    '二十岁 · 老狗陪你搬家': ['二十岁 · 老狗陪你搬家', '租带院子的房子', '干脆回家住', '回响：六岁抱回家的那只狗，如今陪你挑房子。', 1],
    '二十岁 · 狗主人寄来感谢信': ['二十岁 · 一封迟到的感谢信', '和他一起创业', '拜他为师学手艺', '回响：替小狗找主人的那天，埋下了这封信。', 1],
    '二十八岁 · 旧老板想挽留你': ['二十八岁 · 旧老板亲自挽留', '留下当店长', '开自己的小店', '回响：打工的夏天没白过，老板记得你的好。', 1],
    '二十八岁 · 第一幅画被看中': ['二十八岁 · 第一幅画被看中', '卖掉它还债', '送给心上人', '回响：十二岁躲进画室的少年，终于被看见了。', 1],
    '三十岁 · 再次收到海岛来信': ['三十岁 · 海岛又来信了', '去住进灯塔', '把故事拍成电影', '回响：十八岁那封信，原来还有下文。', 1],
    '三十岁 · 祖宅屋檐漏雨': ['三十岁 · 祖宅屋檐漏雨', '开一家民宿', '改成社区书屋', '回响：留在老家的选择，在屋檐下生了根。', 1],
    '四十五岁 · 郊外通了地铁': ['四十五岁 · 郊外通了地铁', '开一间花店', '卖房去远行', '回响：当年搬去的远郊，如今成了热闹地段。', 1],
    '四十五岁 · 旧室友成了作家': ['四十五岁 · 旧室友成了作家', '和他合作出版', '陪他去采风', '回响：合租时挤过的那间小屋，写进了书里。', 1],
    '五十五岁 · 父亲想再看海': ['五十五岁 · 父亲想再看海', '搬去海边陪他', '复原那条旧渡轮', '回响：三十五岁陪他看的那片海，他一直记得。', 1],
    '五十五岁 · 相机里有卷旧底片': ['五十五岁 · 一卷没冲洗的底片', '办家庭影展', '寻访照片里的人', '回响：送父亲的相机，替你们留住了时间。', 1],
    '七十岁 · 那张地铁速写上了报纸': ['七十岁 · 速写登上了报纸', '寻找画中人', '捐给美术馆', '回响：四十岁停下画的那张速写，走了三十年。', 1],
    '七十岁 · 老同事来信': ['七十岁 · 老同事的信', '和他重聚', '把经验传下去', '回响：赶去开的那场会，换来了一生的交情。', 1]
}
const ages = [6, 12, 18, 20, 24, 28, 30, 35, 40, 45, 50, 55, 60, 70, 80]
const seasons = [
    { sky: '#7fb2d9', ground: '#5d8a5a', tree: '#e8a7bf', name: '春' },
    { sky: '#5aa7c7', ground: '#4e7d4a', tree: '#3a7d4f', name: '夏' },
    { sky: '#c98a5e', ground: '#8a6a45', tree: '#d97b3f', name: '秋' },
    { sky: '#8fa3bf', ground: '#dfe6ee', tree: '#eef3f8', name: '冬' }
]
const statMeta = [['积蓄', 'coin', '#e8b64c'], ['亲情', 'heart', '#ff8fab'], ['梦想', 'star', '#8ecae6']]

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
    if (kind === 'dog') {
        ell(x, y + s * .25, s * .95, s * .58, color); dot(x + s * .85, y - s * .3, s * .52, color)
        poly([x + s * .5, y - s * .62, x + s * .78, y - s * 1.05, x + s * .95, y - s * .5], color)
        dot(x + s * 1.02, y - s * .38, s * .1, dark); dot(x + s * 1.32, y - s * .18, s * .14, dark)
        line(x - s * .85, y, x - s * 1.3, y - s * .55 + Math.sin(T * 9) * s * .18, color, 4)
        line(x - s * .55, y + s * .7, x - s * .55, y + s * 1.15, color, 4); line(x + s * .55, y + s * .7, x + s * .55, y + s * 1.15, color, 4)
    } else if (kind === 'letter') {
        box(x - s, y - s * .68, s * 2, s * 1.36, ink, 4); poly([x - s, y - s * .68, x + s, y - s * .68, x, y + s * .25], color); dot(x, y + s * .05, s * .2, '#ff5a76')
    } else if (kind === 'camera') {
        box(x - s, y - s * .62, s * 2, s * 1.3, color, 6); box(x - s * .35, y - s * .92, s * .7, s * .34, color, 3)
        dot(x, y + s * .05, s * .48, dark); dot(x, y + s * .05, s * .26, '#8ecae6'); dot(x + s * .72, y - s * .35, s * .13, '#ff5a76')
    } else if (kind === 'house') { house(x, y + s * .9, s * .95, color) }
    else if (kind === 'boat') {
        poly([x - s, y + s * .35, x + s, y + s * .35, x + s * .6, y + s * .9, x - s * .6, y + s * .9], color)
        line(x, y + s * .35, x, y - s * .95, color, 3); poly([x, y - s * .95, x, y + s * .2, x + s * .75, y + s * .2], ink)
        line(x - s * 1.1, y + s * 1.15, x + s * 1.1, y + s * 1.15, '#8ecae6', 3)
    } else if (kind === 'book') {
        box(x - s * .78, y - s * .9, s * 1.56, s * 1.8, color, 3); line(x, y - s * .9, x, y + s * .9, dark, 2)
        line(x - s * .58, y - s * .45, x - s * .16, y - s * .45, dark, 2); line(x + s * .16, y - s * .45, x + s * .58, y - s * .45, dark, 2)
    } else if (kind === 'heart') { dot(x - s * .38, y - s * .25, s * .42, color); dot(x + s * .38, y - s * .25, s * .42, color); poly([x - s * .78, y - s * .05, x + s * .78, y - s * .05, x, y + s * .95], color) }
    else if (kind === 'coin') {
        dot(x,y,s,'#e8b64c');fullRing(x,y,s*.68,'#b8860b',2)
        const capture=accessibleCapture;accessibleCapture=false
        label('¥',x,y+1,s*1.05,'#8a5a00','center',s*2,true)
        accessibleCapture=capture
    }
    else if (kind === 'train') {
        box(x - s * .95, y - s * .85, s * 1.9, s * 1.45, color, 7); box(x - s * .72, y - s * .62, s * 1.44, s * .55, dark, 4)
        dot(x - s * .45, y + s * .85, s * .22, ink); dot(x + s * .45, y + s * .85, s * .22, ink); line(x - s * 1.15, y + s * 1.12, x + s * 1.15, y + s * 1.12, dim, 3)
    } else if (kind === 'paint') {
        box(x - s * .85, y - s * .95, s * 1.7, s * 1.35, ink, 3); dot(x - s * .35, y - s * .45, s * .26, '#ffd166')
        poly([x - s * .8, y + s * .4, x - s * .1, y - s * .25, x + s * .35, y + s * .4], '#5d8a5a'); poly([x + s * .05, y + s * .4, x + s * .55, y - s * .1, x + s * .85, y + s * .4], '#3a6e4f')
        line(x - s * .5, y + s * .4, x - s * .75, y + s * 1.1, color, 4); line(x + s * .5, y + s * .4, x + s * .75, y + s * 1.1, color, 4)
    } else if (kind === 'tea') {
        box(x - s * .75, y - s * .35, s * 1.5, s * .95, color, 6); fullRing(x + s * .92, y + s * .12, s * .34, color, 4)
        for (let k = -1; k <= 1; k++) { c.strokeStyle = 'rgba(255,249,236,.65)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + k * s * .38, y - s * .6); c.bezierCurveTo(x + k * s * .38 - 5, y - s * .95, x + k * s * .38 + 5, y - s * 1.1, x + k * s * .38, y - s * 1.4); c.stroke() }
    } else if (kind === 'phone') { box(x - s * .48, y - s * .9, s * .96, s * 1.8, color, 5); box(x - s * .34, y - s * .68, s * .68, s * 1.15, dark, 3); dot(x, y + s * .68, s * .12, dark) }
    else if (kind === 'key') { fullRing(x - s * .45, y, s * .48, color, 5); line(x - s * .05, y, x + s * .95, y, color, 5); line(x + s * .65, y, x + s * .65, y + s * .45, color, 5); line(x + s * .95, y, x + s * .95, y + s * .55, color, 5) }
    else if (kind === 'sun') { dot(x, y, s * .55, '#ffd166'); for (let k = 0; k < 8; k++) { let a = k * Math.PI / 4; line(x + Math.cos(a) * s * .72, y + Math.sin(a) * s * .72, x + Math.cos(a) * s, y + Math.sin(a) * s, '#ffd166', 3) } }
    else if (kind === 'moon') { dot(x, y, s * .85, color); dot(x + s * .42, y - s * .3, s * .72, shade) }
    else { for (let k = 0; k < 5; k++) { let a = -Math.PI / 2 + k * Math.PI * 2 / 5; line(x, y, x + Math.cos(a) * s, y + Math.sin(a) * s, color, 3.4) } dot(x, y, s * .3, color) }
}
function iconFor(text, fallback) {
    const t = String(text)
    if (/狗/.test(t)) return 'dog'
    if (/钥匙/.test(t)) return 'key'
    if (/信|底片|相册|照片/.test(t)) return 'letter'
    if (/相机|摄影|影展|电影/.test(t)) return 'camera'
    if (/船|海|岛|灯塔|渡轮/.test(t)) return 'boat'
    if (/地铁|火车/.test(t)) return 'train'
    if (/画|速写|美术/.test(t)) return 'paint'
    if (/茶/.test(t)) return 'tea'
    if (/书店|书屋|出版|作家|学校/.test(t)) return 'book'
    if (/房|宅|家|民宿|院子|屋顶|漏/.test(t)) return 'house'
    if (/心上人|心意|家人|朋友|父亲|同学|室友|同事/.test(t)) return 'heart'
    if (/积蓄|遗产|卖|投资|打工|店长|创业|花店|项目/.test(t)) return 'coin'
    if (/手机/.test(t)) return 'phone'
    if (/南方|太阳|夏天/.test(t)) return 'sun'
    return fallback || 'star'
}
function copyOf(r) {
    let q = r.q || []
    return evCopy[q[0]] || [q[0] || '', q[1] || '', q[2] || '', '']
}
// 人物剪影：随年龄长高、成年挺拔、老年佝偻拄杖
function person(x, ground, age, coat) {
    let h = age <= 6 ? 46 : age <= 12 ? 60 : age <= 18 ? 76 : age <= 55 ? 84 : age <= 70 ? 78 : 70
    let bend = age >= 70 ? 9 : age >= 60 ? 4 : 0
    let swing = Math.sin(T * 5.2) * (age >= 70 ? 4 : 8)
    let hipY = ground - h * .48, shY = ground - h * .82, headR = age <= 12 ? h * .17 : h * .135
    ell(x, ground + 3, h * .34, 5, 'rgba(0,0,0,.3)')
    line(x, hipY, x + swing, ground, '#2c2c3a', 6); line(x, hipY, x - swing, ground, '#3a3a4d', 6)
    poly([x - h * .17, hipY + 4, x + h * .17, hipY + 4, x + bend + h * .13, shY, x + bend - h * .13, shY], coat)
    line(x + bend, shY + 4, x + bend - swing * .8, hipY + 8, coat, 6)
    line(x + bend, shY + 4, x + bend + swing * .8, hipY + 8, coat, 6)
    // 围巾随风
    poly([x + bend - 3, shY + 2, x + bend - 20 - Math.sin(T * 6) * 4, shY + 10, x + bend - 4, shY + 13], accent)
    avatar(x + bend, shY - headR - 2, headR, age >= 60 ? 2 : 1, age >= 80 ? 0 : 1)
    if (age >= 60) line(x + bend + swing * .8, hipY + 8, x + bend + 16, ground, '#8a5a33', 4)
    if (age <= 18) box(x - h * .3, shY + 2, h * .2, h * .3, '#e8b64c', 4)
}
function filmStrip(r, es) {
    const capture=accessibleCapture; accessibleCapture=false
    box(0,54,360,44,'#293b36')
    line(10,60,350,60,'rgba(238,207,164,.34)',1)
    line(10,92,350,92,'rgba(238,207,164,.34)',1)
    for(let x=14;x<349;x+=9)line(x,76,x+5,76,'#a79b77',1.3)
    for (let k = 0; k < 15; k++) {
        let x = 180 + (k - es) * 38
        if (x < 8 || x > 352) continue
        let cur = k === r.step, past = k < r.step
        let rad = cur ? 13 + Math.sin(T * 4) * 1.2 : 8
        if (cur) { c.globalAlpha = .35; dot(x, 76, rad + 7, accent); c.globalAlpha = 1 }
        dot(x,76,rad,cur?accent:past?postMetal:'#485b51')
        label(cur?ages[k]+'岁':String(ages[k]),x,76,cur?12:10,cur||past?paperInk:pale,'center',33,true)
    }
    accessibleCapture=capture
    if(capture)accessibleText.push('第 '+(r.step+1)+' / 15 站 · '+ages[r.step]+' 岁')
}
function lifeScene(r) {
    let step = clamp(r.step, 0, 14), age = ages[step], sea = seasons[step % 4]
    if (fx.stepSeen === undefined) { fx.stepSeen = r.step; fx.fromStep = r.step }
    if (fx.stepSeen !== r.step) {
        fx.fromStep = fx.stepSeen; fx.stepSeen = r.step; setFx('stepAnim')
        burst(180, 76, accent, 12)
    }
    let es = fx.fromStep + (r.step - fx.fromStep) * easeOut(anim('stepAnim', 760))
    // 明信片的边框/远山为纸画底，天气只影响同一场景的光，不抢故事文字。
    const tint=['#b8b68a','#dbc190','#d5a779','#b2bec0'][step%4]
    postcardScene(10,101,340,153,step,tint)
    const city=step/14
    if(r.chapterTitle) {
        // 老站台跟着年龄变化，不把新篇章画成海边生活的同一张房子。
        box(26,164,92,49,'#82644d',2);box(20,156,104,10,'#465c51',2)
        for(let x=31;x<118;x+=26){box(x,177,18,30,'#344940',1);line(x,179,x+18,179,postGold,1)}
        line(18,216,116,216,'#74604d',3);line(18,222,116,222,'#74604d',2)
        for(let x=22;x<118;x+=11)line(x,214,x,224,'#a78e67',2)
        dot(72,158,12,pale);fullRing(72,158,12,postMetal,2)
        line(72,158,72,150,paperInk,1.5);line(72,158,79,161,paperInk,1.5)
        if(step>=6)box(37,167,69,5,'#c9aa6e',1)
    } else if(step<5)house(59,213,16,'#ab7255')
    else for(let k=0;k<4;k++) {
        const y=213-city*(17+k*6),x=35+k*18
        box(x,y,13,213-y,k%2?'#435747':'#4a5141',1)
        box(x+4,y+4,3,5,'#c9ad71',1)
    }
    if(sea.name==='冬')for(let k=0;k<14;k++)dot(18+(k*67+T*13)%326,112+(k*43+T*17)%107,1.3,pale)
    filmStrip(r, es)
    let coat = ['#e86a5e', '#5aa7c7', '#3a6e8c', '#33526e', '#4a5d8c', '#8c4a6e', '#5d8a5a', '#6e5a3a', '#3a3a4d', '#5a4a6e', '#7d6a4a', '#4a6e5d', '#8c8c8c', '#6e6e7d', '#5a5a6e'][step]
    person(142, 226, age, coat)
    box(124,115,64,18,'#243b32',3)
    label(age+' 岁 · '+sea.name,156,124,11,pale,'center',61,true)
    // 回响/主题物品图标，发光呼吸
    let cp = copyOf(r), echo = !!(cp[4]||r.origin)
    let ix = 258, iy = 172 + Math.sin(T * 2.6) * 4
    if (echo) {
        let key = 'echo' + r.step + '-' + r.q[0]
        if (!fx[key]) { setFx(key); burst(ix, iy, '#ffd166', 14); floatText('命运回响', '#ffd166') }
        c.globalAlpha = .3 + .16 * Math.sin(T * 4.4); dot(ix, iy, 34 + Math.sin(T * 4.4) * 4, '#ffd166'); c.globalAlpha = 1
        fullRing(ix, iy, 30, '#ffd166', 2.5)
        box(ix - 24, iy - 52, 48, 18, '#ffd166', 9); label('回 响', ix, iy - 43, 11, dark, 'center', 44, true)
    }
    stamp(ix,iy,echo?54:46,echo?'#eab877':'#e7cd9f',iconFor(r.q[0]+cp[0]),paperInk)
    // 60 秒倒计时环（持棒时）
    if (r.owner >= 0) {
        let left = remaining(), frac = left / 60
        dot(322, 216, 21, 'rgba(8,8,14,.72)')
        fullRing(322, 216, 18, 'rgba(255,249,236,.2)', 5)
        ringArc(322, 216, 18, frac, left <= 10 ? '#ff5a4e' : accent, 5)
        const capture=accessibleCapture; accessibleCapture=false
        label(String(left),322,216,14,left<=10?'#ff5a4e':ink,'center',34,true)
        accessibleCapture=capture
    }
    // 历史字幕条
    box(14, 228, 332, 24, 'rgba(9,13,25,.78)', 11)
    label(r.wish?'约定 · '+r.wish[0]+'  '+['积蓄','亲情','梦想'][r.wish[1]]+' '+r.a[r.wish[1]]+'/'+(r.wish[2]+3):r.history.length ? r.history[0] : r.chapterTitle?'小城来信 · 从一把旧钥匙开始':'胶片刚刚开机，第一格是六岁的雨巷。', 180, 240, 12, ink, 'center', 316)
}
function playerCount(r) {
    return r.count || S.local?.ids?.length || Math.max(2, r.i + 1, r.owner + 1, r.last + 1)
}
function playerName(r, i) {
    if (S.solo && i > 0) return aiNames[i]
    return (i + 1) + '号'
}
function seatX(i, n) { return 180 + (i - (n - 1) / 2) * Math.min(88, 330 / Math.max(n, 1)) }
// 接力头像行 + 接力棒飞行 + 持棒者倒计时环
function relayRow(r) {
    let n = playerCount(r), cy = 373
    // 大房间不再塞二十个重叠头像，保留接棒所需的本人、持棒人与在场人数。
    if (n>6) {
        box(18,353,324,42,shade,12)
        avatar(42,374,13,r.i+1,r.owner===r.i?1:0)
        label('你是 '+(r.i+1)+' 号',62,374,14,ink,'left',78,true)
        label(r.owner<0?'等待接棒':r.owner===r.i?'你在持棒':(r.owner+1)+' 号持棒',184,374,14,accent,'center',98,true)
        label((r.active??n)+' 人在场',327,374,13,dim,'right',90)
        return
    }
    let targetKey = r.owner >= 0 ? 'o' + r.owner : 'center'
    if (fx.batonKey === undefined) { fx.batonKey = targetKey; fx.batonFrom = [180, cy - 26] }
    if (fx.batonKey !== targetKey) {
        let prev = fx.batonKey
        fx.batonFrom = prev === 'center' ? [180, cy - 26] : [seatX(Number(prev.slice(1)), n), cy - 24]
        fx.batonKey = targetKey; setFx('batonFly')
    }
    for (let i = 0; i < n; i++) {
        let x = seatX(i, n), own = i === r.owner
        if (own) {
            c.globalAlpha = .3 + .15 * Math.sin(T * 4.4); dot(x, cy, 27, accent); c.globalAlpha = 1
            let left = remaining()
            fullRing(x, cy, 23, 'rgba(255,249,236,.18)', 4)
            ringArc(x, cy, 23, left / 60, left <= 10 ? '#ff5a4e' : accent, 4)
        }
        let ar = Math.min(15, 150 / Math.max(n, 1))
        dot(x, cy, ar, own ? accent : shade)
        avatar(x, cy, ar - 2.5, i + 1, own ? 1 : 0)
        if (S.solo && i > 0) { box(x + 8, cy - 19, 24, 13, '#8ecae6', 6); label('AI', x + 20, cy - 12, 9, dark, 'center', 22, true) }
        if (i === r.i) { box(x - 33, cy - 20, 26, 14, accent, 7); label('你', x - 20, cy - 13, 10, dark, 'center', 24, true) }
        if (n <= 6 || own || i === r.i) label(playerName(r, i), x, cy + 21, 11, own ? accent : dim, 'center', 80, own)
        if (own) for (let k = 0; k < 3; k++) dot(x + 26 + k * 7, cy - 14 + Math.sin(T * 6 + k) * 2, 2.4, accent)
    }
    let to = r.owner >= 0 ? [seatX(r.owner, n), cy - 17] : [180, cy - 10 + Math.sin(T * 3.2) * 4]
    let p = easeOut(anim('batonFly', 780))
    let bx = fx.batonFrom[0] + (to[0] - fx.batonFrom[0]) * p
    let by = Math.max(357,fx.batonFrom[1]+(to[1]-fx.batonFrom[1])*p-Math.sin(p*Math.PI)*9)
    for (let k = 1; k <= 3; k++) { c.globalAlpha = .35 / k; dot(bx - (to[0] - fx.batonFrom[0]) * .05 * k, by + k * 3, 4, accent) }
    c.globalAlpha = 1
    c.save(); c.translate(bx, by); c.rotate(-.7 + Math.sin(T * 3) * .12)
    box(-19, -4.5, 38, 9, '#e8b64c', 4.5); box(-19, -4.5, 10, 9, accent, 4); box(9, -4.5, 10, 9, accent, 4); c.restore()
}
function bigCard(text, sub, y, fn, icon, color, idx, name=text) {
    hit(18,y,324,46,fn,name)
    let p = clamp(anim('opt' + fx.stepSeen + '-' + (fx.batonKey || ''), 900) * 1.5 - (idx || 0) * .16, 0, 1)
    if (!fx['opt' + fx.stepSeen + '-' + (fx.batonKey || '')]) { setFx('opt' + fx.stepSeen + '-' + (fx.batonKey || '')); p = 0 }
    let dx = (1 - easeBack(p)) * ((idx || 0) % 2 ? 12 : -12)
    postPaper(18+dx,y,324,46,idx?'#e6d8b7':'#f3dfb9',5)
    stamp(46+dx,y+23,31,color,icon,paperInk)
    line(68+dx,y+7,68+dx,y+39,'#b39773',1)
    label(text,80+dx,sub?y+16:y+23,17,paperInk,'left',235,true)
    if(sub) label(sub,80+dx,y+34,12,'#574637','left',240)
    label('›',326+dx,y+23,20,'#684732','center',18,true)
}
function statCards(r) {
    let joined = r.a.join(',')
    if (fx.prevA && fx.prevA !== joined) {
        let prev = fx.prevA.split(',').map(Number)
        r.a.forEach((v, k) => { if (v !== prev[k]) floatText(statMeta[k][0] + ' ' + (v > prev[k] ? '+' : '') + (v - prev[k]), statMeta[k][2]) })
        setFx('statPop')
    }
    fx.prevA = joined
    let pop = 1 + .22 * (1 - anim('statPop', 480)) * (fx.statPop ? 1 : 0)
    statMeta.forEach((m, k) => {
        let x = 18 + k * 110
        postPaper(x,260,104,40,postDark,5)
        glyph(m[1], x + 20, 276, 10, m[2])
        label(m[0], x + 36, 274, 12, dim, 'left', 40)
        label(String(r.a[k]), x + 88, 275, 17 * pop, m[2], 'center', 36, true)
        bar(x + 12, 290, 80, 6, clamp(r.a[k] / 18, 0, 1), m[2])
    })
}

function art() {
    box(0, 62, 360, 34, 'rgba(8,8,14,.85)')
    for (let k = 0; k < 12; k++) { box(10 + k * 30, 66, 15, 7, ink, 2); box(10 + k * 30, 85, 15, 7, ink, 2) }
    ell(180, 262, 250, 52, '#4e7d4a')
    ;[6, 18, 35, 60, 80].forEach((age, i) => person(56 + i * 62, 238, age, ['#e86a5e', '#3a6e8c', '#5d8a5a', '#8c8c8c', '#5a5a6e'][i]))
    glyph('dog', 96, 224, 13, '#c98a5e')
}

function addCausalTrail(r) {
    const prefix='因果回看'
    if(S.history.some(l=>l.startsWith(prefix)))return
    const path=rules.causalTrail(r.history)
    if(!path.length)return
    S.history=[prefix+' · '+path.length+' 组人生回响',
        ...path.flatMap(({cause,effect})=>[
            cause.stage+'「'+cause.choice+'」→'+effect.scene,
            effect.stage+'那站，你选了「'+effect.choice+'」。'
        ]),...S.history]
}
// 新同机桌优先把接力交给尚未作出任何决定的人。超时不消耗人生站数，
// 下棒仍按已完成的选择记录分配；在线房、旧档与AI不参与此轮转。
function localSeatChoices(r) {
    const seats = Array.from({length:playerCount(r)},(_,i)=>i).filter(i=>i!==r.last)
    if (S.localRotation!==1) return seats
    const served = new Set(r.history.flatMap(line=>{
        const picked = /^(\d+)号 · /.exec(line)
        return picked?[Number(picked[1])-1]:[]
    }))
    const fresh = seats.filter(i=>!served.has(i))
    return fresh.length?fresh:seats
}
function rotateLocalSeat(r, from, dir, seats=localSeatChoices(r)) {
    const n=playerCount(r)
    for(let jump=1;jump<n;jump++){
        const i=(from+n+dir*jump)%n
        if(seats.includes(i))return i
    }
    return from
}
function passed(op) {
    let r = S.state
    if (op==='move' || r.owner!==r.i || S.letter && (S.letter.round!==r.round || S.letter.step!==r.step)) delete S.letter
    if (r.phase === 'end') {
        let best = r.a.indexOf(Math.max(...r.a))
        let title2 = r.matches===4?'隔空知己 · 四次猜中':r.opened===4&&!r.matches?'每次都出乎意料':r.fulfilled===4?'四封回信 · 一生守约':r.sent>=2&&r.sent===r.followed?'双向奔赴 · 不负托付':r.business>=4&&best===0?'从学徒到掌柜':['小城首富 · 账本里的人生', '团圆之家 · 热气腾腾的人生', '追梦旅人 · 向远方的人生'][best]
        const last=r.history.find(s=>/^\d+号 · 八十岁/.test(s)) || ''
        const letter=r.chapterTitle?(last.split('，')[1]||'落笔'):last.includes('写给家人')?'写给家人':last.includes('写给世界')?'写给世界':'落笔'
        const recap=r.chapterTitle?['修好的不只是物件，还有一家店的生计。','小站一直有人等你，灯也为你留着。','那把旧钥匙，最终打开了更远的世界。'][best]:['最多的积蓄，给了他选择的底气。','最深的牵挂，是饭桌上多留的那副碗筷。','那封海边的信，成了他一生的远方。'][best]
        const tip=r.matches===4?'下次试试四棒都守约。':r.sent>=2 && r.followed===r.sent?'下次试试猜中四棒，成为隔空知己。'
            :r.fulfilled===4?'下次试试托付两次，都由下一棒接下。'
            :r.sent?'下次托付至少两次，全部接下。':'下次交棒时，留 2 积蓄托付给队友。'
        const trail=rules.causalTrail(r.history)
        addCausalTrail(r)
        const score='猜中 '+r.matches+'/'+r.opened+' · 守约 '+r.fulfilled+'/4'+(r.sent?' · 托付 '+r.followed+'/'+r.sent:'')
        floats.length=0
        burst(180,150,accent,26)
        bursts.length=0 // 投递回执不被结算粒子遮住
        return finish(title2,(r.chapterTitle?r.chapterTitle+' · ':'')+'八十岁，最后一封信'+letter+'。\n'+recap+'\n'+score+'\n积蓄 '+r.a[0]+' · 亲情 '+r.a[1]+' · 梦想 '+r.a[2]+'。\n'+
            (trail.length?trail.length+' 组人生回响 · 打开本局记录回看':'')+'\n'+tip)
    }
    if(S.solo){S.cover=false;S.user=0}
    if (S.local && !S.solo && r.owner < 0 && r.last === S.user) switchUser(rotateLocalSeat(r,S.user,1))
}

function optionEffects(r, choice, fallback) {
    const delta = r.effects?.[choice]
    if (!delta) return fallback // 兼容仍未升级的云端房间及历史存档
    const changes = delta.flatMap((d, k) => d ? [statMeta[k][0] + (d > 0 ? '+' : '−') + Math.abs(d)] : [])
    if (delta[0] >= 3) changes.push('另赚2本金')
    const refund=r.fund && choice!==r.fund.choice ? 1 : 0
    if (r.a[0]+delta[0]+refund<0) changes.push('另扣2梦想还债')
    return changes.join(' · ') || '属性不变'
}

function busyAI(r) {
    const bot = r.owner < 0 ? (S.nextBot === 2 ? 2 : 1) : r.owner
    paragraph(playerName(r, bot) + ' 正在接棒，完成这一棒后轮到你。', 420)
    postButton('快进到我接棒', 487, () => {
        // 一次认领 + 至多三次行动；仍走真实游戏规则，记录也会保留。
        for (let i = 0; i < 4 && aiTurn(true); i++) {}
    }, 70, 220, false, 44)
}

// 托付与预测共用一次交棒提交。开关留在当前草稿，返回、超时或刷新换棒都不扣款。
function fundingCard(r,letter,offer,next,on,modern) {
    const {choice,axis,cash} = offer
    const target = next[1+choice]
    postPaper(12,101,336,150,'#263a36',6)
    // 公开便笺展开可读；与下方带蜡封的预测信明确分区。
    postPaper(18,130,324,51,pale,3)
    poly([324,130,342,148,324,148],'#b8a185')
    filmStrip(r,r.step)
    label('你选了「'+copyOf(r)[1+letter.v]+'」 · 结算后积蓄 '+cash,180,116,14,ink,'center',320,true)
    label('公开托付 · 选中另加 '+statMeta[axis][0]+' 3',32,143,13,'#735239','left',288,true)
    label('「'+target+'」',32,164,16,paperInk,'left',288,true)
    const slip=on?'#e2ab76':'#e5d0a7'
    postPaper(18,184,324,44,cash<2?'#45554a':slip,4)
    dot(18,206,3,postDark);dot(342,206,3,postDark)
    if (cash<2) label('积蓄不足 2 · 本次可直接交棒',180,206,15,pale)
    else {
        glyph('coin',42,206,11,'#543c2c')
        line(61,190,61,222,'#9d7951',1)
        label(on?'已选托付 · 扣 2 积蓄，点此取消':'托付 2 积蓄给下一棒',
              198,206,16,paperInk,'center',264,true)
        hit(18,184,324,44,()=>{if(!busy)letter.fund=!letter.fund},on?'取消托付 · 保留 2 积蓄':'托付 2 积蓄给下一棒')
    }
    label(S.solo?'AI 积蓄≥5 可回赠 · 另选退 1':'公开便笺 · 另选退 1 · 提交才结算',180,243,12,dim)
    // 房间提供的 cash 已含本次选择、本金和履约。只预扣公开托付，
    // 直交启动金仅计入新版直交，封存的猜测要等下一席选择后才结算。
    const left=cash-(on?2:0)
    for (const [x,text] of [[18,'封存后积蓄 '+left],[184,'直交后积蓄 '+(left+Number(modern))]]) {
        postPaper(x,260,158,40,postDark,5)
        glyph('coin',x+19,280,10,postGold)
        label(text,x+91,280,15,pale,'center',124,true)
    }
}

// 本机把常用交棒与可选玩法分开；选项只留在本席草稿，截止时刻沿用本棒。
function quickHandoff(r,letter,offer,modern) {
    filmStrip(r,r.step)
    // 直交是一张写好就能寄的明信片；没有暗藏的预测，也不附加托付草稿。
    postPaper(18,110,324,338,pale,8)
    label('第 '+(r.step+1)+' / 15 站 · 交给下一棒',38,135,14,'#695240','left',268,true)
    line(34,155,326,155,'#b79c74',1)
    stamp(293,197,44,postMetal,iconFor(copyOf(r)[0]),paperInk)
    label('待寄',293,231,12,'#6b5140','center',49,true)
    label(ages[r.step]+' 岁',40,197,30,paperInk,'left',186,true)
    label('我替他选了',40,237,16,'#695240','left',205)
    wrap(copyOf(r)[1+letter.v],280,22).slice(0,2).forEach((t,i)=>
        label(t,40,278+i*29,22,paperInk,'left',280,true))
    line(34,329,326,329,'#b79c74',1)
    if (offer) label('直交后积蓄 '+(offer.cash+Number(modern))+(letter.fund?' · 不含托付':''),40,358,16,'#6b4e2f','left',280,true)
    label('下一段人生，留给下一位',40,387,14,'#695240','left',280)
    relayCountdown('本棒剩 '+remaining()+' 秒 · 点此报时',40,419,14,remaining()<=10?'#a3392d':'#695240','left',280,true)
    postButton('返回修改选择',459,()=>{if(!busy)delete S.letter},70,220,false,40)
    postButton(modern?'稳妥直交 · 积蓄 +1':'不猜，直接交棒',520,()=>send('move',letter.v),18,324,true)
    postButton(letter.fund?'更多交棒选项 · 有托付草稿':'更多交棒选项 · 预测 / 托付',574,()=>{
        if(!busy)letter.options=true
    },18,324,false,40)
}

function choiceTitle(r,cp,v) {
    if (r.gaps && r.wish) {
        const gap=r.gaps[v], axis=statMeta[r.wish[1]][0]
        return cp[1+v]+' · '+(gap?'还差 '+gap+' '+axis:'兑现 '+axis+'+3')
    }
    if (!r.fund) return cp[1+v]
    const {choice,axis} = r.fund
    return cp[1+v]+' · '+(choice===v?'托付 '+statMeta[axis][0]+'+3':'退回1积蓄')
}

function panel(r) {
    if (S.cover) return curtain()
    const letter=S.letter
    if(letter && (letter.round!==r.round||letter.step!==r.step||letter.seat!==r.i||r.owner!==r.i||!r.upcoming||!remaining()))delete S.letter
    const offer=S.letter && r.offers?.[letter.v]
    const modern=r.letterMode===2 && letter?.letterMode===2
    if(S.letter)bursts.length=0
    if (S.letter && S.local && !S.room && !(letter.options??Boolean(letter.fund||letter.bot))) {
        floats.length=0
        quickHandoff(r,letter,offer,modern)
        return true
    }
    if (!offer) {
        lifeScene(r)
        statCards(r)
    }
    if(S.letter){
        // 上一站的属性动画会盖住托付文案。
        floats.length = 0
        const next=copyOf({q:r.upcoming})
        const fund=!!(offer && offer.cash>=2 && letter.fund)
        if (offer) fundingCard(r,letter,offer,next,fund,modern)
        heading('猜猜下一位 · 密封预测',317)
        if (S.solo) {
            const bot=letter.bot || S.nextBot || 1
            for (const j of [1,2]) postButton((bot===j?'✓ ':'')+aiNames[j].slice(0,3),332,()=>{
                letter.bot=j
            },j===1?16:258,86,bot===j,44)
            label(next[0],180,354,14,accent,'center',150,true)
        } else label(next[0],180,354,16,accent)
        label(modern?'猜中亲情 +2 · 未猜中不加分':'猜中亲情 +2 · 猜错梦想 +2',180,375,13)
        relayCountdown('剩 '+remaining()+' 秒 · 点此报时',180,391,11,dim)
        for(const j of [0,1]) {
            const y=405+j*55
            postPaper(18,y,324,46,j?'#e4d8ba':'#f0dcbc',6)
            waxEnvelope(30,y+11,39,24,true)
            label('封存预测 · '+next[j+1],83,y+23,16,paperInk,'left',237,true)
            hit(18,y,324,46,()=>send('move',letter.v,j,fund),'封存预测 · '+next[j+1])
        }
        postButton(modern?'稳妥直交 · 积蓄 +1':'不猜，直接交棒',520,()=>send('move',letter.v,undefined,fund))
        postButton('返回修改选择', 573, () => { if (!busy) delete S.letter }, S.room ? 18 : 112, S.room ? 194 : 230, false, 40)
        if (S.room) postButton('刷新进度', 573, () => send('read'), 222, 120, false, 40)
        else postButton('收起选项',573,()=>{if(!busy)letter.options=false},18,86,false,40)
        return true // 预测面板独占底部按钮区，房间工具不能覆盖返回。
    }
    let cp = copyOf(r)
    // 雪地和浅色场景可伸到标题区，保留故事画面同时给标题独立的深底。
    postPaper(18,304,324,44,'#263a36',6)
    label(cp[0], 180, 316, 21, ink, 'center', 302, true)
    const message = r.fund ? playerName(r,r.fund.seat)+'托付给「'+cp[1+r.fund.choice]+'」 · '+statMeta[r.fund.axis][0]+' +3'
        : r.step%3===1 && r.receipt
    label(message || r.origin || cp[3] || ('第 ' + (r.step + 1) + ' / 15 站 · 你是 ' + (r.i + 1) + ' 号'), 180, 336, 12, message || cp[4] ? '#ffd166' : dim, 'center', 302)
    relayRow(r)
    if (S.solo && (r.owner > 0 || r.owner < 0 && r.last === r.i)) busyAI(r)
    else if (r.owner < 0) {
        if (r.last === r.i&&r.active!==1) paragraph('棒已交出。看着别人替你过日子，也是一种修行。', 426);
        else {
            postButton('接棒 · 开始一分钟', 403, () => { sfx('good'); buzz(); send('claim') }, 18, 324, true)
            glyph('key', 52, 426, 12, dark)
            label(['这一站，轮到你替他做决定了', '六十秒，三次选择，手别抖', '人生不等人，顶多等你一分钟'][r.step % 3], 180, 472, 12, dim)
            if(S.local && playerCount(r)>5)label('旧六人局 · 只有五棒，不一定人人轮到',180,500,13,pale,'center',280)
        }
    } else if (!remaining()) {
        label('一分钟到，胶片先停在这里', 180, 400, 12, '#ff5a4e')
        postButton('时间到，交棒', 414, () => send('read'))
        glyph('moon', 52, 437, 12, accent)
    } else if (r.owner === r.i) {
        ;[0, 1].forEach(j => bigCard(choiceTitle(r,cp,j), optionEffects(r, j, r.waiting ? '选完揭晓上一位的预测' : r.upcoming ? '下一步可以猜接棒人的选择' : '选了就不能回头'), 404 + j * 55, () => { sfx('good'); buzz(); if(r.upcoming)S.letter={seat:r.i,step:r.step,round:r.round,v:j,...(r.letterMode===2?{letterMode:2}:{})};else send('move', j) }, iconFor(cp[j + 1] + r.q[j + 1], j ? 'moon' : 'sun'), j ? '#8ecae6' : accent, j, '选择 · '+choiceTitle(r,cp,j)))
        if(r.reply&&r.step%3===1)label(r.reply,180,514,12,dim)
        relayCountdown('剩余 '+remaining()+' 秒 · 点此报时',180,540,12,remaining()<=10?'#ff5a4e':dim)
        if(!(r.reply&&r.step%3===1))label(r.waiting?'选完揭晓预测':r.upcoming?'本题选完可预测下一棒':'本棒还剩 '+(3-r.step%3)+' 次选择',180,514,12,dim)
    } else { paragraph(playerName(r,r.owner)+' 正在替整个人生做决定，先别出声。',420);relayCountdown('还剩 '+remaining()+' 秒 · 点此报时',180,492,13,dim) }
    if(!S.room)postButton('返回首页 · 保留进度',560,()=>{lockSeat();S.active=false;S.paused=true},70,220,false,40)
    
}

const rules = require('./rules')
let busy = false,
    cloudReady = false,
    pollAt = 0,
    failures = 0,
    leaveRoomConfirm = null

function tick() {
    // 非正常断线有时没有失败回调。旧请求即使迟到，也不能覆盖新快照。
    if (busy && (busy.target!==S || Date.now()>=busy.until)) {
        busy=false
        pollAt=0
    }
    if (S.roomExpired) return
    if (S.local && !S.invitation && S.state?.owner >= 0 && !remaining()) return send('read')
    aiTurn();
    if (S.room === leaveRoomConfirm) return
    if (S.room && S.state && !busy && !S.invitation && Date.now() > pollAt) {
        let r = S.state
        if (!S.syncDue && !failures && pollAt && r.owner===r.i && remaining()>0) return
        send('read')
    }
}

// 同机持棒人的选择草稿仅在本人接手后恢复。计时继续，超时按规则换人。
function lockSeat() {
    if (S.local && !S.solo && S.state?.owner===S.user && !S.cover) {
        switchUser(S.user)
        return true
    }
}
function gamePauseClock() {
    if (S.local?.owner>=0) S.clockSample={at:Date.now(),deadline:S.local.deadline}
    if (lockSeat()) render()
}
function invite(id) {
    // 迁移存档或回拨系统时钟：只修复本地局的异常余量，正向离线照常扣时。
    if (S.local?.owner>=0) {
        const now=Date.now(), saved=S.clockSample, due=S.local.deadline
        const lastLeft=saved?.deadline===due ? Math.max(0,due-saved.at) : 60000
        const capped=now+Math.min(60000,lastLeft)
        if (due>capped) {
            S.local.deadline=capped
            S.state=rules.view(S.local,S.user)
            delete S.clockSample
            save()
        }
    }
    lockSeat()
    if (S.room) pollAt=0
    if (S.end && S.state?.phase==='end' && S.state.history && !S.history.some(l=>l.startsWith('因果回看'))) {
        const before=S.history
        addCausalTrail(S.state)
        if (before!==S.history) {
            S.record=S.history.slice(0,RECORD_LIMIT)
            save()
        }
    }
    if(id&&S.room===id&&!S.end){popup='';S.active=true;S.paused=false;pollAt=0;return}
    if (id && /^[a-f0-9]{32}$/.test(id) && S.room !== id) {
        if(!S.invitation)S.beforeInvite=!!S.active;S.invitation = id;
        S.active = true;
        popup = '';
        save()
    }
}


const aiNames = ['稳健派AI', '亲情派AI', '追梦派AI']
function solo() { S.solo = true; local(3); S.user = 0; S.state = rules.view(S.local, 0); toast('单人模式：亲情派与追梦派 AI 陪你接力') }
function aiTurn(fast = false) {
    if(!S.solo||!S.local||S.end)return false
    const r=S.local,now=Date.now()
    S.user=0;S.cover=false
    if(r.owner===0||r.step>=15||r.owner<0&&r.last!==0)return false
    if(!fast && now<(fx.aiAt||0))return false
    fx.aiAt=now+900
    if(r.owner<0){
        const seat=S.nextBot===2?2:1
        rules.act(r,seat,{op:'claim',round:r.turn,step:r.step},now)
        S.nextBot=3-seat
    }else if(now>=r.deadline) rules.act(r,0,{op:'read'},now)
    else{
        const seat=r.owner
        const v=rules.prefer(r,seat)
        const handoff=r.step%3===2&&r.step<14
        // AI 也做同样的选择，而非暗看预测；积蓄不足优先争取直交启动金。
        const careful=handoff && r.a[0]<5
        const move={op:'move',round:r.turn,step:r.step,guess:handoff&&!careful?rnd(2):undefined,v,
            ...(handoff?{letterMode:2}:{})}
        // 先由真人选择开启托付玩法，自动和快进都按同一余额门槛回赠。
        if (handoff && r.sent && rules.view(r,seat).offers[v].cash>=5) move.fund=true
        rules.act(r,seat,move,now)
    }
    S.state=rules.view(r,0);S.history=S.state.history;passed('move');save()
    return true
}
function local(n) {
    S.local = rules.create(0);
    if(S.solo)delete S.localRotation
    else S.localRotation=1
    if(S.chapterChoice==='station')rules.openLocal(S.local,'station');
    for (let i = 1; i < n; i++) rules.act(S.local, i, {
        op: 'join'
    }, Date.now())
    S.user = 0;
    S.state = rules.view(S.local, 0);
    S.history = []
}

function remaining() {
    return clamp(Math.ceil((S.state.deadline-Date.now()-(S.offset||0))/1000),0,60)
}

function send(op,v,guess,fund) {
    if (busy) return
    const a = {
        op,
        room: op === 'join' ? S.invitation : S.room || '',
        round: S.state?.round ?? 0,
        step: S.state?.step ?? 0,
        v: v ?? 0
    }
    if(guess!=null)a.guess=guess
    if(fund)a.fund=true
    if (op==='move' && S.state?.upcoming && S.state.letterMode===2 && S.letter?.letterMode===2) a.letterMode=2
    if (S.local && op!=='join') {
        if (S.state?.owner>=0 && !remaining()) a.op=op='read'
        try {
            rules.act(S.local, S.user, a, Date.now());
            // 仅在交棒确实提交后才改队友，返回编辑或超时都保留原来的轮次。
            if (S.solo && op==='move' && [1,2].includes(S.letter?.bot)) S.nextBot=S.letter.bot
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
    const target=S, canRefresh=!!S.room && ['claim','move'].includes(op)
    if (canRefresh && S.syncDue) return send('read')
    // 只保存“有操作待核对”，不保存网络请求、所投票位或封存预测。
    if (canRefresh || op==='leave') { S.syncDue=true; save() }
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
            if (op==='leave' || r.state?.departed) {reset(); S.active=true; save(); return}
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
    heading('选择玩法',271)
    label('15 站 · 5 棒 · 共同写完一生',180,294,12,postMetal,'center',324,true)
    if (S.invitation) {
        bigCard('接受邀请并替换本局', '接过这根棒，续写他的人生', 380, () => {
            let id = S.invitation;
            S.invitation = id;
            send('join')
        }, 'heart', accent, 0)
        if (busy) return
        bigCard('取消', '先让胶片停一停', 435, () => {delete S.invitation;S.active=!!S.beforeInvite;delete S.beforeInvite}, 'moon', '#8ecae6', 1)
        return
    }
    const n=clamp(S.tableSize||seats,2,5)
    for(const [x,symbol,dir,enabled] of [[18,'－',-1,n>2],[284,'＋',1,n<5]]) {
        if(enabled)postButton(symbol,306,()=>{S.tableSize=clamp(n+dir,2,5)},x,58)
        else {
            postPaper(x,306,58,46,'#344640',7)
            label(symbol,x+29,329,16,'#718178','center',44,true)
        }
    }
    label('同机人数   '+n+' 人',180,329,17,'#ffd166','center',184,true)
    bigCard('单人接力 · 立即玩', '你选人生路，两个 AI 队友会自动接棒', 380, solo, 'star', accent, 0)
    bigCard('同机传递 · ' + n + ' 人', '15 站分 5 棒，优先没接过的人', 435, () => local(n), 'phone', '#ffd166', 1)
    bigCard('微信好友 · 创建房间', '好友在线抢棒，不按席位轮流', 490, () => send('create'), 'heart', '#8ecae6', 2)
    postButton('本机篇章 · '+(S.chapterChoice==='station'?'小城来信':'海边的一生')+' ›',548,()=>{
        S.chapterChoice=S.chapterChoice==='station'?undefined:'station'
    },18,324,false,44)
    label('篇章仅用于单人 / 同机 · 续玩沿用已抽路线',180,610,12,dim)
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
        postButton('本局记录',358,()=>openPage('本局记录'))
        postButton('结束本局，返回首页',418,reset,18,324,true)
        return
    }
    if (S.syncDue) {
        heading('正在核对房间进度',248)
        paragraph('以房间已收到的操作为准，\n不会重复提交。',303)
        if (busy) label('等待房间回应…',180,416,16,accent)
        else postButton('重新核对',393,()=>send('read'),18,324,true)
        return
    }
    if (S.room && leaveRoomConfirm === S.room) {
        heading('确认离开房间', 278)
        paragraph('如果你正持有接力棒，离开后会释放给其他人。房间内的人生进度会保留。', 334)
        postRow([
            ['留在房间', () => { leaveRoomConfirm = null }],
            ['确认离开', () => {
                if (busy) return toast('房间正在同步，请稍等再离开')
                leaveRoomConfirm = null;
                send('leave')
            }]
        ], 400)
        return
    }
    const ownsBottom = panel(S.state)
    if (S.room && !S.end && !ownsBottom) postRow([
        ['邀请好友', share],
        ['刷新进度', () => send('read')],
        ['离开房间', () => { leaveRoomConfirm = S.room }]
    ], 558)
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
    const r=S.state,n=playerCount(r),resume=r.owner===S.user
    const g=c.createLinearGradient(0,48,0,598)
    g.addColorStop(0,'#304542');g.addColorStop(1,'#1c2d2c')
    box(10,49,340,544,g,19)
    for(let j=0;j<13;j++) {
        const x=20+j*24
        line(x,59,x+8,59,j%2?accent:postMetal,2)
        line(x,582,x+8,582,j%2?accent:postMetal,2)
    }
    for(const [x,z] of grain) line(23+x,70+z*1.72,24+x,70+z*1.72,'rgba(241,219,187,.15)',1)
    c.save();c.translate(180,174);c.rotate(.06*(1-p))
    waxEnvelope(-102,-56,204,110)
    c.restore()
    label('原封递交 · 仅接棒者打开',180,241,14,pale,'center',270,true)
    heading((resume?'请还给 ':'请交给 ')+(S.user+1)+' 号玩家',261)
    const choices=resume?[]:localSeatChoices(r)
    if (choices.length>1) {
        const pick=d=>switchUser(rotateLocalSeat(r,S.user,d,choices))
        postButton('上一位',282,()=>pick(-1),14,79,false,48)
        postButton('下一位',282,()=>pick(1),267,79,false,48)
    }
    // 不与预测、直接交棒或接棒热区重叠；持棒中途只能由原席位继续。
    postButton('我是 '+(S.user+1)+' 号',282,()=>{
        if (resume && !remaining()) return send('read')
        S.cover=false
    },101,158,true,48)
    if(resume)relayCountdown('本棒剩 '+remaining()+' 秒 · 点此报时',180,356,15,kraft,'center',280,true)
    else label(choices.length>1?'可换人 · 接棒后开始计时':'接棒后开始计时',180,356,15,kraft,'center',220,true)
    label('第 '+(r.step+1)+' 站 · 本棒还可选 '+(3-r.step%3)+' 次',180,388,13,ink,'center',230)
    if (!resume && S.localRotation===1)label('优先还没做过选择的席位',180,415,13,pale,'center',275)
    if (n>5)label('旧六人局 · 只有五棒，不一定人人轮到',180,443,13,pale,'center',280)
}


// Current visible layer only; no sealed guess or another seat's draft enters the bridge.
function keyboardScreen() {
    if(!S.state||S.invitation)return 'relay:entry'
    if(S.roomExpired)return 'relay:expired'
    if(S.syncDue)return 'relay:sync'
    if(S.room&&leaveRoomConfirm===S.room)return 'relay:leave'
    const r=S.state,seat=S.user??r.i
    return 'relay:'+seat+':'+r.round+':'+r.step+':'+(S.cover?'covered':S.letter?(S.letter.options??Boolean(S.letter.fund||S.letter.bot))?'options':'draft':r.owner<0?'claim':r.owner===r.i?'turn':'waiting')
}
function keyboardHeading() {
    if(!S.state||S.invitation)return '选择接力方式'
    if(S.roomExpired)return '房间已过期'
    if(S.syncDue)return '正在核对房间进度'
    if(S.room&&leaveRoomConfirm===S.room)return '确认离开房间'
    const r=S.state
    if(S.cover)return (r.owner===S.user?'请还给 ':'请交给 ')+(S.user+1)+' 号玩家'
    if(S.letter)return S.letter.options?'可选交棒 · 预测与公开托付':'写好这一站 · 一键交棒'
    return '第 '+(r.step+1)+' / 15 站 · '+(r.owner<0?'等待接棒':(r.owner+1)+' 号持棒')
}
function relayCountdown(str,x,y,size=13,color=ink,align='center',max=322,bold=false) {
    label(str,x,y,size,color,align,max,bold,'本棒限时60秒，时间到自动交棒；点倒计时可主动报时。')
    const left=align==='left'?x:align==='right'?x-max:x-max/2
    hit(left,y-11,max,22,()=>toast('本棒剩 '+remaining()+' 秒，时间到自动交棒'),'查看本棒剩余时间')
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
const genre='限时接力·共同写作'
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
