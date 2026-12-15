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
    if (a.op === 'vote' && r.votes[i] < 0 && [0, 1, 2].includes(a.v) && now < r.deadline) r.votes[i] = a.v
    else if (!(a.op === 'timeout' && now >= r.deadline)) throw Error('本次投票无效')
    if (!r.votes.includes(-1) || now >= r.deadline) {
        let counts = [0, 1, 2].map(v => r.votes.filter(x => x === v).length)
        r.recap=[];let result = r.votes.map((v, j) => {
            let ok = v >= 0 && [counts[v] === 1, counts.every((n, k) => v === k || n < counts[v]), v === r.votes[(j + 1) % r.ids.length],counts[v]===2,counts[v]<Math.max(...counts),r.votes[(j+r.ids.length-1)%r.ids.length]>=0&&v!==r.votes[(j+r.ids.length-1)%r.ids.length]][r.roles[j]]
            if (ok) r.scores[j]++;r.recap.push({task:tasks[r.roles[j]].slice(0,3),value:v,scored:ok})
            return (j + 1) + '号 ' + tasks[r.roles[j]].slice(0, 3) + ' ' + (questions[r.deck[r.round]][1][v] || '缺席') + (ok ? ' +1' : '')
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
        ...(r.phase==='reveal'&&r.recap?{recap:r.recap}:{}),phase: r.phase,handoff:r.handoff||0,
        round: r.round,
        scores: r.scores,
        names: r.names || r.ids.map((_, k) => (k + 1) + '号'),
        history: r.history,
        q: questions[r.deck[r.round]],
        role: tasks[r.roles?.[i]],
        voted: r.votes?.[i] >= 0,
        total: r.votes?.filter(v => v >= 0).length,
        deadline: r.deadline || 0
    }
}
module.exports = {
    create,
    act,
    view
}
