const title = "我死后成了祖宗"
const accent = '#f8ce78',
    intro = '牌位前香火未冷，族谱才翻开第一页。\n你只能托梦，子孙却各有主意。',
    help = '家议时可选择乡约工程：本局工程先付6或8家产，接下来两代实际职业各完成指定的一项。落成返12或16家产、声望+4、香火+2，未完成退2家产。预测已算进工程回款；只看方案不会推进工程。\n沈氏祖田一块，子孙十二代。你已作古，只能在梦里指点：每代先挑一位继承人。右侧列出顺志后家产和人丁。选中后对比听劝、没听劝和顺志三种结果（产、丁、望、香）；失宅表示家产或人丁耗尽。顺其自然，子孙会免费照自己的志向择业。只有想让他改行才需托梦，花费 2 点香火，即使没听劝也不退还。\n子孙有自己的志向。听劝以香火作底；能救急或发挥所长更肯听，可能失宅或舍弃所长更难。选人卡先排除听劝后会失宅的职业，再标出较肯听的改行；救宅旁的百分比是听劝概率。经商积财，求学扬名，务农稳家；丰收、大旱、开市、科举改变年景。家产或人丁归零则旧宅易主。每三代修订一次祖训、结一门姻亲；同一行当连传三代可得传家宝。第四代起连做同一行每代少收 14。转行可激活旧业的投资。选带星的子孙可与上一代合著，首版得 5 家产和 4 声望，重印仅得 1 声望。集齐三卷并传承十二代可达成三卷传世。\n听劝改行会留下原来的心愿。两代内选同志向的后人「顺其自然」，圆愿得 3 家产并创立家业；同业只建一次。商会助求学，义塾助务农，义仓保旱年。陆、顾、裴三家分别加强对应家业。三业俱全传到十二代可达成「三堂同春」。'
const jobs = ['经商', '求学', '务农'],
    traits = ['精明', '好学', '勤恳'],
    weather = ['丰收', '大旱', '开市', '科举']
const jobCol = ['#e8b64c', '#7ab8d9', '#8ac97a']
// —— 水墨族谱文案：性格台词 / 志向 / 年景小剧情 / 托梦与顶嘴 ——
const traitLines = [
    ['账本翻得比经书快', '见了银子眼睛发亮', '说话先算三分利'],
    ['夜里总留一盏灯', '书页边写满小字', '见了榜文走不动路'],
    ['天不亮就下田', '手上的茧比话多', '见不得田里长草']
]
const wishLines = ['想把生意做大', '想金榜题名', '想守住祖田']
const weatherStory = [
    ['稻浪金黄，仓廪渐满，村里人走路都带笑。', '新谷入仓，祖田的土都透着甜香。', '晒谷场上笑声一片，今年的年景稳了。'],
    ['井水见了底，田里的裂口能塞进手指。', '烈日晒得瓦都发烫，人人盼一场雨。', '河床露出白石，挑水的人排到了村口。'],
    ['集市开张，灯笼从街头亮到街尾。', '商队进了镇子，算盘声响成一片。', '新铺子挂牌，街坊都来讨个彩头。'],
    ['县衙门口贴了榜，读书人挤成一团。', '考期将近，村里夜夜有读书声。', '先生说今年的题，怕是要出在《孟子》里。']
]
const dreamLines = [
    ['梦里指给他一条商路：货要活，账要清。', '托梦道：低买高卖，也别忘了留种粮。', '梦中拨了拨算盘：这一年，宜走货。'],
    ['梦里把书推到他枕边：读，往死里读。', '托梦道：功名不在快，在不弃。', '梦中点亮一盏灯：灯下自有前程。'],
    ['梦里指着祖田：土不负人，人别负土。', '托梦道：春播一粒，秋收一仓。', '梦中扶起倒伏的稻：守田就是守家。']
]
const obeyLines = ['孩儿记下了，祖宗放心。', '醒来便照梦里说的去做。', '对着牌位磕了个头：听祖宗的。']
const disobeyLines = ['祖宗，时代变了。', '梦是好梦，可我有我的路。', '您那套，搁现在行不通啦。', '先斩后奏，回来再烧纸赔罪。']
const endingNotes = {
    '三堂同春':'商会出资，义塾开门，义仓的米煮成了入学饭。那些没走成的路，晚辈都走到了。',
    '三卷传世':'合著的三卷家书都留了下来，记着前人和后人一起做过的事。' ,
    '旧宅易主': '族谱批注：田契易手那日，牌位被请进祠堂角落。香火未断，只是换了人家。',
    '百年世家': '族谱批注：十二代人，一块祖田。族谱合上时，满堂儿孙齐声喊了一声祖宗。',
    '天下名门': '族谱批注：沈氏之名传遍州县，族谱的纸都比别家厚三分。',
    '富甲一方': '族谱批注：仓里堆金，账上生银。只是夜里数钱时，总想起祖田的蛙鸣。',
    '耕读传家': '族谱批注：不富不贵，耕读不辍。这样的日子，祖宗在天上看着也踏实。'
}
const decreeRows = [
    ['勤俭持家', '一粥一饭，当思来处', '每代家产 +2'],
    ['诗书传家', '腹有诗书，门第自高', '每代声望 +2'],
    ['敬奉先人', '香火不断，祖宗常在', '每代香火 +1']
]
const allyRows = [
    ['江南陆家', '船队走四方，货通南北', '经商多得 5 家产'],
    ['杏林顾家', '医馆施药，子孙康健', '每代多留 2 人丁'],
    ['北地裴家', '义仓存粮，旱年开仓', '免旱灾家产损失']
]
// 动画用 fx + 本地临时量（不改规则状态结构）
let resFrom = null,
    booted = false

