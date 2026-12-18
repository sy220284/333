const questions = [
    ['只能留下一种超能力', ['暂停时间', '读懂人心', '回到昨天']],
    ['全群一起开店，你做什么', ['管钱', '掌勺', '负责试吃']],
    ['独自住进古堡，最怕听到', ['有人敲门', '楼上脚步', '手机响了']],
    ['聚会有人迟到一小时', ['替他点餐', '先吃了', '假装也没到']],
    ['突然中奖，第一件事', ['辞职', '装没事', '请全群吃饭']],
    ['醒来发现成了猫', ['睡回笼觉', '拆家', '去找朋友']],
    ['只剩一张船票，你给谁', ['医生', '修船工', '自己']],
    ['老板发来“在吗”', ['立刻回复', '假装没看见', '发个问号']],
    ['用一年假期做一件事', ['环游世界', '写一本书', '在家躺着']],
    ['朋友把你忘了怎么办', ['重新认识', '翻出合照', '假装陌生人']]
]
questions.push(
 ['你们三人合租一座岛，谁先醒？',['饿醒的人','被海鸥吵醒的人','还在加班的人']],
 ['穿回古代，只能带一样东西',['太阳能板','一袋土豆','百科全书']],
 ['哪条朋友圈最想删掉？',['深夜感悟','童年自拍','年度计划']],
 ['假如时间静止十分钟',['补一觉','躲起来','查清原因']],
 ['只能在群里保留一种功能',['表情包','语音','撤回']],
 ['如果猫会说话，第一句是？',['开罐头','别打扰我','你回来啦']],
 ['朋友开了火锅店，你会',['办会员','带客上门','负责试菜']],
 ['凌晨收到神秘包裹',['明早再看','立刻拆开','问遍群友']],
 ['十年后的聚会，谁最晚到？',['发起人','离得最近的','现在的你']],
 ['全员参加运动会，你报哪项？',['短跑','拔河','啦啦队']],
 ['你变成了群里的一个物件',['置顶公告','未读红点','过期红包']],
 ['大家一起拍电影，你抢什么岗位？',['导演','反派','盒饭供应']],
 ['一次免单机会给谁？',['自己','最饿的人','服务员']],
 ['突然失去手机一天',['出门远足','找人借一部','睡到明天']],
 ['必须放弃一种味道',['甜','辣','咸']],
 ['世界只剩一种天气',['晴空','细雨','小雪']],
 ['朋友在台上忘词，你会',['带头鼓掌','偷偷提醒','上台接戏']],
 ['从明天开始，哪种天赋最有用？',['不会迷路','听懂动物','过目不忘']],
 ['聚餐只剩最后一块蛋糕',['切成小块','假装没看见','直接吃掉']],
 ['在博物馆过夜，选哪个展厅？',['古代瓷器','海洋动物','星空投影']])
questions.push(
 ['群主突然会读心，你先想什么？',['一片空白','涨工资','昨晚的梦']],
 ['外星人要带走一个群友',['自荐','抽签','送走群主']],
 ['如果道歉只能送一件东西',['免单券','时间机','大喇叭']],
 ['前任在群里发红包',['秒抢','退群','谢谢老板']],
 ['群聊被拍成电影，片名是',['失踪人口','深夜食堂','无人应答']],
 ['发现朋友的秘密基地',['留下暗号','悄悄离开','点个外卖']],
 ['团建只能带一件装备',['充电宝','帐篷','请假条']],
 ['老板误把吐槽发进大群',['接着吐槽','假装断网','帮忙刷屏']],
 ['梦里中奖，醒来先做什么？',['记号码','继续睡','查余额']],
 ['聚会上撞衫了',['拍合照','换一套','认亲']],
 ['能把群友变成一种动物',['树懒','鹦鹉','海豚']],
 ['朋友说五分钟就到',['再睡一觉','开始点菜','下楼接人']])
