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
// 每阶段按上一轮的公开多数转入一种方向；无多数走独立的中性题。
// 方向只是行动意图，不保证棚子建完、口碑上升或出现任何特定事件。
const localStories = {
 island:{title:'荒岛一夜',axes:['物资','默契','发现'],endings:['带回一船补给','把全员一起带回家','画出无人岛航线'],stages:[
  [['潮水退了，先做哪件事',['搭补给棚','约好集合点','沿海岸探路']]],
  [['搭补给棚前，先准备什么',['清点存粮','轮班做饭','找淡水源']],['集合点选定前，怎么分工',['留人守物资','两人一组同行','分头寻找路标']],['要沿海岸探路，先准备什么',['搬来应急箱','留同伴接应','顺着脚印追查']],['潮水还在退，这次先做什么',['清点手头的物资','让大家互相照应','找一处淡水源']]],
  [['雨要来了，先护住什么',['找地方存干粮','接应还在外头的人','寻找避雨处']],['暴雨将至，怎么照应彼此',['收拢手头的物资','约好互相接应','观察雨云去向']],['海上起风，先往哪儿看',['寻找干柴','找能容纳同伴的避雨处','留意岩壁上的记号']],['雨要来了，先准备什么',['把物资包好','确认谁还在外面','寻找避雨处']]],
  [['入夜前，要怎样分配手头的东西',['重新分配口粮','先听每个人的需求','看看附近还有什么能用']],['该歇一会儿了，今晚怎么安排',['写轮班清单','留一段时间聊聊','试着画张岛屿地图']],['天色已暗，还要继续找路吗',['先准备照明','约好两人同行','趁退潮沿岸看看']],['天色已暗，今晚先做什么',['盘点剩余补给','商量今晚怎么轮值','把走过的地方画下来']]],
  [['天亮了，撤离前先做什么',['整理能带走的物资','清点同伴人数','拍下潮汐的规律']],['想一起离岛，先准备什么',['备好应急用品','逐个确认平安','找更短的返程路']],['想沿岸离岛，要先确认什么',['检查可用的工具','约好走散后的集合点','标一条候选返程路线']],['天亮了，离岛前先决定什么',['列好随身物资','约定集合时间','查看哪段海岸好走']]],
  [['返程前，最后记下什么',['记下物资安排','为同伴拍张合照','留张探岛手绘图']],['离岛前，想留下一点什么',['收好手头的器材','给同伴留一句话','记录未走完的路']],['准备离岛，如何留下线索',['记下可补给的位置','留信给下一队旅人','趁天亮补画地图']],['离岛前，再做一件什么事',['清点随身物资','给同伴道声谢','留一张手绘地图']]]
 ]},
 market:{title:'深夜夜市',axes:['营收','口碑','创意'],endings:['把小摊做成老店','让夜市成了街坊客厅','办成一场街头展演'],stages:[
  [['夜市最后一个摊位卖什么',['做热汤面','开街坊茶摊','卖即兴画像']]],
  [['要卖热汤面，第一单怎么做',['增加套餐','给老人留座','推出盲选新口味']],['要开茶摊，怎么招呼街坊',['卖茶点拼盘','请客人讲故事','把故事画上纸杯']],['要卖即兴画像，怎么开张',['接预约订单','免费画街坊合照','办五分钟即兴赛']],['摊位未定，先试什么',['备一份可试吃的套餐','问问街坊想要什么','挂一张手绘招牌']]],
  [['如何让附近摊位一起受益',['合买便宜原料','互相推荐客人','做跨摊限定套餐']],['想和街坊一起做点事，怎么安排',['邀请邻摊轮班记账','试设一张共享长桌','请大家设计招牌']],['想多试一个点子，怎么起步',['先添实用设备','邀请邻摊一起做','搭一座小舞台']],['夜市正热闹，接下来怎么做',['找邻摊聊聊进货','问客人还想逛什么','拿一件新作品试试水']]],
  [['晚场开始前，要如何取舍',['按预计销量提前备货','保留街坊休息位','试做一晚新菜单']],['想让熟客多坐一会儿，怎么安排',['试着接受集体预订','邀请大家给老街过生日','做一场无主题演出']],['想试一场街头表演，如何准备',['收好器材和账本','给可能来的观众留座','留个雨天也能演的节目']],['夜色更深了，晚场准备什么',['盘点当晚的货','为过路人留几张椅子','试一个没演过的小节目']]],
  [['夜市要选招牌摊，你选什么',['公开经营账本','邀请顾客来聊聊','展示一个冒险作品']],['想为老街添点热闹，你做什么',['备些热食','邀请老人孩子来坐','做灯光装置']],['如果给作品一次展示机会，你选什么',['接一批商业订单','邀请街坊一起署名','留一晚免费实验场']],['收摊前想留个念想，你做什么',['记下今晚花了多少本钱','向熟客征集故事','摆出一件想续做的作品']]],
  [['最后一点时间怎么用',['盘点下一季的本金','请同伴吃夜宵','找下一次试演场地']],['收摊前，想和街坊留个约定吗',['写一份接班账本','商量下次见面的日子','提议把这条街拍成短片']],['如果还想继续做作品，下一站在哪',['筹备一家常驻店','每周回到老街','联系各地的展示场地']],['夜市要打烊了，最后留什么',['记下成本和收获','和街坊约好下回见','收起还没完成的画']]]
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
    // 用存档中上一题原文+排列恢复共同决定，不重掷题目，不读取任何未揭晓的票。
    // 旧档正停在揭晓时也带着这两项；找不到明确结果时只能走中性情境。
    const choice=/^多数决定「(.+)」$/.exec(r.story.previous)?.[1]
    const row=choice==null?-1:r.story.current?.[1]?.indexOf(choice)
    const branch=r.story.order?.[row]
    const entry=stage[stage.length===1?0:(branch??3)]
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