const crafts=[
    ['护井','旱年家产 +6，保住 2 人'],
    ['送粮','务农多 5 家产'],
    ['掌柜','开市或经商得 3 声望'],
    ['抄书','求学得 6 家产'],
    ['义诊','家中不足 8 人时添 3 人'],
    ['巧匠','转行多 4 家产']
]
const bonds=['引水开田','刻书远销','行医造车']
function talent(next,k,job,notes){
    if(k.skill==null)return
    const s=k.skill,old=next.mentor
    const active=[next.w===1,job===2,next.w===2||job===0,job===1,next.p<8,next.trade!=null&&job!==next.trade][s]
    if(active){
        next.g+=[6,5,0,6,0,4][s];next.p+=[2,0,0,0,3,0][s]
        if(s===2)next.r+=3
        notes.push(k.name+'施展'+crafts[s][0]+' · '+crafts[s][1])
    }
    if(old&&old.skill===(s^1)){
        const id=Math.floor(s/2)
        next.books=(next.books||[]).slice()
        if(next.books.includes(id)){
            next.r++;notes.push(k.name+'重印《'+bonds[id]+'》 · 声望 +1')
            next.mentor={name:k.name,skill:s}
            return
        }
        next.books.push(id)
        next.g+=5;next.r+=4
        notes.push(old.name+'与'+k.name+'合著《'+bonds[id]+'》 · 家产 +5 声望 +4')

    }
    next.mentor={name:k.name,skill:s}
}
// 托梦改变的是职业，不是志向。往后两代里，只有后人自愿择业才能接下心愿。
const halls = ['商会','义塾','义仓']
function hallBonus(id, ally = S.ally) {
    const value = [4,3,2][id] + (ally === id ? [2,2,1][id] : 0)
    return {value, label: ['求学家产','务农声望','旱年人丁'][id] + '+' + value}
}
function patronage(next,job,notes) {
    for (const id of [0,1,2]) {
        if (!next.halls?.[id] || ![job === 1, job === 2, next.w === 1][id]) continue
        const bonus = hallBonus(id,next.ally)
        next[['g','r','p'][id]] += bonus.value
        notes.push(halls[id] + (next.ally === id ? '与' + houses[id] : '') + ' · ' + bonus.label)
    }
}
function promiseFor(job) {
    return S.wishes?.find(w => w.job === job)
}
function inheritWish(next,k,job,cost,notes) {
    const wishes = []
    for (const w of next.wishes || []) {
        if (!cost && job === w.job) {
            next.halls = {...next.halls}
            next.halls[job] = w.name
            next.g += 3
            notes.push(k.name + '替' + w.name + '圆愿，立' + halls[job] + ' · 家产+3，往后' + hallBonus(job,next.ally).label)

        } else if (next.i >= w.due) notes.push(w.name + '未竟的心愿 · ' + jobs[w.job])
        else wishes.push(w)
    }
    if (job !== k.t && next.i < 11 && !next.halls?.[k.t] && !wishes.some(w => w.job === k.t)) {
        const due = Math.min(next.i + 2, 11)
        wishes.push({name:k.name, job:k.t, due})
        notes.push(k.name + '仍盼' + jobs[k.t] + '。最晚第' + (due + 1) + '代，后人顺其自然可立' + halls[k.t] + '。')
    }
    next.wishes = wishes
}
function grantLastChance(kids, i) {
    const due = (S.wishes || []).filter(w => w.due === i).map(w => w.job)
    for (const job of due) {
        if (kids.some(k => k.t === job)) continue
        // 只在最后一代补缺；保留其他到期志向和所有手艺/合著搭档。
        const spare = kids.find((k, j) => !due.includes(k.t) || kids.some((b, n) => j !== n && k.t === b.t))
        if (spare) spare.t = job
    }
    return kids
}
function familyLedger() {
    box(14, 546, 332, 76, 'rgba(24,16,18,.72)', 14)
    const legacy = S.legacy ? decreeRows[S.legacy - 1][0] : '祖训未立'
    const trade = S.trade == null ? '同行三代得传家宝' : jobs[S.trade] + '传' + (S.chain || 1) + '代' +
        (S.chain >= 3 ? '·再传−14' : S.work ? '·转行兑现' : '')
    label(S.commission ? S.commission.name+' · 剩'+S.commission.left+'代，待'+S.commission.jobs.filter(j=>!S.commission.seen.includes(j)).map(j=>jobs[j]).join('、') : legacy + ' · ' + trade + (S.relics ? ' · 宝物' + S.relics + '件' : ''), 180, 560, 12.5, ink)
    const wishes = S.wishes || []
    wishes.forEach((w, i) => {
        label(w.name + '盼' + jobs[w.job] + ' · 选「愿」顺其自然立' + halls[w.job] + ' · 剩' + (w.due + 1 - S.i) + '代',
            180, 582 + i * 22, 13, accent, 'center', 318, true)
    })
    if (!wishes.length) label(S.i === 11 ? '最后一代 · 家产和人丁都要保住' : '听劝改行后，子孙有两代机会替长辈圆愿', 180, 582, 12.5, dim)
    if (wishes.length < 2) {
        const built = halls.map((h,i) => S.halls?.[i] ? h + '·' + hallBonus(i).label : '').filter(Boolean)
        label(S.commissionReceipt || (built.length ? built.join('  ') : '圆愿可立商会、义塾或义仓，世代受益'), 180, 604, 12, dim)
    }
}
function heirs(i, t) {
    const bag=[0,1,2,3,4,5]
    for(let j=5;j>0;j--){const k=rnd(j+1);[bag[j],bag[k]]=[bag[k],bag[j]]}
    if(i>0&&S.mentor){
        const needed=S.mentor.skill^1
        const pos=rnd(3)
        bag.splice(bag.indexOf(needed),1);bag.splice(pos,0,needed)

    }
    const kids = [0, 1, 2].map((_, j) => ({
        name: '沈' + '长安明月照松山春风又一年' [i] + pick(['禾宁川', '秋棠溪', '远舟白'][j]),
        skill:bag[j],t: rnd(3) ? rnd(3) : t
    }))
    return i ? grantLastChance(kids,i) : kids
}

function fresh() {
    const kids=heirs(0,0), w=rnd(4)
    return {
        i: 0,
        g: 12,
        p: 5,
        r: 1,
        f: 4,
        kids,
        w,
        sel: -1,
        legacy: 0,
        // 从已抽到的家族开局派生支线种子，不挪动原来的听劝/子孙随机流。
        storySeed: kids.reduce((n,k)=>n*31+(k.skill+1)*7+k.t,w)>>>0
    }
}

function art() { drawCourtyard({x:0,y:57,w:360,h:190}) }