function task(r,i){
    if(r.ids.length>=9){
        if(r.roles[i]===0)return '冷门派 · 选有票项中最少的（可并列）'
        if(r.roles[i]===3)return '均衡派 · 本项票数距 '+Math.round(r.ids.length/3)+' 不超过一票'
    }
    return tasks[r.roles[i]]
}
const tasks = ['孤胆派 · 只有你选中该项', '随大流 · 选中唯一最多项', '默契派 · 和下一席选得一样','双生派 · 恰好两人选中此项','逆流派 · 选项票数低于最高票','镜像派 · 与上一席选择不同']

// 本机圆桌剧场。仅由本机开局调用 openLocal；云端动作不识别故事参数。
// 每轮多数票改变公共处境，个人任务仍按原规则独立计分。
const localStories = {
 island:{title:'荒岛一夜',axes:['物资','默契','发现'],endings:['带回一船补给','把全员一起带回家','画出无人岛航线'],stages:[
  [['潮水退了，先做哪件事',['搭补给棚','约好集合点','沿海岸探路']]],
  [['补给棚搭好了，谁先忙起来',['清点存粮','轮班做饭','找淡水源']],['集合点定好了，怎么分工',['留人守物资','两人一组同行','分头寻找路标']],['探出一条小径，要带什么',['搬来应急箱','留同伴接应','顺着脚印追查']]],
  [['物资堆满棚子，雨要来了',['加固棚顶','接应晚归的人','寻找避雨山洞']],['大家重新聚齐，暴雨将至',['回收散落物资','共同守住营火','观察雨云去向']],['发现了旧山洞，怎么利用',['搬入干柴','接同伴进洞','读洞壁的旧记号']]],
  [['夜里清点物资，少了一袋',['重新分配口粮','先听每个人解释','循脚印找回背包']],['围炉聊开了，要留下什么',['写轮班清单','每人说一段真话','一起画岛屿地图']],['旧记号通向海边，要不要去',['先准备照明','约好两人同行','趁退潮继续寻找']]],
  [['天亮了，补给足但时间少',['整理能带走的货','等齐落后的同伴','拍下潮汐的规律']],['大家约好一起回去，先做什么',['修好应急小船','逐个确认平安','找更短的返程路']],['找到了旧码头，如何返程',['修复码头设施','带同伴认清路','标出新的航线']]],
  [['最后一趟船来了，带走什么',['带走备用物资','一起拍张合照','留张探岛手绘图']],['船位全都留好了，最后做什么',['收好借来的器材','给同伴留一句话','记录未走完的路']],['新航线画好了，要交给谁',['给码头换些物资','留给下一队旅人','继续补全地图']]]
 ]},
 market:{title:'深夜夜市',axes:['营收','口碑','创意'],endings:['把小摊做成老店','让夜市成了街坊客厅','办成一场街头展演'],stages:[
  [['夜市最后一个摊位卖什么',['做热汤面','开街坊茶摊','卖即兴画像']]],
  [['热汤面排起队，怎么接单',['增加套餐','给老人留座','推出盲选新口味']],['茶摊来了老街坊，如何招呼',['卖茶点拼盘','请客人讲故事','把故事画上纸杯']],['画像引来围观，怎么开张',['接预约订单','免费画街坊合照','办五分钟即兴赛']]],
  [['营业额上涨，隔壁却冷清',['合买便宜原料','互相推荐客人','做跨摊限定套餐']],['街坊愿意帮忙，安排什么',['轮班记账','设一张共享长桌','让大家设计招牌']],['新点子出了圈，摊位怎么扩',['先添实用设备','邀请邻摊一起做','搭一座小舞台']]],
  [['旺季订单堆满，如何取舍',['按单提前备货','保留街坊免排队位','试做一晚新菜单']],['长桌坐满熟客，今晚做什么',['推出集体预订','一起给老街过生日','做一场无主题演出']],['街头演出开始，雨却来了',['收好器材账本','给观众递伞留座','把雨声编进节目']]],
  [['夜市要选招牌摊，你选什么',['公开经营账本','让顾客替摊主说话','展示一个冒险作品']],['老街庆典要开始，你负责什么',['备足热食','接老人孩子入场','做灯光装置']],['作品登上报纸，怎么回应',['接一批商业订单','邀请街坊一起署名','留一晚免费实验场']]],
  [['收摊前最后一笔收入怎么用',['存作下一季本金','请同伴吃夜宵','订下一次试演场地']],['大家舍不得散场，留下什么',['写好接班账本','定下每月重聚日','把今晚拍成短片']],['新节目演完了，下一站在哪',['开稳定的常驻店','每周回到老街','带作品巡游各地']]]
 ]}
}
const storyDeltas = [[2,-1,0],[0,2,-1],[-1,0,2]]
function openLocal(r,id,seed=Math.floor(Math.random()*4294967296)) {
    if(r.phase!=='lobby'||r.round!==0||!localStories[id])throw Error('请在新局选情境')
    r.story={version:2,id,seed:seed>>>0,a:[3,3,3],previous:'多数票推进故事 · 秘密任务仍各得1分'}
}
function storyOf(r){return [1,2].includes(r.story?.version) && localStories[r.story.id] ? localStories[r.story.id] : null}
function teamLocked(r){
    return r.story.version===2 && (r.round>=5 || (r.round===4 && r.phase!=='vote'))
}
function prepareStory(r) {
    const spec=storyOf(r)
    if(!spec)return
    const stage=spec.stages[r.round]
    const focus=r.story.a.indexOf(Math.max(...r.story.a))
    const entry=stage[stage.length===1?0:focus]
    let x=(r.story.seed^(r.round*0x9e3779b9))>>>0
    const order=[0,1,2]
    for(let i=2;i>0;i--){x=(x+0x6d2b79f5)>>>0;let z=Math.imul(x^(x>>>15),1|x);z^=z+Math.imul(z^(z>>>7),61|z);const j=((z^(z>>>14))>>>0)%(i+1);[order[i],order[j]]=[order[j],order[i]]}
    r.story.order=order
    r.story.current=[entry[0],order.map(i=>entry[1][i])]
}
function question(r){return storyOf(r)&&r.story.current || questions[r.deck[r.round]]}
function settleStory(r,counts) {
    const spec=storyOf(r)
    // 新局团队处境只结算常规五轮。旧存档的加赛仍按原规则。
    if(!spec || r.story.version===2 && r.round>=5)return
    const max=Math.max(...counts),winners=counts.flatMap((n,i)=>n===max?[i]:[])
    if(!max)r.story.previous='无人投票 · 处境不变'
    else if(winners.length>1)r.story.previous='多数票并列 · 处境不变'
    else {
        const chosen=winners[0]
        r.story.resolved=(r.story.resolved||0)+1
        r.story.a=r.story.a.map((n,i)=>Math.max(0,Math.min(12,n+storyDeltas[r.story.order[chosen]][i])))
        r.story.previous='多数决定「'+question(r)[1][chosen]+'」'
    }
    r.history.unshift('圆桌决定 · '+r.story.previous+' · '+spec.axes.map((s,i)=>s+r.story.a[i]).join(' / '))
}
function sceneView(r) {
    const spec=storyOf(r)
    if(!spec)return null
    const a=r.story.a
    const changes=d=>d.map((n,i)=>Math.max(0,Math.min(12,a[i]+n))-a[i]).flatMap((n,i)=>n?[spec.axes[i]+(n>0?'+':'')+n]:[]).join(' · ')
    const low=spec.axes.filter((_,i)=>a[i]<3)
    const locked=teamLocked(r), newStory=r.story.version===2
    const ending=!r.story.resolved?'未达成共识':Math.min(...a)>=(newStory?3:4)
        ?(newStory?'共同结局 · 三面都守住':'共同结局 · 三面兼顾')
        :spec.endings[a.indexOf(Math.max(...a))]
    return {id:r.story.id,title:spec.title,axes:spec.axes,a:a.slice(),previous:r.story.previous,
        ...(newStory?{teamLocked:locked}:{}),
        effects:newStory && r.round>=5?[]:(r.story.order||[0,1,2]).map(i=>'多数选中 → '+(changes(storyDeltas[i])||'处境已到边界')),
        ending:r.phase==='end'||locked?ending+(low.length?' · '+low.join('/')+'待补足':''):''}
}

