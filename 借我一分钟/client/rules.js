const events = [
    ['六岁 · 捡到一只小狗', '领回家', '替它找主人', [-1, 3, 0],
        [1, 1, 1]
    ],
    ['十二岁 · 夏天太漫长', '去打工', '去学画画', [4, 0, -1],
        [-2, 1, 3]
    ],
    ['十八岁 · 海边来了封信', '坐船远行', '留在老家', [-2, -1, 4],
        [2, 3, 0]
    ],
    ['二十岁 · 旧友想创业', '借出积蓄', '加入团队', [-3, 4, 0],
        [2, -1, 3]
    ],
    ['二十四岁 · 房租涨价', '搬去郊外', '和朋友合住', [3, -1, 1],
        [1, 3, -1]
    ],
    ['二十八岁 · 遇见心上人', '坦白心意', '专心工作', [-1, 4, 1],
        [5, -2, 0]
    ],
    ['三十岁 · 闲置老宅', '开书店', '改成民宿', [-3, 1, 5],
        [4, 1, -1]
    ],
    ['三十五岁 · 父亲退休', '陪他去海边', '给他买相机', [-2, 4, 1],
        [-1, 2, 2]
    ],
    ['四十岁 · 地铁口的人群', '画一张速写', '赶去开会', [0, 0, 4],
        [4, -1, -1]
    ],
    ['四十五岁 · 老同学来访', '一起做饭', '谈个项目', [-1, 4, 0],
        [4, -1, 1]
    ],
    ['五十岁 · 雨季漏水', '修好屋顶', '搬去南方', [-2, 2, 0],
        [-3, -1, 4]
    ],
    ['五十五岁 · 一笔遗产', '捐给学校', '投资茶园', [-1, 2, 3],
        [6, 0, 0]
    ],
    ['六十岁 · 退休生活', '社区教画', '周游列岛', [1, 3, 2],
        [-4, 0, 5]
    ],
    ['七十岁 · 整理相册', '找回老朋友', '办摄影展', [-1, 5, 0],
        [2, 0, 4]
    ],
    ['八十岁 · 最后的信', '写给家人', '写给世界', [0, 4, 0],
        [0, 0, 4]
    ]
]

const echoes={
 3:[0,['二十岁 · 老狗陪你搬家','租带院的房子','回家住',[-3,4,1],[2,2,-1]],['二十岁 · 狗主人寄来感谢信','和他创业','拜他为师',[3,1,2],[-1,2,5]]],
 5:[1,['二十八岁 · 旧老板想挽留你','留下当店长','开自己的小店',[6,1,-2],[-3,1,5]],['二十八岁 · 第一幅画被看中','卖画还债','送给爱人',[6,0,-1],[0,5,2]]],
 6:[2,['三十岁 · 再次收到海岛来信','住进灯塔','把故事拍成电影',[-1,4,2],[-4,0,6]],['三十岁 · 祖宅屋檐漏雨','开一家民宿','改成社区书屋',[5,0,1],[-2,4,3]]],
 9:[4,['四十五岁 · 郊外通了地铁','开花店','卖房远行',[-2,3,4],[6,-2,3]],['四十五岁 · 旧室友成了作家','合作出版','陪他采风',[3,1,3],[-2,4,2]]],
 11:[7,['五十五岁 · 父亲想再看海','搬去海边','复原旧渡轮',[-2,5,1],[-4,2,6]],['五十五岁 · 相机里有卷旧底片','办家庭影展','寻访照片里的人',[-1,5,2],[-3,1,6]]],
 13:[8,['七十岁 · 那张地铁速写上了报纸','寻找画中人','捐给美术馆',[-2,4,3],[0,2,5]],['七十岁 · 老同事来信','重聚','传授经验',[-1,5,0],[2,1,3]]]}