// —— 程序化绘制小工具 ——
function ell(x, y, rx, ry, col) {
    c.save();
    c.translate(x, y);
    c.scale(1, ry / rx);
    c.beginPath();
    c.arc(0, 0, rx, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    c.restore()
}
function jobIcon(x, y, s, j) { // 算盘 / 书卷 / 锄头
    if (j === 0) {
        box(x - s, y - s * .72, s * 2, s * 1.44, '#8a5a33', 3);
        box(x - s * .82, y - s * .54, s * 1.64, s * 1.08, '#e8d9b0', 2);
        line(x - s * .82, y, x + s * .82, y, '#8a5a33', 2);
        for (let k = -2; k <= 2; k++) {
            dot(x + k * s * .36, y - s * .3 + (k % 2 ? s * .14 : 0), s * .15, '#b03a2e');
            dot(x + k * s * .36, y + s * .3 - (k % 2 ? 0 : s * .14), s * .15, '#33526e')
        }
    } else if (j === 1) {
        box(x - s * .9, y - s * .66, s * 1.8, s * 1.32, '#f3e9cf', 3);
        line(x, y - s * .66, x, y + s * .66, '#c9b98a', 2);
        for (let k = 0; k < 3; k++) {
            line(x - s * .68, y - s * .36 + k * s * .36, x - s * .18, y - s * .36 + k * s * .36, '#7a6a4a', 2);
            line(x + s * .18, y - s * .36 + k * s * .36, x + s * .68, y - s * .36 + k * s * .36, '#7a6a4a', 2)
        }
        box(x + s * .42, y + s * .3, s * .34, s * .34, '#b03a2e', 2)
    } else {
        line(x - s * .7, y + s * .85, x + s * .45, y - s * .55, '#8a5a33', s * .22);
        poly([x + s * .2, y - s * .85, x + s * .95, y - s * .6, x + s * .7, y - s * .05, x + s * .3, y - s * .3], '#9aa7bd');
        ell(x - s * .55, y + s * .92, s * .5, s * .16, '#6e5136')
    }
}
function incense(x, y, n) { // 香炉 + 上升香火粒子
    ell(x, y, 15, 5, '#7a4a2e');
    box(x - 13, y - 6, 26, 8, '#a96a3a', 3);
    for (let k = -1; k <= 1; k++) {
        line(x + k * 6, y - 5, x + k * 6, y - 17, '#c98a5e', 2);
        dot(x + k * 6, y - 18, 2, '#ff8a4e')
    }
    for (let j = 0; j < (n || 12); j++) {
        let ph = (T * .22 + j / (n || 12)) % 1;
        c.globalAlpha = (1 - ph) * .75;
        dot(x + Math.sin(ph * 7 + j * 1.7) * 9, y - 20 - ph * 66, 1 + ph * 2.2, j % 3 ? '#ffe9b8' : accent)
    }
    c.globalAlpha = 1
}
// —— 纸本家传：院落中的事实、前后交接、逐代可翻阅 ——

// 家传以实际结算为依据；旧档只读已有日志，不推演出缺失的经历。
let familyRead = null
const familyInk = '#453f35', familyPaper = '#eadbb9', familyRed = '#9f4938'
function recordsOfKin() {
    const records = []
    for (const note of S.history || []) {
        const m = /^第(\d+)代 · .*?(沈[^（]{2})（[^）]+）.*?选择了(经商|求学|务农)。/.exec(note)
        if (m && !records[+m[1]-1]) records[+m[1]-1] = {generation:+m[1],name:m[2],job:jobs.indexOf(m[3]),limited:true}
    }
    for (const row of S.lineage || []) if(row.generation>=1 && row.generation<=12) records[row.generation-1]=row
    return records
}
function familyResources(s) { return {g:s.g,p:s.p,r:s.r,f:s.f} }
function estateFacts() {
    return {halls:[0,1,2].filter(j=>S.halls?.[j]),books:[0,1,2].filter(j=>S.books?.includes(j)),
        projects:(S.projects||[]).filter(p=>p.completed)}
}
function kinPortrait(x,y,k,job=k?.t,s=1) {
    c.save();c.translate(x,y);c.scale(s,s)
    // 木刻轮廓，行当由帽形与随身器物辨认，不把职业当成脸色。
    poly([-19,20,-15,-8,-8,-13,8,-13,15,-8,19,20],['#9a5d43','#4e7071','#6e7957'][job]||'#7a705d')
    poly([-7,-12,0,-1,7,-12,3,20,-3,20],familyPaper)
    ell(0,-20,10,13,'#c9a478');line(-9,-23,-6,-12,familyInk,1.4);line(9,-23,6,-12,familyInk,1.4)
    line(-5,-21,-2,-21,familyInk,1.2);line(3,-21,6,-21,familyInk,1.2)
    line(-2,-14,3,-14,familyInk,1)
    if(job===2){poly([-18,-27,0,-39,19,-27], '#ba9656');line(-18,-27,19,-27,familyInk,2);for(let n=-2;n<=2;n++)line(0,-38,n*7,-28,'#826e48',1)}
    else {box(-11,-35,22,12,familyInk,job===1?0:5);if(job===1){line(-18,-30,18,-30,familyInk,4);line(-7,-39,6,-39,familyInk,4)}else dot(0,-38,4,familyInk)}
    jobIcon(10,10,10,job==null?1:job)
    c.restore()
}
function woodRoof(x,y,w,h,col) {
    poly([x-w/2-5,y+8,x-w*.34,y-h,x+w*.34,y-h,x+w/2+5,y+8],col)
    line(x-w/2-5,y+8,x+w/2+5,y+8,familyInk,2)
    for(let n=0;n<9;n++)line(x-w*.34+n*w*.085,y-h+2,x-w*.47+n*w*.117,y+5,'rgba(234,219,185,.32)',1)
    line(x-w/2-5,y+6,x+w/2+5,y+6,'#baab85',1)
    line(x-w/2-7,y+5,x-w/2+4,y+7,col,3);line(x+w/2-4,y+7,x+w/2+7,y+5,col,3)
}
function estateBuilding(x,y,id) {
    const col=['#9d5d47','#536f70','#7b8055'][id]
    box(x-31,y-32,62,42,'#d6bd90',1)
    woodRoof(x,y-32,69,18,col)
    line(x-31,y+10,x+31,y+10,familyInk,2)
    if(id===0){ // 商会：布棚、货柜、算盘
        box(x-30,y-32,60,10,col);for(let n=0;n<6;n++)box(x-29+n*10,y-32,5,10,'#e8d6ac')
        box(x-24,y-19,48,24,'#8e7251');for(let n=0;n<3;n++){box(x-20+n*15,y-16,11,7,'#c9aa70');box(x-20+n*15,y-6,11,7,'#b48c56')}
    } else if(id===1){ // 义塾：开窗，书架与座案
        box(x-23,y-26,46,31,'#536562');for(let n=-1;n<=1;n++){line(x+n*14,y-24,x+n*14,y+2,'#c5b487',2)}
        line(x-23,y-11,x+23,y-11,'#c5b487',2);box(x-14,y,28,4,'#a8895d')
    } else { // 义仓：实心谷袋和通风窗
        box(x-8,y-25,16,13,'#675d43');for(let n=0;n<3;n++)line(x-5+n*5,y-24,x-5+n*5,y-12,'#d4be8a',1)
        for(let n=0;n<3;n++){ell(x-18+n*18,y+1,9,10,'#b9a35e');line(x-23+n*18,y-5,x-13+n*18,y-5,familyInk,1)}
    }
    box(x-21,y-40,42,15,familyPaper,1);label(halls[id],x,y-32,11.5,familyInk,'center',40,true)
}
function drawCourtyard(r,mode='scene') {
    const top=r.y, h=r.h, base=top+h-38, facts=estateFacts(), lost=!!S.end&&S.end[0]==='旧宅易主'
    // 不沿用山水宫殿底图：同一张纸、同一座小宅贯穿首页、家议、结局。
    box(r.x,top,r.w,h,familyPaper,mode==='scene'?16:0)
    for(let k=0;k<9;k++)line(14,top+11+k*21,346,top+13+k*21,'rgba(102,82,48,.06)',1)
    for(let k=0;k<52;k++)line(14+(k*61)%322,top+5+(k*23)%Math.floor(h-10),18+(k*61)%322,top+6+(k*23)%Math.floor(h-10),'rgba(102,82,48,.08)',.7)
    poly([10,top+78,41,top+65,61,top+70,91,top+49,130,top+62,175,top+59,210,top+71,267,top+46,350,top+68,350,top+105,10,top+105],'#c8c3a4')
    poly([10,top+91,69,top+83,116,top+93,171,top+80,233,top+90,302,top+75,350,top+86,350,top+115,10,top+115],'#b8b996')
    poly([10,top+h-86,55,top+h-97,126,top+h-83,205,top+h-94,350,top+h-73,350,top+h,10,top+h], '#d8c89d')
    const weatherIndex=mode==='home'?null:S.w
    const sunlight=weatherIndex===1?'#b96a42':'#be9957'
    dot(308,top+36,16,sunlight);line(12,top+h-39,348,top+h-39,'#9d8a5c',1)
    for(let k=0;k<3;k++){line(238+k*8,top+30+k*5,281+k*4,top+30+k*5,'#d4c49d',1)}
    // 庭侧的老树和竹篱是固定地标，随季节改变叶色，而非虚构新产业。
    const treeY=top+90, leaf=weatherIndex===1?'#93865b':'#6f7f64'
    line(35,treeY+14,40,treeY-39,'#756849',4);line(38,treeY-10,20,treeY-26,'#756849',2);line(39,treeY-22,60,treeY-37,'#756849',2)
    for(const [tx,ty,z] of [[26,-31,18],[48,-46,22],[62,-25,16]]){poly([tx-z,treeY+ty,tx-z*.4,treeY+ty-z*.5,tx+z*.25,treeY+ty-z*.62,tx+z,treeY+ty,tx+z*.5,treeY+ty+5,tx-z*.5,treeY+ty+5],leaf);for(let k=0;k<4;k++)line(tx-z*.55+k*z*.35,treeY+ty,tx-z*.55+k*z*.35+4,treeY+ty-4,'#a8ac7d',1)}
    for(let n=0;n<7;n++)line(250+n*12,top+99,250+n*12,top+80+(n%2)*3,'#8f8763',1.5)
    line(248,top+91,326,top+91,'#8f8763',1.5)
    // 远处祖屋始终只有一间，不因存款数字凭空增建。
    box(143,top+46,74,44,lost?'#9b8a70':'#ccb384')
    woodRoof(180,top+46,88,24,familyInk)
    box(170,top+61,20,29,lost?'#6b6255':'#564e3f');line(180,top+62,180,top+90,'#b9a47c',1)
    box(168,top+49,24,9,familyPaper,1);label('沈宅',180,top+54,8,familyInk,'center',22,true)
    for(const x of [145,165,193,215])line(x,top+49,x,top+88,'#8b7650',2)
    line(140,top+90,220,top+90,'#8e805c',3);line(166,top+94,194,top+94,'#baae88',3)
    for(let n=0;n<5;n++)line(146+n*14,top+84,156+n*14,top+84,'#b39c72',1)
    for(const x of [150,198]){box(x,top+58,12,15,'#5c6251');line(x+6,top+59,x+6,top+71,'#c9bd92',1)}
    if(lost){line(171,top+65,189,top+81,'#a55f47',3);line(189,top+65,171,top+81,'#a55f47',3)}
    // 庭前道路连到同一间老宅；已建家业才出现对应建筑。
    poly([172,top+91,188,top+91,216,base+9,144,base+9],'#efe3c5')
    if(base>top+110)for(let n=0;n<4;n++){const yy=top+99+n*(base-top-96)/4,spread=8+n*5;line(180-spread,yy,180+spread,yy,'#b1a27b',1);line(180+(n%2?3:-3),yy,180+(n%2?3:-3),yy+5,'#c4b690',1)}
    const positions=[66,180,294]
    for(let j=0;j<3;j++) {
        const x=positions[j]
        if(facts.halls.includes(j)) estateBuilding(x,base-2,j)
        else {
            // 未建立的是空地/庄稼，不画“灰色待解锁楼”。
            for(let n=0;n<4;n++) {
                const px=x-20+n*12,py=base-1+(n%2)*4
                line(px,py,px-3,py-15,'#7f8556',1.5)
                line(px-3,py-10,px-8,py-16,'#7f8556',1.4)
                if(weatherIndex!==1)ell(px-3,py-16,2.5,5,weatherIndex===0?'#ba954d':'#87915e')
            }
        }
    }
    if(facts.books.length){for(let n=0;n<facts.books.length;n++){box(114+n*10,top+77,8,15,'#627b78',1);line(116+n*10,top+79,116+n*10,top+90,'#e4d2a4',1)}}
    if(facts.projects.length){box(232,top+70,11,24,'#977b51',1);box(225,top+66,25,11,'#b49360',1);label('约',237,top+72,9,familyPaper,'center',20)}
    label(mode==='home'?'沈氏 · 一宅十二代':lost?'旧宅封门 · 本局曾立家业':weather[S.w]+' · 第'+Math.min(12,S.i+1)+'代',22,top+17,12,familyInk,'left',278,true)
    const built=facts.halls.map(j=>halls[j]).join('、')
    const achievements=[built,facts.books.length?'家书 '+facts.books.length+' 卷':'',facts.projects.length?'乡约 '+facts.projects.length+' 项':''].filter(Boolean)
    const summary=mode==='home'?'长辈的选择，留给后人怎样的家？':achievements.join(' · ')||'祖田一块 · 尚未圆愿立业'
    label(summary,180,top+h-18,13,familyInk,'center',324,true)
}
function paintGameArt(part,r) {
    if(part==='resultBody') {
        box(r.x,r.y+2,r.w,r.h-13,'#352e29',13)
        line(r.x+8,r.y+14,r.x+8,r.y+r.h-26,'#ad8e57',2)
        return true
    }
    if(part!=='home'&&part!=='result')return
    drawCourtyard(r,part)
    return true
}
function openFamilyBook() { familyRead={run:S,generation:Math.max(1,S.i),notePage:0} }
function drawFamilyBook() {
    const records=recordsOfKin(), pos=familyRead.generation-1, kin=records[pos], previous=records[pos-1]
    box(12,57,336,570,familyPaper,13)
    label('沈氏家传 · 点一代翻阅',180,79,18,familyInk,'center',310,true)
    for(let i=0;i<12;i++){
        const x=24+i%6*52,y=96+Math.floor(i/6)*46,record=records[i],selected=i===pos
        box(x,y,48,40,selected?familyRed:record?'#d1be95':'#dfd0ae',3)
        label((i+1)+'代',x+24,y+12,11.5,selected?'#fff3d6':familyInk,'center',46,true)
        label(record?.name||(i>=S.i?'未传':'未录'),x+24,y+29,12,selected?'#fff3d6':familyInk,'center',46)
        hit(x,y,48,40,()=>{familyRead={run:S,generation:i+1,notePage:0}},'第'+(i+1)+'代 · '+(record?.name||(i>=S.i?'未传':'未录')))
    }
    line(25,194,335,194,'#ae9772',1)
    if(kin){
        kinPortrait(57,259,{t:kin.job},kin.job,.85)
        label('第'+kin.generation+'代 · '+kin.name,91,218,21,familyInk,'left',240,true)
        label(previous?previous.name+' → '+kin.name:pos?'前代未录 → '+kin.name:'沈氏祖田 → '+kin.name,91,243,13,familyInk,'left',238)
        const decision=kin.limited?'实际择业 · '+jobs[kin.job]:kin.asked==null?'顺其自然 · '+jobs[kin.job]:
            '托梦'+jobs[kin.asked]+' · '+(kin.accepted?'听劝改行':'未听劝，仍')+jobs[kin.job]
        label(decision,91,269,14,familyRed,'left',238,true)
        if(kin.limited){
            label('旧档仅留姓名与职业',180,344,17,familyInk,'center',302,true)
            label('这一代的收支和传承细节未记录',180,374,14,familyInk)
        } else {
            const labels=['家产','人丁','声望','香火'],keys=['g','p','r','f']
            label('这一代的家计 · 结算前 → 结算后',180,309,13,familyInk,'center',302,true)
            keys.forEach((key,i)=>{
                const x=61+i*80,delta=kin.after[key]-kin.before[key]
                label(labels[i],x,333,12.5,familyInk,'center',76)
                label(kin.before[key]+' → '+kin.after[key],x,357,16,familyInk,'center',76,true)
                label((delta>=0?'+':'')+delta,x,380,14,delta<0?familyRed:'#536a4d','center',76,true)
            })
            line(25,399,335,399,'#ae9772',1)
            label('这一代留下什么',28,420,16,familyInk,'left',300,true)
            const entries=kin.notes.length?kin.notes:['这一代选择'+jobs[kin.job]+'，家计变化如上。']
            const lines=entries.flatMap(s=>wrap(s,300,14)), pages=Math.max(1,Math.ceil(lines.length/4))
            const notePage=Math.min(familyRead.notePage,pages-1)
            lines.slice(notePage*4,notePage*4+4).forEach((s,i)=>label(s,28,447+i*20,14,familyInk,'left',302))
            if(pages>1){label('更多记事 '+(notePage+1)+'/'+pages+' ›',180,540,13,familyRed,'center',300,true);hit(25,520,310,35,()=>familyRead.notePage=(notePage+1)%pages,'更多记事 '+(notePage+1)+'/'+pages+' ›')}
        }
    }else{
        label(pos<S.i?'这一代的记录未保留':'这一代尚未结算',180,222,21,familyInk,'center',300,true)
        if(pos===S.i && !S.offer && !S.decree && !S.betrothal){
            label('接谁的心愿，续谁的家书？点人选看利害',180,254,13,familyInk,'center',302)
            S.kids.forEach((k,i)=>{
                const y=282+i*81,wish=promiseFor(k.t),match=S.mentor&&k.skill===(S.mentor.skill^1)
                box(24,y,312,71,'#d5c4a1',5);kinPortrait(52,y+44,k,k.t,.62)
                label('接棒 · '+k.name+' · 愿'+jobs[k.t],80,y+18,16,familyInk,'left',246,true)
                const clue=wish?'顺志可替'+wish.name+'立'+halls[k.t]:match?(S.books||[]).includes(Math.floor(k.skill/2))?'可与'+S.mentor.name+'重印家书':'可与'+S.mentor.name+'合著新卷':k.skill==null?traits[k.t]:crafts[k.skill][0]+' · '+crafts[k.skill][1]
                label(clue,80,y+43,13,familyInk,'left',246)
                hit(24,y,312,71,()=>{S.sel=i;familyRead=null;setFx('sel')},'接棒 · '+k.name+' · 愿'+jobs[k.t])
            })
            label('选人不花香火；下一页再决定托梦或顺志',180,548,12.5,familyInk,'center',304)
        }else{
            label(pos===S.i?'先完成本次家议':pos<S.i?'后续新记录会逐代收入家传':'后面的年景与子孙还未出现',180,332,16,familyInk,'center',302,true)
            label('翻阅不会消耗香火，也不会推进年景',180,373,13,familyInk,'center',300)
        }
    }
    btn('上一代',570,()=>{familyRead.generation=Math.max(1,familyRead.generation-1);familyRead.notePage=0},20,92,false,44)
    btn('返回家议',570,()=>familyRead=null,118,124,true,44)
    btn('下一代',570,()=>{familyRead.generation=Math.min(12,familyRead.generation+1);familyRead.notePage=0},248,92,false,44)
}
function drawScene() {
    drawCourtyard({x:8,y:57,w:344,h:143})
    const kin=recordsOfKin()[S.i-1],heir=S.sel>=0?S.kids[S.sel]:null
    box(8,198,344,49,'#3b3930',9)
    const from=kin?kin.name+' · '+jobs[kin.job]:'祖田交到后人手中'
    label(from,22,212,12.5,'#eadbb9','left',190,true)
    label(heir?'传给 '+heir.name+' · 愿'+jobs[heir.t]:'第'+(S.i+1)+'代 · 待选继承人',22,233,13,'#eadbb9','left',223,true)
    label('翻开家传 ›',296,223,12.5,'#efbd75','center',96,true)
    hit(8,57,344,190,openFamilyBook,'翻开家传')
}
// 四条资源条（动画过渡 + 增减飘字）
function drawRes() {
    let names = ['家产', '人丁', '声望', '香火'],
        vals = [S.g, S.p, S.r, S.f],
        maxs = [80, 25, 60, 15],
        cols = ['#e8b64c', '#8ac97a', '#b49ae0', '#ff9a5e'];
    if (!resFrom) resFrom = vals.slice();
    let p = easeOut(anim('res', 780));
    vals.forEach((v, i) => {
        let x = 14 + i * 86,
            shown = resFrom[i] + (v - resFrom[i]) * p;
        label(names[i] + ' ' + v, x + 38, 261, 12.5, cols[i], 'center', 80, true);
        bar(x, 270, 76, 8, clamp(shown / maxs[i], 0, 1), cols[i]);
        let d = v - resFrom[i];
        if (d && anim('res', 1500) < 1) {
            c.globalAlpha = 1 - anim('res', 1500);
            label((d > 0 ? '+' : '') + d, x + 38, 290, 11.5, d > 0 ? '#9fe08a' : '#ff9d8a', 'center', 70, true);
            c.globalAlpha = 1
        }
    })
}
// 按钮行卡片（坐标与原 choices 完全一致：x18 w324，y380 起每 55）
function cardRow(y, f, draw, name) {
    btn('', y, f, 18, 324, false, 46, name);
    draw(y)
}
function drawHeirCard(k, i, y) {
    let p = clamp((anim('cards', 700) - i * .16) / .68, 0, 1),
        dx = (1 - easeBack(p)) * 30;
    c.save();
    c.globalAlpha = Math.max(0, p);
    c.translate(dx, 0);
    box(18, y, 7, 46, jobCol[k.t], 3);
    kinPortrait(50,y+32,k,k.t,.6);
    const match=S.mentor&&k.skill===(S.mentor.skill^1)
    const wish = promiseFor(k.t)
    label(k.name+(k.skill==null?'':' · '+crafts[k.skill][0])+(match?' ★':'')+(wish?' 愿':''),76,y+15,15,match||wish?accent:ink,'left',143,true);
    label(k.skill==null?traits[k.t]:crafts[k.skill][1], 76, y + 33, 12, dim, 'left', 148);
    const plan = yearPlan(k,k.t,0)
    const color = plan.lost ? '#ffb0a0' : '#d4eabd'
    label(jobs[k.t]+' · '+(plan.lost?'失宅':'顺志后'),282,y+10,11.5,color,'center',103)
    label(household(plan.next),282,y+23,13.5,color,'center',103,true)
    const hint = heirHint(k,plan)
    if (hint) label(hint.text,282,y+37,11,hint.tone,'center',108,true)
    c.restore()
}
// 先排除听劝后必失宅的行当，再比听劝概率。顺志与托梦各按自己的费用试算。
function heirHint(k,natural) {
    const warning = '#ffb0a0'
    if (S.f<2) return natural.lost ? {text:'香火不足 · 失宅',tone:warning} : null
    const keep = yearPlan(k,k.t,2)
    const safe = []
    for (let j=0;j<jobs.length;j++) {
        if (j===k.t) continue
        const plan = yearPlan(k,j,2)
        if (!plan.lost) safe.push({j,pct:talkTerms(k,j,plan,keep).pct})
    }
    if (!safe.length) return {text:natural.lost?'三路皆失宅':'听劝即失宅',tone:warning}
    const best = safe.length===2 && safe[1].pct>safe[0].pct ? safe[1] : safe[0]
    const tie = safe.length===2 && safe[0].pct===safe[1].pct
    const hint = natural.lost ? (tie?'改行可救宅':'救宅靠'+jobs[best.j]) :
        tie ? '改行均' : safe.length===1 ? '可改'+jobs[best.j] : '较肯'+jobs[best.j]
    return {text:hint+' '+best.pct+'%',tone:accent}
}
// 同一份结算稿决定看见的利害、显示概率和真正的听劝骰；不做随机预估。
function talkTerms(k,job,offer,keep) {
    const base=Math.min(90,(S.f+3)*10)
    const tradeOfSkill=[2,2,0,1,null,null][k.skill]
    const [deltaP,deltaG]=[offer.next.p-keep.next.p,offer.next.g-keep.next.g]
    const rescue=keep.lost&&!offer.lost, ruin=!keep.lost&&offer.lost
    const emergency=ruin?-20:rescue?20:
        S.p<=6&&Math.abs(deltaP)>=2?10*Math.sign(deltaP):
        S.g<15&&Math.abs(deltaG)>=5?10*Math.sign(deltaG):0
    const fit=tradeOfSkill===job?5:tradeOfSkill===k.t?-5:0
    const reason=ruin?'易失宅':rescue?'免失宅':emergency?emergency>0?'能救急':'家计吃紧':
        fit>0?'施展所长':fit<0?'珍惜所长':'志向未改'
    return {pct:clamp(base+emergency+fit,25,95),reason}
}

function drawDreamRow(j, y, refused) {
    let last = j === 3,
        afford = last || S.f >= 2;
    box(18, y, 7, 46, last ? '#a8c98a' : jobCol[j], 3);
    dot(50, y + 23, 19.5, 'rgba(255,249,236,.16)');
    if (last) {
        ell(50, y + 23, 13, 7, '#8ac97a');
        line(40, y + 30, 60, y + 16, '#4a6e3a', 2)
    } else jobIcon(50, y + 23, 14, j);
    label(last ? '顺其自然 · ' + jobs[S.kids[S.sel].t] : '托梦 · ' + jobs[j], 76, y + 15, 16, ink, 'left', 178, true);
    const k = S.kids[S.sel]
    const plan = afford && yearPlan(k,last?k.t:j,last?0:2)
    const hint = plan ? ledgerLine(plan,last?'顺志后':'听劝后') : '需 2 香火 · 可免费顺志'
    label(hint, 76, y + 33, 12.5, plan?.lost ? '#ffb0a0' : dim, 'left', 180)
    const motive = afford&&!last && talkTerms(k,j,plan,refused)
    box(259,y+6,73,34,afford?'rgba(248,206,120,.22)':'rgba(201,74,58,.3)',10)
    label(last?'免费':motive?'听劝 '+motive.pct+'%':'香火不足',296,y+(motive?16:23),11.5,afford?accent:'#ffb0a0','center',68,true)
    if(motive)label(motive.reason,296,y+32,10.5,ink,'center',68)
}
function drawInfoRow(row, i, y, icon) {
    let p = clamp((anim('cards', 700) - i * .16) / .68, 0, 1);
    c.save();
    c.globalAlpha = Math.max(0, p);
    c.translate((1 - easeBack(p)) * 30, 0);
    dot(50, y + 23, 19.5, 'rgba(255,249,236,.16)');
    icon(50, y + 23);
    label(row[0], 76, y + 15, 16, ink, 'left', 150, true);
    label(row[1], 76, y + 33, 12, dim, 'left', 190);
    box(252, y + 11, 78, 24, 'rgba(248,206,120,.22)', 12);
    label(row[2], 291, y + 24, 11, accent, 'center', 74, true);
    c.restore()
}

const houses = ['江南陆家', '杏林顾家', '北地裴家']
function kinship() {
    box(12, 292, 336, 304, 'rgba(24,16,18,.88)', 16);
    // 红线与双人
    avatar(140, 322, 14, 3, 1);
    avatar(220, 322, 14, 11, 1);
    c.strokeStyle = '#c94a3a';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(154, 322);
    c.bezierCurveTo(172, 306 + Math.sin(T * 3) * 3, 188, 338 - Math.sin(T * 3) * 3, 206, 322);
    c.stroke();
    dot(180, 322, 6, '#c94a3a');
    label('两姓之约 · 第' + (S.i + 1) + '代', 180, 352, 19, ink, 'center', 300, true);
    // 按钮 y 与原 choices 一致（380/435/490），标题上移让位红线图
    allyRows.forEach((row, k) => cardRow(380 + k * 55, () => {
        S.ally = k;
        S.betrothal = false;
        setFx('cards');
        log('第' + (S.i + 1) + '代 · 与' + houses[k] + '结亲，' + row[1] + '（' + row[2] + '）');
        toast('红线系定：' + houses[k])
    }, y => drawInfoRow(S.halls?.[k] ? [row[0], halls[k]+'加强 · '+hallBonus(k,k).label, row[2]] : row, k, y, (x, yy) => {
        if (k === 0) { // 船队
            poly([x - 14, yy + 8, x + 14, yy + 8, x + 8, yy + 15, x - 8, yy + 15], '#8a5a33');
            line(x, yy + 8, x, yy - 14, '#6e5136', 2.4);
            poly([x + 2, yy - 14, x + 2, yy + 4, x + 13, yy + 4], '#f3e9cf')
        } else if (k === 1) { // 医馆
            box(x - 4, yy - 13, 8, 26, '#8ac97a', 2);
            box(x - 13, yy - 4, 26, 8, '#8ac97a', 2)
        } else { // 义仓
            box(x - 13, yy - 2, 26, 15, '#c9a45e', 2);
            poly([x - 16, yy - 2, x, yy - 15, x + 16, yy - 2], '#a95343');
            label('仓', x, yy + 6, 11, '#4a3626', 'center', 20, true)
        }
    }), row[0]));
    label('盟约持续三代，姻亲会照拂沈氏子孙', 180, 566, 12.5, dim)
}
// 乡约要求两代交接不同手艺；每代的试算也显示到期的回款，未完工有明确退路。
let commissionRead=null
const commissions=[
    ['渡口书市','商人铺货，读书人编书，两代各做一次经商、求学。'],
    ['乡学试田','先生记录，农人试种，两代各做一次求学、务农。'],
    ['水磨粮行','农人改渠，商人接货，两代各做一次务农、经商。']
]
function commissionOffer() {
    const variant=(S.storySeed||0)%2,job=S.trade
    return {variant,cost:variant?8:6,reward:variant?16:12,jobs:[job,(job+1+variant)%3],
        name:variant?['渡口粮行','乡学书市','水磨义学'][job]:commissions[job][0]}
}
function acceptCommission() {
    if(!S.offer || S.commission || S.i>10 || ![0,1,2].includes(S.trade))return
    const offer=commissionOffer()
    if(S.g<=offer.cost)return toast('工程花 '+offer.cost+' 家产，至少留 1 份安家')
    S.g-=offer.cost
    S.commission={...offer,seen:[],left:2}
    S.offer=false;commissionRead=null
    log('承接'+S.commission.name+' · 先付'+offer.cost+'家产，两代完成'+S.commission.jobs.map(j=>jobs[j]).join('与')+'。')
}
function buildCommission(next,job,notes) {
    if(!next.commission)return
    const project={...next.commission,seen:next.commission.seen.slice()}
    if(project.jobs.includes(job) && !project.seen.includes(job))project.seen.push(job)
    project.left--
    if(project.left>0){
        next.commission=project
        notes.push(project.name+'进度 '+project.seen.length+'/2 · 下代还需'+project.jobs.filter(j=>!project.seen.includes(j)).map(j=>jobs[j]).join('、'))
        return
    }
    const done=project.seen.length===2
    next.g+=done?(project.reward||12):2
    if(done){next.r+=4;next.f+=2}
    next.commissionReceipt=project.name+(done?'落成 · 家产+'+(project.reward||12)+' 声望+4 香火+2':'未完工 · 退回 2 家产')
    notes.push(next.commissionReceipt)
    next.projects=[...(next.projects||[]),{name:project.name,generation:next.i+1,completed:done}].slice(-6)
    next.commission=null
}
function drawCommission() {
    const offer=commissionOffer()
    box(16,308,328,318,'#291f23',14)
    heading('乡约工程 · '+offer.name,329)
    label('先付 '+offer.cost+' 家产 · 两代各做一次'+offer.jobs.map(j=>jobs[j]).join('、'),180,354,14,ink,'center',300)
    label('落成返 '+offer.reward+' 家产，声望+4、香火+2；未成退2',180,375,13.5,accent,'center',304)
    label('本代候选 · 下代人选未定',180,400,13.5,ink,'center',300,true)
    S.kids.forEach((k,i)=>{
        const fits=offer.jobs.includes(k.t)
        label(k.name+' · 顺志'+jobs[k.t]+(crafts[k.skill]?' · '+crafts[k.skill][0]:''),34,420+i*17,13,ink,'left',184)
        label(fits?'可接一项':'需托梦改行',326,420+i*17,12.5,fits?accent:dim,'right',102)
    })
    label('托梦改行可能不听劝',180,474,12.5,dim,'center',300)
    btn('出资开工 · 家产 −'+offer.cost,490,()=>acceptCommission())
    btn('先不接 · 回到家议',570,()=>{commissionRead=null})
}
// 只推演指定职业，不掷骰、不写档。手艺和心愿在需要写入时复制子集合。
function yearPlan(k, job, cost) {
    const next = {...S}, notes = []
    talent(next,k,job,notes)
    patronage(next,job,notes)
    inheritWish(next,k,job,cost,notes)
    if (next.ally === 0 && job === 0) next.g += 5
    if (next.ally === 1) next.p += 2
    if (next.ally === 2 && next.w === 1) next.g += 6
    let same = job === next.trade;
    next.chain = same ? (next.chain || 1) + 1 : 1;
    next.trade = job
    if(next.chain>3){next.g-=14;notes.push('同行压价，旧业收入减少 14')}
    if(next.work && next.work.job!==job){
        const gain=next.work.job
        next.g+=[11,5,7][gain];next.r+=[1,9,4][gain];next.p+=[0,0,2][gain]
        notes.push('两业相助 · '+next.work.name+'兑现');next.work=undefined
    }
    if (next.chain === 3) {
        next.relics = (next.relics || 0) + 1;
        next.r += 5;
        next.f += 2;
        notes.push('三代传承 · 获得传家宝「' + ['鎏金算盘', '松烟古墨', '稻穗玉佩'][job] + '」，声望 +5，香火 +2')
    }
    if (next.legacy === 1) next.g += 2;
    if (next.legacy === 2) next.r += 2;
    if (next.legacy === 3) next.f++;
    next.g += [8, -3, 3][job] + (next.w === 1 ? -6 : next.w === [2, 3, 0][job] ? 6 : 0) - Math.ceil(next.p / 4)
    next.r += [1, 6, 2][job];
    next.p += (job === 2 ? 3 : 1) - (next.w === 1 ? 3 : 0);
    next.f += 1 + Math.floor(next.r / 12) - cost
    buildCommission(next,job,notes)
    return {next, notes, lost:next.g <= 0 || next.p <= 0}
}
function household(s) {
    return '产'+s.g+' 丁'+s.p
}
function ledgerLine(plan, labelText) {
    const s = plan.next
    return (plan.lost ? '失宅·' : '') + labelText + ' '+household(s)+' 望'+s.r+' 香'+s.f
}
function drawSuccessionReceipt() {
    const settled=S.succession
    if (!settled || settled.generation!==S.i || !jobs[settled.job]) return
    const natural = settled.asked == null, outcome = natural ? '顺志：'+jobs[settled.job] :
        '托梦：'+jobs[settled.asked]+'  →  '+(settled.accepted?'听劝 · 改行':'未听劝 · 仍')+jobs[settled.job]
    box(14,5,251,44,'#f3e7ce',11)
    box(20,14,3,26,settled.accepted===false?'#a56247':'#62724a',1.5)
    label('第'+settled.generation+'代 · '+settled.name,31,17,12.5,'#66513a','left',224,true)
    label(outcome,31,35,14,'#3b2b26','left',224,true)
}
function dream(j) {
    let k = S.kids[S.sel],
        cost = j === 3 || j === k.t ? 0 : 2;
    if (S.f < cost) return toast('香火不足，试试顺其自然')
    resFrom = [S.g, S.p, S.r, S.f];
    const before=familyResources(S),year=S.w
    const refuse = yearPlan(k,k.t,cost), offer = cost && yearPlan(k,j,cost)
    const terms = offer && talkTerms(k,j,offer,refuse)
    const obeyed = !cost || rnd(100)<terms.pct
    const job = obeyed&&cost ? j : k.t
    const plan = obeyed&&offer ? offer : refuse
    Object.assign(S,plan.next)
    // 记真实结算而非预览；不从表情、概率或风味台词反推原因。
    S.succession={generation:S.i+1,name:k.name,asked:cost?j:null,accepted:cost?obeyed:null,job}
    S.lineage=[...(S.lineage||[]).filter(r=>r.generation!==S.i+1),
        {...S.succession,wish:k.t,weather:year,before,after:familyResources(S),notes:plan.notes.slice()}].slice(-12)
    plan.notes.forEach(log)
    if (S.chain === 3) burst(254,153,'rgba(248,206,120,.48)',26)
    let line = cost ? (obeyed ? obeyLines[S.i % 3] : disobeyLines[(S.i + S.sel) % 4]) : '没等到托梦，他自己拿了主意。';
    setFx('res');
    setFx('grow');
    setFx('weather');
    setFx('cards');
    if (cost && !obeyed) {
        sfx('bad');
        buzz()
    } else {
        sfx('good');
        burst(266, 155, ['rgba(232,182,76,.47)','rgba(122,184,217,.47)','rgba(138,201,122,.47)'][job], 18)
    }
    if (cost) log(dreamLines[j][S.i % 3]+'（'+terms.reason+'，听劝 '+terms.pct+'%）')
    log('第' + (S.i + 1) + '代 · ' + weather[S.w] + '年。' + weatherStory[S.w][S.i % 3] + k.name + '（' + traits[k.t] + '）' + (cost ? (obeyed ? '听了托梦' : '没听劝：「' + line + '」') : '顺其自然') + '，选择了' + jobs[job] + '。家产' + S.g + '，人丁' + S.p + '，声望' + S.r + '，香火' + S.f + '。');

    if (++S.i === 12 || S.g <= 0 || S.p <= 0) {
        until = 0;
        const end = S.g <= 0 || S.p <= 0 ? '旧宅易主' :
            halls.every((_, i) => S.halls?.[i]) ? '三堂同春' : S.books?.length === 3 ? '三卷传世' :
            S.relics >= 2 ? '百年世家' : S.r >= 36 ? '天下名门' : S.g >= 50 ? '富甲一方' : '耕读传家'
        const built = halls.filter((h,i) => S.halls?.[i])
        const lost = [S.g<=0?'家产':'',S.p<=0?'人丁':''].filter(Boolean).join('与')
        const verdict = lost ? k.name+' · '+(cost?(obeyed?'听劝':'未听劝'):'顺志')+jobs[job]+'，'+lost+'耗尽。\n' : ''
        return finish(end, verdict + endingNotes[end] + '\n传承 ' + S.i + ' 代 · 家产 ' + S.g + ' · 人丁 ' + S.p +
            ' · 声望 ' + S.r + (S.relics ? ' · 传家宝 ' + S.relics + ' 件' : '') +
            (built.length ? '\n圆愿立业 · ' + built.join('、') : '') + '\n翻开本局记录，读一读沈氏族谱。')
    }
    if (S.i % 3 === 0) S.decree = true;
    if(S.i%3===2&&!S.work)S.offer=true
    S.sel = -1;
    S.kids = heirs(S.i, job);
    S.w = rnd(4)
}

function play() {
    if(familyRead?.run===S)return drawFamilyBook()
    if (!booted) {
        booted = true;
        setFx('cards');
        setFx('weather')
    }
    drawSuccessionReceipt();
    drawScene();
    drawRes();
    if(commissionRead?.run===S && S.offer) return drawCommission()
    if(S.offer){
        const k=S.trade, name=['河港商号','族学书楼','山间水库'][k]
        heading(name+' · 第 '+S.i+' 代家议',345)
        paragraph(['船队想给乡里捎货。','先生想收外姓弟子。','邻村求借水渠。'][k]+'花 4 家产合办，下一次转行收获'+['家产 11、声望 1','家产 5、声望 9','家产 7、声望 4、人丁 2'][k]+'。',382)
        choices([['出资合办 · 等待转行',()=>{
            if(S.g<=4)return toast('至少留一份家产')
            S.g-=4;S.work={job:k,name};S.offer=false;log('合办'+name)
        }],['出租一年 · 立得 3 家产',()=>{S.g+=3;S.offer=false;log(name+'收租')}]],462)
        if(!S.commission && S.i<=10) btn('乡约工程 · 两代合办，查看条件',575,()=>{commissionRead={run:S}},18,324,false,44)
        return
    }
    if (S.betrothal) return kinship();
    if (S.decree) {
        box(12, 292, 336, 304, 'rgba(24,16,18,.88)', 16);
        // 祖训卷轴
        box(56, 302, 248, 52, '#f3e9cf', 4);
        box(48, 298, 12, 60, '#8a5a33', 5);
        box(300, 298, 12, 60, '#8a5a33', 5);
        label('修订祖训', 168, 320, 19, '#4a3626', 'center', 200, true);
        label('一字一句，管着往后每一代', 168, 342, 12, '#7a6a4a');
        box(272, 312, 26, 26, '#b03a2e', 4);
        label('祖', 285, 326, 15, ink, 'center', 22, true);
        decreeRows.forEach((row, i) => cardRow(380 + i * 55, () => {
            S.decree = false;
            S.legacy = i + 1;
            S.betrothal = true;
            setFx('cards');
            log('立下祖训 · ' + row[0] + '：「' + row[1] + '」');
            toast('祖训已刻上祠堂匾额')
        }, y => drawInfoRow(row, i, y, (x, yy) => {
            if (i === 0) { // 钱袋
                ell(x, yy + 4, 12, 11, '#c9a45e');
                poly([x - 5, yy - 12, x + 5, yy - 12, x + 3, yy - 5, x - 3, yy - 5], '#a97e3a');
                label('俭', x, yy + 5, 11, '#4a3626', 'center', 20, true)
            } else if (i === 1) jobIcon(x, yy, 13, 1);
            else incense(x, yy + 12, 5)
        }), row[0]));
        label('祖训立下之后，还要为子孙定一门姻亲', 180, 566, 12.5, dim);
        return
    }
    heading('第 ' + (S.i + 1) + ' 代 · ' + weather[S.w] + '之年');
    if (S.sel < 0) {
        label(weatherStory[S.w][S.i % 3], 180, 334, 13, dim, 'center', 330);
        label(S.mentor?'★ 与'+S.mentor.name+((S.books||[]).includes(Math.floor(S.mentor.skill/2))?'重印《':'合著《')+bonds[Math.floor(S.mentor.skill/2)]+'》 · 已集 '+(S.books||[]).length+'/3':'挑选本领 · 下一代能与他合著家书', 180, 356, 13, accent);
        S.kids.forEach((k, i) => cardRow(380 + i * 55, () => {
            S.sel = i;
            setFx('sel');
            buzz()
        }, y => drawHeirCard(k, i, y), '选择继承人 · '+k.name+' · 志向'+jobs[k.t]));
        familyLedger()
    } else {
        let k = S.kids[S.sel];
        label(k.name + ' · ' + wishLines[k.t] + (k.skill==null?'':' · '+crafts[k.skill][0]), 180, 334, 14, ink, 'center', 330)
        const refused = S.f>=2 && yearPlan(k,k.t,2)
        if (refused) {
            label(ledgerLine(refused,'没听劝 · '+jobs[k.t]), 180, 356, 13, refused.lost?'#ffb0a0':dim, 'center', 326)
        } else label('香火不足，顺志或重选继承人',180,356,13,accent)
        const alternatives = [0, 1, 2].filter(j => j !== k.t)
        alternatives.forEach((j, i) => cardRow(380 + i * 55, () => dream(j), y => drawDreamRow(j, y, refused), '托梦 · '+jobs[j]))
        btn('重选继承人', 490, () => { S.sel = -1; setFx('cards') })
        cardRow(545, () => dream(3), y => drawDreamRow(3, y, refused), '顺其自然 · '+jobs[k.t])
        const wish = promiseFor(k.t)
        label('托梦花 2 香火，没听劝也扣。上方已算入。',180,606,12.5,dim)
        if (wish) label('顺志替' + wish.name + '立' + halls[k.t] + ' · 家产+3，往后' + hallBonus(k.t).label, 180, 627, 13, accent)
        else if (S.ally != null) label(houses[S.ally] + '照拂中 · ' + jobs[S.trade] + '已传 ' + S.chain + ' 代', 180, 627, 12.5, accent)
    }
}


// 原生文字操作只镜像本帧已绘制的文字与触区，不读取整个存档或预演后代。
// 同层的家传翻页保持按钮焦点；选人、托梦、家议各有独立返回位置。
function keyboardScreen() {
    const layer=familyRead?.run===S?'book':commissionRead?.run===S&&S.offer?'commission':
        S.offer?'offer':S.betrothal?'kinship':S.decree?'decree':S.sel<0?'heirs':'dream'
    return 'family:'+S.i+':'+layer
}
function keyboardHeading() {
    if(familyRead?.run===S)return '沈氏家传'
    if(commissionRead?.run===S&&S.offer)return '乡约工程'
    if(S.offer)return '第'+S.i+'代家议'
    if(S.betrothal)return '两姓之约'
    if(S.decree)return '修订祖训'
    return '第'+(S.i+1)+'代 · '+(S.sel<0?'挑选继承人':'顺志或托梦')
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
const genre='沈氏家谱·十二代传承'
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