function nickname(value,seat){
    return typeof value==='string'&&/^[a-zA-Z0-9一-龥]{1,8}$/.test(value)?value:seat+'号'
}
function create(uid, name) {
    return {
        ids: [uid],
        names: [nickname(name,1)],
        scores: [0],
        phase: 'lobby',
        round: 0,
        history: [],
        deck: questions.map((_, i) => i).sort(() => Math.random() - .5)
    }
}

function begin(r, now) {
    r.phase = 'vote';delete r.recap;prepareStory(r);
    r.deadline = now + 180000;
    r.votes = r.ids.map(() => -1);
    let n = r.ids.length
    let w = n >= 10 ? [1, 4, 3, 1, 3, 3] : n <= 4 ? [3, 1, 3, 3, 2, 3] : [2, 3, 3, 2, 3, 3]
    r.roles = r.ids.map(() => { let s = w.reduce((a, b) => a + b, 0), x = Math.random() * s; for (let k = 0; k < 6; k++) { x -= w[k]; if (x < 0) return k } return 5 })
}

// 结算和揭晓后的假设换票共用一个判定，缺席不算投票，不能替邻座完成任务。
function tally(votes) {
    const counts = [0,0,0]
    for (const v of votes) if (v >= 0) counts[v]++
    return counts
}