// 本机第二篇章。生产房间仍只使用原来的十五站；随机支线开局抽定并存档。
const stationEvents=[
 ['六岁 · 车站捡到一把旧钥匙','交给站长','留作旅行纪念',[-1,3,0],[1,0,2]],
 ['十二岁 · 广播站招小帮手','修好旧收音机','给候车的人读书',[-2,0,4],[1,3,0]],
 ['十八岁 · 车站将停运','留下记录最后一班车','乘车去外地求学',[1,3,-1],[-2,-1,4]],
 ['二十岁 · 旧钥匙找到归处','修整候车室','搭一间暗房',[-2,3,1],[-3,0,4]],
 ['二十四岁 · 夜班后的空店面','攒钱租下它','请街坊共建',[4,-1,0],[-2,3,2]],
 ['二十八岁 · 广播里传来邀请','接下固定节目','做一期远行特辑',[3,2,-1],[-2,0,4]],
 ['三十岁 · 站台需要新用途','开一家修理铺','搭一个小剧场',[4,1,-1],[-3,1,5]],
 ['三十五岁 · 父亲带来旧时刻表','和他沿线重走','为他印一本相册',[-2,4,1],[-1,2,3]],
 ['四十岁 · 空店面成了聚会点','继续扩张生意','留一间免费教室',[5,-1,0],[-2,4,2]],
 ['四十五岁 · 老客人想再见你','整理手艺笔记','召集一场重聚',[2,1,3],[-1,5,0]],
 ['五十岁 · 暴雨损坏老站台','出钱修好屋顶','带街坊一起修',[-4,1,3],[-1,4,0]],
 ['五十五岁 · 旧时刻表补完了','出版旅途相册','送给沿线的人',[4,0,2],[-1,4,2]],
 ['六十岁 · 小站来了一位学徒','教他接单算账','陪他做件新作品',[3,2,-1],[-2,2,4]],
 ['七十岁 · 老站台重新亮灯','把手艺交给年轻人','邀请远方旧友回来',[2,2,3],[-2,5,1]],
 ['八十岁 · 站台寄出的最后一封信','写给守站的人','写给还没出发的人',[0,4,0],[0,0,4]]
]
const stationEchoes={
 3:[0,['二十岁 · 站长把钥匙交还给你','接手失物招领处','整理失物的故事',[3,3,-1],[-2,1,4]],['二十岁 · 旧钥匙打开一只箱子','归还整箱车票','寻找车票的主人',[2,3,0],[-2,1,5]]],
 5:[1,['二十八岁 · 修好的广播又响了','接下电台维修单','为小站录一档节目',[5,1,-1],[-2,2,4]],['二十八岁 · 听故事的孩子长大了','合办一家旧书店','陪他录一本有声书',[3,3,-1],[-2,1,5]]],
 6:[2,['三十岁 · 最后一班车的录像被找到','开一个站台记忆馆','拍下沿线的新生活',[-2,4,2],[-3,0,5]],['三十岁 · 外地同学想来小城','带团队返乡创业','给他们安排一段慢旅行',[5,0,-1],[-2,4,2]]],
 8:[4,['四十岁 · 经营的小店到了关口','买下固定店面','给徒弟腾出位置',[4,-1,0],[-2,3,3]],['四十岁 · 共建小店的街坊回来了','发展合作订单','把教室免费开放',[3,2,-1],[-2,4,3]]],
 9:[6,['四十五岁 · 老站里的展柜满了','做一本营收图册','办一场老客重聚',[4,0,2],[-2,5,1]],['四十五岁 · 那场远行有了回音','接下巡回委托','带同伴重走一次',[5,-1,2],[-3,4,3]]],
 11:[7,['五十五岁 · 当年重走的路有了变化','修复一块旧路牌','带父亲再走短短一段',[-2,2,4],[-1,5,0]],['五十五岁 · 父亲的相册翻旧了','重新出版它','请照片里的人来签名',[4,1,1],[-2,4,3]]],
 13:[8,['七十岁 · 老生意有了接班人','把店交给学徒','捐出老店收藏',[3,2,1],[-2,3,5]],['七十岁 · 免费教室的学生回来授课','留下最后一堂课','一起去看新的车站',[0,5,2],[-3,3,5]]]
}
const stationTravelEcho=[
 ['四十五岁 · 返乡团队走到岔路口','带团队接长期订单','留时间培养新同伴',[5,-1,1],[-2,4,3]],
 ['四十五岁 · 慢旅行的同学又来信','出版一册慢游地图','约大家沿线重走',[3,1,3],[-3,5,1]]
]
const stationDetours={
 4:[stationEvents[4],['二十四岁 · 早市多了一个空摊位','接手早点摊','合办周末书摊',[5,-1,-1],[-2,3,3]],['二十四岁 · 邻居托你照看修理铺','承接维修订单','请街坊一起学修理',[4,1,-2],[-2,4,1]]],
 10:[stationEvents[10],['五十岁 · 旧货市场发现站台灯','攒钱买下它','发动街坊一起修灯',[-4,0,4],[-1,4,1]],['五十岁 · 小站的钟停了','请老师傅修好','和孩子们重造钟面',[-3,3,1],[-1,1,4]]],
 12:[stationEvents[12],['六十岁 · 城里请你做一期专栏','写实用经营经验','写小站的人与事',[4,1,-1],[-1,3,3]],['六十岁 · 学校想借用旧站台','接常规合作项目','开一间免费创作室',[4,1,0],[-3,3,4]]]
}
function openLocal(r,id,seed=Math.floor(Math.random()*4294967296)) {
    if(r.step!==0||r.owner>=0||r.history.length||id!=='station')throw Error('请在新局选篇章')
    r.chapter={id,version:1,seed:seed>>>0}
}
function station(r){return r.chapter?.id==='station'&&r.chapter.version===1}
function drawAt(seed,step){let x=(seed^(step*0x9e3779b9))>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%3}

