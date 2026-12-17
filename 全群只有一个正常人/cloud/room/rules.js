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
    r.phase = 'vote';delete r.recap;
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
            return (j + 1) + '号 ' + name + ' ' + (questions[r.deck[r.round]][1][v] || '缺席') + (ok ? ' +1' : '')
        })
        r.history.unshift('第' + (r.round + 1) + '轮 ' + questions[r.deck[r.round]][0], ...result)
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
        q: questions[r.deck[r.round]],
        role: r.roles && task(r,i), redraw: !r.used?.[i],
        voted: r.votes?.[i] >= 0,
        total: r.votes?.filter(v => v >= 0).length,
        deadline: r.deadline || 0
    }
}
module.exports = {
    judge,
    clues,
    create,
    act,
    view
}