function judge(name, seat, votes, counts = tally(votes)) {
    const v = votes[seat], n = votes.length
    if (!(v >= 0)) return {scored:false, reason:'缺席不计分'}
    const total = counts[v], top = Math.max(...counts)
    const result = (scored, why) => ({scored, reason:why})
    const part = '这项 ' + total + ' 票'
    switch (name) {
        case '孤胆派': return result(total===1, part+'，独选才得分')
        case '双生派': return result(total===2, part+'，恰好两票得分')
        case '冷门派': {
            const min = Math.min(...counts.filter(Boolean))
            return result(total===min, part+'，有票项最低 '+min+' 票')
        }
        case '均衡派': {
            const mid = Math.round(n/3)
            return result(Math.abs(total-mid)<=1, part+'，目标 '+(mid-1)+'～'+(mid+1)+' 票')
        }
        case '逆流派': return result(total<top, part+'，须低于最高 '+top+' 票')
        case '随大流': {
            const tied = counts.filter(c=>c===top).length>1
            return result(total===top && !tied, part+'，'+(tied?'最高票并列，无唯一热门':'唯一热门 '+top+' 票'))
        }
        case '默契派':
        case '镜像派': {
            const same = name==='默契派', j = (seat+(same?1:n-1))%n
            const neighbor = (same?'下家 ':'上家 ')+(j+1)+' 号'
            if (votes[j]<0) return result(false, neighbor+'缺席，无法配对')
            return result((votes[j]===v)===same, neighbor+'投了 '+ 'ABC'[votes[j]]+'，须'+(same?'同选':'错开'))
        }
        default: return result(false, '没有任务记录')
    }
}