function eventAt(r){
    const p=r.path||[], modern=station(r), pair=(modern?stationEchoes:echoes)[r.step]
    const choices=modern&&stationDetours[r.step]
    if(modern&&r.step===9&&p[2]===1&&p[6]!=null)return stationTravelEcho[p[6]]
    return pair&&p[pair[0]]!=null?pair[1+p[pair[0]]]
        :choices?choices[drawAt(r.chapter.seed,r.step)]:(modern?stationEvents:events)[r.step]
}
// 从已公开的选择史复原六组起因和回响；不能用未发生的分支补齐旧档。
// 允许在记录中穿插托付、错过约定和超时，但不会把这些行当成选择。
function causalTrail(history) {
    const entries=history.filter(s=>/^\d+号 · [^，]+，/.test(s)).slice().reverse()
    const modern=entries[0]?.includes(stationEvents[0][0]), chapter=modern?{id:'station',version:1,seed:0}:undefined
    const path=[], picked=[]
    for(let step=0;step<events.length;step++) {
        const line=entries[step]?.replace(/^\d+号 · /,'')
        const candidates=modern&&stationDetours[step] || [eventAt({path,step,chapter})]
        const event=candidates.find(q=>[0,1].some(v=>line===q[0]+'，'+q[v+1] || line?.startsWith(q[0]+'，'+q[v+1]+'，')))
        if(!event)break
        const value=[0,1].find(v=>line===event[0]+'，'+event[v+1] || line?.startsWith(event[0]+'，'+event[v+1]+'，'))
        path.push(value)
        picked.push({stage:event[0].split(' · ')[0],scene:event[0],choice:event[value+1]})
    }
    return Object.entries(modern?stationEchoes:echoes).flatMap(([step,[earlier]])=>
        picked[step] && picked[earlier] ? [{cause:picked[earlier],effect:picked[step]}] : [])
}
// 上一棒的第三次决定会带来一项遗愿。下一棒可以完成它，也可选择自己的方向。
const wishes=[
 ['留一笔开店的钱','给老朋友写封信','给自己放一次假'],
 ['存下第一桶金','留个周末陪家人','把画寄去参展'],
 ['替家里还清欠款','回去吃一顿饭','出发去一座陌生城市'],
 ['给晚年留个小窝','办一次旧友重聚','把路上的故事写出来']]
function promise(r){const h=r.wish;return h?[wishes[h.from][h.axis],h.axis,h.base]:null}
function create(uid) {
    return {
        ids: [uid],
        turn: 0,
        step: 0,
        owner: -1,
        last: -1,
        deadline: 0,
        a: [6, 5, 4],
        history: []
    }
}

function nextPage(r){
    if(r.step%3!==2||r.step>=14)return null
    return eventAt({...r,step:r.step+1}).slice(0,3)
}
// 托付是公开的资源选择，与密封预测互不推断。只收一个开关，
// 金额、方向和受益选项均由本次房间快照计算，客户端不能指定奖励。
const axes = ['积蓄','亲情','梦想']
function principal(delta) {return delta[0]>=3 ? 2 : 0}
function wishAxis(delta) {return delta.indexOf(Math.max(...delta))}
function met(wish,value) {return value>=wish.base+3}

// 仅在本棒最后一次选择时预告履约差额。上一棒的预测、托付只在第一步开封，
// 此时只依赖公开数值，不读取密封内容。还债与本金先于约定结算。
function wishGap(r,delta) {
    const {axis,base}=r.wish, cash=r.a[0]+delta[0]
    const after=axis===0 ? Math.max(0,cash)+principal(delta)
        : r.a[axis]+delta[axis]-(axis===2 && cash<0?2:0)
    return Math.max(0,base+3-after)
}

function offer(r,delta) {
    const next = eventAt({...r,step:r.step+1})
    const axis = wishAxis(delta)
    const choice = Number(next[4][axis] > next[3][axis])
    // 本棒本金及上个约定先结清，托付再扣款，以扣款后数值作为下一棒基线。
    let cash = Math.max(0,r.a[0]+delta[0]) + principal(delta)
    if (r.wish?.axis===0 && met(r.wish,cash)) cash+=3
    return {choice,axis,cash}
}
function reward(fund,v) {
    return v===fund.choice ? {axis:fund.axis,amount:3} : {axis:0,amount:1}
}

function expire(r, now) {
    if (r.owner >= 0 && now >= r.deadline) {
        r.history.unshift('第' + (r.owner + 1) + '席时间耗尽，剩余选择交给下一位');
        r.last = r.owner;
        r.owner = -1;
        r.turn++
    }
}

function act(r, uid, a, now) {
    expire(r, now);
    let i = r.ids.indexOf(uid)
    if (i < 0) {
        if (a.op !== 'join' || r.ids.length >= 20) throw Error('无法加入');
        r.ids.push(uid);
        return
    }
    if(a.op==='join'&&r.left)delete r.left[i]
    if (['read','join'].includes(a.op)) return
    if(r.left?.[i])throw Error('请重新加入房间')
    if (a.round !== r.turn || r.step >= events.length) throw Error('请刷新进度')
    if (a.op === 'leave') { // 离开/跳过：释放接力棒，剩余玩家可继续（防卡死）
        if (r.owner === i) { r.owner = -1; r.turn++ }
        if (r.last === i) r.last = -1
        r.left = r.left || {}; r.left[i] = true
        r.history.unshift((i + 1) + '号离开，接力棒已释放')
        return
    }
    
    if (a.op === 'claim' && r.owner < 0 && (i !== r.last || r.ids.length === 1 || Object.keys(r.left || {}).length >= r.ids.length - 1)) {
        r.owner = i;
        r.deadline = now + 60000;
        return
    }
    if (r.owner !== i || a.op !== 'move' || a.step !== r.step || ![0, 1].includes(a.v)) throw Error('接力已更新')
    const upcoming=nextPage(r)
    if(a.guess!=null&&(!upcoming||![0,1].includes(a.guess)))throw Error('这不是交棒时刻')
    // 新客户端显式为本次交棒选新版；线上旧客户端和未升级房间照旧。
    // 版本跟随封存动作，而不是接棒方客户端版本。
    const modern=a.letterMode===2
    if(a.letterMode!=null&&(!modern||!upcoming))throw Error('交棒规则不匹配')
    const q = eventAt(r), delta = q[3+a.v]
    if (a.fund!=null && (typeof a.fund!=='boolean' || !upcoming)) throw Error('托付只能在交棒时选择')
    const pledge = a.fund ? offer(r,delta) : null
    if (pledge && pledge.cash<2) throw Error('托付需要 2 点积蓄')
    r.path=r.path||[]
    r.path[r.step++]=a.v
    delta.forEach((v, k) => r.a[k] += v)
    let consequence = ''
    if (r.step%3===1) {
        delete r.reply
        delete r.receipt
    }
    if (r.fund?.step === r.step-1) {
        const {seat,choice} = r.fund
        const {axis,amount} = reward(r.fund,a.v)
        r.a[axis]+=amount
        if (choice===a.v) r.followed=(r.followed||0)+1
        r.receipt = (i+1)+'号'+(choice===a.v ? '接下' : '婉拒')+(seat+1)+'号托付 · '+
            (choice===a.v ? axes[axis]+' +3' : '退回 1 积蓄')
        r.history.unshift(r.receipt)
        delete r.fund
    }
    if(r.sealed&&r.sealed.step===r.step-1){
        const {seat,guess,mode}=r.sealed
        const match=guess===a.v
        r.matches=(r.matches||0)+Number(match)
        r.opened=(r.opened||0)+1
        if(match)r.a[1]+=2
        else if(mode!==2)r.a[2]+=2
        r.reply=(seat+1)+'号猜你会「'+q[1+guess]+'」'+(match?' · 心有灵犀，亲情 +2'
            :mode===2?' · 未猜中，本次无加成':' · 另辟蹊径，梦想 +2')
        r.history.unshift(r.reply)
        delete r.sealed
    }
    if(upcoming&&a.guess!=null)r.sealed={seat:i,guess:a.guess,step:r.step,...(modern?{mode:2}:{})}
    if (r.a[0] < 0) {
        r.a[0] = 0;
        r.a[2] -= 2;
        consequence = '，为还债放弃梦想'
    }
    if(principal(delta)){r.business=(r.business||0)+1;r.a[0]+=principal(delta);consequence+='，攒下本金 +2'}
    r.history.unshift((i + 1) + '号 · ' + q[0] + '，' + q[1 + a.v] + consequence)
    if (r.step % 3 === 0) {
        if(r.wish){
          const {axis,from}=r.wish
          if(met(r.wish,r.a[axis])){r.a[axis]+=3;r.fulfilled=(r.fulfilled||0)+1;r.history.unshift('兑现约定「'+wishes[from][axis]+'」 · '+['积蓄','亲情','梦想'][axis]+' +3')}
          else r.history.unshift('错过了「'+wishes[from][axis]+'」')
          r.wish=null
        }
        if(r.step<15){
           const from=r.step/3-1, axis=wishAxis(delta)
           if (pledge) {
               r.a[0]-=2
               r.sent=(r.sent||0)+1
               r.fund={seat:i,axis,choice:pledge.choice,step:r.step}
               r.history.unshift((i+1)+'号托付 2 积蓄给「'+upcoming[1+pledge.choice]+'」 · '+axes[axis]+' +3 或退回 1 积蓄')
           }
           // 直交的启动金不改变本次托付门槛，也不能替本棒补上已经结算的承诺。
           if(modern && a.guess==null) {
               r.a[0]++
               r.direct=(r.direct||0)+1
               r.history.unshift((i+1)+'号稳妥交棒 · 积蓄 +1')
           }
           r.wish={axis,from,base:r.a[axis]}
           r.history.unshift('留给下一棒的约定：'+wishes[from][axis])
        }

        r.turn++;
        r.last = i;
        r.owner = -1
    }
}