// 只读取每席本来就能看到的历史；绝不查看当前轮的其他任务、票或本机房间。
// 用原问题定位上轮选项顺序，跳过缺席和无法识别的旧版本记录。
const optionsByQuestion = new Map(questions)
function clues(view) {
    const n = view.scores.length, self = view.i
    const role = (view.role || '').slice(0,3)
    const target = role==='默契派' ? (self+1)%n : role==='镜像派' ? (self+n-1)%n : -1
    const counts = [0,0,0]
    let options, lastChoice = ''
    for (const line of view.history) {
        const header = /^第(\d+)轮 (.+)$/.exec(line)
        if (header) {
            options = Number(header[1])<=view.round ? optionsByQuestion.get(header[2]) : null
            continue
        }
        if (!options) continue
        const old = /^(\d+)号 \S+ (.+?)(?: \+1)?$/.exec(line)
        if (!old) continue
        const seat = Number(old[1])-1, index = options.indexOf(old[2])
        if (index<0 || seat===self || (target>=0 && seat!==target)) continue
        counts[index]++
        if (!lastChoice && target>=0) lastChoice = old[2]
    }
    return {target, counts, lastChoice}
}

function act(r, uid, a, now) {
    let i = r.ids.indexOf(uid)
    if (i < 0) {
        if (a.op !== 'join' || r.phase !== 'lobby' || r.ids.length >= 20) throw Error('无法入座');
        r.names=r.names||r.ids.map((_,j)=>(j+1)+'号');r.ids.push(uid);
        r.scores.push(0);
        r.names.push(nickname(a.name,r.ids.length));
        return
    }
    if (a.op === 'join' || a.op === 'read') return
    if (i === 0 && a.op === 'start' && r.phase === 'lobby' && r.ids.length >= 3) return begin(r, now)
    if (a.round !== r.round) throw Error('轮次已更新')
    if (r.phase === 'reveal' && a.op === 'next' && (i===0||now>=r.handoff)) {
        r.round++;
        return begin(r, now)
    }
    if (r.phase !== 'vote') throw Error('请刷新房间')
    if(a.op==='redraw' && r.votes[i]<0 && now<r.deadline && !r.used?.[i]){
        r.used=r.used||r.ids.map(()=>false)
        r.used[i]=true
        r.roles[i]=(r.roles[i]+1+Math.floor(Math.random()*5))%6
        return
    }
    if (a.op === 'vote' && r.votes[i] < 0 && [0, 1, 2].includes(a.v) && now < r.deadline) r.votes[i] = a.v
    else if (!(a.op === 'timeout' && now >= r.deadline)) throw Error('本次投票无效')
    if (!r.votes.includes(-1) || now >= r.deadline) {
        const counts = tally(r.votes)
        r.recap = []
        const result = r.votes.map((v,j) => {
            const name = task(r,j).slice(0,3)
            const {scored:ok} = judge(name,j,r.votes,counts)
            if (ok) r.scores[j]++
            r.recap.push({task:name,value:v,scored:ok})
            return (j + 1) + '号 ' + name + ' ' + (question(r)[1][v] || '缺席') + (ok ? ' +1' : '')
        })
        r.history.unshift('第' + (r.round + 1) + '轮 ' + question(r)[0], ...result)
        settleStory(r,counts);
        r.handoff=now+30000; let top=Math.max(...r.scores); r.phase = r.round >= 5 || (r.round === 4 && r.scores.filter(s=>s===top).length===1) ? 'end' : 'reveal'; if(r.round===4&&r.phase==='reveal')r.history.unshift('并列！加赛决胜轮')
    }
}

function view(r, uid) {
    let i = r.ids.indexOf(uid);
    if (i < 0) throw Error('尚未入座')
    return {
        i,
        ...((r.phase === 'reveal' || r.phase === 'end') && r.recap ? {recap:r.recap} : {}),phase: r.phase,handoff:r.handoff||0,
        round: r.round,
        scores: r.scores,
        names: r.names || r.ids.map((_, k) => (k + 1) + '号'),
        history: r.history,
        q: question(r),
        ...(storyOf(r)?{scene:sceneView(r)}:{}),
        role: r.roles && task(r,i), redraw: !r.used?.[i],
        voted: r.votes?.[i] >= 0,
        total: r.votes?.filter(v => v >= 0).length,
        deadline: r.deadline || 0
    }
}
module.exports = {
    openLocal,
    judge,
    clues,
    create,
    act,
    view
}