function view(r, uid) {
    let i = r.ids.indexOf(uid);
    if (i < 0) throw Error('未加入')
    const q = eventAt(r), upcoming = r.owner===i ? nextPage(r) : null
    return {
        i,
        letterMode:2,
        ...(station(r)?{chapterTitle:'小城来信',origin:stationEchoes[r.step]&&r.path?.[stationEchoes[r.step][0]]!=null
            ?stationEvents[stationEchoes[r.step][0]][0].split(' · ')[0]+'的选择，今天有了回响':''}:{}),
        ...(r.direct?{direct:r.direct}:{}),
        effects: r.owner === i && q ? q.slice(3, 5).map(delta => delta.slice()) : null,
        ...(r.left?.[i] ? {departed:true} : {}),
        active:r.ids.filter((_,j)=>!r.left?.[j]).length,count:r.ids.length,round: r.turn,
        history: r.history,
        a: r.a,
        owner: r.owner,
        last: r.last,
        step: r.step,
        deadline: r.deadline,
        upcoming,waiting:!!r.sealed,
        ...(upcoming ? {offers:q.slice(3,5).map(d=>offer(r,d))} : {}),
        ...(r.owner===i && r.step%3===2 && r.wish && q ? {gaps:q.slice(3,5).map(d=>wishGap(r,d))} : {}),
        ...(r.fund ? {fund:{...r.fund}} : {}),
        ...(r.sent ? {sent:r.sent,followed:r.followed||0,receipt:r.receipt||''} : {}),
        matches:r.matches||0,opened:r.opened||0,reply:r.reply||'',
        wish:promise(r),fulfilled:r.fulfilled||0,business:r.business||0,q: q?.slice(0, 3) || [],
        phase: r.step === 15 ? 'end' : 'relay'
    }
}
function prefer(r,axis){
    const q=eventAt(r)
    const value = v => {
        const bonus = r.fund ? reward(r.fund,v) : null
        return q[3+v][axis]+(bonus && bonus.axis===axis ? bonus.amount : 0)
    }
    const first=value(0), second=value(1)
    return first===second ? Number(q[4][0]>q[3][0]) : Number(second>first)
}
module.exports = {prefer,causalTrail,openLocal,
    create,
    act,
    view
}
